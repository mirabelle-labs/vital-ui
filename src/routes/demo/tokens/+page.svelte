<script lang="ts">
	import { href, t } from '$demo/i18n';
	import { Icon, Link, SearchInput, SectionHeader, Tab, TabList, Tabs, Text } from '$lib';
	import {
		Seo,
		TokenTable,
		createCopyFeedback,
		narrowFamily,
		tokenFamilies,
		tokenTotal
	} from '$demo';

	const copier = createCopyFeedback();

	let query = $state('');
	let activeId = $state(tokenFamilies[0]?.id ?? '');

	// Narrowed once, read by the tabs and by the table: the counts say where the matches are.
	let narrowed = $derived(tokenFamilies.map((family) => narrowFamily(family, query)));
	let shown = $derived(narrowed.find((family) => family.id === activeId));
	const totalTokens = tokenFamilies.reduce((sum, family) => sum + tokenTotal(family), 0);
	let matches = $derived(narrowed.reduce((sum, family) => sum + tokenTotal(family), 0));
</script>

<Seo
	title={t('tokens.svelte5DesignTokens')}
	description={t('tokens.allDesignTokensOf', { totalTokens })}
/>

<SectionHeader
	as="h1"
	label={t('common.designSystem')}
	title={t('tokens.svelte5DesignTokens2')}
	description={t('tokens.tokensReadFromSrc', {
		matches
	})}
>
	{#snippet actions()}
		<div class="w-72 max-w-full">
			<SearchInput bind:value={query} placeholder={t('tokens.dangerHoverPrimary')} size="sm" />
		</div>
	{/snippet}
</SectionHeader>

<nav aria-label={t('tokens.tokenFamilies')} class="flex flex-wrap gap-x-md gap-y-2xs">
	{#each tokenFamilies as family (family.id)}
		<Link href={href(`/demo/tokens/${family.id}`)}
			>{t('tokens.tokens', { title: t(family.title) })}</Link
		>
	{/each}
</nav>

<!-- Sticks under the demo header, so the tabs stay within reach down a long scale. -->
<div class="sticky top-16 z-raised -mx-md px-md lg:-mx-xl lg:px-xl bg-page border-b border-line">
	<Tabs bind:value={activeId}>
		<TabList>
			{#each narrowed as family (family.id)}
				<Tab value={family.id}>
					{t(family.title)}
					<span class="ms-3xs text-2xs text-fg-subtle">{tokenTotal(family)}</span>
				</Tab>
			{/each}
		</TabList>
	</Tabs>
</div>

{#if shown && shown.sections.length > 0}
	<TokenTable family={shown} {copier} />
{:else}
	<div class="flex items-center gap-2xs text-fg-subtle">
		<Icon name="fa-magnifying-glass" size="sm" />
		<Text size="sm" color="subtle">{t('tokens.noTokenMatchesIn')}</Text>
	</div>
{/if}
