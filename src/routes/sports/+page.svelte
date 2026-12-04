<script lang="ts">
	import HeadlineList from '../../components/HeadlineList.svelte';
	import SectionFront from '../../components/SectionFront.svelte';
	import type { PageData } from './$types';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	let sportsItems = $derived.by(() => data.sportsItems.filter((item) => !item.description.toLowerCase().includes('how to watch')));
	let howToWatchItems = $derived.by(() => data.sportsItems.filter((item) => item.description.toLowerCase().includes('how to watch')));
</script>

{#snippet howToWatch()}
	<h3 class="aside-title">How to watch</h3>
	<HeadlineList items={howToWatchItems.slice(0, 4)} />
{/snippet}

<SectionFront title="Sports" items={sportsItems} aside={howToWatchItems.length > 0 ? howToWatch : undefined} />

<style>
	.aside-title {
		margin: 0 0 10px;
		font-family: var(--font-ui);
		font-size: var(--size-section-label);
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-accent);
	}
</style>
