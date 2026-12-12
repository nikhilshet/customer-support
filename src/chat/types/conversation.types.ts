/**
 * Types aligned with `Conversation` entity / `conversation` table.
 * TypeScript: camelCase. DB columns: snake_case (see entity `@Column({ name })`).
 */

/** Full row as returned from the database. */
export type ConversationRecord = {
  conversationId: number;
  message: string;
  toolsInvoked?: string;
  messageLinkedTo?: number;
  createdAt: Date;
  chatSummary?: string;
  role: string;
  chatId: number;
};

/**
 * Payload for `conversationRepository.create()` / `save()`.
 * `conversationId` is generated; link chat via `chat_master`.
 */
export type CreateConversationRecord = {
  message: string;
  toolsInvoked?: string;
  messageLinkedTo?: number;
  createdAt?: Date;
  chatSummary?: string;
  role: string;
  chat_master: { chat_id: number };
};

/** Optional fields parsed from the chat AI HTTP response. */
export type ConversationAiFields = {
  message?: string;
  toolsInvoked?: string;
  messageLinkedTo?: number;
  chatSummary?: string;
};

export function buildCreateConversationRecord(
  input: {
    message: string;
    role: string;
    chatId: number;
    toolsInvoked?: string;
    messageLinkedTo?: number;
    chatSummary?: string;
    createdAt?: Date;
  } & ConversationAiFields,
): CreateConversationRecord {
  return {
    message: input.message,
    toolsInvoked: input.toolsInvoked,
    messageLinkedTo: input.messageLinkedTo,
    chatSummary: input.chatSummary,
    role: input.role,
    createdAt: input.createdAt ?? new Date(),
    chat_master: { chat_id: input.chatId },
  };
}

/** Best-effort parse of chat AI JSON into fields that map to the table. */
export function aiResponseToFields(data: unknown): ConversationAiFields {
  if (typeof data === 'string') {
    return { message: data };
  }
  if (data && typeof data === 'object') {
    const row = data as Record<string, unknown>;
    const text =
      row.response ??
      row.message ??
      row.answer ??
      row.reply;
    const tools = row.toolsInvoked ?? row.tools_invoked ?? row.tools;
    const linked =
      row.messageLinkedTo ??
      row.message_linked_to ??
      row.linked_to ??
      row.parent_message_id;
    return {
      message: text != null ? String(text) : JSON.stringify(data),
      toolsInvoked:
        tools == null
          ? undefined
          : typeof tools === 'string'
            ? tools
            : JSON.stringify(tools),
      messageLinkedTo:
        linked != null && Number.isInteger(Number(linked))
          ? Number(linked)
          : undefined,
      chatSummary:
        row.chatSummary != null
          ? String(row.chatSummary)
          : row.chat_summary != null
            ? String(row.chat_summary)
            : undefined,
    };
  }
  return { message: String(data) };
}