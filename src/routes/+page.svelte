<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import BreakingBanner from '../components/BreakingBanner.svelte';
	import HeadlineList from '../components/HeadlineList.svelte';
	import InTheNews from '../components/InTheNews.svelte';
	import LeadStory from '../components/LeadStory.svelte';
	import Rail from '../components/Rail.svelte';
	import SectionBlock from '../components/SectionBlock.svelte';
	import TierStory from '../components/TierStory.svelte';
	import { layoutConfig } from '../config/layout-config';
	import { chunk, planFrontPage } from '../util/front-page';
	import { maxHeightCss } from '../util/image-crop';
	import type { PageData } from './$types';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const plan = $derived(planFrontPage(data));
	const layout = $derived(plan.layout);
	const headlineColumns = $derived(chunk(plan.headlineStories, layout.headlinesPerColumn));

	let interval: ReturnType<typeof setInterval> | undefined;

	onMount(() => {
		interval = setInterval(
			() => {
				if (!document.hidden) {
					invalidateAll();
				}
			},
			1000 * 60 * 5
		);
	});

	onDestroy(() => {
		if (interval) clearInterval(interval);
	});
</script>

{#if data.breakingNewsItem}
	<BreakingBanner item={data.breakingNewsItem} />
{/if}
{#if data.itnItems.length > 0}
	<div class="itn-wrap"><InTheNews items={data.itnItems} /></div>
{/if}

<div class="layout">
	<div class="main" class:rules={layout.columnRules} style="--cols: {layout.columns}">
		{#if plan.lead}
			<div class="lead-cell" style="grid-column: span {layout.leadSpan}; --img-max-lead: {maxHeightCss(layout.leadImageMaxHeight)}">
				<LeadStory item={plan.lead} related={plan.related} {layout} showKicker={plan.showKicker} kicker={plan.kicker} />
			</div>
		{/if}
		{#each plan.imageStories as item, index}
			<div class="cell t2">
				<TierStory {item} showDek={layout.imageDek} highlightTime={index < 4} />
			</div>
		{/each}
		{#each headlineColumns as items, index (index)}
			<div class="cell compact">
				<HeadlineList {items} />
			</div>
		{/each}
	</div>
	<Rail opinion={plan.opinion} latest={plan.latest} />
</div>

{#each plan.sections as section (section.key)}
	<SectionBlock label={section.label} href={section.href} items={section.items} />
{/each}

<svelte:head>
	<title>Home - 2602 News</title>
	<meta name="description" content="News for the 703, 571, and 202." />
</svelte:head>

<style>
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 240px;
		gap: 0 var(--gutter);
		margin-top: 16px;
	}
	.main {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: var(--gutter);
		grid-auto-flow: dense;
		align-content: start;
		min-width: 0;
	}
	.lead-cell,
	.cell {
		min-width: 0;
	}
	.rules .cell.t2,
	.rules .cell.compact {
		border-top: 1px solid var(--color-rule);
		padding-top: 12px;
	}

	@media (max-width: 700px) {
		.itn-wrap {
			display: none;
		}
		.layout {
			grid-template-columns: 1fr;
		}
		.main {
			grid-template-columns: 1fr;
		}
		.main > :global(*) {
			grid-column: 1 / -1 !important;
		}
	}
</style>
