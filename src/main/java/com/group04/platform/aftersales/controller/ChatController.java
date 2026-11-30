package com.group04.platform.aftersales.controller;

import com.group04.platform.aftersales.dto.ChatDtos.ActionOutcome;
import com.group04.platform.aftersales.dto.ChatDtos.AgentReply;
import com.group04.platform.aftersales.dto.ChatDtos.AskAgent;
import com.group04.platform.aftersales.dto.ChatDtos.AssistantOrder;
import com.group04.platform.aftersales.dto.ChatDtos.AskAssistant;
import com.group04.platform.aftersales.service.AssistantActionService;
import com.group04.platform.aftersales.service.AssistantAgentService;
import com.group04.platform.aftersales.dto.ChatDtos.AssistantAnswer;
import com.group04.platform.aftersales.dto.ChatDtos.AssistantAvailability;
import com.group04.platform.aftersales.dto.ChatDtos.Detail;
import com.group04.platform.aftersales.dto.ChatDtos.Say;
import com.group04.platform.aftersales.dto.ChatDtos.Start;
import com.group04.platform.aftersales.dto.ChatDtos.Summary;
import com.group04.platform.aftersales.dto.ChatDtos.SupportSession;
import com.group04.platform.aftersales.service.ChatService;
import com.group04.platform.aftersales.service.SupportAssistantService;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Tin nhắn")
@RestController
@RequestMapping("/api/v1")
class ChatController {
    private final ChatService chat;
    private final SupportAssistantService assistant;
    private final AssistantAgentService agent;
    private final AssistantActionService offers;

    ChatController(ChatService chat, SupportAssistantService assistant, AssistantAgentService agent, AssistantActionService offers) {
        this.chat = chat; this.assistant = assistant; this.agent = agent; this.offers = offers;
    }

    @PostMapping("/conversations") Detail start(@RequestBody Start body) { return chat.start(body); }

    @GetMapping("/conversations") List<Summary> mine() { return chat.mine(); }

    @GetMapping("/conversations/support") SupportSession supportSession() { return chat.supportSession(); }

    @GetMapping("/conversations/assistant/orders")
    List<AssistantOrder> assistantOrders(@RequestParam(required = false) String q) { return chat.assistantOrders(q); }

    @GetMapping("/conversations/assistant/availability")
    AssistantAvailability assistantAvailability() {
        var fixed = assistant.availability();
        return new AssistantAvailability(fixed.geminiEnabled(), agent.available());
    }

    /** The conversational assistant: one question (and the earlier turns the browser keeps), one reply with cards and offers. */
    @PostMapping("/conversations/assistant/chat")
    AgentReply assistantChat(@RequestBody AskAgent question) { return agent.chat(question); }

    /** Confirming an offer is the only moment the assistant's proposal does anything. */
    @PostMapping("/conversations/assistant/actions/{id}/confirm")
    ActionOutcome confirmAssistantAction(@PathVariable UUID id) { return offers.confirm(id); }

    @PostMapping("/conversations/assistant/actions/{id}/dismiss")
    ActionOutcome dismissAssistantAction(@PathVariable UUID id) { return offers.dismiss(id); }

    @PostMapping("/conversations/assistant/answer")
    AssistantAnswer assistantAnswer(@RequestBody AskAssistant question) { return assistant.answer(question); }

    @GetMapping("/conversations/{id}") Detail open(@PathVariable UUID id) { return chat.open(id); }

    @PostMapping("/conversations/{id}/messages") Detail say(@PathVariable UUID id, @RequestBody Say body) { return chat.say(id, body); }

    @PostMapping("/conversations/{id}/close") Detail close(@PathVariable UUID id) { return chat.close(id); }

    @GetMapping("/operations/conversations") List<Summary> queue(@RequestParam(defaultValue = "active") String state, @RequestParam(defaultValue = "any") String owner, @RequestParam(defaultValue = "") String topic) { return chat.queue(state, owner, topic); }

    @PostMapping("/operations/conversations/{id}/claim") Detail claim(@PathVariable UUID id) { return chat.claim(id); }
}
