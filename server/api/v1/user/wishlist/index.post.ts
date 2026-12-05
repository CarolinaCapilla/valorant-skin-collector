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

	const chroma = body.favorite_chroma_uuid
		? { favorite_chroma_uuid: body.favorite_chroma_uuid }
		: {}

	// A new row is explicitly not owned: Laravel let the column default (true) apply, which put
	// wishlisted skins in the collection.
	const [row] = await db
		.insert(userSkins)
		.values({
			user_id: user.id,
			skin_uuid: body.skin_uuid,
			owned: false,
			wishlist: true,
			...chroma
		})
		.onConflictDoUpdate({
			target: [userSkins.user_id, userSkins.skin_uuid],
			set: { wishlist: true, updated_at: sql`now()`, ...chroma }
		})
		.returning()

	setResponseStatus(event, 201)
	return row
})
