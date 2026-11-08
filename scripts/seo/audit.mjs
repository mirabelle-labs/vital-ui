/**
 * SEO audit of the production build: `pnpm build && pnpm audit:seo`.
 * Reads the prerendered HTML in build/, writes seo-audit/*.json|csv and exits 1 on any error.
 * No dependencies: the pages are our own, so a few regular expressions are enough.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const BUILD = join(ROOT, 'build');
const OUT = join(ROOT, 'seo-audit');
const ORIGIN = 'https://vital-ui.matteow.com';
const MIN_COMPONENT_WORDS = 50;

if (!existsSync(BUILD)) {
	console.error('No build/ folder: run `pnpm build` first.');
	process.exit(2);
}

const walk = (dir) =>
	readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? walk(path) : [path];
	});

const posix = (path) => path.split(sep).join('/');

const decode = (text) =>
	text
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/&nbsp;/g, ' ');

const strip = (html) =>
	decode(
		html
			.replace(/<!--[\s\S]*?-->/g, '')
			.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ')
			.replace(/<[^>]+>/g, ' ')
	)
		.replace(/\s+/g, ' ')
		.trim();

const attr = (tag, name) => {
	const match = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`).exec(tag);
	return match ? decode(match[2] ?? match[3] ?? '') : undefined;
};

const routeOf = (file) => {
	const rel = posix(relative(BUILD, file)).replace(/\.html$/, '');
	return rel === 'index' ? '/' : `/${rel}`;
};

// Local-only experiments (git-ignored) are built but never shipped, so they are not audited.
const SKIPPED = ['/demo/pages/axle'];

const files = walk(BUILD);
/** Every route and static file the build contains: the targets a link may resolve to. */
const known = new Set(
	files.map((file) => (file.endsWith('.html') ? routeOf(file) : `/${posix(relative(BUILD, file))}`))
);

const sitemapFile = join(BUILD, 'sitemap.xml');
const sitemapXml = existsSync(sitemapFile) ? readFileSync(sitemapFile, 'utf8') : '';
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
const sitemapPaths = new Set(sitemapUrls.map((url) => url.replace(ORIGIN, '') || '/'));

