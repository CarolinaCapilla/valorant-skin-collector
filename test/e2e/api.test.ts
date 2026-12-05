import { fileURLToPath } from 'node:url'
import { fetch, setup } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

// One build for the whole file: a production server whose database is an in-memory PGlite.
await setup({
	rootDir: fileURLToPath(new URL('../..', import.meta.url)),
	server: true,
	browser: false,
	nuxtConfig: {
		alias: {
			'#database-driver': fileURLToPath(new URL('../support/pglite-database', import.meta.url))
		}
	},
	env: {
		NUXT_APP_SECRET: 'e2e-only-secret-that-is-at-least-32-characters'
	}
})

interface ApiResult {
	status: number
	body: Record<string, unknown>
	cookie?: string
}

async function api(
	path: string,
	options: { method?: string; body?: unknown; cookie?: string } = {}
): Promise<ApiResult> {
	const headers: Record<string, string> = { accept: 'application/json' }
	if (options.body !== undefined) headers['content-type'] = 'application/json'
	if (options.cookie) headers.cookie = options.cookie

	const res = await fetch(path, {
		method: options.method ?? 'GET',
		headers,
		body: options.body === undefined ? undefined : JSON.stringify(options.body)
	})
	const sessionCookie = res.headers
		.getSetCookie()
		.find((c) => c.startsWith('nuxt-auth-session='))
		?.split(';')[0]
	const text = await res.text()
	return { status: res.status, body: text ? JSON.parse(text) : {}, cookie: sessionCookie }
}

let emailCounter = 0
async function registerUser(email = `player${++emailCounter}@example.com`) {
	const res = await api('/api/v1/register', {
		method: 'POST',
		body: { name: 'Player', email, password: 'password123', password_confirmation: 'password123' }
	})
	expect(res.status).toBe(201)
	expect(res.cookie).toBeTruthy()
	return { cookie: res.cookie!, user: res.body.user as { id: number; email: string } }
}

describe('register', () => {
	it('stores the email lowercased and returns a session cookie', async () => {
		const res = await api('/api/v1/register', {
			method: 'POST',
			body: {
				name: 'Mixed Case',
				email: 'Mixed.Case@Example.com',
				password: 'password123',
				password_confirmation: 'password123'
			}
		})

		expect(res.status).toBe(201)
		expect(res.body.user).toMatchObject({ name: 'Mixed Case', email: 'mixed.case@example.com' })
		expect(res.cookie).toMatch(/^nuxt-auth-session=.+/)

		const session = await api('/api/_auth/session', { cookie: res.cookie })
		expect(session.body.user).toMatchObject({ email: 'mixed.case@example.com' })
	})

	it('rejects Foo@x.com after foo@x.com with 422', async () => {
		await registerUser('foo@x.com')

		const res = await api('/api/v1/register', {
			method: 'POST',
			body: {
				name: 'Foo',
				email: 'Foo@x.com',
				password: 'password123',
				password_confirmation: 'password123'
			}
		})

		expect(res.status).toBe(422)
		expect(res.body.message).toBe('The email has already been taken.')
	})

	it('answers invalid input with 422 and a message the pages can show', async () => {
		const res = await api('/api/v1/register', {
			method: 'POST',
			body: {
				name: 'Short',
				email: 'short@example.com',
				password: 'short',
				password_confirmation: 'short'
			}
		})

		expect(res.status).toBe(422)
		expect(res.body.message).toBe('The password field must be at least 8 characters.')
	})
})

describe('login', () => {
	it('rejects a wrong password with 422', async () => {
		await registerUser('login@example.com')

		const res = await api('/api/v1/login', {
			method: 'POST',
			body: { email: 'login@example.com', password: 'wrong-password' }
		})

		expect(res.status).toBe(422)
		expect(res.body.message).toBe('The provided credentials are incorrect.')
		expect(res.cookie).toBeUndefined()
	})

	it('logs in with the right password, whatever the email case', async () => {
		await registerUser('right@example.com')

		const res = await api('/api/v1/login', {
			method: 'POST',
			body: { email: 'Right@Example.com', password: 'password123' }
		})

		expect(res.status).toBe(200)
		expect(res.body.user).toMatchObject({ email: 'right@example.com' })
		const session = await api('/api/_auth/session', { cookie: res.cookie })
		expect(session.body.user).toMatchObject({ email: 'right@example.com' })
	})
})

describe('user routes without a session', () => {
	const routes: Array<[string, string]> = [
		['GET', '/api/v1/user/collection'],
		['POST', '/api/v1/user/collection'],
		['DELETE', '/api/v1/user/collection/skin?skin_uuid=a'],
		['PATCH', '/api/v1/user/collection/favorite-chroma'],
		['POST', '/api/v1/user/wishlist'],
		['DELETE', '/api/v1/user/wishlist/skin?skin_uuid=a']
	]

	it.each(routes)('%s %s returns 401', async (method, path) => {
		const res = await api(path, { method, body: method === 'GET' ? undefined : { skin_uuid: 'a' } })
		expect(res.status).toBe(401)
	})
})

