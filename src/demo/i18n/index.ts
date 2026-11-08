export {
	LOCALES,
	DEFAULT_LOCALE,
	alternates,
	isLocalized,
	localeFromPath,
	localizedPath,
	stripLocale
} from './locales';
export type { Locale } from './locales';
export { currentLocale, loadCatalog, t } from './t.svelte';
export { href } from './href.svelte';
