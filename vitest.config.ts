import { defineVitestProject } from '@nuxt/test-utils/config'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		projects: [
			// Pure server logic, with PGlite where a database is needed.
			{
				test: {
					name: 'unit',
					include: ['test/unit/**/*.test.ts'],
					environment: 'node'
				}
			},
			// API routes against a built server backed by PGlite (see test/e2e/api.test.ts).
			{
				test: {
					name: 'e2e',
					include: ['test/e2e/**/*.test.ts'],
					environment: 'node',
					hookTimeout: 180_000,
					testTimeout: 30_000
				}
			},
			// Vue components in the Nuxt runtime.
			await defineVitestProject({
				test: {
					name: 'nuxt',
					include: ['test/nuxt/**/*.test.ts'],
					environment: 'nuxt',
					environmentOptions: {
						nuxt: {
							domEnvironment: 'happy-dom'
						}
					}
				}
			})
		]
	}
})
