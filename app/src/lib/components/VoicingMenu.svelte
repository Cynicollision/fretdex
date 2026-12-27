<!--
    A chord card's ⋯ menu (CHD-3.6): it hides the voicing shown, and lists those hidden in the inversion on screen, each
    with a small box, to show again. A hidden voicing opened from a pin or link says that it's hidden.
-->
<script lang="ts">
    import { voicingSlug, type MappedNote, type Voicing } from '@fretdex/fretkit';
    import { sameVoicing, voicingDetail, voicingName } from '#lib/chords/voicings.ts';
    import { fretText } from '#lib/diagrams/chord-box.ts';
    import { settings } from '#lib/settings/store.svelte.ts';
    import ChordBox from './ChordBox.svelte';
    import Sheet from './Sheet.svelte';

    interface Props {
        /** What the menu is of, the chord, inversion, tuning and capo: it closes when that changes. */
        of: string;
        title: string;
        /** The voicing on the card, if it has one. */
        chosen: Voicing | undefined;
        hidden: readonly Voicing[];
        capo: number;
        notesOf: (voicing: Voicing) => (MappedNote | undefined)[];
        onhide: () => void;
        onshow: (voicings: readonly Voicing[]) => void;
    }

    let { of, title, chosen, hidden, capo, notesOf, onhide, onshow }: Props = $props();

    const already = $derived(hidden.some(voicing => sameVoicing(voicing, chosen)));
    let open = $state(false);

    $effect(() => {
        void of;
        return () => (open = false);
    });
</script>

<button
    type="button"
    class="menu"
    aria-label="Hide or show voicings"
    aria-haspopup="dialog"
    onclick={() => (open = true)}
>
    <span aria-hidden="true">⋯</span>
</button>

<Sheet {open} {title} onclose={() => (open = false)}>
    {#if chosen}
        <div class="shown">
            <p>
                <b>{voicingName(chosen)}</b>
                <small>{voicingDetail(chosen, capo)}</small>
            </p>
            {#if already}
                <p class="muted">This voicing is hidden. A pin or link to it still opens it.</p>
            {:else}
                <button
                    type="button"
                    onclick={() => {
                        open = false;
                        onhide();
                    }}
                >
                    Hide this voicing
                </button>
            {/if}
        </div>
    {/if}
    <section aria-labelledby="hidden-voicings">
        <h3 id="hidden-voicings">Hidden</h3>
        {#if hidden.length === 0}
            <p class="muted">None. The ones you hide are kept here, to show again.</p>
        {:else}
            <ul>
                {#each hidden as voicing (voicingSlug(voicing.frets))}
                    <li>
                        <ChordBox
                            size="strip"
                            frets={voicing.frets}
                            notes={notesOf(voicing)}
                            barres={voicing.barres}
                            {capo}
                            handedness={settings.current.handedness}
                        />
                        <p>
                            <b>{voicingName(voicing)}</b>
                            <small>{voicingDetail(voicing, capo)}</small>
                        </p>
                        <button
                            type="button"
                            aria-label="Show again: {voicingName(voicing)}, {voicingDetail(voicing, capo)}, {fretText(
                                voicing.frets
                            )}"
                            onclick={() => onshow([voicing])}
                        >
                            Show again
                        </button>
                    </li>
                {/each}
            </ul>
            {#if hidden.length > 1}
                <button type="button" onclick={() => onshow(hidden)}>Show all {hidden.length} again</button>
            {/if}
        {/if}
    </section>
</Sheet>

<style>
    button {
        min-height: var(--tap);
        min-width: var(--tap);
        padding: 0 14px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--surface-2);
        color: var(--text);
        font: inherit;
        font-size: var(--text-m);
        cursor: pointer;
    }

    .menu {
        flex: none;
        padding: 0;
        font-size: var(--text-l);
        line-height: 1;
    }

    p,
    h3 {
        margin: 0;
    }

    h3 {
        font-size: var(--text-m);
    }

    small {
        color: var(--muted);
        font-size: var(--text-s);
    }

    .muted {
        color: var(--muted);
    }

    .shown,
    section {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        justify-items: start;
        gap: 8px;
    }

    .shown b,
    .shown small,
    li b,
    li small {
        display: block;
    }

    ul {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
        width: 100%;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    li {
        display: flex;
        /* With large text on a narrow phone, the button goes under the name (APP-6.5). */
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 12px;
        padding: 8px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
    }

    li p {
        flex: 1 1 5rem;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    li button {
        flex: none;
        margin-left: auto;
    }
</style>
