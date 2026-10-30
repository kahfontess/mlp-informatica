import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
export const leads = sqliteTable('leads', {
  id: text('id').primaryKey(),
  submissionId: text('submission_id').notNull().unique(),
  protocol: text('protocol').notNull(),
  createdAt: text('created_at').notNull(),
  payload: text('payload').notNull(),
});
