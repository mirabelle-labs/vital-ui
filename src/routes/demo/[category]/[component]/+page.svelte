<script lang="ts">
	import { SectionHeader, Badge, Skeleton, Alert, FlexCol } from '$lib';
	import { ComponentDocs, Seo, breadcrumbList, demoLoader } from '$demo';
	import { PAGES } from '../../pages/pages';
	import { t } from '$demo/i18n';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	let demo = $derived(demoLoader(data.category.slug, data.component.name)?.());
	let pages = $derived(
		PAGES.filter((entry) => entry.uses.includes(data.component.name)).map((entry) => ({
			title: entry.title,
			href: entry.href
		}))
	);
</script>

<Seo
	title={data.meta.title}
	description={data.meta.description}
	jsonLd={breadcrumbList([
		{ name: 'Vital UI', path: '/' },
		{ name: t('common.components'), path: '/demo' },
		{ name: t(data.category.label), path: `/demo/${data.category.slug}` },
		{ name: data.component.name, path: `/demo/${data.category.slug}/${data.component.slug}` }
	])}
/>

<SectionHeader as="h1" title={data.meta.h1} description={t(data.component.description)}>
	{#snippet actions()}
		<Badge color="primary">{t(data.category.label)}</Badge>
	{/snippet}
</SectionHeader>

{#if demo}
	{#await demo}
		<FlexCol gap="md">
			<Skeleton shape="rect" class="h-64" />
			<Skeleton shape="rect" class="h-32" />
		</FlexCol>
	{:then module}
		{@const Demo = module.default}
		<Demo />
	{:catch err}
		<Alert color="danger" title={t('docs.demoFailedToLoad')}
			>{err instanceof Error ? err.message : String(err)}</Alert
		>
	{/await}
{/if}

{#if data.doc}
	<ComponentDocs
		category={data.category}
		component={data.component}
		doc={data.doc}
		related={data.related}
		{pages}
	/>
{/if}
