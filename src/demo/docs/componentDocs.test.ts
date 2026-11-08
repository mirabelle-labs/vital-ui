import { describe, expect, it } from 'vitest';
import { allComponents } from '../registry';
import { loadComponentDoc } from './componentDocs.server';

describe('loadComponentDoc', () => {
	it('finds the source and props of every registered component', () => {
		const empty = allComponents
			.filter(({ component }) => (loadComponentDoc(component.name)?.props.length ?? 0) === 0)
			.map(({ component }) => component.name);
		expect(empty).toEqual([]);
	});

	it('resolves variant axes to their real options', () => {
		const button = loadComponentDoc('Button');
		const variant = button?.props.find((prop) => prop.name === 'variant');
		expect(variant?.type).toContain("'primary'");
		expect(variant?.type).not.toContain('Variants[');
	});

	it('keeps the author-written example of DataTable', () => {
		expect(loadComponentDoc('DataTable')?.example).toContain('<DataTable');
	});

	it('resolves axes that point at a shared object and types spanning two cva', () => {
		const gap = loadComponentDoc('FlexCol')?.props.find((prop) => prop.name === 'gap');
		expect(gap?.type).toContain("'md'");
		const weight = loadComponentDoc('Icon')?.props.find((prop) => prop.name === 'weight');
		expect(weight?.type).toContain("'solid'");
		const size = loadComponentDoc('Icon')?.props.find((prop) => prop.name === 'size');
		expect(size?.type).not.toContain('Variants[');
	});

	it('leaves no variant type unresolved in any component', () => {
		const left = allComponents.flatMap(({ component }) =>
			(loadComponentDoc(component.name)?.props ?? [])
				.filter((prop) => /Variants\['/.test(prop.type))
				.map((prop) => `${component.name}.${prop.name}`)
		);
		expect(left).toEqual([]);
	});
});
