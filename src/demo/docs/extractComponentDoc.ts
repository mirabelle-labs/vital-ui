export interface DocProp {
	name: string;
	type: string;
	required: boolean;
	description: string;
}

export interface ComponentDoc {
	/** Prose of the doc comment above `interface Props`, without the `@example` block. */
	summary: string;
	/** The `@example` block, if the source has one. */
	example: string;
	props: DocProp[];
}

const OPENERS = '([{<';
const CLOSERS = ')]}>';

/** Text between the braces that open at `from`, and the index after the closing one. */
function braceBody(source: string, from: number): { body: string; end: number } | undefined {
	const open = source.indexOf('{', from);
	if (open < 0) {
		return undefined;
	}
	let depth = 0;
	for (let index = open; index < source.length; index++) {
		const char = source.charAt(index);
		if (char === '{') {
			depth++;
		} else if (char === '}') {
			depth--;
			if (depth === 0) {
				return { body: source.slice(open + 1, index), end: index + 1 };
			}
		}
	}
	return undefined;
}

/** Strips the `*` gutter and leading blank lines of a JSDoc body. */
function cleanJsDoc(raw: string): string {
	return raw
		.split('\n')
		.map((line) => line.replace(/^\s*\*? ?/, '').trimEnd())
		.join('\n')
		.trim();
}

function splitExample(doc: string): { summary: string; example: string } {
	const marker = doc.indexOf('@example');
	if (marker < 0) {
		return { summary: doc.replace(/\s*\n\s*/g, ' ').trim(), example: '' };
	}
	return {
		summary: doc
			.slice(0, marker)
			.replace(/\s*\n\s*/g, ' ')
			.trim(),
		example: doc
			.slice(marker + '@example'.length)
			.replace(/^\s*\n/, '')
			.trim()
	};
}

/** True when `>` at `index` closes a generic rather than an arrow or a `>=`. */
function closesGeneric(text: string, index: number): boolean {
	return text.charAt(index - 1) !== '=';
}

/** Splits an interface body into members, honouring nesting so a union or a callback stays whole. */
function splitMembers(body: string): { comment: string; text: string }[] {
	const members: { comment: string; text: string }[] = [];
	let comment = '';
	let current = '';
	let depth = 0;
	let index = 0;

	const flush = (): void => {
		const text = current.replace(/\s+/g, ' ').trim();
		if (text) {
			members.push({ comment, text });
			comment = '';
		}
		current = '';
	};

	while (index < body.length) {
		const char = body.charAt(index);
		const next = body.slice(index, index + 3);

		if (depth === 0 && next === '/**') {
			flush();
			const end = body.indexOf('*/', index);
			comment = cleanJsDoc(body.slice(index + 3, end < 0 ? body.length : end));
			index = end < 0 ? body.length : end + 2;
			continue;
		}
		if (depth === 0 && body.startsWith('//', index)) {
			const end = body.indexOf('\n', index);
			index = end < 0 ? body.length : end;
			continue;
		}
		if (OPENERS.includes(char)) {
			depth++;
		} else if (CLOSERS.includes(char) && (char !== '>' || closesGeneric(body, index))) {
			depth--;
		}
		if (depth === 0 && (char === ';' || char === ',' || char === '\n')) {
			// A newline continues the member while it leads into a union or ends on an operator.
			const rest = body.slice(index + 1).trimStart();
			const unfinished = /[|&:?]$/.test(current.trim()) || rest.startsWith('|');
			if (char === '\n' && (unfinished || !current.trim())) {
				current += ' ';
				index++;
				continue;
			}
			flush();
			index++;
			continue;
		}
		current += char;
		index++;
	}
	flush();
	return members;
}

function toProp(member: { comment: string; text: string }): DocProp | undefined {
	const match = /^(?:readonly\s+)?([A-Za-z_$][\w$]*)(\?)?\s*:\s*(.+)$/.exec(member.text);
	if (!match) {
		return undefined;
	}
	const [, name = '', optional, type = ''] = match;
	return {
		name,
		type: type.trim(),
		required: !optional,
		description: member.comment.replace(/\s*\n\s*/g, ' ')
	};
}

/**
 * Reads what a component documents about itself: the doc comment above `interface Props`
 * and the props with their own comments. Source in, plain data out; nothing is invented.
 */
