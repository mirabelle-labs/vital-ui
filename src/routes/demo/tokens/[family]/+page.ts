import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';
import { tokenFamilies } from '$demo';

export const load: PageLoad = ({ params }) => {
	const family = tokenFamilies.find((candidate) => candidate.id === params.family);
	if (!family) {
		error(404, `Unknown token family "${params.family}"`);
	}
	return { family };
};

export const entries: EntryGenerator = () => tokenFamilies.map((family) => ({ family: family.id }));
