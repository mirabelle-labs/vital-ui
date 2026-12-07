<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import {
		progressVariants,
		progressFillVariants,
		type ProgressVariants,
		type ProgressFillVariants
	} from './variants';

	interface Props {
		value?: number;
		max?: number;
		color?: ProgressFillVariants['color'];
		size?: ProgressVariants['size'];
		/** Accessible name of the progress bar. */
		label?: string;
		class?: string;
	}

	const { value = 0, max = 100, color, size, label, class: className }: Props = $props();

	const pct = $derived(max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0);
</script>

<div
	class={cn(progressVariants({ size }), className)}
	role="progressbar"
	aria-label={label}
	aria-valuenow={value}
	aria-valuemin={0}
	aria-valuemax={max}
>
	<div class={progressFillVariants({ color })} style:width="{pct}%"></div>
</div>
