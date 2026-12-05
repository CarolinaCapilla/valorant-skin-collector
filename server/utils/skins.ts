import { z } from 'zod'

export const VALORANT_SKINS_URL = 'https://valorant-api.com/v1/weapons/skins'
export const MAX_PER_PAGE = 500

// Raw item from valorant-api.com /v1/weapons/skins (only the fields we read).
export interface RawSkin {
	uuid?: string | null
	displayName?: string | null
	displayIcon?: string | null
	weaponUuid?: string | null
	themeUuid?: string | null
	contentTierUuid?: string | null
	levels?: Array<{
		uuid?: string | null
		displayName?: string | null
		displayIcon?: string | null
		streamedVideo?: string | null
		levelItem?: string | null
	}> | null
	chromas?: Array<{
		uuid?: string | null
		displayName?: string | null
		displayIcon?: string | null
		fullRender?: string | null
		swatch?: string | null
		streamedVideo?: string | null
	}> | null
}

// The shape /api/v1/skins has always returned (the catalog store's BackendSkin).
export interface SkinDto {
	uuid: string
	name: string
	image_url: string
	weapon: string
	collection: string
	tier: { uuid: string } | null
	tier_id: string
	levels: Array<{
		uuid: string | null
		displayName: string | null
		displayIcon: string | null
		streamedVideo: string | null
		levelItem: string | null
	}>
	chromas: Array<{
		uuid: string | null
		displayName: string | null
		displayIcon: string | null
		fullRender: string | null
		swatch: string | null
		streamedVideo: string | null
	}>
}

// Port of ValorantService::fetchAll: drop "Standard" skins, map to the API shape.
export function transformSkins(raw: RawSkin[]): SkinDto[] {
	return raw
		.filter((skin) => !(skin.displayName ?? '').toLowerCase().includes('standard'))
		.map((skin) => {
			const tierId = skin.contentTierUuid ?? ''
			return {
				uuid: skin.uuid ?? '',
				name: skin.displayName ?? 'Unknown',
				image_url: skin.displayIcon ?? skin.levels?.[0]?.displayIcon ?? '',
				weapon: skin.weaponUuid ?? '',
				collection: skin.themeUuid ?? '',
				tier: tierId ? { uuid: tierId } : null,
				tier_id: tierId,
				levels: (skin.levels ?? []).map((lv) => ({
					uuid: lv.uuid ?? null,
					displayName: lv.displayName ?? null,
					displayIcon: lv.displayIcon ?? null,
					streamedVideo: lv.streamedVideo ?? null,
					levelItem: lv.levelItem ?? null
				})),
				chromas: (skin.chromas ?? []).map((ch) => ({
					uuid: ch.uuid ?? null,
					displayName: ch.displayName ?? null,
					displayIcon: ch.displayIcon ?? null,
					fullRender: ch.fullRender ?? null,
					swatch: ch.swatch ?? null,
					streamedVideo: ch.streamedVideo ?? null
				}))
			}
		})
}

export const skinsQuerySchema = z.object({
	page: z.coerce.number().int().min(1, 'The page must be at least 1.').default(1),
	// Capped so a response never nears Vercel's 4.5 MB body limit.
	perPage: z.coerce
		.number()
		.int()
		.min(1, 'The per page value must be at least 1.')
		.default(300)
		.transform((n) => Math.min(n, MAX_PER_PAGE))
})

export function paginateSkins(skins: SkinDto[], page: number, perPage: number) {
	const start = (page - 1) * perPage
	return {
		data: skins.slice(start, start + perPage),
		meta: {
			total: skins.length,
			page,
			perPage,
			totalPages: Math.ceil(skins.length / perPage)
		}
	}
}
