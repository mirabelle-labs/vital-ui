export const LOCALES = ['en', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** The URL prefix of a locale: English lives at the root, every other language under `/<code>`. */
const PREFIX = /^\/fr(?=\/|$)/;

export function localeFromPath(path: string): Locale {
	return PREFIX.test(path) ? 'fr' : DEFAULT_LOCALE;
}

/** `/fr/demo/form` → `/demo/form`; the route the app resolves, whatever the language. */
export function stripLocale(path: string): string {
	return path.replace(PREFIX, '') || '/';
}

/**
 * Only the docs are translated. The example apps under `/demo/pages/<slug>` are fictional,
 * English-only interfaces and keep one URL; the gallery at `/demo/pages` is translated.
 */
export function isLocalized(path: string): boolean {
	const bare = stripLocale(path);
	return (bare === '/' || bare.startsWith('/demo')) && !bare.startsWith('/demo/pages/');
}

/** The path of `path` in `locale`; paths that are not translated come back unchanged. */
export function localizedPath(path: string, locale: Locale): string {
	const bare = stripLocale(path);
	if (!isLocalized(bare) || locale === DEFAULT_LOCALE) {
		return bare;
	}
	return bare === '/' ? `/${locale}` : `/${locale}${bare}`;
}

/** Every language a page exists in, for `hreflang`; empty when the page has one version. */
export function alternates(path: string): { locale: Locale; path: string }[] {
	return isLocalized(path)
		? LOCALES.map((locale) => ({ locale, path: localizedPath(path, locale) }))
		: [];
}
