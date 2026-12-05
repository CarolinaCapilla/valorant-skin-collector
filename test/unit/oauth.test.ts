import { eq } from 'drizzle-orm'
import { beforeEach, describe, expect, it } from 'vitest'
import { users } from '../../server/database/schema'
import type { Database } from '../../server/database/types'
import { findOrLinkOAuthUser, OAuthLoginError } from '../../server/utils/oauth'
import { createDatabase } from '../support/pglite-database'

let db: Database

beforeEach(async () => {
	db = await createDatabase()
})

async function insertUser(values: Partial<typeof users.$inferInsert> = {}) {
	const [user] = await db
		.insert(users)
		.values({ name: 'Existing', email: 'player@example.com', password_hash: 'hash', ...values })
		.returning()
	return user!
}

describe('findOrLinkOAuthUser', () => {
	it('matches on provider ID before email', async () => {
		const linked = await insertUser({
			email: 'old@example.com',
			provider_name: 'github',
			provider_id: '42'
		})
		await insertUser({ email: 'new@example.com' })

		const result = await findOrLinkOAuthUser(db, 'github', {
			id: '42',
			email: 'new@example.com',
			emailVerified: true,
			name: 'Player'
		})

		expect(result.id).toBe(linked.id)
		expect(await db.select().from(users)).toHaveLength(2)
	})

	it('links to the existing account when the provider verified the email', async () => {
		const existing = await insertUser()

		const result = await findOrLinkOAuthUser(db, 'google', {
			id: 'google-sub',
			email: 'Player@Example.com',
			emailVerified: true,
			name: 'Player'
		})

		expect(result).toEqual({ id: existing.id, name: 'Existing', email: 'player@example.com' })
		const [row] = await db.select().from(users).where(eq(users.id, existing.id))
		expect(row).toMatchObject({
			provider_name: 'google',
			provider_id: 'google-sub',
			password_hash: 'hash'
		})
	})

	it('refuses to link an unverified email that belongs to an existing account', async () => {
		const existing = await insertUser()

		await expect(
			findOrLinkOAuthUser(db, 'github', {
				id: '99',
				email: 'player@example.com',
				emailVerified: false,
				name: 'Attacker'
			})
		).rejects.toBeInstanceOf(OAuthLoginError)

		const [row] = await db.select().from(users).where(eq(users.id, existing.id))
		expect(row).toMatchObject({ provider_name: null, provider_id: null })
		expect(await db.select().from(users)).toHaveLength(1)
	})

	it('creates a new OAuth-only user for an unverified email nobody uses', async () => {
		await insertUser()

		const result = await findOrLinkOAuthUser(db, 'github', {
			id: '7',
			email: 'Fresh@Example.com',
			emailVerified: false,
			name: 'Fresh'
		})

		const [row] = await db.select().from(users).where(eq(users.id, result.id))
		expect(row).toMatchObject({
			name: 'Fresh',
			email: 'fresh@example.com',
			password_hash: null,
			provider_name: 'github',
			provider_id: '7'
		})
	})

	it('refuses a profile without an email', async () => {
		await expect(
			findOrLinkOAuthUser(db, 'github', { id: '8', email: null, emailVerified: false, name: 'X' })
		).rejects.toBeInstanceOf(OAuthLoginError)
	})
})
