import { createDatabase } from '#database-driver'
import type { Database } from '../database/types'

export type { Database }

let database: Promise<Database> | undefined

// Neon HTTP normally; PGlite (in-memory Postgres) in tests, which point `#database-driver` at it.
export function useDb(): Promise<Database> {
	database ??= createDatabase().catch((error: unknown) => {
		database = undefined
		throw error
	})
	return database
}
