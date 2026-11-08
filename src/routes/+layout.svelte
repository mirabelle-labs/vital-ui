<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';
	import type { LayoutData } from './$types';

	const { data, children }: { data: LayoutData; children: Snippet } = $props();

	// The server writes `lang` into the first HTML; later navigations keep it in step.
	$effect(() => {
		document.documentElement.lang = data.lang;
	});
</script>

{@render children()}
