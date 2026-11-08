import type { LayoutLoad } from './$types';
import { loadCatalog, localeFromPath } from '$demo/i18n';

export const prerender = true;

/** The language comes from the URL. The load only fetches the catalog: it must not switch the language, because a hover preloads it. */
export const load: LayoutLoad = async ({ url }) => {
	const lang = localeFromPath(url.pathname);
	await loadCatalog(lang);
	return { lang };
};
