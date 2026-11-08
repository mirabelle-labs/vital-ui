import { page } from '$app/state';
import { get } from 'svelte/store';
import { _, addMessages, init } from 'svelte-i18n';
import { DEFAULT_LOCALE, localeFromPath, type Locale } from './locales';

import { dynamicKey, isKey } from './keys';

type Messages = Record<string, string>;

// Every area of a language is its own JSON file, loaded on demand so English readers never
// download French. English is always loaded: it holds the text of every literal key.
const files = import.meta.glob<Messages>('./messages/*/*.json', { import: 'default' });
const loading: Partial<Record<Locale, Promise<void>>> = {};

init({ fallbackLocale: DEFAULT_LOCALE, initialLocale: DEFAULT_LOCALE });

// `get(_)` builds a derived-store subscription on every call, and a page makes hundreds of
// calls, so the formatter is read once; results are memoised per language and message.
const format = get(_);
const MEMO_LIMIT = 4000;
let memo: Record<string, string> = {};
let memoSize = 0;

async function fetchLocale(locale: Locale): Promise<void> {
	const parts = await Promise.all(
		Object.entries(files)
			.filter(([path]) => path.startsWith(`./messages/${locale}/`))
			.map(([, load]) => load())
	);
	addMessages(locale, Object.assign({}, ...parts));
	memo = {};
	memoSize = 0;
}

/**
 * Makes the messages of `locale` (and English, the fallback) available. It never switches
 * anything: the language of a page is its URL, so preloading a link (a hover) cannot change
 * the page you are reading.
 */
export async function loadCatalog(locale: Locale): Promise<void> {
	for (const needed of locale === DEFAULT_LOCALE ? [locale] : [DEFAULT_LOCALE, locale]) {
		loading[needed] ??= fetchLocale(needed);
		await loading[needed];
	}
}

/** The language of the page being rendered, read from its URL. Reactive, and English outside a page. */
export function currentLocale(): Locale {
	try {
		return localeFromPath(page.url.pathname);
	} catch {
		return DEFAULT_LOCALE;
	}
}

/**
 * Translates a message. `text` is a key (`landing.hero`), whose English lives in
 * `messages/en/`, or an English text that comes from data (a registry description, a demo
 * title), whose French is filed under its computed key and whose English stays where it is.
 * `values` fill ICU placeholders: `t('docs.importName', { name })`.
 */
export function t(
	text: string,
	values?: Record<string, string | number>,
	locale = currentLocale()
): string {
	const key = `${locale}|${text}${values ? `|${JSON.stringify(values)}` : ''}`;
	const known = memo[key];
	if (known !== undefined) {
		return known;
	}
	const result = format(isKey(text) ? text : dynamicKey(text), { values, default: text, locale });
	if (memoSize >= MEMO_LIMIT) {
		memo = {};
		memoSize = 0;
	}
	memo[key] = result;
	memoSize++;
	return result;
}
