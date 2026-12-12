import { randomUUID } from 'node:crypto';
import { messages } from '../../shared/db/memory.db.js';

export const privateConversationId = (a, b) => `dm:${[a, b].sort().join(':')}`;
export const groupConversationId = (groupId) => `group:${groupId}`;

export function saveMessage({ type, from, to, text }) {
  const conversationId = type === 'private' ? privateConversationId(from.id, to) : groupConversationId(to);

  const message = {
    id: randomUUID(),
    conversationId,
    type,
    from,
    to,
    text,
    createdAt: new Date().toISOString(),
  };
  messages.push(message);
  return message;
}

export function getHistory(conversationId, limit = 50) {
  return messages.filter((m) => m.conversationId === conversationId).slice(-limit);
}
