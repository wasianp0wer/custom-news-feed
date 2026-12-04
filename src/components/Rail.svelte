<script lang="ts">
	import type { RssItem } from '../util/rss-parser';
	import { StoryUtil } from '../util/story.util';
	import ByLine from './ByLine.svelte';

	interface Props {
		opinion: RssItem[];
		latest: RssItem[];
	}

	let { opinion, latest }: Props = $props();
</script>

<aside class="rail">
	{#if opinion.length > 0}
		<section>
			<div class="label">Opinion</div>
			{#each opinion as item}
				<div class="item">
					{#if item.dc_creator}<span class="author">{item.dc_creator}</span>{/if}
					<h3><a href={item.link} target={StoryUtil.linkTarget(item.link)}>{@html item.title}</a></h3>
				</div>
			{/each}
			<a class="more" href="/opinions">More opinion ›</a>
		</section>
	{/if}
	{#if latest.length > 0}
		<section>
			<div class="label">Latest</div>
			{#each latest as item}
				<div class="item">
					<h3><a href={item.link} target={StoryUtil.linkTarget(item.link)}>{@html item.title}</a></h3>
					<ByLine creator={item.dc_creator} publishedAt={item.pubDate} showBreakingTime={true} breakingMinutes={60} />
				</div>
			{/each}
		</section>
	{/if}
</aside>

<style>
	.rail {
		min-width: 0;
	}
	section + section {
		margin-top: 18px;
	}
	.label {
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-accent);
		padding-bottom: 6px;
		border-bottom: 2px solid var(--color-accent);
	}
	.item {
		padding: 9px 0;
	}
	.item + .item {
		border-top: 1px solid var(--color-rule);
	}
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
	h3 {
		margin: 0 0 3px;
		font-family: var(--font-headline);
		font-weight: 400;
		font-size: var(--size-rail);
		line-height: var(--headline-line-height);
	}
	h3 a {
		color: inherit;
		text-decoration: none;
	}
	h3 a:hover {
		text-decoration: underline;
	}
	.more {
		display: block;
		margin-top: 6px;
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 600;
		color: var(--color-accent);
		text-decoration: none;
	}
	.more:hover {
		text-decoration: underline;
	}
</style>
