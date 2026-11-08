<script lang="ts">
	import { SectionHeader } from '$lib';
	import { ComponentGrid, Seo, breadcrumbList, categoryMeta } from '$demo';
	import { t } from '$demo/i18n';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	let meta = $derived(categoryMeta(data.category));
</script>

<Seo
	title={meta.title}
	description={meta.description}
	jsonLd={breadcrumbList([
		{ name: 'Vital UI', path: '/' },
		{ name: t('common.components'), path: '/demo' },
		{ name: t(data.category.label), path: `/demo/${data.category.slug}` }
	])}
/>

<SectionHeader as="h1" label={t('docs.category')} title={meta.h1} description={meta.intro} />

<ComponentGrid category={data.category} />