describe('collection and wishlist', () => {
	it('stores a wishlisted skin as not owned and keeps it out of ?owned=1', async () => {
		const { cookie } = await registerUser()

		const added = await api('/api/v1/user/wishlist', {
			method: 'POST',
			cookie,
			body: { skin_uuid: 'wish-skin' }
		})
		expect(added.status).toBe(201)
		expect(added.body).toMatchObject({ skin_uuid: 'wish-skin', owned: false, wishlist: true })

		const owned = await api('/api/v1/user/collection?owned=1', { cookie })
		expect(owned.body.data).toEqual([])

		const wishlist = await api('/api/v1/user/collection?wishlist=1', { cookie })
		expect(wishlist.body.data).toMatchObject([{ skin_uuid: 'wish-skin' }])
	})

	it('keeps the saved favourite chroma when a skin is re-added without one', async () => {
		const { cookie } = await registerUser()

		await api('/api/v1/user/collection', {
			method: 'POST',
			cookie,
			body: { skin_uuid: 'skin-a', owned: true, favorite_chroma_uuid: 'chroma-1' }
		})
		const again = await api('/api/v1/user/collection', {
			method: 'POST',
			cookie,
			body: { skin_uuid: 'skin-a', owned: true }
		})

		expect(again.status).toBe(201)
		expect(again.body).toMatchObject({ owned: true, favorite_chroma_uuid: 'chroma-1' })
	})

	it('moves a wishlisted skin into the collection when it is added', async () => {
		const { cookie } = await registerUser()

		await api('/api/v1/user/wishlist', {
			method: 'POST',
			cookie,
			body: { skin_uuid: 'skin-w', favorite_chroma_uuid: 'chroma-w' }
		})
		const added = await api('/api/v1/user/collection', {
			method: 'POST',
			cookie,
			body: { skin_uuid: 'skin-w' }
		})

		expect(added.body).toMatchObject({
			owned: true,
			wishlist: false,
			favorite_chroma_uuid: 'chroma-w'
		})
		const wishlist = await api('/api/v1/user/collection?wishlist=1', { cookie })
		expect(wishlist.body.data).toEqual([])
	})

	it('returns 404 when setting a favourite chroma for a skin not in the collection', async () => {
		const { cookie } = await registerUser()

		const res = await api('/api/v1/user/collection/favorite-chroma', {
			method: 'PATCH',
			cookie,
			body: { skin_uuid: 'missing', favorite_chroma_uuid: 'chroma-1' }
		})

		expect(res.status).toBe(404)
		expect(res.body.message).toBe('Skin not found in collection')
	})

	it('updates the favourite chroma of an owned skin', async () => {
		const { cookie } = await registerUser()
		await api('/api/v1/user/collection', { method: 'POST', cookie, body: { skin_uuid: 'skin-f' } })

		const res = await api('/api/v1/user/collection/favorite-chroma', {
			method: 'PATCH',
			cookie,
			body: { skin_uuid: 'skin-f', favorite_chroma_uuid: 'chroma-9' }
		})

		expect(res.status).toBe(200)
		expect(res.body).toMatchObject({ skin_uuid: 'skin-f', favorite_chroma_uuid: 'chroma-9' })
	})

	it('needs a skin_uuid to delete', async () => {
		const { cookie } = await registerUser()

		const res = await api('/api/v1/user/collection/skin', { method: 'DELETE', cookie })

		expect(res.status).toBe(400)
		expect(res.body.message).toBe('skin_uuid is required')
	})

	it('deletes by skin_uuid from the query or the body', async () => {
		const { cookie } = await registerUser()
		await api('/api/v1/user/collection', { method: 'POST', cookie, body: { skin_uuid: 'q' } })
		await api('/api/v1/user/collection', { method: 'POST', cookie, body: { skin_uuid: 'b' } })

		const byQuery = await api('/api/v1/user/collection/skin?skin_uuid=q', {
			method: 'DELETE',
			cookie
		})
		const byBody = await api('/api/v1/user/collection/skin', {
			method: 'DELETE',
			cookie,
			body: { skin_uuid: 'b' }
		})

		expect(byQuery.body).toEqual({ message: 'Deleted', count: 1 })
		expect(byBody.body).toEqual({ message: 'Deleted', count: 1 })
	})
})

describe('isolation between users', () => {
	it("stops user A from reading, deleting or changing user B's rows", async () => {
		const a = await registerUser()
		const b = await registerUser()
		await api('/api/v1/user/collection', {
			method: 'POST',
			cookie: b.cookie,
			body: { skin_uuid: 'shared-skin', favorite_chroma_uuid: 'b-chroma' }
		})
		await api('/api/v1/user/wishlist', {
			method: 'POST',
			cookie: b.cookie,
			body: { skin_uuid: 'b-wish' }
		})

		const list = await api('/api/v1/user/collection', { cookie: a.cookie })
		expect(list.body.data).toEqual([])

		const deleted = await api('/api/v1/user/collection/skin?skin_uuid=shared-skin', {
			method: 'DELETE',
			cookie: a.cookie
		})
		expect(deleted.body).toEqual({ message: 'Deleted', count: 0 })

		const patched = await api('/api/v1/user/collection/favorite-chroma', {
			method: 'PATCH',
			cookie: a.cookie,
			body: { skin_uuid: 'shared-skin', favorite_chroma_uuid: 'a-chroma' }
		})
		expect(patched.status).toBe(404)

		const unwished = await api('/api/v1/user/wishlist/skin?skin_uuid=b-wish', {
			method: 'DELETE',
			cookie: a.cookie
		})
		expect(unwished.body).toEqual({ message: 'Removed from wishlist', updated: 0 })

		const bRows = await api('/api/v1/user/collection', { cookie: b.cookie })
		expect(bRows.body.data).toMatchObject([
			{ skin_uuid: 'b-wish', wishlist: true },
			{ skin_uuid: 'shared-skin', owned: true, favorite_chroma_uuid: 'b-chroma' }
		])
	})
})
