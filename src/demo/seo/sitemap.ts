import { allComponents, categories, categoryHref, componentHref } from '../registry';
import { tokenFamilies } from '../tokens';
import { alternates, localizedPath, LOCALES } from '../i18n/locales';
import { isIndexable } from './meta';
import { absoluteUrl } from './site';

const STATIC_PATHS = ['/', '/demo', '/demo/tokens', '/demo/helpers', '/demo/pages'];

/** Every indexable route in English, from the registries. A `noindex` route never appears. */
function basePaths(pageHrefs: string[]): string[] {
	const paths = [
		...STATIC_PATHS,
		...categories.map((category) => categoryHref(category.slug)),
		...allComponents.map(({ category, component }) => componentHref(category.slug, component.slug)),
		...tokenFamilies.map((family) => `/demo/tokens/${family.id}`),
		...pageHrefs
	];

	return [...new Set(paths.filter((path) => !path.includes('?') && isIndexable(path)))];
}

/** Every URL path of the sitemap: each translated page once per language. */
export function sitemapPaths(pageHrefs: string[]): string[] {
	return [
		...new Set(
			basePaths(pageHrefs).flatMap((path) => LOCALES.map((locale) => localizedPath(path, locale)))
		)
	];
}

/** The sitemap, with the `hreflang` alternates Google reads from it. */
export function sitemapXml(pageHrefs: string[]): string {
	const body = basePaths(pageHrefs).flatMap((path) => {
		const versions = alternates(path);
		const links = versions
			.map(
				(version) =>
					`<xhtml:link rel="alternate" hreflang="${version.locale}" href="${absoluteUrl(version.path)}"/>`
			)
			.concat(
				versions.length > 0
					? [`<xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(path)}"/>`]
					: []
			)
			.join('');
		return (versions.length > 0 ? versions.map((version) => version.path) : [path]).map(
			(url) => `\t<url><loc>${absoluteUrl(url)}</loc>${links}</url>`
		);
	});

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body.join('\n')}\n</urlset>\n`;
}
