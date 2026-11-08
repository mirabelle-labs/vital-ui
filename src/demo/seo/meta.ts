import type { DemoCategory, DemoComponent } from '../registry';
import { clampDescription } from './site';
import type { Locale } from '../i18n/locales';
import { currentLocale, t } from '../i18n/t.svelte';

const BRAND = 'Vital UI';

/** Names that read badly when split on capitals. */
const DISPLAY_NAMES: Record<string, string> = {
	FlexCol: 'Flex Column',
	FlexRow: 'Flex Row',
	InputOTP: 'OTP Input'
};

/** "DataTable" → "Data Table": how people type the component into a search box. */
export function displayName(name: string): string {
	return (
		DISPLAY_NAMES[name] ??
		name.replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
	);
}

export interface PageMeta {
	title: string;
	description: string;
	h1: string;
}

const sentence = (text: string): string =>
	/[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;

/**
 * Title, description and H1 of a component page. The head of the description is the
 * component's own registry sentence, so two components never share one; `propCount` is the
 * number of props the component source documents.
 */
export function componentMeta(
	component: DemoComponent,
	propCount = 0,
	locale: Locale = currentLocale()
): PageMeta {
	const name = displayName(component.name);
	const tail =
		propCount > 0
			? t('seo.aSvelte5With2', { name, count: propCount }, locale)
			: t('seo.aSvelte5With', { name }, locale);

	return {
		title: t('seo.svelte5ComponentVital', { name }, locale),
		description: clampDescription(
			`${sentence(t(component.description, undefined, locale))} ${tail}`
		),
		h1: t('common.svelte5Component', { name }, locale)
	};
}

/** The three families a category page leads its title with; each must exist in the registry. */
export const CATEGORY_HIGHLIGHTS: Record<string, string[]> = {
	typography: ['Text', 'Heading', 'Prose'],
	layout: ['Grid', 'Container', 'Split'],
	button: ['Button', 'IconButton', 'SplitButton'],
	badge: ['Badge', 'Tag'],
	feedback: ['Alert', 'Progress', 'Skeleton'],
	form: ['Input', 'Select', 'Datepicker'],
	surface: ['Card', 'CardBar'],
	media: ['Image', 'Avatar', 'OverlayBadge'],
	data: ['DataTable', 'Stat', 'Timeline'],
	charts: ['BarChart', 'AreaChart', 'DonutChart'],
	nav: ['Tabs', 'Accordion', 'Pagination'],
	overlay: ['Dialog', 'Drawer', 'Toaster'],
	app: ['AppShell', 'Sidebar', 'Navbar'],
	editorial: ['CodeBlock', 'CodeWindow', 'CopyCommand'],
	misc: ['Icon', 'Kbd', 'Toolbar']
};

/** Components a category page names in its introduction and title. */
export function categoryHighlights(category: DemoCategory): DemoComponent[] {
	const wanted = CATEGORY_HIGHLIGHTS[category.slug] ?? [];
	return wanted
		.map((name) => category.components.find((component) => component.name === name))
		.filter((component): component is DemoComponent => component !== undefined);
}

function joinNames(names: string[]): string {
	return new Intl.ListFormat(currentLocale(), { type: 'conjunction' }).format(names);
}

/** Leads with as many highlights as fit a title of about 65 characters. */
function categoryTitle(label: string, highlights: string[]): string {
	const base = t('seo.svelte5Components', { label });
	let title = `${base} — ${BRAND}`;

	for (let count = 1; count <= highlights.length; count++) {
		const candidate = `${base} — ${highlights.slice(0, count).join(', ')} | ${BRAND}`;
		if (candidate.length > 65) {
			break;
		}
		title = candidate;
	}
	return title;
}

export interface CategoryMeta extends PageMeta {
	intro: string;
}

export function categoryMeta(category: DemoCategory): CategoryMeta {
	const highlights = categoryHighlights(category).map((component) => displayName(component.name));
	const count = category.components.length;
	const label = t(category.label);
	const lead = sentence(t(category.description));
	const names = joinNames(highlights);

	return {
		title: categoryTitle(label, highlights),
		description: clampDescription(
			t('seo.svelte5ComponentsOther', { label: label.toLowerCase(), count, names, lead })
		),
		h1: t('seo.svelte5Components2', { label }),
		intro: t('seo.thisCategoryHoldsOther', { lead, count, names })
	};
}

/** Helper sections of /demo/helpers, by the anchor each one carries. */
export const HELPER_ANCHORS = {
	collection: { label: 'createCollection', hash: 'collection' },
	overlay: { label: 'createOverlay', hash: 'overlay' },
	form: { label: 'createForm and validation rules', hash: 'form' },
	listView: { label: 'createListView', hash: 'list-view' },
	action: { label: 'createAction', hash: 'action' },
	toast: { label: 'toast shorthands', hash: 'toast' }
} as const;

/** Components whose usual state is already solved by one of the helpers. */
export const HELPERS_FOR: Record<string, (keyof typeof HELPER_ANCHORS)[]> = {
	DataTable: ['listView'],
	Table: ['listView'],
	List: ['listView', 'collection'],
	SortableList: ['collection'],
	Pagination: ['listView'],
	SearchInput: ['listView'],
	Dialog: ['overlay'],
	AlertDialog: ['overlay'],
	Drawer: ['overlay'],
	Input: ['form'],
	Textarea: ['form'],
	Checkbox: ['form'],
	Select: ['form'],
	Field: ['form'],
	Button: ['action'],
	Toaster: ['toast']
};

/** The other components of the same category, those closest in the registry first. */
export function relatedComponents(
	category: DemoCategory,
	component: DemoComponent,
	limit = 6
): DemoComponent[] {
	const position = category.components.findIndex((candidate) => candidate.slug === component.slug);

	return category.components
		.filter((candidate) => candidate.slug !== component.slug)
		.map((candidate) => ({
			candidate,
			distance: Math.abs(category.components.indexOf(candidate) - position)
		}))
		.sort((a, b) => a.distance - b.distance)
		.slice(0, limit)
		.map(({ candidate }) => candidate);
}

/**
 * Routes that must not be indexed: the invented shop products and the checkout. Products stay
 * crawlable (`follow`), the checkout does not, and neither is listed in the sitemap.
 */
export const NOINDEX_PREFIXES = ['/demo/pages/shop/product/', '/demo/pages/shop/checkout'];

export function isIndexable(path: string): boolean {
	return !NOINDEX_PREFIXES.some((prefix) => path.startsWith(prefix));
}
