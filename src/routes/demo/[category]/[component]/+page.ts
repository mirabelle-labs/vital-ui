import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';
import { allComponents, componentMeta, demoLoader, findCategory, findComponent } from '$demo';
import { relatedComponents } from '$demo';
import { localeFromPath } from '$demo/i18n';

export const load: PageLoad = async ({ params, data, url, parent }) => {
	// The layout load fetches the language catalog; the meta below needs it first.
	await parent();
	const category = findCategory(params.category);
	const component = category ? findComponent(category.slug, params.component) : undefined;
	if (!category || !component) {
		error(404, `Unknown component "${params.category}/${params.component}"`);
	}
	if (!demoLoader(category.slug, component.name)) {
		error(404, `No demo for ${component.name}`);
	}
	return {
		category,
		component,
		doc: data.doc,
		meta: componentMeta(component, data.doc?.props.length, localeFromPath(url.pathname)),
		related: relatedComponents(category, component)
	};
};

export const entries: EntryGenerator = () =>
	allComponents.map(({ category, component }) => ({
		category: category.slug,
		component: component.slug
	}));
