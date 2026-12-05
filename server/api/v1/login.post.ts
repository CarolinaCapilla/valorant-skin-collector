import { createError, defineEventHandler, readValidatedBody } from 'nuxt/server'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { users } from '../../database/schema'

const bodySchema = z.object({
	email: z
		.email('The email field must be a valid email address.')
		.transform((email) => email.toLowerCase()),
	password: z.string('The password field is required.').min(1, 'The password field is required.')
})

export default defineEventHandler(async (event) => {
	const body = await readValidatedBody(event, bodySchema, unprocessable)
	const db = await useDb()

	const [found] = await db.select().from(users).where(eq(users.email, body.email)).limit(1)

	// OAuth-only accounts have no password hash and cannot log in with a password.
	if (!found?.password_hash || !(await verifyPassword(found.password_hash, body.password))) {
		throw createError({ status: 422, message: 'The provided credentials are incorrect.' })
	}

	const user = { id: found.id, name: found.name, email: found.email }
	await replaceUserSession(event, { user })
	return { user }
})
