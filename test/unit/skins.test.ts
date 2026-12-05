import { describe, expect, it } from 'vitest'
import {
	MAX_PER_PAGE,
	paginateSkins,
	skinsQuerySchema,
	transformSkins,
	type RawSkin
} from '../../server/utils/skins'

const raw: RawSkin[] = [
	{
		uuid: 'skin-1',
		displayName: 'Prime Vandal',
		displayIcon: 'https://media/prime.png',
		weaponUuid: 'vandal',
		themeUuid: 'prime',
		contentTierUuid: 'premium',
		levels: [{ uuid: 'lv-1', displayName: 'Level 1', streamedVideo: 'https://media/lv1.mp4' }],
		chromas: [{ uuid: 'ch-1', displayName: 'Prime Vandal', swatch: 'https://media/swatch.png' }]
	},
	{ uuid: 'skin-2', displayName: 'Standard Vandal', weaponUuid: 'vandal' },
	{ uuid: 'skin-3', displayName: 'Random Standard Classic' },
	{
		uuid: 'skin-4',
		displayName: 'Glitchpop Phantom',
		displayIcon: null,
		contentTierUuid: null,
		levels: [{ uuid: 'lv-4', displayIcon: 'https://media/level-icon.png' }]
	}
]

describe('transformSkins', () => {
	it('drops "Standard" skins whatever the case', () => {
		const names = transformSkins(raw).map((s) => s.name)
		expect(names).toEqual(['Prime Vandal', 'Glitchpop Phantom'])
	})

	it('maps fields to the shape the catalog store reads', () => {
		const [prime] = transformSkins(raw)
		expect(prime).toEqual({
			uuid: 'skin-1',
			name: 'Prime Vandal',
			image_url: 'https://media/prime.png',
			weapon: 'vandal',
			collection: 'prime',
			tier: { uuid: 'premium' },
			tier_id: 'premium',
			levels: [
				{
					uuid: 'lv-1',
					displayName: 'Level 1',
					displayIcon: null,
					streamedVideo: 'https://media/lv1.mp4',
					levelItem: null
				}
			],
			chromas: [
				{
					uuid: 'ch-1',
					displayName: 'Prime Vandal',
					displayIcon: null,
					fullRender: null,
					swatch: 'https://media/swatch.png',
					streamedVideo: null
				}
			]
		})
	})

	it('falls back to the first level icon and leaves tier empty without a content tier', () => {
		const glitchpop = transformSkins(raw).find((s) => s.uuid === 'skin-4')
		expect(glitchpop).toMatchObject({
			image_url: 'https://media/level-icon.png',
			weapon: '',
			collection: '',
			tier: null,
			tier_id: '',
			chromas: []
		})
	})
})

describe('skins pagination', () => {
	const many = transformSkins(
		Array.from({ length: 1200 }, (_, i) => ({ uuid: `skin-${i}`, displayName: `Skin ${i}` }))
	)

	it('caps perPage=10000 at 500 items', () => {
		const query = skinsQuerySchema.parse({ perPage: '10000' })
		expect(query.perPage).toBe(MAX_PER_PAGE)

		const result = paginateSkins(many, query.page, query.perPage)
		expect(result.data).toHaveLength(500)
		expect(result.meta).toEqual({ total: 1200, page: 1, perPage: 500, totalPages: 3 })
	})

	it('defaults to page 1 of 300', () => {
		expect(skinsQuerySchema.parse({})).toEqual({ page: 1, perPage: 300 })
	})

	it('returns the last partial page', () => {
		const result = paginateSkins(many, 3, 500)
		expect(result.data).toHaveLength(200)
		expect(result.data[0]?.uuid).toBe('skin-1000')
	})

	it('rejects a page below 1', () => {
		expect(skinsQuerySchema.safeParse({ page: '0' }).success).toBe(false)
	})
})
