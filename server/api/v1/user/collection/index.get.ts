import { defineEventHandler, getValidatedQuery } from 'nuxt/server'
import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { userSkins } from '../../../../database/schema'

const querySchema = z.object({
	owned: z.stringbool().optional(),
	wishlist: z.stringbool().optional()
})

export default defineEventHandler(async (event) => {
	const { user } = await requireUserSession(event)
	const query = await getValidatedQuery(event, querySchema, unprocessable)
	const db = await useDb()

	const filters = [eq(userSkins.user_id, user.id)]
	if (query.owned !== undefined) filters.push(eq(userSkins.owned, query.owned))
	if (query.wishlist !== undefined) filters.push(eq(userSkins.wishlist, query.wishlist))

	const rows = await db
		.select()
		.from(userSkins)
		.where(and(...filters))
		.orderBy(desc(userSkins.created_at), desc(userSkins.id))

	return { data: rows }
})
