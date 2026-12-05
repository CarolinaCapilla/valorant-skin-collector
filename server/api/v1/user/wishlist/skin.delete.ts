import { defineEventHandler } from 'nuxt/server'
import { and, eq, sql } from 'drizzle-orm'
import { userSkins } from '../../../../database/schema'

export default defineEventHandler(async (event) => {
	const { user } = await requireUserSession(event)
	const skin = await readSkinUuid(event)
	const db = await useDb()

	const updated = await db
		.update(userSkins)
		.set({ wishlist: false, updated_at: sql`now()` })
		.where(and(eq(userSkins.user_id, user.id), eq(userSkins.skin_uuid, skin)))
		.returning({ id: userSkins.id })

	return { message: 'Removed from wishlist', updated: updated.length }
})
