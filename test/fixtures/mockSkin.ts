import type { Skin, SkinLevel, SkinChroma } from '~/types/skin'

// Mock skin levels
export const mockSkinLevels: SkinLevel[] = [
	{
		uuid: 'level-1-uuid',
		displayName: 'Prime Vandal Level 1',
		displayIcon: 'https://media.valorant-api.com/weaponskinlevels/level1.png',
		streamedVideo: 'https://media.valorant-api.com/weaponskinlevels/level1.mp4',
		levelItem: null
	},
	{
		uuid: 'level-2-uuid',
		displayName: 'Prime Vandal Level 2 (VFX)',
		displayIcon: 'https://media.valorant-api.com/weaponskinlevels/level2.png',
		streamedVideo: 'https://media.valorant-api.com/weaponskinlevels/level2.mp4',
		levelItem: 'VFX'
	}
]

// Mock skin chromas
export const mockSkinChromas: SkinChroma[] = [
	{
		uuid: 'chroma-1-uuid',
		displayName: 'Prime Vandal',
		displayIcon: 'https://media.valorant-api.com/weaponskinchromas/chroma1.png',
		fullRender: 'https://media.valorant-api.com/weaponskinchromas/chroma1-full.png',
		swatch: 'https://media.valorant-api.com/weaponskinchromas/chroma1-swatch.png',
		streamedVideo: 'https://media.valorant-api.com/weaponskinchromas/chroma1.mp4'
	},
	{
		uuid: 'chroma-2-uuid',
		displayName: 'Prime Vandal (Gold)',
		displayIcon: 'https://media.valorant-api.com/weaponskinchromas/chroma2.png',
		fullRender: 'https://media.valorant-api.com/weaponskinchromas/chroma2-full.png',
		swatch: 'https://media.valorant-api.com/weaponskinchromas/chroma2-swatch.png',
		streamedVideo: null
	}
]

// Single mock skin (most common use case)
export const mockSkin: Skin = {
	id: 1,
	uuid: '29a0cfab-485b-f5d5-779a-b59f85e204a8',
	name: 'Prime Vandal',
	image_url: 'https://media.valorant-api.com/weaponskins/prime-vandal.png',
	weapon: 'weapon-vandal-uuid',
	collection: 'prime-collection-uuid',
	tier: {
		name: 'Exclusive',
		image_url: 'https://media.valorant-api.com/contenttiers/exclusive.png'
	},
	tier_id: 'exclusive-tier-uuid',
	levels: mockSkinLevels,
	chromas: mockSkinChromas
}

// Mock skin without tier (for testing null cases)
export const mockSkinWithoutTier: Skin = {
	id: 2,
	uuid: 'standard-skin-uuid',
	name: 'Standard Vandal',
	image_url: 'https://media.valorant-api.com/weaponskins/standard-vandal.png',
	weapon: 'weapon-vandal-uuid',
	collection: 'standard-collection-uuid',
	tier: null,
	tier_id: undefined,
	levels: [],
	chromas: []
}

// Mock skin with minimal data (for testing edge cases)
export const mockMinimalSkin: Skin = {
	id: 3,
	uuid: 'minimal-skin-uuid',
	name: 'Test Skin',
	image_url: '',
	weapon: '',
	collection: '',
	tier: null,
	levels: undefined,
	chromas: undefined
}

// Collection of different skins for list testing
export const mockSkins: Skin[] = [
	mockSkin,
	{
		id: 4,
		uuid: 'reaver-vandal-uuid',
		name: 'Reaver Vandal',
		image_url: 'https://media.valorant-api.com/weaponskins/reaver-vandal.png',
		weapon: 'weapon-vandal-uuid',
		collection: 'reaver-collection-uuid',
		tier: {
			name: 'Premium',
			image_url: 'https://media.valorant-api.com/contenttiers/premium.png'
		},
		tier_id: 'premium-tier-uuid',
		levels: mockSkinLevels,
		chromas: mockSkinChromas
	},
	{
		id: 5,
		uuid: 'phantom-oni-uuid',
		name: 'Oni Phantom',
		image_url: 'https://media.valorant-api.com/weaponskins/oni-phantom.png',
		weapon: 'weapon-phantom-uuid',
		collection: 'oni-collection-uuid',
		tier: {
			name: 'Premium',
			image_url: 'https://media.valorant-api.com/contenttiers/premium.png'
		},
		tier_id: 'premium-tier-uuid',
		levels: [],
		chromas: []
	},
	mockSkinWithoutTier
]

// Helper function to create custom mock skins
export function createMockSkin(overrides: Partial<Skin> = {}): Skin {
	return {
		...mockSkin,
		...overrides
	}
}

// Mock for different weapon types
export const mockWeaponSkins = {
	vandal: mockSkin,
	phantom: {
		id: 6,
		uuid: 'phantom-uuid',
		name: 'Prime Phantom',
		image_url: 'https://media.valorant-api.com/weaponskins/prime-phantom.png',
		weapon: 'weapon-phantom-uuid',
		collection: 'prime-collection-uuid',
		tier: {
			name: 'Exclusive',
			image_url: 'https://media.valorant-api.com/contenttiers/exclusive.png'
		},
		tier_id: 'exclusive-tier-uuid',
		levels: mockSkinLevels,
		chromas: mockSkinChromas
	} as Skin,
	knife: {
		id: 7,
		uuid: 'knife-uuid',
		name: 'Prime Karambit',
		image_url: 'https://media.valorant-api.com/weaponskins/prime-karambit.png',
		weapon: 'weapon-knife-uuid',
		collection: 'prime-collection-uuid',
		tier: {
			name: 'Ultra Edition',
			image_url: 'https://media.valorant-api.com/contenttiers/ultra.png'
		},
		tier_id: 'ultra-tier-uuid',
		levels: [],
		chromas: []
	} as Skin
}
