import { sendRedirect } from 'nuxt/server'

// Fields we read from Google's userinfo (v3) response.
interface GoogleUser {
	sub: string
	email?: string
	email_verified?: boolean
	name?: string
}

export default defineOAuthGoogleEventHandler({
	async onSuccess(event, { user }: { user: GoogleUser }) {
		try {
			const db = await useDb()
			const account = await findOrLinkOAuthUser(db, 'google', {
				id: user.sub,
				email: user.email,
				emailVerified: user.email_verified === true,
				name: user.name || user.email || 'User'
			})
			await replaceUserSession(event, { user: account })
			return sendRedirect(event, '/')
		} catch (error) {
			console.error('Google login failed', error)
			return sendRedirect(event, '/auth/login?error=authentication_failed')
		}
	},
	onError(event, error) {
		console.error('Google OAuth error', error)
		return sendRedirect(event, '/auth/login?error=authentication_failed')
	}
})
