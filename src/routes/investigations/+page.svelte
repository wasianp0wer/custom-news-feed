<script lang="ts">
	import SectionFront from '../../components/SectionFront.svelte';
	import type { PageData } from './$types';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();
</script>

<SectionFront title="Investigations" items={data.investigativeItems} />
