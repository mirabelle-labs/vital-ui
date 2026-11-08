import { localizedPath } from './locales';
import { currentLocale } from './t.svelte';

/** An internal link in the reader's language: `href('/demo/form')` → `/fr/demo/form` on the French site. */
export function href(path: string): string {
	const [bare = '/', ...rest] = path.split('#');
	const localized = localizedPath(bare, currentLocale());
	return rest.length > 0 ? `${localized}#${rest.join('#')}` : localized;
}
