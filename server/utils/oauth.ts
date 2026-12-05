import { and, eq, sql } from 'drizzle-orm'
import { users } from '../database/schema'
import type { Database } from '../database/types'

export type OAuthProvider = 'google' | 'github'

export interface OAuthProfile {
	id: string
	email: string | null | undefined
	// True only when the provider says it checked the address (Google email_verified, GitHub verified).
	emailVerified: boolean
	name: string
}

export interface SessionUser {
	id: number
	name: string
	email: string
}

export class OAuthLoginError extends Error {}

const sessionColumns = { id: users.id, name: users.name, email: users.email }

// Match on the provider ID first; else link to the account with the same email, but only when the
// provider verified that email (an unverified match could hand over someone else's account); else
// create an OAuth-only account.
export async function findOrLinkOAuthUser(
	db: Database,
	provider: OAuthProvider,
	profile: OAuthProfile
): Promise<SessionUser> {
	const [byProvider] = await db
		.select(sessionColumns)
		.from(users)
		.where(and(eq(users.provider_name, provider), eq(users.provider_id, profile.id)))
		.limit(1)
	if (byProvider) {
		return byProvider
	}

	const email = profile.email?.trim().toLowerCase()
	if (!email) {
		throw new OAuthLoginError(`${provider} returned no email address`)
	}

	const [byEmail] = await db
		.select(sessionColumns)
		.from(users)
		.where(eq(users.email, email))
		.limit(1)
	if (byEmail) {
		if (!profile.emailVerified) {
			throw new OAuthLoginError(
				`${provider} email is not verified and belongs to an existing account`
			)
		}
		await db
			.update(users)
			.set({ provider_name: provider, provider_id: profile.id, updated_at: sql`now()` })
			.where(eq(users.id, byEmail.id))
		return byEmail
	}

	const [created] = await db
		.insert(users)
		.values({
			name: profile.name,
			email,
			password_hash: null,
			provider_name: provider,
			provider_id: profile.id
		})
		.returning(sessionColumns)
	if (!created) {
		throw new OAuthLoginError('Could not create the account')
	}
	return created
}
