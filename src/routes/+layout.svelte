<script lang="ts">
	import Masthead from '../components/Masthead.svelte';
	import '../app.css';
	import { onMount } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { fade } from 'svelte/transition';
	import Loader from '../components/Loader.svelte';
	import Footer from '../components/Footer.svelte';
	import { layoutConfig } from '../config/layout-config';
	import { imageCropVars } from '../util/image-crop';

	let { children } = $props();

	let enoughTimeElapsedSinceLoadStart = $state(false);

	let finishedLoading = $state(true);

	let showLoading = $derived.by(() => !finishedLoading && enoughTimeElapsedSinceLoadStart);

	onMount(() => {
		beforeNavigate(() => {
			finishedLoading = false;
			enoughTimeElapsedSinceLoadStart = false;
			setTimeout(() => {
				enoughTimeElapsedSinceLoadStart = true;
			}, 250);
		});

		afterNavigate(() => {
			finishedLoading = true;
		});
	});
</script>

<div class="app" style={imageCropVars(layoutConfig.images)}>
	<Masthead />
	<main>
		{#if showLoading}
			<Loader />
		{:else}
			{@render children()}
		{/if}
	</main>

	<Footer />
</div>

<style>
	.app {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
	}

	main {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: 1rem var(--gutter);
		width: 100%;
		max-width: var(--page-max);
		margin: 0 auto;
		box-sizing: border-box;
	}
</style>
