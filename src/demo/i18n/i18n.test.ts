import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { categories } from '../registry';
import { dynamicKey, isKey } from './keys';
import { alternates, isLocalized, localeFromPath, localizedPath, stripLocale } from './locales';

const catalogs = import.meta.glob<Record<string, string>>('./messages/*/*.json', {
	eager: true,
	import: 'default'
});

function messages(locale: string): Record<string, string> {
	return Object.assign(
		{},
		...Object.entries(catalogs)
			.filter(([path]) => path.startsWith(`./messages/${locale}/`))
			.map(([, data]) => data)
	);
}

const en = messages('en');
const fr = messages('fr');

const norm = (path: string): string => path.replaceAll(String.fromCharCode(92), '/');

describe('locale paths', () => {
	it('reads the language from the prefix', () => {
		expect(localeFromPath('/fr')).toBe('fr');
		expect(localeFromPath('/fr/demo/form')).toBe('fr');
		expect(localeFromPath('/demo/form')).toBe('en');
		expect(localeFromPath('/framework')).toBe('en');
	});

	it('strips and adds the prefix', () => {
		expect(stripLocale('/fr')).toBe('/');
		expect(stripLocale('/fr/demo/form')).toBe('/demo/form');
		expect(localizedPath('/', 'fr')).toBe('/fr');
		expect(localizedPath('/demo/form', 'fr')).toBe('/fr/demo/form');
		expect(localizedPath('/fr/demo/form', 'en')).toBe('/demo/form');
	});

	it('keeps the English-only example apps on one URL', () => {
		expect(isLocalized('/demo/pages')).toBe(true);
		expect(isLocalized('/demo/pages/saas')).toBe(false);
		expect(localizedPath('/demo/pages/saas', 'fr')).toBe('/demo/pages/saas');
		expect(alternates('/demo/pages/saas')).toEqual([]);
	});

	it('lists every language as an alternate', () => {
		expect(alternates('/demo/form').map((entry) => entry.path)).toEqual([
			'/demo/form',
			'/fr/demo/form'
		]);
	});
});

describe('message keys', () => {
	it('tells a key from a text', () => {
		expect(isKey('landing.hero')).toBe(true);
		expect(isKey('dyn.text.1a2b')).toBe(true);
		expect(isKey('Form')).toBe(false);
		expect(isKey('Pass `current` to mark the page.')).toBe(false);
	});

	it('gives one text one key', () => {
		expect(dynamicKey('Form')).toBe(dynamicKey('Form'));
		expect(dynamicKey('Form')).not.toBe(dynamicKey('Forms'));
	});
});

describe('message catalogs', () => {
	it('gives French every English key, and no key of its own beyond the data ones', () => {
		const own = Object.keys(fr).filter((key) => !key.startsWith('dyn.'));
		expect(Object.keys(en).filter((key) => !(key in fr))).toEqual([]);
		expect(own.filter((key) => !(key in en))).toEqual([]);
	});

	it('translates every registry label and description under its computed key', () => {
		const texts = categories.flatMap((category) => [
			category.label,
			category.description,
			...category.components.map((component) => component.description)
		]);
		expect(texts.filter((text) => !(dynamicKey(text) in fr))).toEqual([]);
	});

	it('writes every t() call as a key that exists', () => {
		const files = [
			...globSync('src/demo/**/*.{svelte,ts}'),
			...globSync('src/routes/**/*.{svelte,ts}')
		]
			.map(norm)
			.filter(
				(file) =>
					!file.includes('/axle/') && !file.includes('.test.') && !file.includes('/demo/i18n/')
			);
		const call = /\bt\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g;
		const problems: string[] = [];
		for (const file of files) {
			const source = readFileSync(file, 'utf8');
			for (const match of source.matchAll(call)) {
				const key = match[1] ?? match[2] ?? '';
				if (!isKey(key)) {
					problems.push(`${file}: "${key}" is text, not a key`);
				} else if (!(key in en)) {
					problems.push(`${file}: ${key} is not in en`);
				}
			}
		}
		expect(problems).toEqual([]);
	});

	it('keeps backticks and placeholders of each message intact', () => {
		const ticks = (text: string) => (text.match(/`/g) ?? []).length;
		const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join();
		const broken = Object.entries(en).filter(([key, english]) => {
			const french = fr[key] ?? '';
			return ticks(english) !== ticks(french) || holes(english) !== holes(french);
		});
		expect(broken.map(([key]) => key)).toEqual([]);

		const odd = Object.entries(fr).filter(
			([key, french]) => key.startsWith('dyn.') && ticks(french) % 2 === 1
		);
		expect(odd.map(([key]) => key)).toEqual([]);
	});
});
