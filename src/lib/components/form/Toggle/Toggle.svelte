<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { cn } from '$lib/utils/cn';
	import { toggleVariants, type ToggleVariants } from './variants';

	interface Props extends Omit<HTMLButtonAttributes, 'class'> {
		pressed?: boolean;
		variant?: ToggleVariants['variant'];
		size?: ToggleVariants['size'];
		class?: string;
		children?: Snippet;
	}

	let {
		pressed = $bindable(false),
		variant,
		size,
		class: className,
		children,
		onclick,
		...rest
	}: Props = $props();
</script>

<button
	type="button"
	{...rest}
	aria-pressed={pressed}
	onclick={(e) => {
		pressed = !pressed;
		onclick?.(e);
	}}
	class={cn(toggleVariants({ variant, size, pressed }), className)}
>
	{@render children?.()}
</button>
