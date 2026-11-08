import type { Reroute } from '@sveltejs/kit';
// Straight from `locales`, not the barrel: the barrel loads svelte-i18n and `$app/state`, which hooks do not need.
import { stripLocale } from '$demo/i18n/locales';

/** `/fr/demo/form` is served by the `/demo/form` route; the URL the reader sees keeps its prefix. */
export const reroute: Reroute = ({ url }) => stripLocale(url.pathname);
