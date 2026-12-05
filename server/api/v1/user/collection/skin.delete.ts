import { defineEventHandler } from 'nuxt/server'
import { and, eq } from 'drizzle-orm'
import { userSkins } from '../../../../database/schema'

export default defineEventHandler(async (event) => {
	const { user } = await requireUserSession(event)
	const skin = await readSkinUuid(event)
	const db = await useDb()

	const deleted = await db
		.delete(userSkins)
		.where(and(eq(userSkins.user_id, user.id), eq(userSkins.skin_uuid, skin)))
		.returning({ id: userSkins.id })

	return { message: 'Deleted', count: deleted.length }
})
