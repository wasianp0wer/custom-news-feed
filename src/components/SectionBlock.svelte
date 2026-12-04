<script lang="ts">
	import type { RssItem } from '../util/rss-parser';
	import { StoryUtil } from '../util/story.util';
	import ByLine from './ByLine.svelte';

	interface Props {
		label: string;
		href: string;
		items: RssItem[];
	}

	let { label, href, items }: Props = $props();

	let first = $derived(items[0]);
	let rest = $derived(items.slice(1));
	let thumbnail = $derived(first ? StoryUtil.thumbnail(first) : undefined);
</script>

<section class="section">
	<h2 class="label"><a {href}>{label}</a></h2>
	<div class="body">
		{#if first}
			<article class="first">
				{#if thumbnail}
					<img src={thumbnail.url} alt="" />
				{/if}
				<h3><a href={first.link} target={StoryUtil.linkTarget(first.link)}>{@html first.title}</a></h3>
				<div class="by"><ByLine creator={first.dc_creator} publishedAt={first.pubDate} /></div>
			</article>
		{/if}
		{#if rest.length > 0}
			<ul>
				{#each rest as item}
					<li>
						<h4><a href={item.link} target={StoryUtil.linkTarget(item.link)}>{@html item.title}</a></h4>
						<div class="by"><ByLine creator={item.dc_creator} publishedAt={item.pubDate} /></div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.section {
		margin-top: 30px;
	}
	.label {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0 0 12px;
		font-family: var(--font-ui);
		font-size: var(--size-section-label);
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.label::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--color-accent);
	}
	.label a {
		color: var(--color-accent);
		text-decoration: none;
	}
	.body {
		display: grid;
		grid-template-columns: 1.4fr 1fr;
		gap: var(--gutter);
	}
	img {
		display: block;
		width: 100%;
		height: auto;
		max-height: var(--img-max-section, none);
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
	h4 {
		margin: 0;
		font-family: var(--font-headline);
		font-weight: var(--headline-weight);
		font-size: var(--size-headline-only);
		line-height: var(--headline-line-height);
	}
	h3 a,
	h4 a {
		color: inherit;
		text-decoration: none;
	}
	h3 a:hover,
	h4 a:hover {
		text-decoration: underline;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		padding: 8px 0;
	}
	li:first-child {
		padding-top: 0;
	}
	li + li {
		border-top: 1px solid var(--color-rule);
	}
	.by {
		margin-top: 4px;
	}
	@media (max-width: 700px) {
		.body {
			grid-template-columns: 1fr;
		}
	}
</style>
