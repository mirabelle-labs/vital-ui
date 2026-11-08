import type { Handle } from '@sveltejs/kit';
// Straight from `locales`, not the barrel: see hooks.ts.
import { localeFromPath } from '$demo/i18n/locales';

export const handle: Handle = ({ event, resolve }) => {
	const lang = localeFromPath(event.url.pathname);
	return resolve(event, { transformPageChunk: ({ html }) => html.replace('%lang%', lang) });
};