const pages = [];
for (const file of files.filter((f) => f.endsWith('.html'))) {
	const route = routeOf(file);
	if (route === '/404' || SKIPPED.some((prefix) => route.startsWith(prefix))) {
		continue;
	}
	const html = readFileSync(file, 'utf8');
	const split = html.indexOf('</head>');
	const head = html.slice(0, split);
	const body = html.slice(split);
	const main = /<main[\s\S]*?<\/main>/.exec(body)?.[0] ?? body;

	const title = /<title>([\s\S]*?)<\/title>/.exec(head)?.[1];
	const metas = [...head.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0]);
	const linkTags = [...head.matchAll(/<link\b[^>]*>/g)].map((m) => m[0]);
	const metaContent = (name) =>
		attr(metas.find((tag) => attr(tag, 'name') === name) ?? '', 'content');
	const headings = (level) =>
		[...body.matchAll(new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)</h${level}>`, 'g'))].map((m) =>
			strip(m[1])
		);
	const links = [...body.matchAll(/<a\b[^>]*>/g)].map((m) => attr(m[0], 'href')).filter(Boolean);
	const images = [...body.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
	const jsonLd = [
		...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)
	].map((m) => {
		try {
			return { ok: true, data: JSON.parse(m[1]) };
		} catch (error) {
			return { ok: false, error: String(error) };
		}
	});
	const robots = metaContent('robots');

	pages.push({
		url: route,
		title: title === undefined ? undefined : decode(title).trim(),
		description: metaContent('description'),
		canonical: attr(linkTags.find((tag) => attr(tag, 'rel') === 'canonical') ?? '', 'href'),
		robots,
		h1: headings(1),
		h2: headings(2),
		h3: headings(3),
		words: strip(main).split(' ').filter(Boolean).length,
		links,
		images: images.length,
		imagesWithAlt: images.filter((tag) => (attr(tag, 'alt') ?? '').trim() !== '').length,
		jsonLd,
		noindex: /noindex/.test(robots ?? ''),
		lang: /<html[^>]*\slang="([^"]*)"/.exec(html)?.[1],
		alternates: Object.fromEntries(
			linkTags
				.filter((tag) => attr(tag, 'rel') === 'alternate' && attr(tag, 'hreflang'))
				.map((tag) => [attr(tag, 'hreflang'), attr(tag, 'href')])
		),
		html
	});
}

const issues = { missing: [], indexing: [], rendering: [], links: [] };
const duplicates = { titles: {}, descriptions: {} };
const byTitle = {};
const byDescription = {};
for (const page of pages) {
	(byTitle[page.title ?? ''] ??= []).push(page.url);
	(byDescription[page.description ?? ''] ??= []).push(page.url);
}

const internalLinks = [];
for (const page of pages) {
	const indexable = !page.noindex;
	const add = (list, problem) => list.push({ url: page.url, problem });

	if (!page.title) {
		add(issues.missing, 'missing or empty title');
	} else if (/undefined|null|NaN/.test(page.title)) {
		add(issues.missing, `bad title "${page.title}"`);
	}
	if (!page.description) {
		add(issues.missing, 'missing or empty meta description');
	}
	const expected = `${ORIGIN}${page.url === '/' ? '' : page.url}`;
	if (!page.canonical) {
		add(issues.missing, 'missing canonical');
	} else if (page.canonical !== expected) {
		add(issues.missing, `canonical ${page.canonical} should be ${expected}`);
	}
	if (!page.robots) {
		add(issues.missing, 'missing robots meta');
	}
	if (indexable && page.h1.length !== 1) {
		add(issues.missing, `${page.h1.length} h1 elements`);
	}
	if (page.imagesWithAlt < page.images) {
		add(issues.missing, 'image without alt text');
	}
	for (const block of page.jsonLd) {
		if (!block.ok) {
			add(issues.rendering, `invalid JSON-LD: ${block.error}`);
		}
	}

	if (indexable && !sitemapPaths.has(page.url)) {
		add(issues.indexing, 'indexable but not in sitemap');
	}
	if (page.noindex && sitemapPaths.has(page.url)) {
		add(issues.indexing, 'noindex but listed in sitemap');
	}

	const bare = page.url.replace(/^\/fr(?=\/|$)/, '') || '/';
	const isComponent =
		/^\/demo\/[a-z-]+\/[a-z0-9-]+$/.test(bare) && !/^\/demo\/(pages|tokens|helpers)\//.test(bare);
	if (isComponent) {
		if (page.words < MIN_COMPONENT_WORDS) {
			add(issues.rendering, `only ${page.words} words in <main>`);
		}
		if (!page.html.includes('@mirabelle-labs/vital-ui')) {
			add(issues.rendering, 'no import statement in the prerendered HTML');
		}
		if (!page.jsonLd.some((b) => b.ok && b.data['@type'] === 'BreadcrumbList')) {
			add(issues.rendering, 'no BreadcrumbList');
		}
		if (!page.links.some((href) => /^(\/fr)?\/demo\/[a-z-]+$/.test(href))) {
			add(issues.rendering, 'no link to its category');
		}
	}

	for (const href of page.links) {
		if (!href.startsWith('/') || href.startsWith('//')) {
			continue;
		}
		const [path] = href.split(/[?#]/);
		const target = path.length > 1 ? path.replace(/\/$/, '') : path;
		internalLinks.push({ from: page.url, to: href });
		if (path !== '' && !known.has(target)) {
			add(issues.links, `broken link ${href}`);
		}
	}
}
for (const [title, urls] of Object.entries(byTitle)) {
	if (urls.length > 1 && title !== '') {
		duplicates.titles[title] = urls;
	}
}
for (const [description, urls] of Object.entries(byDescription)) {
	if (urls.length > 1 && description !== '') {
		duplicates.descriptions[description] = urls;
	}
}
// Languages: a translated page declares its `lang` and every version of itself, and each
// version points straight back at it.
const absolute = (url) => `${ORIGIN}${url === '/' ? '' : url}`;
const byUrl = new Map(pages.map((page) => [absolute(page.url), page]));
const byPath = new Map(pages.map((page) => [page.url, page]));
const translated = (bare) =>
	(bare === '/' || bare.startsWith('/demo')) && !bare.startsWith('/demo/pages/');
for (const page of pages) {
	const french = page.url === '/fr' || page.url.startsWith('/fr/');
	const own = french ? 'fr' : 'en';
	const bare = page.url.replace(/^\/fr(?=\/|$)/, '') || '/';
	const add = (problem) => issues.rendering.push({ url: page.url, problem });

	if (page.lang !== own) {
		add(`html lang is "${page.lang}", expected "${own}"`);
	}
	if (translated(bare)) {
		for (const code of ['en', 'fr', 'x-default']) {
			if (!page.alternates[code]) {
				add(`no hreflang ${code}`);
			}
		}
		if (page.alternates[own] !== absolute(page.url)) {
			add(`hreflang ${own} is ${page.alternates[own]}, expected ${absolute(page.url)}`);
		}
	}
	for (const [code, href] of Object.entries(page.alternates)) {
		const other = byUrl.get(href);
		if (!other) {
			add(`hreflang ${code} points at ${href}, which is not in the build`);
		} else if (code !== 'x-default' && other.alternates[own] !== absolute(page.url)) {
			add(`hreflang ${code} is not reciprocal: ${href} does not point back here`);
		}
	}
	if (french) {
		const english = byPath.get(bare);
		if (english && english.title === page.title) {
			add('title is not translated');
		}
		if (english && english.description === page.description) {
			add('description is not translated');
		}
	}
}

for (const url of sitemapUrls) {
	if (!url.startsWith(ORIGIN) || /[?#\s]/.test(url)) {
		issues.indexing.push({ url, problem: 'invalid sitemap URL' });
	}
	if (!known.has(url.replace(ORIGIN, '') || '/')) {
		issues.indexing.push({ url, problem: 'sitemap URL not in build' });
	}
}
if (new Set(sitemapUrls).size !== sitemapUrls.length) {
	issues.indexing.push({ url: '/sitemap.xml', problem: 'duplicate URLs' });
}

const robotsFile = join(BUILD, 'robots.txt');
const robotsTxt = existsSync(robotsFile) ? readFileSync(robotsFile, 'utf8') : '';
if (!robotsTxt.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) {
	issues.indexing.push({ url: '/robots.txt', problem: 'no Sitemap line' });
}
if (/^Disallow:\s*\S/m.test(robotsTxt)) {
	issues.indexing.push({ url: '/robots.txt', problem: 'Disallow rule present' });
}

mkdirSync(OUT, { recursive: true });
const write = (name, data) => writeFileSync(join(OUT, name), JSON.stringify(data, null, 2));
const omitHtml = (page) =>
	Object.fromEntries(Object.entries(page).filter(([key]) => key !== 'html'));
const rows = pages.map(({ links, jsonLd, ...page }) => ({
	...omitHtml(page),
	internalLinks: links.filter((href) => href.startsWith('/')).length,
	jsonLdTypes: jsonLd.map((b) => (b.ok ? b.data['@type'] : 'INVALID')),
	duplicateTitle: (byTitle[page.title ?? ''] ?? []).length > 1,
	duplicateDescription: (byDescription[page.description ?? ''] ?? []).length > 1,
	prerendered: page.h1.length > 0 && page.words > 0
}));
write('routes.json', rows);
const csv = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
const columns = [
	'url',
	'title',
	'description',
	'canonical',
	'robots',
	'words',
	'internalLinks',
	'images',
	'imagesWithAlt',
	'duplicateTitle',
	'duplicateDescription'
];
writeFileSync(
	join(OUT, 'routes.csv'),
	[columns.join(','), ...rows.map((row) => columns.map((c) => csv(row[c])).join(','))].join('\n')
);
write('duplicate-titles.json', duplicates.titles);
write('duplicate-descriptions.json', duplicates.descriptions);
write('missing-metadata.json', issues.missing);
write('indexing-issues.json', issues.indexing);
write('rendering-issues.json', issues.rendering);
write('internal-links.json', internalLinks);

const count = (predicate) => pages.filter(predicate).length;
const about = (list, text) => list.filter((item) => item.problem.includes(text)).length;
const total = (map) => Object.values(map).reduce((sum, urls) => sum + urls.length, 0);
const indexable = count((page) => !page.noindex);

console.log(`VITAL UI SEO AUDIT

Routes inspected: ${pages.length}

Titles:
  Valid: ${count((p) => p.title && !/undefined|null|NaN/.test(p.title))}
  Missing: ${about(issues.missing, 'title')}
  Duplicated: ${total(duplicates.titles)}

Descriptions:
  Valid: ${count((p) => p.description)}
  Missing: ${about(issues.missing, 'meta description')}
  Duplicated: ${total(duplicates.descriptions)}

Canonical:
  Valid: ${count((p) => p.canonical === `${ORIGIN}${p.url === '/' ? '' : p.url}`)}
  Invalid or missing: ${about(issues.missing, 'canonical')}

Headings (indexable pages):
  Exactly one h1: ${count((p) => !p.noindex && p.h1.length === 1)} of ${indexable}

Indexing:
  Indexable routes: ${indexable}
  Noindex routes: ${pages.length - indexable}
  Sitemap URLs: ${sitemapUrls.length}
  Indexing issues: ${issues.indexing.length}

Rendering:
  Rendering issues: ${issues.rendering.length}

Internal links:
  Checked: ${internalLinks.length}
  Broken: ${issues.links.length}
`);

const errors = [...issues.missing, ...issues.indexing, ...issues.rendering, ...issues.links];
for (const [kind, map] of Object.entries(duplicates)) {
	for (const [text, urls] of Object.entries(map)) {
		errors.push({ url: urls.slice(0, 3).join(', '), problem: `duplicate ${kind}: ${text}` });
	}
}
for (const error of errors.slice(0, 40)) {
	console.log(`x ${error.url}: ${error.problem}`);
}
if (errors.length > 40) {
	console.log(`... and ${errors.length - 40} more, see seo-audit/`);
}
process.exit(errors.length > 0 ? 1 : 0);
