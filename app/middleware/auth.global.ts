// The deleted api.ts plugin sent logged-out visitors of these pages to the login page (on the 401).
// The session is known before rendering now, so redirect up front.
const memberOnlyPaths = ['/collection', '/wishlist']

export default defineNuxtRouteMiddleware((to) => {
	const { loggedIn } = useUserSession()
	if (!loggedIn.value && memberOnlyPaths.includes(to.path)) {
		return navigateTo('/auth/login')
	}
})
