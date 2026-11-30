package com.group04.platform.aftersales.service;

import com.group04.platform.aftersales.dto.ChatDtos.AskAssistant;
import com.group04.platform.aftersales.dto.ChatDtos.AssistantAnswer;
import com.group04.platform.aftersales.dto.ChatDtos.AssistantAvailability;
import com.group04.platform.aftersales.dto.ChatDtos.AssistantCitation;
import com.group04.platform.aftersales.repository.AssistantQuotaRepository;
import com.group04.platform.platform.auth.Access;
import com.group04.platform.platform.crypto.Hashing;
import com.group04.platform.platform.integration.ai.GeminiPolicySelector;
import com.group04.platform.platform.validation.RequestValidator;
import java.io.IOException;
import java.text.Normalizer;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@Service
public class SupportAssistantService {
    private static final ZoneId VIETNAM = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}");
    private static final Pattern NON_WORDS = Pattern.compile("[^a-z0-9]+");
    private static final List<String> ORDER_LOOKUP = List.of(
        "tra cuu don", "trang thai don", "tinh trang don", "don o dau", "don hang o dau", "don cua toi o dau",
        "don hang cua toi o dau", "giao toi dau", "bao gio giao", "khi nao giao", "theo doi don", "ma van don");
    private static final List<PolicyArticle> ARTICLES = loadArticles();
    private static final AssistantAnswer ORDER = new AssistantAnswer("ORDER", List.of());
    private static final AssistantAnswer HANDOFF = new AssistantAnswer("HANDOFF", List.of());
    private static final AssistantAnswer FAQ = new AssistantAnswer("FAQ", List.of());

    private final Access access;
    private final RequestValidator validator;
    private final GeminiPolicySelector gemini;
    private final AssistantQuotaRepository quota;
    private final TransactionTemplate transaction;
    private final int perBuyer;
    private final int total;

    SupportAssistantService(Access access, RequestValidator validator, GeminiPolicySelector gemini,
                            AssistantQuotaRepository quota, PlatformTransactionManager manager,
                            @Value("${nexus.assistant.calls-per-buyer-day:12}") int perBuyer,
                            @Value("${nexus.assistant.calls-per-day:300}") int total) {
        this.access = access;
        this.validator = validator;
        this.gemini = gemini;
        this.quota = quota;
        this.transaction = new TransactionTemplate(manager);
        this.perBuyer = perBuyer;
        this.total = total;
    }

    public AssistantAvailability availability() {
        access.require("CHAT.SUPPORT");
        return new AssistantAvailability(available(), false);
    }

    public AssistantAnswer answer(AskAssistant request) {
        var customer = access.require("CHAT.SUPPORT");
        validator.check(request);
        String normalized = normalize(request.question());
        if (ORDER_LOOKUP.stream().anyMatch(signal -> matches(normalized, signal))) return ORDER;

        var topics = ARTICLES.stream().map(article -> new PolicyMatch(article,
                article.signals().stream().filter(signal -> matches(normalized, signal)).toList()))
            .filter(match -> !match.signals().isEmpty())
            .sorted(Comparator.comparingInt(PolicyMatch::score).reversed())
            .limit(3).toList();
        if (topics.isEmpty()) return HANDOFF;
        if (!available() || !reserve(customer.id())) return FAQ;

        var signals = new ArrayList<String>();
        var passages = new LinkedHashMap<String, String>();
        var citations = new LinkedHashMap<String, AssistantCitation>();
        for (var match : topics) {
            signals.addAll(match.signals());
            var article = match.article();
            for (int i = 0; i < article.paragraphs().size(); i++) {
                String passageId = article.id() + ":" + i;
                String excerpt = article.paragraphs().get(i);
                passages.put(passageId, excerpt);
                citations.put(passageId, new AssistantCitation(passageId, article.id(), article.title(), excerpt));
            }
        }

        // The question is used only for local matching. Every byte of policy content sent here is from a bundled allowlist.
        var selected = gemini.select(signals, passages);
        if (selected.isEmpty() || !citations.keySet().containsAll(selected)) return FAQ;
        return new AssistantAnswer("GEMINI", selected.stream().map(citations::get).toList());
    }

    private boolean available() { return gemini.available() && perBuyer > 0 && total > 0; }

    private boolean reserve(UUID buyer) {
        var today = LocalDate.now(VIETNAM);
        return Boolean.TRUE.equals(transaction.execute(status -> {
            // Acquire the shared bucket first on every instance, then commit both counters or neither.
            boolean reserved = quota.take(today, "all", total) && quota.take(today, "buyer:" + Hashing.sha256(buyer.toString()), perBuyer);
            if (!reserved) {
                status.setRollbackOnly();
                return false;
            }
            quota.prune(today.minusDays(7));
            return true;
        }));
    }

    private static String normalize(String text) {
        var ascii = DIACRITICS.matcher(Normalizer.normalize(text.toLowerCase(Locale.ROOT), Normalizer.Form.NFD)).replaceAll("").replace('đ', 'd');
        return " " + NON_WORDS.matcher(ascii).replaceAll(" ").strip() + " ";
    }

    private static boolean matches(String normalized, String signal) { return normalized.contains(" " + signal + " "); }

    private static List<PolicyArticle> loadArticles() {
        try (var input = new ClassPathResource("support-policy-vi.json").getInputStream()) {
            return List.copyOf(JsonMapper.builder().build().readValue(input, new TypeReference<List<PolicyArticle>>() {}));
        } catch (IOException unreadable) {
            throw new IllegalStateException("Missing bundled Nexus support policies", unreadable);
        }
    }

    private record PolicyArticle(String id, String title, List<String> signals, List<String> paragraphs) {}

    private record PolicyMatch(PolicyArticle article, List<String> signals) {
        int score() { return signals.stream().mapToInt(String::length).max().orElse(0); }
    }
}
