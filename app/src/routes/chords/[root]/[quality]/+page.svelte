<script lang="ts">
    import ChordCard from '#lib/components/ChordCard.svelte';
    import type { PageProps } from './$types';

    let { data }: PageProps = $props();
</script>

<ChordCard card={data.card} />
