import { sendRedirect } from 'nuxt/server'

interface GitHubEmail {
	email: string
	primary: boolean
	verified: boolean
}

// The handler only reports `email_verified` when it had to look up the primary email itself. When the
// profile shows a public email, ask GitHub whether that address is verified. The token is used for this
// one call and never stored.
async function isGitHubEmailVerified(accessToken: string, email: string): Promise<boolean> {
	const emails = await $fetch<GitHubEmail[]>('https://api.github.com/user/emails', {
		headers: {
			'User-Agent': 'valorant-skin-collector',
			Authorization: `token ${accessToken}`
		}
	})
	return emails.some((e) => e.verified && e.email.toLowerCase() === email.toLowerCase())
}

export default defineOAuthGitHubEventHandler({
	config: {
		// GitHub hides private emails otherwise.
		emailRequired: true
	},
	async onSuccess(event, { user, tokens }) {
		try {
			const emailVerified =
				user.email_verified ??
				(user.email ? await isGitHubEmailVerified(tokens.access_token, user.email) : false)
			const db = await useDb()
			const account = await findOrLinkOAuthUser(db, 'github', {
				id: String(user.id),
				email: user.email,
				emailVerified,
				name: user.name || user.login || 'User'
			})
			await replaceUserSession(event, { user: account })
			return sendRedirect(event, '/')
		} catch (error) {
			console.error('GitHub login failed', error)
			return sendRedirect(event, '/auth/login?error=authentication_failed')
		}
	},
	onError(event, error) {
		console.error('GitHub OAuth error', error)
		return sendRedirect(event, '/auth/login?error=authentication_failed')
	}
})
