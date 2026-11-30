package com.group04.platform.aftersales.service;

import java.io.IOException;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/**
 * The public help of Nexus the assistant may quote: the fixed support articles plus the rules written for the assistant. It is searched on the server, by words, and a passage is only ever returned as the exact
 * text that was written here, with a stable id, so an answer can cite where it came from.
 */
@Component
public class AssistantKnowledge {
    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}");
    private static final Pattern NON_WORDS = Pattern.compile("[^a-z0-9]+");
    private static final Set<String> STOP = Set.of("toi", "la", "cua", "va", "nhu", "the", "nao", "khi", "co", "khong", "duoc", "hay", "cho", "de", "bi", "o", "di", "voi", "mot", "nhung", "cac", "thi", "ma",
        "gi", "sao", "a", "ay", "vay", "nay", "do", "em", "anh", "chi", "minh", "ban", "xin", "oi", "nhe", "ha", "den", "tu", "tren", "trong", "se", "da", "dang", "can", "muon", "biet", "hoi");
    private static final int MAX_PASSAGES = 8;
    /** An article is offered only with at least this much evidence: one common syllable is not enough, two words in a row or a known phrase is. */
    private static final int MIN_SCORE = 3;
    private static final int MAX_EXCERPT = 600;

    /** One quotable passage. {@code id} is "article:index". */
    public record Passage(String id, String topicId, String title, String text) {}

    private record Article(String id, String title, List<String> signals, List<String> paragraphs) {}

    private final List<Article> articles;

    AssistantKnowledge() {
        var all = new ArrayList<Article>();
        all.addAll(load("support-policy-vi.json"));
        all.addAll(load("assistant-knowledge-vi.json"));
        this.articles = List.copyOf(all);
    }

    private static List<Article> load(String file) {
        try (var input = new ClassPathResource(file).getInputStream()) {
            return JsonMapper.builder().build().readValue(input, new TypeReference<List<Article>>() {});
        } catch (IOException unreadable) {
            throw new IllegalStateException("Missing bundled Nexus help: " + file, unreadable);
        }
    }

    /** The passages that best answer {@code query}, best first (at most eight). Empty when nothing matches. */
    public List<Passage> search(String query) {
        String normalized = normalize(query);
        var words = words(normalized);
        if (words.isEmpty()) return List.of();
        var bigrams = new ArrayList<String>();
        for (int i = 0; i + 1 < words.size(); i++) bigrams.add(words.get(i) + " " + words.get(i + 1));

        record Scored(Article article, int score) {}
        var scored = new ArrayList<Scored>();
        for (var article : articles) {
            int score = 0;
            for (var signal : article.signals()) if (normalized.contains(" " + signal + " ")) score += 6 + signal.length() / 6;
            var titleWords = Set.copyOf(words(normalize(article.title())));
            for (var word : words) if (titleWords.contains(word)) score += 2;
            // each word and each pair of words counts once per article, so a common syllable repeated in many paragraphs is not evidence by itself
            score += paragraphScore(normalize(String.join(" ", article.paragraphs())), words, bigrams);
            if (score >= MIN_SCORE) scored.add(new Scored(article, score));
        }
        scored.sort(Comparator.comparingInt(Scored::score).reversed());

        var out = new ArrayList<Passage>();
        for (var hit : scored.stream().limit(3).toList()) {
            var article = hit.article();
            var ranked = new ArrayList<Integer>();
            for (int i = 0; i < article.paragraphs().size(); i++) ranked.add(i);
            ranked.sort(Comparator.comparingInt((Integer i) -> -paragraphScore(normalize(article.paragraphs().get(i)), words, bigrams)).thenComparingInt(i -> i));
            int taken = 0;
            for (int i : ranked) {
                if (out.size() >= MAX_PASSAGES || taken >= 4) break;
                if (taken >= 2 && paragraphScore(normalize(article.paragraphs().get(i)), words, bigrams) == 0) break;
                String text = article.paragraphs().get(i);
                out.add(new Passage(article.id() + ":" + i, article.id(), article.title(), text.length() > MAX_EXCERPT ? text.substring(0, MAX_EXCERPT) : text));
                taken++;
            }
        }
        return List.copyOf(out);
    }

    /** The passage with this id, or null. */
    public Passage passage(String id) {
        int cut = id == null ? -1 : id.lastIndexOf(':');
        if (cut <= 0) return null;
        for (var article : articles) {
            if (!article.id().equals(id.substring(0, cut))) continue;
            try {
                int index = Integer.parseInt(id.substring(cut + 1));
                if (index < 0 || index >= article.paragraphs().size()) return null;
                return new Passage(id, article.id(), article.title(), article.paragraphs().get(index));
            } catch (NumberFormatException bad) {
                return null;
            }
        }
        return null;
    }

    private static int paragraphScore(String normalizedParagraph, List<String> words, List<String> bigrams) {
        int score = 0;
        var seen = new HashSet<String>();
        for (var word : words) if (seen.add(word) && normalizedParagraph.contains(" " + word + " ")) score += 1;
        for (var bigram : bigrams) if (normalizedParagraph.contains(" " + bigram + " ")) score += 2;
        return score;
    }

    private static List<String> words(String normalized) {
        var out = new ArrayList<String>();
        for (var word : normalized.strip().split(" ")) if (word.length() >= 2 && !STOP.contains(word)) out.add(word);
        return out;
    }

    static String normalize(String text) {
        var ascii = DIACRITICS.matcher(Normalizer.normalize(text == null ? "" : text.toLowerCase(Locale.ROOT), Normalizer.Form.NFD)).replaceAll("").replace('đ', 'd');
        return " " + NON_WORDS.matcher(ascii).replaceAll(" ").strip() + " ";
    }
}
