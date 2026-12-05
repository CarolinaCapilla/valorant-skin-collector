import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
	modules: [
		'@nuxt/ui',
		'@pinia/nuxt',
		'@nuxt/eslint',
		'@hypernym/nuxt-anime',
		'@nuxt/image',
		'@nuxtjs/color-mode',
		'nuxt-auth-utils'
	],
	devtools: {
		enabled: true
	},
	app: {
		head: {
			htmlAttrs: {
				lang: 'en'
			},
			charset: 'utf-8',
			viewport: 'width=device-width, initial-scale=1',
			title: 'Valorant Skin Collector - Browse & Track Your Valorant Skins',
			meta: [
				{
					name: 'description',
					content:
						'Browse and track every Valorant weapon skin with ease. Discover, collect, and wishlist — all for free, all in one place.'
				},
				{
					name: 'keywords',
					content: 'Valorant, skins, weapon skins, collection, tracker, wishlist, gaming'
				}
			],
			link: [{ rel: 'icon', type: 'image/png', href: '/valorant_skin_collector_logo.png' }]
		}
	},
	css: ['@/assets/css/main.css'],

	colorMode: {
		preference: 'dark',
		fallback: 'dark',
		hid: 'nuxt-color-mode-script',
		globalName: '__NUXT_COLOR_MODE__',
		componentName: 'ColorScheme',
		classPrefix: '',
		classSuffix: '',
		storageKey: 'nuxt-color-mode'
	},

	ui: {
		theme: {
			colors: ['primary', 'secondary', 'tertiary', 'info', 'success', 'warning', 'error']
		}
	},
	runtimeConfig: {
		public: {
			backendFetchSize: 500,
			// Site URL for OG images
			siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
		}
	},
	alias: {
		'@tests': fileURLToPath(new URL('./test', import.meta.url)),
		// Database driver for server/utils/db.ts. Tests point it at test/support/pglite-database.ts.
		'#database-driver': fileURLToPath(new URL('./server/database/neon', import.meta.url))
	},
	compatibilityDate: '2025-10-10',
	nitro: {
		// Bundle Pinia into the server build. Left external, Node loads pinia.prod.cjs, which calls
		// require('vue'), and Nuxt ships Vue to the server as ES modules only. Vercel's runtime refuses
		// require() of an ES module, so every server-rendered page failed with ERR_REQUIRE_ESM.
		externals: {
			inline: ['pinia']
		},
		routeRules: {
			// HTML pages - always revalidate for fresh content
			'/': { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } },

			// Static assets - cache for 1 year (immutable after build)
			'/_nuxt/**': { headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },

			// Images and static files - cache for 1 day
			'/images/**': { headers: { 'Cache-Control': 'public, max-age=86400' } },
			'/favicon.ico': { headers: { 'Cache-Control': 'public, max-age=86400' } },
			'/*.png': { headers: { 'Cache-Control': 'public, max-age=86400' } },
			'/*.jpg': { headers: { 'Cache-Control': 'public, max-age=86400' } },
			'/*.svg': { headers: { 'Cache-Control': 'public, max-age=86400' } }
		}
	},
	anime: {
		provide: true
	},
	eslint: {
		config: {
			stylistic: {
				commaDangle: 'never',
				braceStyle: '1tbs'
			}
		}
	}
})
