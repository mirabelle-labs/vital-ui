import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import Pagination from './nav/Pagination/Pagination.svelte';
import Progress from './feedback/Progress/Progress.svelte';
import LatencyIndicator from './feedback/LatencyIndicator/LatencyIndicator.svelte';
import QuantityInput from './form/QuantityInput/QuantityInput.svelte';

describe('Pagination', () => {
	it('snaps a page above the total to the last page', () => {
		const { getByLabelText, container } = render(Pagination, { props: { page: 9, total: 3 } });

		expect(getByLabelText('Next').hasAttribute('disabled')).toBe(true);
		expect(container.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('3');
	});

	it('renders no page items when there are no pages', () => {
		const { container, getByLabelText } = render(Pagination, { props: { page: 1, total: 0 } });

		expect(container.querySelector('[aria-current="page"]')).toBeNull();
		expect(getByLabelText('Next').hasAttribute('disabled')).toBe(true);
	});
});

describe('Progress', () => {
	it('stays at zero width when max is not positive', () => {
		const { getByRole } = render(Progress, { props: { value: 5, max: 0 } });
		const fill = getByRole('progressbar').firstElementChild;

		expect(fill?.getAttribute('style')).toContain('width: 0%');
	});

	it('names the bar with `label`', () => {
		const { getByRole } = render(Progress, { props: { value: 5, label: 'Upload' } });

		expect(getByRole('progressbar').getAttribute('aria-label')).toBe('Upload');
	});
});

describe('LatencyIndicator', () => {
	it('never reports more lit bars than there are bars', () => {
		const { getByRole } = render(LatencyIndicator, { props: { level: 9, bars: 4 } });

		expect(getByRole('img').getAttribute('aria-label')).toBe('4 of 4 bars');
	});
});

describe('QuantityInput', () => {
	it('brings an out-of-range initial value into range', () => {
		const { getByText, getByLabelText } = render(QuantityInput, {
			props: { value: 50, min: 1, max: 10 }
		});

		expect(getByText('10')).toBeTruthy();
		expect(getByLabelText('Increase quantity').hasAttribute('disabled')).toBe(true);
	});
});
