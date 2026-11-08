import { describe, expect, it } from 'vitest';
import * as library from '$lib';
import { allComponents, categories } from '../registry';
import { tokenFamilies } from '../tokens';
import { CATEGORY_HIGHLIGHTS, HELPERS_FOR, HELPER_ANCHORS, categoryMeta } from './meta';
import { componentMeta, displayName, isIndexable, relatedComponents } from './meta';
import { sitemapPaths, sitemapXml } from './sitemap';
import { serializeJsonLd } from './jsonLd';
import { clampDescription } from './site';

const titles = allComponents.map(({ component }) => componentMeta(component, 5).title);
const descriptions = allComponents.map(({ component }) => componentMeta(component, 5).description);

describe('component metadata', () => {
	it('gives each of the registry components its own title and description', () => {
		expect(new Set(titles).size).toBe(allComponents.length);
		expect(new Set(descriptions).size).toBe(allComponents.length);
	});

	it('keeps titles and descriptions in search-result range', () => {
		for (const title of titles) {
			expect(title.length).toBeLessThanOrEqual(65);
			expect(title).not.toMatch(/undefined|null/);
		}
		for (const description of descriptions) {
			expect(description.length).toBeGreaterThan(50);
			expect(description.length).toBeLessThanOrEqual(160);
		}
	});

	it('names Svelte 5 and the brand', () => {
		const sample = allComponents.find(({ component }) => component.name === 'DataTable');
		const meta = componentMeta(sample!.component, 17);
		expect(meta.title).toBe('Svelte 5 Data Table Component — Vital UI');
		expect(meta.h1).toBe('Svelte 5 Data Table component');
		expect(meta.description).toContain('17 typed props');
	});

	it('exports every registered component from the library barrel', () => {
		const missing = allComponents
			.map(({ component }) => component.name)
			.filter((name) => !(name in library));
		expect(missing).toEqual([]);
	});

	it('splits names on capitals, acronyms included', () => {
		expect(displayName('SectionHeader')).toBe('Section Header');
		expect(displayName('InputOTP')).toBe('OTP Input');
		expect(displayName('Text')).toBe('Text');
	});
});

describe('category metadata', () => {
	it('names real components in every category and stays unique', () => {
		const metas = categories.map((category) => categoryMeta(category));
		expect(new Set(metas.map((meta) => meta.title)).size).toBe(categories.length);
		expect(new Set(metas.map((meta) => meta.description)).size).toBe(categories.length);

		for (const category of categories) {
			const wanted = CATEGORY_HIGHLIGHTS[category.slug] ?? [];
			const names = category.components.map((component) => component.name);
			expect(wanted.length).toBeGreaterThan(0);
			expect(wanted.filter((name) => !names.includes(name))).toEqual([]);
		}
	});

	it('keeps titles short enough to read', () => {
		for (const category of categories) {
			expect(categoryMeta(category).title.length).toBeLessThanOrEqual(65);
			expect(categoryMeta(category).description.length).toBeLessThanOrEqual(160);
		}
	});
});

describe('related links', () => {
	it('stay in the category and never include the page itself', () => {
		for (const { category, component } of allComponents) {
			const related = relatedComponents(category, component);
			expect(related.map((item) => item.slug)).not.toContain(component.slug);
			expect(related.length).toBe(Math.min(6, category.components.length - 1));
		}
	});

	it('point helpers at components that exist', () => {
		const names = allComponents.map(({ component }) => component.name);
		for (const [name, keys] of Object.entries(HELPERS_FOR)) {
			expect(names).toContain(name);
			for (const key of keys) {
				expect(HELPER_ANCHORS[key]).toBeDefined();
			}
		}
	});
});

describe('indexing and sitemap', () => {
	const pageHrefs = [
		'/demo/pages/saas',
		'/demo/pages/shop',
		'/demo/pages/shop/product/aurel-one',
		'/demo/pages/shop/checkout'
	];

	it('keeps fictional products and the checkout out', () => {
		expect(isIndexable('/demo/pages/shop/product/aurel-one')).toBe(false);
		expect(isIndexable('/demo/pages/shop/checkout')).toBe(false);
		expect(isIndexable('/demo/pages/shop')).toBe(true);
	});

	it('lists every page of the registries and no excluded route', () => {
		const paths = sitemapPaths(pageHrefs);
		for (const { category, component } of allComponents) {
			expect(paths).toContain(`/demo/${category.slug}/${component.slug}`);
		}
		for (const category of categories) {
			expect(paths).toContain(`/demo/${category.slug}`);
		}
		for (const family of tokenFamilies) {
			expect(paths).toContain(`/demo/tokens/${family.id}`);
		}
		expect(paths.filter((path) => !isIndexable(path))).toEqual([]);
		expect(new Set(paths).size).toBe(paths.length);
	});

	it('writes absolute https URLs', () => {
		const urls = [...sitemapXml(pageHrefs).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
			(match) => match[1] ?? ''
		);
		expect(urls.length).toBeGreaterThan(100);
		for (const url of urls) {
			expect(url).toMatch(/^https:\/\/vital-ui\.matteow\.com(\/[\w\-/]*)?$/);
		}
	});
});

describe('clampDescription', () => {
	it('cuts on a word and drops dangling punctuation', () => {
		const text = `${'word '.repeat(31)}end, and more words after that`;
		const clamped = clampDescription(text);
		expect(clamped.length).toBeLessThanOrEqual(160);
		expect(clamped.endsWith('…')).toBe(true);
		expect(clamped).not.toMatch(/[,;:]…$/);
	});
});

describe('serializeJsonLd', () => {
	it('can never close the script tag it sits in', () => {
		const out = serializeJsonLd({ name: '</script><script>x</script>' });
		expect(out).not.toContain('<');
		expect(JSON.parse(out).name).toBe('</script><script>x</script>');
	});
});
