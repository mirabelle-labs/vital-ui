<script lang="ts">
	import { page } from '$app/state';
	import { href, t } from '$demo/i18n';
	import {
		Section,
		Container,
		Result,
		FlexCol,
		FlexRow,
		Button,
		Icon,
		IconBlock,
		Heading,
		Text,
		Eyebrow
	} from '$lib';

	/**
	 * The root boundary. It renders inside the root layout but *outside* every
	 * app shell, so there is no Navbar, no Sidebar and no breadcrumb here — every
	 * way out of the page has to be on the page itself.
	 */
	let notFound = $derived(page.status === 404);
	let title = $derived(notFound ? t('shell.thisPageDoesNot') : t('shell.somethingWentWrong'));
	let detail = $derived(page.error?.message ?? t('shell.thePageCouldNot'));
</script>

<Section bg="muted" class="grid min-h-screen place-items-center">
	<Container size="md" padded>
		<Result size="lg" width="wide">
			{#snippet icon()}
				<IconBlock size="lg" shape="rounded" color={notFound ? 'surface' : 'danger-soft'}>
					<Icon name={notFound ? 'fa-compass' : 'fa-triangle-exclamation'} size="lg" />
				</IconBlock>
			{/snippet}

			<FlexCol gap="2xs" align="center">
				<Eyebrow color="muted">{page.status}</Eyebrow>
				<Heading level={1}>{title}</Heading>
				<Text color="muted">{detail}</Text>
			</FlexCol>

			{#snippet action()}
				<FlexRow gap="sm" justify="center" wrap>
					<Button href={href('/demo')} variant="primary">{t('shell.backToTheDemo')}</Button>
					<Button href={href('/')} variant="outline">{t('shell.libraryHome')}</Button>
				</FlexRow>
			{/snippet}
		</Result>
	</Container>
</Section>
