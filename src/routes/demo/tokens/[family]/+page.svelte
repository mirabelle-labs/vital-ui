<script lang="ts">
	import { href, t } from '$demo/i18n';
	import { Link, SectionHeader, Text } from '$lib';
	import { Seo, TokenTable, breadcrumbList, createCopyFeedback, tokenFamilies } from '$demo';
	import { tokenTotal } from '$demo';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	const copier = createCopyFeedback();
	let count = $derived(tokenTotal(data.family));
	let others = $derived(tokenFamilies.filter((family) => family.id !== data.family.id));
</script>

<Seo
	title={t('tokens.svelte5DesignTokens3', { title: t(data.family.title) })}
	description={t('tokens.tokensOfTheVital', {
		count,
		title: t(data.family.title).toLowerCase(),
		blurb: t(data.family.blurb)
	})}
	jsonLd={breadcrumbList([
		{ name: 'Vital UI', path: '/' },
		{ name: t('common.tokens'), path: '/demo/tokens' },
		{ name: t(data.family.title), path: `/demo/tokens/${data.family.id}` }
	])}
/>

<SectionHeader
	as="h1"
	label={t('common.designTokens')}
	title={t('tokens.tokens', { title: t(data.family.title) })}
	description={t('tokens.tokensReadFromThe', { blurb: t(data.family.blurb), count })}
/>

<TokenTable family={data.family} {copier} />

<nav aria-label={t('tokens.otherTokenFamilies')} class="flex flex-col gap-2xs">
	<Text size="sm" color="muted">{t('tokens.moreVitalUiDesign')}</Text>
	<ul class="flex flex-wrap gap-x-md gap-y-2xs">
		{#each others as family (family.id)}
			<li>
				<Link href={href(`/demo/tokens/${family.id}`)}
					>{t('tokens.tokens', { title: t(family.title) })}</Link
				>
			</li>
		{/each}
	</ul>
</nav>
