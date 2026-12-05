import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import type * as schema from './schema'

// Shared by the Neon HTTP driver (runtime) and PGlite (tests).
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>
