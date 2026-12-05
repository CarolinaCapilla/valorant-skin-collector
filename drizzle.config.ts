import { defineConfig } from 'drizzle-kit'

// Loads DATABASE_URL from the local .env (the Neon dev branch). A DATABASE_URL already set in the
// shell wins, so `DATABASE_URL=<other branch> npx drizzle-kit migrate` targets that branch instead.
try {
	process.loadEnvFile()
} catch {
	// No .env file: rely on the shell environment.
}

export default defineConfig({
	dialect: 'postgresql',
	schema: './server/database/schema.ts',
	out: './server/database/migrations',
	dbCredentials: {
		url: process.env.DATABASE_URL ?? ''
	}
})
