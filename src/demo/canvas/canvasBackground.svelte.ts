import { isBrowser } from '$lib/timing';
import { readStored, writeStored } from '../utils';
import { DEFAULT_SURFACE, isCanvasSurface, type CanvasSurface } from './canvasSurfaces';

const SURFACE_KEY = 'vital-ui-demo:canvas-surface';

export function parseSurface(stored: string | null): CanvasSurface {
	return isCanvasSurface(stored) ? stored : DEFAULT_SURFACE;
}

let ground = $state<CanvasSurface>(DEFAULT_SURFACE);

function saveSurface() {
	writeStored(SURFACE_KEY, ground);
}

/**
 * The ground behind every preview on the page. One store feeds all of them, so the playground
 * and each section change together and a page never switches ground halfway down.
 */
export const canvasBackground = {
	get surface(): CanvasSurface {
		return ground;
	},
	/** Picks the visitor's last choice back up; the demo shell calls it once on mount. */
	restore() {
		if (isBrowser) {
			ground = parseSurface(readStored(SURFACE_KEY));
		}
	},
	setSurface(surface: CanvasSurface) {
		ground = surface;
		saveSurface();
	}
};
