import { createError, getValidatedQuery, readValidatedBody } from 'nuxt/server'
import type { RequestEvent } from 'nuxt/server'
import { z } from 'zod'
import { unprocessable } from './validation'

export const skinUuid = z
	.string('The skin uuid field is required.')
	.trim()
	.min(1, 'The skin uuid field is required.')
	.max(255, 'The skin uuid field must not be greater than 255 characters.')

// Optional favourite chroma: null, an empty string or a missing field all mean "not sent".
export const chromaUuid = z
	.string('The favorite chroma uuid field must be a string.')
	.trim()
	.max(255, 'The favorite chroma uuid field must not be greater than 255 characters.')
	.nullish()
	.transform((value) => value || undefined)

const optionalSkinUuid = z.object({ skin_uuid: skinUuid.optional() })

// DELETE routes accept `skin_uuid` in the query string or the body, as Laravel did.
export async function readSkinUuid(event: RequestEvent): Promise<string> {
	const query = await getValidatedQuery(event, optionalSkinUuid, unprocessable)
	if (query.skin_uuid) {
		return query.skin_uuid
	}
	const body = await readValidatedBody(event, optionalSkinUuid.optional(), unprocessable)
	if (body?.skin_uuid) {
		return body.skin_uuid
	}
	throw createError({ status: 400, message: 'skin_uuid is required' })
}
