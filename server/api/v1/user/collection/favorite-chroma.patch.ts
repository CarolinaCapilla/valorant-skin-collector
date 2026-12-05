import { createError, defineEventHandler, readValidatedBody } from 'nuxt/server'
import { and, eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { userSkins } from '../../../../database/schema'

const bodySchema = z.object({
	skin_uuid: skinUuid,
	favorite_chroma_uuid: z
		.string('The favorite chroma uuid field is required.')
		.trim()
		.min(1, 'The favorite chroma uuid field is required.')
		.max(255, 'The favorite chroma uuid field must not be greater than 255 characters.')
})

export default defineEventHandler(async (event) => {
	const { user } = await requireUserSession(event)
	const body = await readValidatedBody(event, bodySchema, unprocessable)
	const db = await useDb()

	const [row] = await db
		.update(userSkins)
		.set({ favorite_chroma_uuid: body.favorite_chroma_uuid, updated_at: sql`now()` })
		.where(and(eq(userSkins.user_id, user.id), eq(userSkins.skin_uuid, body.skin_uuid)))
		.returning()

	if (!row) {
		throw createError({ status: 404, message: 'Skin not found in collection' })
	}
	return row
})
