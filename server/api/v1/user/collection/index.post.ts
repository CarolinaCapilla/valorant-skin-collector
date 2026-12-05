import { defineEventHandler, readValidatedBody, setResponseStatus } from 'nuxt/server'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { userSkins } from '../../../../database/schema'

const bodySchema = z.object({
	skin_uuid: skinUuid,
	favorite_chroma_uuid: chromaUuid
})

export default defineEventHandler(async (event) => {
	const { user } = await requireUserSession(event)
	const body = await readValidatedBody(event, bodySchema, unprocessable)
	const db = await useDb()

	// Only touch the favourite chroma when one is sent, so re-adding keeps the saved one.
	const chroma = body.favorite_chroma_uuid
		? { favorite_chroma_uuid: body.favorite_chroma_uuid }
		: {}

	const [row] = await db
		.insert(userSkins)
		.values({
			user_id: user.id,
			skin_uuid: body.skin_uuid,
			owned: true,
			wishlist: false,
			...chroma
		})
		.onConflictDoUpdate({
			target: [userSkins.user_id, userSkins.skin_uuid],
			set: { owned: true, wishlist: false, updated_at: sql`now()`, ...chroma }
		})
		.returning()

	setResponseStatus(event, 201)
	return row
})
