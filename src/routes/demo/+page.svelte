<script lang="ts">
	import { SectionHeader, Grid, Stat, IconBlock, Icon, Heading, Text, Badge } from '$lib';
	import {
		Seo,
		allComponents,
		breadcrumbList,
		categories,
		ComponentGrid,
		tokenFamilies,
		tokenTotal
	} from '$demo';
	import { href, t } from '$demo/i18n';

	const tokenCount = tokenFamilies.reduce((sum, family) => sum + tokenTotal(family), 0);
</script>

<Seo
	title={t('docs.svelte5ComponentsUi', {
		count: allComponents.length
	})}
	description={t('docs.browseSvelte5Components', {
		count: allComponents.length,
		categories: categories.length
	})}
	jsonLd={breadcrumbList([
		{ name: 'Vital UI', path: '/' },
		{ name: t('common.components'), path: '/demo' }
	])}
/>

<SectionHeader
	as="h1"
	label="Vital UI"
	title={t('docs.svelte5ComponentLibrary')}
	description={t('docs.svelte5RunesTailwind')}
/>

<Grid cols={1} colsMd={3} gap="md">
	<Stat label={t('common.categories')} value={String(categories.length)} />
	<Stat label={t('common.components')} value={String(allComponents.length)} />
	<Stat
		label={t('common.designTokens')}
		value={String(tokenCount)}
		variant="accent"
		href={href('/demo/tokens')}
	/>
</Grid>

{#each categories as category (category.slug)}
	<section class="flex flex-col gap-md" aria-labelledby="category-{category.slug}">
		<a
			href={href(`/demo/${category.slug}`)}
			class="flex items-center gap-xs rounded-surface focus-ring"
		>
			<IconBlock color="primary-soft" shape="rounded">
				<Icon name={category.icon} size="sm" />
			</IconBlock>
			<div class="min-w-0 flex-1 flex flex-col gap-4xs">
				<div class="flex items-center gap-2xs">
					<Heading level={2} size="sm" id="category-{category.slug}">{t(category.label)}</Heading>
					<Badge size="sm">{category.components.length}</Badge>
				</div>
				<Text size="sm" color="muted">{t(category.description)}</Text>
			</div>
		</a>
		<ComponentGrid {category} />
	</section>
{/each}
