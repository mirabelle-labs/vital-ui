<script lang="ts">
	import { page } from '$app/state';
	import { SITE, absoluteUrl, clampDescription } from './site';
	import { alternates, localeFromPath, localizedPath, stripLocale } from '../i18n/locales';
	import { serializeJsonLd, type JsonLd } from './jsonLd';

	interface Props {
		title: string;
		description: string;
		/** Canonical path; defaults to the current pathname, without the query string. */
		path?: string;
		/** Absolute path of the share image on this site. */
		image?: string;
		imageAlt?: string;
		type?: 'website' | 'article';
		/** Keeps the page out of search results; its links are still followed unless `nofollow`. */
		noindex?: boolean;
		nofollow?: boolean;
		jsonLd?: JsonLd | JsonLd[];
	}

	const {
		title,
		description,
		path,
		image = SITE.image,
		imageAlt = SITE.imageAlt,
		type = 'website',
		noindex = false,
		nofollow = false,
		jsonLd
	}: Props = $props();

	// A literal closing tag would end this script block.
	const CLOSE = '</script' + '>';

	let summary = $derived(clampDescription(description));
	let locale = $derived(localeFromPath(page.url.pathname));
	// `path` is the English route; the canonical is that route in the reader's language.
	let route = $derived(stripLocale(path ?? page.url.pathname));
	let canonical = $derived(absoluteUrl(localizedPath(route, locale)));
	let versions = $derived(alternates(route));
	let robots = $derived(
		[
			noindex ? 'noindex' : 'index',
			nofollow ? 'nofollow' : 'follow',
			noindex ? '' : 'max-image-preview:large'
		]
			.filter(Boolean)
			.join(', ')
	);
	let imageUrl = $derived(absoluteUrl(image));
	let structuredTag = $derived(
		jsonLd ? `<script type="application/ld+json">${serializeJsonLd(jsonLd)}${CLOSE}` : ''
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={summary} />
	<link rel="canonical" href={canonical} />
	<meta name="robots" content={robots} />

	<meta property="og:site_name" content={SITE.name} />
	<meta property="og:locale" content={SITE.locales[locale]} />
	{#each versions as version (version.locale)}
		<link rel="alternate" hreflang={version.locale} href={absoluteUrl(version.path)} />
		{#if version.locale !== locale}
			<meta property="og:locale:alternate" content={SITE.locales[version.locale]} />
		{/if}
	{/each}
	{#if versions.length > 0}
		<link rel="alternate" hreflang="x-default" href={absoluteUrl(localizedPath(route, 'en'))} />
	{/if}
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={summary} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={imageAlt} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={summary} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />

	{#if structuredTag}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- serializeJsonLd escapes `<` -->
		{@html structuredTag}
	{/if}
</svelte:head>
