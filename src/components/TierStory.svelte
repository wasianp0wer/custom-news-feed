<script lang="ts">
	import type { RssItem } from '../util/rss-parser';
	import { StoryUtil } from '../util/story.util';
	import ByLine from './ByLine.svelte';

	interface Props {
		item: RssItem;
		showDek: boolean;
		highlightTime?: boolean;
		showAuthor?: boolean;
	}

	let { item, showDek, highlightTime = false, showAuthor = false }: Props = $props();

	let thumbnail = $derived(StoryUtil.thumbnail(item));
</script>

<article class="tier" class:noimg={!thumbnail}>
	{#if thumbnail}
		<img src={thumbnail.url} alt="" />
	{/if}
	{#if showAuthor && item.dc_creator}
		<span class="author">{item.dc_creator}</span>
	{/if}
	<h3><a href={item.link} target={StoryUtil.linkTarget(item.link)}>{@html item.title}</a></h3>
	{#if showDek}
		<div class="dek">{@html item.description}</div>
	{/if}
	<div class="by"><ByLine creator={item.dc_creator} publishedAt={item.pubDate} showBreakingTime={highlightTime} showCreator={!showAuthor} /></div>
</article>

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
	.tier {
		min-width: 0;
	}
	img {
		display: block;
		width: 100%;
		height: auto;
		max-height: var(--img-max-tier, none);
		object-fit: cover;
		object-position: var(--img-focus, center);
	}
	h3 {
		margin: 8px 0 0;
		font-family: var(--font-headline);
		font-weight: var(--headline-weight);
		font-size: var(--size-tier-headline);
		line-height: var(--headline-line-height);
	}
	.noimg h3 {
		margin-top: 0;
	}
	h3 a {
		color: inherit;
		text-decoration: none;
	}
	h3 a:hover {
		text-decoration: underline;
	}
	.dek {
		margin: 6px 0 0;
		font-family: var(--font-body);
		font-size: var(--size-dek);
		line-height: 1.4;
	}
	.dek :global(img) {
		display: none;
	}
	.by {
		margin-top: 6px;
	}
	@media (max-width: 700px) {
		.tier {
			display: grid;
			grid-template-columns: 1fr 96px;
			gap: 12px;
			align-items: start;
		}
		img {
			grid-column: 2;
			grid-row: 1 / span 3;
		}
		.tier.noimg {
			grid-template-columns: 1fr;
		}
		h3 {
			margin-top: 0;
			grid-column: 1;
		}
		.dek {
			display: none;
		}
		.by {
			grid-column: 1;
		}
	}
</style>
