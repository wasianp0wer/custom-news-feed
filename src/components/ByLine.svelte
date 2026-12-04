<script lang="ts">
	import { StoryUtil } from '../util/story.util';
	import Dateline from './Dateline.svelte';

	interface Props {
		creator: string;
		publishedAt?: Date;
		showBreakingTime?: boolean;
		breakingMinutes?: number;
		showCreator?: boolean;
	}

	let { creator, publishedAt, showBreakingTime = false, breakingMinutes, showCreator = true }: Props = $props();
</script>

<small>
	{#if showCreator}
		{StoryUtil.byLinePrefix(creator)}
		{creator}
	{/if}
	{#if publishedAt}
		{#if showCreator}•{/if} <Dateline {publishedAt} breakingMinutes={showBreakingTime ? (breakingMinutes ?? 30) : undefined} />
	{/if}
</small>

<style>
	small {
		font-family: var(--font-ui);
		font-size: 11px;
		color: #6f6f6f;
	}
</style>
