import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { mockSkin } from '@tests/fixtures/mockSkin'
import SkinCard from '@/components/SkinCard.vue'

describe('SkinCard', () => {
	it('renders skin name', async () => {
		const component = await mountSuspended(SkinCard, {
			props: { skin: mockSkin }
		})

		expect(component.text()).toContain('Prime Vandal')
	})
})
