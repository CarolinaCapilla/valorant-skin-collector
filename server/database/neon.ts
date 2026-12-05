import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'
import type { Database } from './types'

// Default driver, reached through the `#database-driver` alias. Tests swap the alias for PGlite.
export async function createDatabase(): Promise<Database> {
	const url = process.env.DATABASE_URL
	if (!url) {
		throw new Error('DATABASE_URL is not set')
	}
	return drizzle({ client: neon(url), schema })
}
