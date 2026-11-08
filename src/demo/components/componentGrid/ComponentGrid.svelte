<script lang="ts">
	import { Card, CardBody, Grid, Heading, Text } from '$lib';
	import { href, t } from '../../i18n';
	import { componentHref, type DemoCategory } from '../../registry';
	import { componentLinkVariants, componentTileVariants } from './variants';

	interface Props {
		category: DemoCategory;
	}

	const { category }: Props = $props();
</script>

<Grid cols={1} colsMd={2} colsLg={3} gap="md">
	{#each category.components as { slug, name, description } (slug)}
		<a href={href(componentHref(category.slug, slug))} class={componentLinkVariants()}>
			<Card class={componentTileVariants()}>
				<CardBody>
					<div class="flex flex-col gap-3xs">
						<Heading level={3} size="sm">{name}</Heading>
						<Text size="sm" color="muted">{t(description)}</Text>
					</div>
				</CardBody>
			</Card>
		</a>
	{/each}
</Grid>
