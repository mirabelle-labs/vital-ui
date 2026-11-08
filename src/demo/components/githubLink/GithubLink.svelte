<script lang="ts">
	import { Button, Icon, type ButtonVariants } from '$lib';
	import { cn } from '$lib/utils/cn';
	import { t } from '../../i18n';
	import { SITE } from '../../seo';
	import { githubLabelVariants } from './variants';

	interface Props {
		/** The filled button is the header's one call to action; a page that has its own passes `outline`. */
		variant?: ButtonVariants['variant'];
		class?: string;
	}

	const { variant, class: className }: Props = $props();
</script>

<!-- The icon alone is a name for nobody, so the label stays for assistive tech below `sm`. -->
<Button
	href={SITE.repository}
	target="_blank"
	rel="noopener noreferrer"
	size="sm"
	{variant}
	aria-label={t('common.viewOnGithub')}
	class={cn(className)}
>
	<Icon name="fa-github" weight="brands" size="sm" />
	<span class={githubLabelVariants()}>GitHub</span>
</Button>
