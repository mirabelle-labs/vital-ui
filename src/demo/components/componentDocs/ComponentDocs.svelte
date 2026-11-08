<script lang="ts">
	import { Badge, Card, CardBody, Code, Heading, Link, Table, TableContainer, Td } from '$lib';
	import { Text, Th, Tr } from '$lib';
	import { cn } from '$lib/utils/cn';
	import type { ComponentDoc } from '../../docs';
	import { CodePreview } from '../codePreview';
	import { componentHref, type DemoCategory, type DemoComponent } from '../../registry';
	import { HELPER_ANCHORS, HELPERS_FOR, displayName } from '../../seo';
	import { href, t } from '../../i18n';
	import { componentDocsAsideVariants, componentDocsLinksVariants } from './variants';
	import { componentDocsMainVariants, componentDocsSectionVariants } from './variants';
	import { componentDocsTypeVariants, componentDocsVariants } from './variants';

	interface Props {
		category: DemoCategory;
		component: DemoComponent;
		doc: ComponentDoc;
		related: DemoComponent[];
		/** Example pages that use this component. */
		pages?: { title: string; href: string }[];
		class?: string;
	}

	const { category, component, doc, related, pages = [], class: className }: Props = $props();

	let name = $derived(displayName(component.name));
	let helpers = $derived((HELPERS_FOR[component.name] ?? []).map((key) => HELPER_ANCHORS[key]));
	// Doc comments name props and helpers between backticks; odd segments are code.
	let prose = $derived(
		doc.summary.split('`').map((text, index) => ({ text, isCode: index % 2 === 1 }))
	);
	let hasLinks = $derived(related.length > 0 || helpers.length > 0 || pages.length > 0);
	// A column of empty cells says nothing: it only appears when the source describes a prop.
	let described = $derived(doc.props.some((prop) => prop.description !== ''));
</script>

<div class={cn(componentDocsVariants(), className)}>
	<div class={componentDocsMainVariants()}>
		{#if doc.summary}
			<section class={componentDocsSectionVariants()}>
				<Heading level={2} size="lg">{t('docs.aboutTheComponent', { name })}</Heading>
				<Text color="muted" class="max-w-prose">
					{#each prose as { text, isCode }, index (index)}{#if isCode}<Code>{text}</Code
							>{:else}{text}{/if}{/each}
				</Text>
			</section>
		{/if}

		<section class={componentDocsSectionVariants()}>
			<Heading level={2} size="lg">{t('docs.import', { name })}</Heading>
			<CodePreview
				lang="ts"
				code={`import { ${component.name} } from '@mirabelle-labs/vital-ui';`}
			/>
		</section>

		{#if doc.example}
			<section class={componentDocsSectionVariants()}>
				<Heading level={2} size="lg">{t('docs.usage')}</Heading>
				<CodePreview lang="svelte" code={doc.example} />
			</section>
		{/if}

		{#if doc.props.length > 0}
			<section class={componentDocsSectionVariants()}>
				<Heading level={2} size="lg">{t('docs.props', { name })}</Heading>
				<TableContainer>
					<Table size="sm">
						<thead>
							<Tr>
								<Th class="w-1/4">{t('docs.prop')}</Th>
								<Th>{t('docs.type')}</Th>
								{#if described}<Th>{t('docs.description')}</Th>{/if}
							</Tr>
						</thead>
						<tbody>
							{#each doc.props as prop (prop.name)}
								<Tr>
									<Td mono>
										{prop.name}
										{#if prop.required}
											<Badge size="sm" color="warning">{t('docs.required')}</Badge>
										{/if}
									</Td>
									<Td><Code class={componentDocsTypeVariants()}>{prop.type}</Code></Td>
									{#if described}
										<Td>
											<Text as="span" size="sm" color="muted">{prop.description}</Text>
										</Td>
									{/if}
								</Tr>
							{/each}
						</tbody>
					</Table>
				</TableContainer>
			</section>
		{/if}
	</div>

	{#if hasLinks}
		<aside class={componentDocsAsideVariants()}>
			<Card>
				<CardBody>
					<nav aria-labelledby="related-heading" class="flex flex-col gap-sm">
						<div class="flex flex-col gap-3xs">
							<Heading level={2} size="sm" id="related-heading">
								{t('docs.relatedTo', { name })}
							</Heading>
							<Text size="sm" color="muted">
								{t('docs.moreComponentsInAnd', {
									label: t(category.label),
									name
								})}
							</Text>
						</div>
						<ul class={componentDocsLinksVariants()}>
							{#each related as sibling (sibling.slug)}
								<li>
									<Link href={href(componentHref(category.slug, sibling.slug))}
										>{t('common.svelte5Component', { name: displayName(sibling.name) })}</Link
									>
								</li>
							{/each}
							{#each helpers as helper (helper.hash)}
								<li>
									<Link href={href(`/demo/helpers#${helper.hash}`)}
										>{t('docs.helper', { name: t(helper.label) })}</Link
									>
								</li>
							{/each}
							{#each pages as page (page.href)}
								<li>
									<Link href={href(page.href)}>{t('docs.example', { name: t(page.title) })}</Link>
								</li>
							{/each}
						</ul>
					</nav>
				</CardBody>
			</Card>
		</aside>
	{/if}
</div>
