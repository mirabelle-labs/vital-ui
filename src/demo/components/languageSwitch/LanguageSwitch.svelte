<script lang="ts">
	import { Button, Icon, Menu, menuItemVariants } from '$lib';
	import { LOCALES, currentLocale, localizedPath, type Locale } from '../../i18n';
	import { languageFlagVariants } from './variants';

	interface Props {
		/** The page being read, in any language: each entry opens that page in its own. */
		path: string;
		class?: string;
	}

	const { path, class: className }: Props = $props();

	const NAMES: Record<Locale, string> = { en: 'English', fr: 'Français' };
	let active = $derived(currentLocale());
	let open = $state(false);
</script>

<!-- Both flags share one 3:2 box, so neither is stretched. -->
{#snippet flag(locale: Locale)}
	<svg viewBox="0 0 60 40" class={languageFlagVariants()} aria-hidden="true" focusable="false">
		{#if locale === 'fr'}
			<rect width="20" height="40" fill="#0055A4" />
			<rect x="20" width="20" height="40" fill="#FFFFFF" />
			<rect x="40" width="20" height="40" fill="#EF4135" />
		{:else}
			<rect width="60" height="40" fill="#012169" />
			<path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" stroke-width="8" />
			<path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" stroke-width="3" />
			<path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" stroke-width="13" />
			<path d="M30,0 V40 M0,20 H60" stroke="#C8102E" stroke-width="8" />
		{/if}
	</svg>
{/snippet}

<Menu bind:open align="end" class={className}>
	{#snippet trigger({ open: isOpen, toggle })}
		<Button
			variant="outline"
			size="sm"
			onclick={toggle}
			aria-haspopup="menu"
			aria-expanded={isOpen}
			aria-label="{active.toUpperCase()} - {NAMES[active]}"
		>
			{@render flag(active)}
			{active.toUpperCase()}
			<Icon name="fa-chevron-down" size="sm" />
		</Button>
	{/snippet}
	{#each LOCALES as locale (locale)}
		<!-- Real links, so middle-click and "open in a new tab" work. The crawler reaches /fr through the prerender entries and the hreflang alternates. -->
		<a
			role="menuitem"
			href={localizedPath(path, locale)}
			lang={locale}
			hreflang={locale}
			aria-current={locale === active ? 'true' : undefined}
			data-sveltekit-preload-data="off"
			class={menuItemVariants()}
			onclick={() => (open = false)}
		>
			{@render flag(locale)}
			<span class="flex-1">{NAMES[locale]}</span>
			{#if locale === active}<Icon name="fa-check" size="sm" />{/if}
		</a>
	{/each}
</Menu>
