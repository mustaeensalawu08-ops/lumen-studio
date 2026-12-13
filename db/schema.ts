import { index, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

// One row per chat thread. `clientId` is an anonymous browser id stored in
// localStorage, used to scope each visitor's history.
export const conversations = pgTable(
  'conversations',
  {
    id: text().primaryKey(),
    clientId: text('client_id').notNull(),
    title: text().notNull().default('New chat'),
    // Full UIMessage[] array as produced by @tanstack/ai-react
    messages: jsonb().notNull().default([]),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('conversations_client_updated_idx').on(t.clientId, t.updatedAt)],
)

export type Conversation = typeof conversations.$inferSelect
