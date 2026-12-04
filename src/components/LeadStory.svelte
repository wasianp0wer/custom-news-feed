<script lang="ts">
	import type { DayLayout } from '../util/config';
	import type { RssItem } from '../util/rss-parser';
	import { StoryUtil } from '../util/story.util';
	import ByLine from './ByLine.svelte';

	interface Props {
		item: RssItem;
		related: RssItem[];
		layout: DayLayout;
		showKicker: boolean;
		kicker: string;
		showAuthor?: boolean;
	}

	let { item, related, layout, showKicker, kicker, showAuthor = false }: Props = $props();

	let thumbnail = $derived(StoryUtil.thumbnail(item));
	let isHero = $derived(layout.leadStyle === 'hero' && !!thumbnail);
</script>

{#snippet text()}
	{#if showKicker && kicker}
		<div class="kicker">{kicker}</div>
	{/if}
	{#if showAuthor && item.dc_creator}
		<span class="author">{item.dc_creator}</span>
	{/if}
	<h1 style="font-size: {layout.leadHeadlineSize}px"><a href={item.link} target={StoryUtil.linkTarget(item.link)}>{@html item.title}</a></h1>
	{#if layout.showDek}
		<div class="dek">{@html item.description}</div>
	{/if}
	<div class="by"><ByLine creator={item.dc_creator} publishedAt={item.pubDate} showBreakingTime={true} showCreator={!showAuthor} /></div>
{/snippet}

<div class="lead" class:hero={isHero} class:top={!isHero} style="--lead-size: {layout.leadHeadlineSize}px">
	{#if isHero && thumbnail}
		<div class="heroimg">
			<img src={thumbnail.url} alt="" style="height: {layout.leadImageHeight}px" />
			<div class="overlay">{@render text()}</div>
		</div>
	{:else}
		{#if thumbnail}
			<img class="topimg" src={thumbnail.url} alt="" style="height: {layout.leadImageHeight}px" />
		{/if}
		<div class="text">{@render text()}</div>
	{/if}
	{#if related.length > 0}
		<ul class="related {layout.relatedStyle}" style="--related-size: {layout.relatedSize}px">
			{#each related as r}
				<li><a href={r.link} target={StoryUtil.linkTarget(r.link)}>{@html r.title}</a></li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.author {
		display: block;
		font-family: var(--font-ui);
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--color-accent);
		margin-bottom: 3px;
	}
	.lead {
		min-width: 0;
	}
	img {
		display: block;
		width: 100%;
		object-fit: cover;
	}
	.topimg {
		margin-bottom: 12px;
	}
	.heroimg {
		position: relative;
	}
	.overlay {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 60px 22px 18px;
		background: linear-gradient(transparent, rgba(0, 0, 0, 0.78));
		color: #fff;
	}
	.overlay :global(a),
	.overlay :global(small),
	.overlay :global(span) {
		color: #fff;
	}
	.kicker {
		display: inline-block;
		font-family: var(--font-ui);
		font-size: 10px;
		font-weight: 700;
		line-height: 1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #fff;
		background: var(--color-breaking);
		padding: 3px 6px;
		margin-bottom: 7px;
	}
	h1 {
		margin: 0;
		font-family: var(--font-headline);
		font-weight: var(--headline-weight);
		line-height: var(--headline-line-height);
	}
	h1 a {
		color: inherit;
		text-decoration: none;
	}
	h1 a:hover {
		text-decoration: underline;
	}
	.dek {
		margin: 8px 0 0;
		font-family: var(--font-body);
		font-size: var(--size-dek);
		line-height: 1.4;
	}
	.dek :global(img) {
		display: none;
	}
	.by {
		margin-top: 8px;
	}
	.related {
		list-style: none;
		margin: 12px 0 0;
		padding: 0;
	}
	.related li {
		font-family: var(--font-headline);
		font-weight: var(--headline-weight);
		font-size: var(--related-size);
		line-height: 1.3;
	}
	.related a {
		color: inherit;
		text-decoration: none;
	}
	.related a:hover {
		text-decoration: underline;
	}
	.related.bar li {
		padding: 2px 0 2px 12px;
		border-left: 3px solid var(--color-accent);
		margin-bottom: 8px;
	}
	.related.row {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--gutter);
		border-top: 1px solid var(--color-rule);
		padding-top: 10px;
	}
	@media (max-width: 700px) {
		h1 {
			font-size: calc(var(--lead-size) * 0.78) !important;
		}
		.heroimg img,
		.topimg {
			height: auto !important;
			max-height: 240px;
			aspect-ratio: 3 / 2;
			object-fit: cover;
		}
		.related.row {
			grid-template-columns: 1fr;
		}
		.overlay {
			position: static;
			background: none;
			color: inherit;
			padding: 10px 0 0;
		}
		.overlay :global(a),
		.overlay :global(small),
		.overlay :global(span) {
			color: inherit;
		}
	}
</style>