export function extractComponentDoc(source: string): ComponentDoc {
	const declaration = /interface\s+Props\b[^{]*/.exec(source);
	if (!declaration) {
		return { summary: '', example: '', props: [] };
	}

	const before = source.slice(0, declaration.index);
	const closing = before.lastIndexOf('*/');
	let summary = '';
	let example = '';
	if (closing >= 0 && before.slice(closing + 2).trim() === '') {
		const opening = before.lastIndexOf('/**', closing);
		if (opening >= 0) {
			({ summary, example } = splitExample(cleanJsDoc(before.slice(opening + 3, closing))));
		}
	}

	const block = braceBody(source, declaration.index + declaration[0].length - 1);
	const props = block
		? splitMembers(block.body)
				.map(toProp)
				.filter((prop): prop is DocProp => prop !== undefined && prop.name !== 'class')
		: [];

	return { summary, example, props };
}

/** Top-level keys of an object literal body: `{ sm: '…', md: '…' }` → `['sm', 'md']`. */
function topLevelKeys(body: string): string[] {
	const keys: string[] = [];
	let depth = 0;
	let quote = '';
	let atKey = true;
	let index = 0;

	while (index < body.length) {
		const char = body.charAt(index);
		if (quote) {
			if (char === '\\') {
				index++;
			} else if (char === quote) {
				quote = '';
			}
		} else if (char === "'" || char === '"' || char === '`') {
			if (depth === 0 && atKey) {
				const end = body.indexOf(char, index + 1);
				keys.push(body.slice(index + 1, end));
				atKey = false;
				index = end;
			} else {
				quote = char;
			}
		} else if (char === '{' || char === '[' || char === '(') {
			depth++;
		} else if (char === '}' || char === ']' || char === ')') {
			depth--;
		} else if (depth === 0 && char === ',') {
			atKey = true;
		} else if (depth === 0 && atKey && /[A-Za-z_$]/.test(char)) {
			const word = /^[\w$-]+/.exec(body.slice(index))?.[0] ?? char;
			keys.push(word);
			atKey = false;
			index += word.length - 1;
		}
		index++;
	}
	return keys;
}

/** Body of `name: { … }` found at the top level of `source`, quote-aware. */
function namedBlock(source: string, name: string): string | undefined {
	const match = new RegExp(`(?:^|[\\s,{])${name}\\s*:\\s*\\{`).exec(source);
	if (!match) {
		return undefined;
	}
	return braceBody(source, match.index + match[0].length - 1)?.body;
}

/** Variant types whose cva is not named after the type: `IconVariants` spans two of them. */
const VARIANT_ALIASES: Record<string, string[]> = {
	Icon: ['iconGlyphVariants', 'iconWeightVariants']
};

/** Keys of `axis` inside the cva called `constant`, when it is written as an object literal. */
function axisKeys(sources: string[], constant: string, axis: string): string[] {
	for (const source of sources) {
		const start = source.indexOf(`export const ${constant} = cva(`);
		if (start < 0) {
			continue;
		}
		const axes = namedBlock(source.slice(start), 'variants');
		const body = axes ? namedBlock(axes, axis) : undefined;
		if (body) {
			return topLevelKeys(body);
		}
		// `gap: gapVariants`: the axis points at an object declared elsewhere in the family.
		const alias = axes
			? new RegExp(`(?:^|[\\s,{])${axis}\\s*:\\s*([A-Za-z_$][\\w$]*)\\s*[,}\\n]`).exec(axes)?.[1]
			: undefined;
		if (alias) {
			for (const other of sources) {
				const declared = new RegExp(`const ${alias}\\s*(?::[^=]+)?=\\s*\\{`).exec(other);
				if (declared) {
					return topLevelKeys(
						braceBody(other, declared.index + declared[0].length - 1)?.body ?? ''
					);
				}
			}
		}
	}
	return [];
}

/**
 * `ButtonVariants['variant']` → `'primary' | 'secondary' | …`, read from the family's own
 * `variants.ts`. Any other type, or an axis that cannot be found, comes back unchanged.
 */
export function resolveVariantType(type: string, variantSources: string[]): string {
	const match = /^(\w+)Variants\['(\w+)'\]$/.exec(type);
	if (!match) {
		return type;
	}
	const [, family = '', axis = ''] = match;
	const own = `${family.charAt(0).toLowerCase()}${family.slice(1)}Variants`;

	for (const constant of [own, ...(VARIANT_ALIASES[family] ?? [])]) {
		const keys = axisKeys(variantSources, constant, axis);
		if (keys.length > 0) {
			return keys.includes('true') && keys.includes('false')
				? 'boolean'
				: keys.map((key) => `'${key}'`).join(' | ');
		}
	}
	return type;
}
