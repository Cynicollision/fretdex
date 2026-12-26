<!--
    A key's triads and 7th chords by roman numeral (CHD-1.3, SCL-5.3), each linked to its card in the key, for its
    numeral and the scale behind it (CHD-2.3). With a capo they're the shapes that sound the key (CTX-3.3).
-->
<script lang="ts">
    import { keyChords, type KeyChord } from '#lib/chords/key-chords.ts';
    import type { PickedKey } from '#lib/settings/settings.ts';
    import { settings } from '#lib/settings/store.svelte.ts';
    import { viewContext, type ContextOverride } from '#lib/url/context.ts';
    import { cardLink } from '#lib/url/href.ts';
    import { writeKey } from '#lib/url/routes.ts';

    interface Props {
        key: PickedKey;
        /** The view's override, kept on the links (APP-1.5). */
        override?: ContextOverride;
    }

    let { key, override = {} }: Props = $props();

    const capo = $derived(viewContext(settings.current, override).capo);
    const degrees = $derived(keyChords(key, capo, settings.current.accidentals));
</script>

{#snippet link({ card, label }: KeyChord)}
    <a href={cardLink(card, override, { key: writeKey(key) })}>{label}</a>
{/snippet}

{#if capo > 0}
    <p>The shapes to play with the capo at {capo}.</p>
{/if}
<table>
    <thead>
        <tr><th scope="col"></th><th scope="col">Triad</th><th scope="col">7th</th></tr>
    </thead>
    <tbody>
        {#each degrees as { degree, numeral, triad, seventh } (degree)}
            <tr>
                <th scope="row">{numeral}</th>
                <td>{@render link(triad)}</td>
                <td>{@render link(seventh)}</td>
            </tr>
        {/each}
    </tbody>
</table>

<style>
    p {
        margin: 0;
        color: var(--muted);
    }

    table {
        border-collapse: collapse;
        width: 100%;
        max-width: 24rem;
    }

    th,
    td {
        padding: 2px 8px;
        border-bottom: 1px solid var(--line);
        text-align: left;
    }

    a {
        display: inline-flex;
        align-items: center;
        min-width: var(--tap);
        min-height: var(--tap);
        color: var(--accent);
        font-size: var(--text-m);
    }

    thead th {
        color: var(--muted);
        font-weight: 600;
    }
</style>
