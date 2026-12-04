package com.group04.platform.platform.live;

import java.util.UUID;

/** A conversation has a new message or changed state. Only a hint for browsers to read it again; it carries no data. */
public record ConversationChanged(UUID conversationId) {}
