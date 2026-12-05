import { boolean, integer, pgTable, text, timestamp, unique } from 'drizzle-orm/pg-core'

// Snake_case keys keep the JSON field names the stores already read.
export const users = pgTable(
	'users',
	{
		id: integer().primaryKey().generatedAlwaysAsIdentity(),
		name: text().notNull(),
		email: text().notNull().unique(), // stored lowercased
		password_hash: text(), // null for OAuth-only accounts
		provider_name: text(),
		provider_id: text(),
		created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
		updated_at: timestamp({ withTimezone: true }).notNull().defaultNow()
	},
	(t) => [unique().on(t.provider_name, t.provider_id)]
)

export const userSkins = pgTable(
	'user_skins',
	{
		id: integer().primaryKey().generatedAlwaysAsIdentity(),
		user_id: integer()
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		skin_uuid: text().notNull(),
		owned: boolean().notNull().default(false),
		wishlist: boolean().notNull().default(false),
		favorite_chroma_uuid: text(),
		created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
		updated_at: timestamp({ withTimezone: true }).notNull().defaultNow()
	},
	(t) => [unique().on(t.user_id, t.skin_uuid)]
)

export type UserRow = typeof users.$inferSelect
export type UserSkinRow = typeof userSkins.$inferSelect
