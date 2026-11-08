<script lang="ts">
	import { Seo, allComponents, componentHref } from '$demo';
	import { href, t } from '$demo/i18n';
	import {
		SectionHeader,
		Grid,
		Card,
		CardBody,
		CardFooter,
		IconBlock,
		Icon,
		Heading,
		Text,
		Tag,
		Button,
		Callout,
		FlexRow,
		FlexCol
	} from '$lib';
	import { PAGES } from './pages';

	/** The component page of a family the example names, when the registry has one. */
	function hrefOf(name: string): string | undefined {
		const match = allComponents.find(({ component }) => component.name === name);
		return match ? componentHref(match.category.slug, match.component.slug) : undefined;
	}
</script>

<Seo title={t('pages.svelte5ExamplePages')} description={t('pages.fourFullSvelte5')} />

<SectionHeader
	as="h1"
	label="Vital UI"
	title={t('pages.svelte5ExamplePages2')}
	description={t('pages.completePagesAssembledOnly')}
/>

<Callout color="primary">
	{#snippet icon()}<Icon name="fa-circle-info" size="sm" />{/snippet}
	{t('pages.pagesOpenFullScreen')}
</Callout>

<Grid cols={1} colsMd={2} colsLg={3} gap="md">
	{#each PAGES as entry (entry.slug)}
		<Card class="h-full flex flex-col">
			<CardBody class="flex-1">
				<FlexCol gap="2xs">
					<FlexRow gap="2xs" align="start">
						<IconBlock color="primary-soft" shape="rounded">
							<Icon name={entry.icon} size="sm" />
						</IconBlock>
						<FlexCol gap="none" class="min-w-0 flex-1">
							<Heading level={2} size="sm">{t(entry.title)}</Heading>
							<Text size="xs" color="subtle">{t(entry.tagline)}</Text>
						</FlexCol>
					</FlexRow>
					<Text size="sm" color="muted">{t(entry.description)}</Text>
					<FlexRow gap="3xs" wrap>
						{#each entry.uses as name (name)}
							{@const target = hrefOf(name)}
							{#if target}
								<a href={href(target)} class="rounded-inline focus-ring"
									><Tag size="sm">{name}</Tag></a
								>
							{:else}
								<Tag size="sm">{name}</Tag>
							{/if}
						{/each}
					</FlexRow>
				</FlexCol>
			</CardBody>
			<CardFooter justify="start">
				{#if entry.links}
					{#each entry.links as link, i (link.href)}
						<Button size="sm" variant={i === 0 ? 'primary' : 'outline'} href={href(link.href)}
							>{t(link.label)}</Button
						>
					{/each}
				{:else}
					<Button size="sm" href={href(entry.href)}>
						{t('pages.openPage')}
						<Icon name="fa-arrow-up-right-from-square" size="sm" />
					</Button>
				{/if}
			</CardFooter>
		</Card>
	{/each}
</Grid>
