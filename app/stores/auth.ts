import { defineStore } from 'pinia'
import type { LoginCredentials, RegisterCredentials } from '@/types/auth'

// Thin layer over nuxt-auth-utils' sealed cookie session. The session is read during server
// rendering, so there is no token, no localStorage and no initialisation step.
export const useAuthStore = defineStore('auth', () => {
	const session = useUserSession()

	const user = computed(() => session.user.value)
	const isLoggedIn = computed(() => session.loggedIn.value)
	const loading = ref(false)
	const error = ref<string | null>(null)

	function messageFrom(err: unknown, fallback: string): string {
		const data = err && typeof err === 'object' && 'data' in err ? err.data : undefined
		const message = data && typeof data === 'object' && 'message' in data ? data.message : undefined
		return typeof message === 'string' && message ? message : fallback
	}

	async function submit(path: string, body: object, fallback: string): Promise<void> {
		loading.value = true
		error.value = null
		try {
			await $fetch(path, { method: 'POST', body })
			await session.fetch()
		} catch (err) {
			error.value = messageFrom(err, fallback)
			throw err
		} finally {
			loading.value = false
		}
	}

	function login(credentials: LoginCredentials): Promise<void> {
		return submit('/api/v1/login', credentials, 'Login failed')
	}

	function register(credentials: RegisterCredentials): Promise<void> {
		return submit('/api/v1/register', credentials, 'Registration failed')
	}

	async function logout(): Promise<void> {
		loading.value = true
		try {
			await session.clear()
			error.value = null
		} finally {
			loading.value = false
		}
	}

	function redirectToOAuthProvider(provider: 'github' | 'google'): void {
		window.location.href = `/auth/${provider}`
	}

	return { user, isLoggedIn, loading, error, login, register, logout, redirectToOAuthProvider }
})
