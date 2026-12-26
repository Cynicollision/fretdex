<!--
    Strum and Block, joined (AUD-2.2): a tap on either plays the shape that way, and remembers it for a tap on a chord
    box. The last one chosen is in the accent colour.
-->
<script lang="ts">
    import type { ChordPlay } from '#lib/settings/settings.ts';
    import { settings } from '#lib/settings/store.svelte.ts';

    interface Props {
        onplay: (how: ChordPlay) => void;
        /** While there's nothing to play. */
        disabled?: boolean;
    }

    let { onplay, disabled = false }: Props = $props();

    const PLAYS: readonly { readonly how: ChordPlay; readonly label: string }[] = [
        { how: 'strum', label: 'Strum' },
        { how: 'block', label: 'Block' }
    ];

    function choose(how: ChordPlay) {
        onplay(how);
        if (how !== settings.current.chordPlay) void settings.update(s => ({ ...s, chordPlay: how }));
    }
</script>

<div class="plays" role="group" aria-label="How it plays">
    {#each PLAYS as { how, label } (how)}
        <button type="button" {disabled} aria-pressed={settings.current.chordPlay === how} onclick={() => choose(how)}>
            {label}
        </button>
    {/each}
</div>

<style>
    .plays {
        display: flex;
        flex: none;
    }

    button {
        min-height: var(--tap);
        min-width: var(--tap);
        padding: 0 12px;
        border: 1px solid var(--line);
        background: var(--surface-2);
        color: var(--text);
        font: inherit;
        font-size: var(--text-m);
        cursor: pointer;
    }

    button:first-child {
        border-radius: var(--radius) 0 0 var(--radius);
    }

    button:last-child {
        border-left: 0;
        border-radius: 0 var(--radius) var(--radius) 0;
    }

    button[aria-pressed='true'] {
        background: var(--accent);
        border-color: var(--accent);
        color: var(--accent-ink);
        font-weight: 600;
    }

    button:disabled {
        opacity: 0.5;
        cursor: default;
    }
</style>
