import { createError, defineEventHandler, readValidatedBody, setResponseStatus } from 'nuxt/server'
import { z } from 'zod'
import { users } from '../../database/schema'

const bodySchema = z
	.object({
		name: z
			.string('The name field is required.')
			.trim()
			.min(1, 'The name field is required.')
			.max(255, 'The name field must not be greater than 255 characters.'),
		email: z
			.email('The email field must be a valid email address.')
			.max(255, 'The email field must not be greater than 255 characters.')
			.transform((email) => email.toLowerCase()),
		password: z
			.string('The password field is required.')
			.min(8, 'The password field must be at least 8 characters.'),
		password_confirmation: z.string('The password field confirmation does not match.')
	})
	.refine((body) => body.password === body.password_confirmation, {
		message: 'The password field confirmation does not match.',
		path: ['password_confirmation']
	})

export default defineEventHandler(async (event) => {
	const body = await readValidatedBody(event, bodySchema, unprocessable)
	const db = await useDb()

	const [user] = await db
		.insert(users)
		.values({
			name: body.name,
			email: body.email,
			password_hash: await hashPassword(body.password)
		})
		.onConflictDoNothing({ target: users.email })
		.returning({ id: users.id, name: users.name, email: users.email })

	if (!user) {
		throw createError({ status: 422, message: 'The email has already been taken.' })
	}

	await replaceUserSession(event, { user })
	setResponseStatus(event, 201)
	return { user }
})
