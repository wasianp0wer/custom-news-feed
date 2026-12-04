<script lang="ts">
	import type { ItnItem } from '../util/itn-parser';
	import { StoryUtil } from '../util/story.util';

	interface Props {
		items: ItnItem[];
	}

	let { items }: Props = $props();
</script>

<div class="itn">
	<b class="label">In the news</b>
	{#each items as item}
		<span class="entry">
			{#if item.link}
				<a href={item.link} target={StoryUtil.linkTarget(item.link)}>{item.title}</a>
			{:else}
				<span class="plain">{item.title}</span>
			{/if}
			<span class="tooltip">{item.description}</span>
		</span>
	{/each}
</div>

<style>
	.itn {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
		padding: 9px 12px;
		margin: 12px 0 0;
		background: var(--color-itn-bg);
		font-family: var(--font-ui);
		font-size: 12px;
	}
	.label {
		color: var(--color-accent);
	}
	.entry {
		position: relative;
		display: inline-block;
	}
	a {
		color: inherit;
		text-decoration: none;
	}
	a:hover {
		text-decoration: underline;
	}
	.tooltip {
		visibility: hidden;
		opacity: 0;
		position: absolute;
		z-index: 10000;
		top: 125%;
		left: 50%;
		width: 250px;
		margin-left: -125px;
		padding: 8px;
		background: #333;
		color: #fff;
		text-align: left;
		font-size: 12px;
		font-weight: normal;
		line-height: 1.4;
		white-space: normal;
		pointer-events: none;
		transition: opacity 0.3s;
	}
	.tooltip::after {
		content: '';
		position: absolute;
		bottom: 100%;
		left: 50%;
		margin-left: -5px;
		border: 5px solid transparent;
		border-bottom-color: #333;
	}
	.entry:hover .tooltip {
		visibility: visible;
		opacity: 1;
	}
</style>
