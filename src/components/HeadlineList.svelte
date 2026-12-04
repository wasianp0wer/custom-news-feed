<script lang="ts">
	import type { RssItem } from '../util/rss-parser';
	import { StoryUtil } from '../util/story.util';
	import Dateline from './Dateline.svelte';

	interface Props {
		items: RssItem[];
		showAuthor?: boolean;
		showTime?: boolean;
	}

	let { items, showAuthor = false, showTime = false }: Props = $props();
</script>

{#if items.length > 0}
	<ul class="headlines">
		{#each items as item}
			<li>
				{#if showAuthor && item.dc_creator}
					<span class="author">{item.dc_creator}</span>
				{/if}
				<h4><a href={item.link} target={StoryUtil.linkTarget(item.link)}>{@html item.title}</a></h4>
				{#if showTime}
					<div class="time"><Dateline publishedAt={item.pubDate} /></div>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<style>
	.headlines {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		padding: 8px 0;
	}
	li + li {
		border-top: 1px solid var(--color-rule);
	}
	li:first-child {
		padding-top: 0;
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
	h4 {
		margin: 0;
		font-family: var(--font-headline);
		font-weight: var(--headline-weight);
		font-size: var(--size-headline-only);
		line-height: var(--headline-line-height);
	}
	h4 a {
		color: inherit;
		text-decoration: none;
	}
	h4 a:hover {
		text-decoration: underline;
	}
	.time {
		margin-top: 3px;
	}
</style>
