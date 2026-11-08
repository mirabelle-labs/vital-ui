import { SITE, absoluteUrl } from './site';
import { currentLocale } from '../i18n/t.svelte';
import { localizedPath } from '../i18n/locales';

export type JsonLd = Record<string, unknown>;

export interface Crumb {
	name: string;
	path: string;
}

export function breadcrumbList(crumbs: Crumb[]): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: crumbs.map((crumb, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: crumb.name,
			item: absoluteUrl(localizedPath(crumb.path, currentLocale()))
		}))
	};
}

export function webSite(description: string): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE.name,
		url: absoluteUrl(localizedPath('/', currentLocale())),
		description,
		inLanguage: currentLocale()
	};
}

export function softwareLibrary(description: string): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'SoftwareSourceCode',
		name: SITE.name,
		description,
		codeRepository: SITE.repository,
		programmingLanguage: ['Svelte', 'TypeScript'],
		runtimePlatform: 'Svelte 5',
		license: 'https://opensource.org/license/mit',
		url: absoluteUrl(localizedPath('/', currentLocale())),
		author: { '@type': 'Organization', name: SITE.author, url: 'https://github.com/mirabelle-labs' }
	};
}

/** Serialised for an inline script: `<` is escaped so the data can never close the tag. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** The home page's structured data: the site and the library it presents. */
export function homeJsonLd(description: string): JsonLd[] {
	return [webSite(description), softwareLibrary(description)];
}
