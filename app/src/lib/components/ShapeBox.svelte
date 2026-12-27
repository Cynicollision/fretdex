<!--
    Identify's chord box (CHD-6.1): blank to start with, five frets high, a button on every fret of every string and one
    above each string, over a `ChordBox` that draws the shape so far with its note names. Lower and Higher move it a fret
    at a time. It reaches the screen's edges, and gives up its empty gutter before its strings come closer together than
    a tap target (APP-5.1).
-->
<script lang="ts">
    import { MAX_FRET, stringNumber, type MappedNote, type VoicingFrets } from '@fretdex/fretkit';
    import { BOX_ROWS, shapeStart } from '#lib/chords/identify.ts';
    import ChordBox from '#lib/components/ChordBox.svelte';
    import StepRow from '#lib/components/StepRow.svelte';
    import { BOX_SIZES, layBox, type BoxView } from '#lib/diagrams/chord-box.ts';
    import type { Handedness } from '#lib/settings/settings.ts';
    import { untrack } from 'svelte';

    interface Props {
        /** A fret for each string, lowest first, counted from the capo; `null` is muted. */
        frets: VoicingFrets;
        notes: readonly (MappedNote | undefined)[];
        capo: number;
        handedness: Handedness;
        /** A tap on a fret, or above a string for 0, the string counted from the lowest. */
        ontap: (at: number, fret: number) => void;
    }

    let { frets, notes, capo, handedness, ontap }: Props = $props();

    // Opened on the shape, and then only where Lower and Higher put it, so no tap moves the frets under the finger.
    let chosen = $state(untrack(() => shapeStart(frets, BOX_ROWS)));
    const last = $derived(MAX_FRET - capo - BOX_ROWS + 1);
    const from = $derived(Math.min(chosen, last));

    const FULL = BOX_SIZES.full;
    /** The narrowest the gutter by the highest string gets: a dot's reach past the string, and a little more. */
    const NARROW = 24;
    let measured = $state(0);
    const strings = $derived(FULL.low + (frets.length - 1) * FULL.gap);
    const high = $derived(measured === 0 ? FULL.high : Math.max(NARROW, Math.min(FULL.high, measured - strings)));
    const view: BoxView = $derived({ from, rows: BOX_ROWS, high });
    const layout = $derived(layBox(frets, capo, 'full', handedness === 'left', view));

    const across = (x: number) => `${String((x / layout.width) * 100)}%`;
    const down = (y: number) => `${String((y / layout.height) * 100)}%`;
</script>

<StepRow label="Part of the neck">
    {#snippet before()}
        <button type="button" class="step" disabled={from === 1} onclick={() => (chosen = from - 1)}>‹ Lower</button>
    {/snippet}
    <span class="frets" aria-live="polite">Frets {from + capo}–{from + capo + BOX_ROWS - 1}</span>
    {#snippet after()}
        <button type="button" class="step" disabled={from === last} onclick={() => (chosen = from + 1)}>
            Higher ›
        </button>
    {/snippet}
</StepRow>

<div class="bleed" bind:clientWidth={measured}>
    <div class="box" role="group" aria-label="Shape">
        <ChordBox {frets} {notes} {capo} labels="notes" {handedness} {view} />
        {#each layout.strings as x, at (at)}
            {@const string = stringNumber(at, frets.length)}
            <button
                type="button"
                class="spot"
                aria-label="String {string}, open"
                aria-pressed={frets[at] === 0}
                style:left={across(x - FULL.gap / 2)}
                style:top="0"
                style:width={across(FULL.gap)}
                style:height={down(layout.top)}
                onclick={() => ontap(at, 0)}
            ></button>
            {#each layout.rows as fret, row (row)}
                <button
                    type="button"
                    class="spot"
                    aria-label="String {string}, fret {fret + capo}"
                    aria-pressed={frets[at] === fret}
                    style:left={across(x - FULL.gap / 2)}
                    style:top={down(layout.top + row * FULL.fret)}
                    style:width={across(FULL.gap)}
                    style:height={down(FULL.fret)}
                    onclick={() => ontap(at, fret)}
                ></button>
            {/each}
        {/each}
    </div>
</div>

<style>
    .frets {
        color: var(--muted);
    }

    .step {
        min-height: var(--tap);
        min-width: var(--tap);
        padding: 0 12px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--surface-2);
        color: var(--text);
        font: inherit;
        font-size: var(--text-m);
        cursor: pointer;
    }

    .step:disabled {
        color: var(--muted);
        opacity: 0.5;
        cursor: default;
    }

    .bleed {
        display: grid;
        justify-items: center;
        margin-inline: -16px;
    }

    .box {
        position: relative;
        max-width: 100%;
    }

    .spot {
        position: absolute;
        padding: 0;
        border: 0;
        border-radius: var(--radius);
        background: none;
        cursor: pointer;
        /* Two quick taps are two frets, not a zoom. */
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
    }
</style>
