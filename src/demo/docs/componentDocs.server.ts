import { extractComponentDoc, resolveVariantType, type ComponentDoc } from './extractComponentDoc';

// Raw sources are read on the server only: the prerender turns them into page data, so the
// client bundle never carries them.
const sources = import.meta.glob<string>('/src/lib/components/*/*/*.svelte', {
	query: '?raw',
	import: 'default',
	eager: true
});
const variantSources = Object.values(
	import.meta.glob<string>('/src/lib/components/*/*/variants.ts', {
		query: '?raw',
		import: 'default',
		eager: true
	})
);

/** What a component documents about itself, or `undefined` when its file is not found. */
export function loadComponentDoc(componentName: string): ComponentDoc | undefined {
	const key = Object.keys(sources).find((path) => path.endsWith(`/${componentName}.svelte`));
	const source = key ? sources[key] : undefined;
	if (source === undefined) {
		return undefined;
	}
	const doc = extractComponentDoc(source);

	return {
		...doc,
		props: doc.props.map((prop) => ({
			...prop,
			type: resolveVariantType(prop.type, variantSources)
		}))
	};
}
