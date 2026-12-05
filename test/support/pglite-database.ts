import { resolve } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import * as schema from '../../server/database/schema'
import type { Database } from '../../server/database/types'

// Test driver for the `#database-driver` alias: a fresh in-memory Postgres with the real migrations
// applied. Vitest and the e2e server both run from the project root, so the path is cwd-relative.
export async function createDatabase(): Promise<Database> {
	const db = drizzle({ client: new PGlite(), schema })
	await migrate(db, { migrationsFolder: resolve(process.cwd(), 'server/database/migrations') })
	return db
}
