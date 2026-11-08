import { describe, expect, it } from 'vitest';
import { extractComponentDoc, resolveVariantType } from './extractComponentDoc';

const SOURCE = `<script lang="ts">
	/**
	 * A thing that does stuff.
	 * It spans two lines.
	 *
	 * @example
	 * <Thing size="sm" />
	 */
	interface Props {
		/** The size. */
		size?: ThingVariants['size'];
		onpick: (key: string, extra?: { id: number }) => void;
		mode?: 'a' | 'b';
		tone?:
			| 'x'
			| 'y';
		class?: string;
		children?: Snippet;
	}
</script>`;

describe('extractComponentDoc', () => {
	const doc = extractComponentDoc(SOURCE);

	it('reads the summary and the example apart', () => {
		expect(doc.summary).toBe('A thing that does stuff. It spans two lines.');
		expect(doc.example).toBe('<Thing size="sm" />');
	});

	it('reads every prop but class, with its comment and requirement', () => {
		expect(doc.props.map((prop) => prop.name)).toEqual([
			'size',
			'onpick',
			'mode',
			'tone',
			'children'
		]);
		expect(doc.props[0]).toMatchObject({ description: 'The size.', required: false });
		expect(doc.props[1]).toMatchObject({
			type: '(key: string, extra?: { id: number }) => void',
			required: true
		});
		expect(doc.props[3]?.type).toBe("| 'x' | 'y'");
	});

	it('returns nothing for a file without Props', () => {
		expect(extractComponentDoc('<div></div>')).toEqual({ summary: '', example: '', props: [] });
	});
});

describe('resolveVariantType', () => {
	const variants = `export const thingVariants = cva('base', {
		variants: {
			size: { sm: 'h-9 [&>svg]:size-4', md: 'h-10' },
			bordered: { true: 'border', false: '' },
			'quoted-axis': { 'a-b': 'x' }
		},
		defaultVariants: { size: 'md' }
	});`;

	it('lists the options of an axis', () => {
		expect(resolveVariantType("ThingVariants['size']", [variants])).toBe("'sm' | 'md'");
	});

	it('turns a true/false axis into boolean', () => {
		expect(resolveVariantType("ThingVariants['bordered']", [variants])).toBe('boolean');
	});

	it('leaves unknown types alone', () => {
		expect(resolveVariantType("OtherVariants['size']", [variants])).toBe("OtherVariants['size']");
		expect(resolveVariantType('string', [variants])).toBe('string');
	});
});
