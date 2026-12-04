<script lang="ts">
	import type { RssItem } from '../util/rss-parser';
	import { StoryUtil } from '../util/story.util';

	interface Props {
		item: RssItem;
	}

	let { item }: Props = $props();
</script>

<div class="banner">BREAKING: <a href={item.link} target={StoryUtil.linkTarget(item.link)}>{@html item.title}</a></div>

<style>
	.banner {
		background: var(--color-breaking);
		color: #fff;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		padding: 9px 12px;
		margin-top: 12px;
	}
	a {
		color: inherit;
		text-decoration: none;
	}
	a:hover {
		text-decoration: underline;
	}
</style>
