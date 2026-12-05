<template>
	<UApp :toaster="toaster" class="min-h-screen font-sans">
		<NuxtLayout>
			<NuxtPage />
		</NuxtLayout>
	</UApp>
</template>

<script setup lang="ts">
const toaster = { position: 'top-right' as const }
const config = useRuntimeConfig()

// SEO meta tags for social media sharing
const siteUrl = config.public.siteUrl
const ogImageUrl = `${siteUrl}/valorant_skin_collector_main.png`

// Use useSeoMeta for proper Open Graph support
useSeoMeta({
	title: 'Valorant Skin Collector - Browse & Track Your Valorant Skins',
	description:
		'Browse and track every Valorant weapon skin with ease. Discover, collect, and wishlist — all for free, all in one place.',
	ogType: 'website',
	ogUrl: siteUrl,
	ogTitle: 'Valorant Skin Collector',
	ogDescription:
		'Browse and track every Valorant weapon skin with ease. Discover, collect, and wishlist — all for free, all in one place.',
	ogImage: ogImageUrl,
	ogImageSecureUrl: ogImageUrl,
	ogImageType: 'image/png',
	ogImageWidth: 2614,
	ogImageHeight: 1398,
	ogImageAlt: 'Valorant Skin Collector Preview',
	ogSiteName: 'Valorant Skin Collector',
	twitterCard: 'summary_large_image',
	twitterTitle: 'Valorant Skin Collector',
	twitterDescription:
		'Browse and track every Valorant weapon skin with ease. Discover, collect, and wishlist — all for free, all in one place.',
	twitterImage: ogImageUrl,
	twitterImageAlt: 'Valorant Skin Collector Preview'
})
</script>
