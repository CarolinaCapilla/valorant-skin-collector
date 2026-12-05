import type { NuxtErrorDetails } from 'nuxt/server'

// Options for readValidatedBody / getValidatedQuery: answer invalid input the way Laravel did,
// a 422 whose message is the first problem found (the pages show `error.data.message`).
export const unprocessable = {
	onError: ({ issues }: { issues: ReadonlyArray<{ message: string }> }): NuxtErrorDetails => ({
		status: 422,
		message: issues[0]?.message ?? 'The given data was invalid.'
	})
}
