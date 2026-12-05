import { createError, defineEventHandler, getValidatedQuery } from 'nuxt/server'

// One upstream call an hour per server instance; Vercel's CDN absorbs the rest (Cache-Control below).
const getSkins = defineCachedFunction(
	async () => {
		const res = await $fetch<{ data?: RawSkin[] }>(VALORANT_SKINS_URL, { timeout: 10_000 })
		return transformSkins(res.data ?? [])
	},
	{ name: 'valorant-skins', maxAge: 3600, getKey: () => 'all' }
)

export default defineEventHandler(async (event) => {
	const { page, perPage } = await getValidatedQuery(event, skinsQuerySchema, unprocessable)

	let skins: SkinDto[]
	try {
		skins = await getSkins()
	} catch (error) {
		console.error('Valorant API request failed', error)
		throw createError({ status: 503, message: 'Valorant API unavailable' })
	}

	// Set only on success so the CDN never caches a 503. max-age gives browsers a fresh hour:
	// without it, stale-while-revalidate made every load fire a second, background request per page.
	event.res.headers.set(
		'Cache-Control',
		'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400'
	)
	return paginateSkins(skins, page, perPage)
})
