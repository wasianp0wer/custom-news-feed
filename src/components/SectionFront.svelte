<script lang="ts">
	import { maxHeightCss } from '../util/image-crop';
	import type { Snippet } from 'svelte';
	import { layoutConfig } from '../config/layout-config';
	import { chunk, planSectionFront } from '../util/front-page';
	import type { RssItem } from '../util/rss-parser';
	import HeadlineList from './HeadlineList.svelte';
	import LeadStory from './LeadStory.svelte';
	import TierStory from './TierStory.svelte';

	interface Props {
		title: string;
		items: RssItem[];
		showAuthor?: boolean;
		aside?: Snippet;
	}

	let { title, items, showAuthor = false, aside }: Props = $props();

	const layout = layoutConfig.days.slow;
	const listColumns = 4;

	let plan = $derived(planSectionFront(items));
	let listSize = $derived(Math.max(1, Math.ceil(plan.headlineStories.length / listColumns)));
	let lists = $derived(chunk(plan.headlineStories, listSize));
</script>

<section class="front">
	<h2 class="label">{title}</h2>
	<div class="wrap" class:withAside={!!aside}>
		<div class="main">
			<div class="grid" style="--cols: {layout.columns}; --lead-span: {layout.leadSpan}">
				{#if plan.lead}
					<div class="lead" style="--img-max-lead: {maxHeightCss(layoutConfig.images.sectionLeadMaxHeight)}">
						<LeadStory item={plan.lead} related={[]} {layout} showKicker={false} kicker="" {showAuthor} />
					</div>
				{/if}
				{#if plan.imageStories.length > 0}
					<div class="images">
						{#each plan.imageStories as item}
							<TierStory {item} showDek={layout.imageDek} {showAuthor} />
						{/each}
					</div>
				{/if}
			</div>
			{#if lists.length > 0}
				<div class="lists">
					{#each lists as list, i (i)}
						<div class="listcol">
							<HeadlineList items={list} {showAuthor} />
						</div>
					{/each}
				</div>
			{/if}
		</div>
		{#if aside}
			<aside class="aside">{@render aside()}</aside>
		{/if}
	</div>
</section>

<style>
	.front {
		margin-top: 16px;
	}
	.label {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 16px;
		font-family: var(--font-ui);
		font-size: var(--size-section-label);
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-accent);
	}
	.label::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--color-accent);
	}
	.wrap.withAside {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 240px;
		gap: var(--gutter);
	}
	.main {
		min-width: 0;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: var(--gutter);
	}
	.lead {
		grid-column: span var(--lead-span);
		min-width: 0;
	}
	.images {
		grid-column: span calc(var(--cols) - var(--lead-span));
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--gutter);
		min-width: 0;
	}
	.lists {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--gutter);
		margin-top: 24px;
		padding-top: 16px;
		border-top: 1px solid var(--color-rule);
	}
	.listcol {
		min-width: 0;
	}
	.aside {
		min-width: 0;
		border-left: 1px solid var(--color-rule);
		padding-left: var(--gutter);
	}
	@media (max-width: 700px) {
		.wrap.withAside,
		.grid,
		.images,
		.lists {
			grid-template-columns: 1fr;
		}
		.lead,
		.images {
			grid-column: auto;
		}
		.aside {
			border-left: 0;
			padding-left: 0;
			border-top: 1px solid var(--color-rule);
			padding-top: 16px;
		}
	}
</style>
