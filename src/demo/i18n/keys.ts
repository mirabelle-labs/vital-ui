/** A message key: `area.name`, as in `landing.hero`. Anything else is a text that came from data. */
const KEY = /^[a-z][A-Za-z0-9]*(\.[A-Za-z0-9]+)+$/;

export function isKey(text: string): boolean {
	return KEY.test(text);
}

function slug(text: string): string {
	const words =
		text
			.replace(/\{[^}]*\}/g, ' ')
			.match(/[A-Za-z0-9]+/g)
			?.slice(0, 4) ?? [];
	const [first = 'text', ...rest] = words;
	const camel =
		first.toLowerCase() +
		rest.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
	return camel.slice(0, 28);
}

/** FNV-1a over the UTF-16 units: short, stable, and the same in the build script. */
function hash(text: string): string {
	let h = 0x811c9dc5;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 0x01000193) >>> 0;
	}
	return h.toString(36).slice(-4);
}

/**
 * The key of a text that lives in data (a registry description, a demo title): the English
 * stays in the data, the translations are filed under this key in `messages/<lang>/dyn.json`.
 */
export function dynamicKey(text: string): string {
	return `dyn.${slug(text)}.${hash(text)}`;
}
