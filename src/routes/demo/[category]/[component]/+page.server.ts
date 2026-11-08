import type { PageServerLoad } from './$types';
import { findComponent } from '$demo/registry';
import { loadComponentDoc } from '$demo/docs/componentDocs.server';

/** The component's own doc comment and props, read from its source at build time. */
export const load: PageServerLoad = ({ params }) => {
	const component = findComponent(params.category, params.component);
	return { doc: component ? loadComponentDoc(component.name) : undefined };
};
