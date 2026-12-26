<!--
    Identify (CHD-6): set a shape, on a blank chord box or on bass a fretboard, and read what it's called: every chord
    its notes fit, simplest first, each linking to its card, or two notes' interval. A note plays as it's set, and Strum
    and Block play the shape (AUD-2). With a capo the names are the shape's, with what they sound, and the notes are the
    ones that sound (CTX-3.2, CTX-3.6). The shape is the URL's `f` (CHD-6.4).
-->
<script lang="ts">
    import { fretMidi, readShape, stringNumber, type VoicingFrets } from '@fretdex/fretkit';
    import { playChord, playFret, stringNotes } from '#lib/audio/sound.ts';
    import {
        BOX_ROWS,
        intervalText,
        nameRows,
        noteNames,
        shapeCells,
        shapeFrets,
        shapeStart,
        shapeTitle,
        tapFret,
        writeShape
    } from '#lib/chords/identify.ts';
    import Fretboard from '#lib/components/Fretboard.svelte';
    import PinButton from '#lib/components/PinButton.svelte';
    import PlayButtons from '#lib/components/PlayButtons.svelte';
    import Screen from '#lib/components/Screen.svelte';
    import ShapeBox from '#lib/components/ShapeBox.svelte';
    import { describeBox } from '#lib/diagrams/chord-box.ts';
    import type { TappedFret } from '#lib/diagrams/fretboard.ts';
    import type { ChordPlay } from '#lib/settings/settings.ts';
    import { settings } from '#lib/settings/store.svelte.ts';
    import { tuningName } from '#lib/settings/tunings.ts';
    import { customTunings } from '#lib/settings/tunings.svelte.ts';
    import { readOverride, viewContext } from '#lib/url/context.ts';
    import { cardLink } from '#lib/url/href.ts';
    import { setViewOption } from '#lib/url/navigate.ts';
    import { IDENTIFY_PATH, cardModule, readViewOptions, type Card } from '#lib/url/routes.ts';
    import { page } from '$app/state';
    import { untrack } from 'svelte';

    const card: Card = { kind: 'identify' };

    const override = $derived(readOverride(page.url.searchParams, settings.current));
    const view = $derived(viewContext(settings.current, override));
    const bass = $derived(view.instrument === 'bass');

    // The shape is the URL's, but for the moment a change takes to reach it, in which a second tap must still count.
    const saved = $derived(readViewOptions(card.kind, page.url.searchParams).f);
    let changing: { readonly frets: VoicingFrets } | undefined = $state.raw();
    const frets = $derived(changing?.frets ?? shapeFrets(saved, view.tuning.length, view.capo));

    const reading = $derived(readShape(view.tuning, frets, view.capo, settings.current.accidentals));
    const names = $derived(nameRows(reading, frets, view.capo, bass));
    const interval = $derived(reading.interval && intervalText(reading.interval, view.capo));
    const played = $derived(noteNames(reading));
    const title = $derived(shapeTitle(reading) ?? 'Shape');

    /**
     * Changes the shape, and writes it to the URL once any change before it has landed: written at once, one that goes
     * back to the shape the URL still has would look like no change, and the one before it would stand.
     */
    let writing = false;
    async function set(next: VoicingFrets) {
        changing = { frets: next };
        if (writing) return;
        writing = true;
        try {
            let written: VoicingFrets | undefined;
            // Until the last one is written, or the screen is left.
            while (changing.frets !== written && page.url.pathname === IDENTIFY_PATH) {
                written = changing.frets;
                await setViewOption(page.url, card.kind, settings.current, 'f', writeShape(written));
            }
        } finally {
            writing = false;
            changing = undefined;
        }
    }

    /** Sets or mutes a string, counted from the lowest, at a fret counted from the capo, and plays what it sets. */
    function tap(at: number, fret: number) {
        const next = tapFret(frets, at, fret);
        void set(next);
        const string = stringNumber(at, frets.length);
        const midi = next[at] === null ? undefined : fretMidi(view.tuning, string, fret + view.capo, view.capo);
        if (midi !== undefined) playFret({ string, midi }, view.instrument);
    }

    function tapNeck({ string, fret }: TappedFret) {
        tap(frets.length - string, fret - view.capo);
    }

    function play(how: ChordPlay) {
        playChord(stringNotes(reading.notes), how, view.instrument);
    }

    // The neck starts at the nut whatever the fret range, as open strings are set there, and reaches a shape past it.
    const cells = $derived(shapeCells(frets, reading, view.capo));
    const range = $derived({ from: 0, to: Math.max(settings.current.fretRange.to, ...cells.map(cell => cell.fret)) });
    // An upright neck opens on the shape, and then moves only with its own buttons. The shape is read once it's bass's,
    // which it may not be until the stored settings have loaded.
    const start = $derived(bass && settings.loaded ? untrack(() => shapeStart(frets, BOX_ROWS)) : 1);
    const opensOn = $derived(start === 1 ? view.capo : start + view.capo);
    const neckTitle = $derived(
        `${title} on bass, ${tuningName(view.instrument, view.tuning, customTunings.current)} tuning`
    );
</script>

<Screen title="Identify" back={cardModule(card.kind)} wide={bass}>
    {#snippet actions()}
        {#if played.length > 0}
            <PinButton view={{ kind: 'card', card, options: { f: writeShape(frets) }, label: title }} />
        {/if}
    {/snippet}

    {#if bass}
        <Fretboard
            tuning={view.tuning}
            {cells}
            {range}
            capo={view.capo}
            labels="notes"
            handedness={settings.current.handedness}
            title={neckTitle}
            {opensOn}
            ontap={tapNeck}
        />
    {:else}
        <ShapeBox {frets} notes={reading.notes} capo={view.capo} handedness={settings.current.handedness} ontap={tap} />
        <p class="visually-hidden">{describeBox(title, { frets, notes: reading.notes, barres: [] }, view.capo)}</p>
    {/if}

    <div class="under">
        <button type="button" class="clear" disabled={played.length === 0} onclick={() => set(frets.map(() => null))}>
            Clear
        </button>
        <PlayButtons disabled={played.length === 0} onplay={play} />
    </div>

    <div class="answer" aria-live="polite">
        {#if names.length > 0}
            <ul aria-label="Names">
                {#each names as { name, sounds, formula, card: chord, options } (name)}
                    <li>
                        <a href={cardLink(chord, override, options)}>
                            <span class="text">
                                <b>{name}</b>
                                <span class="about">
                                    {sounds === undefined ? '' : `sounds ${sounds} · `}{formula}
                                </span>
                            </span>
                            <span class="go" aria-hidden="true">›</span>
                        </a>
                    </li>
                {/each}
            </ul>
        {:else if interval}
            <p class="interval"><b>{interval.short}</b> {interval.words}</p>
            <p>{interval.line}</p>
        {:else if played.length > 2}
            <p>No chord in Fretdex has just these notes: {played.join(' ')}.</p>
        {:else if played.length === 1}
            <p>Every string sounds {played[0]}. Add another note to name the shape.</p>
        {:else if bass}
            <p>Tap the notes of a shape, one on a string, to see what it's called. Tap one again to take it off.</p>
        {:else}
            <p>
                Tap the frets of a shape to see what it's called. Tap above a string to play it open, and tap again to
                mute it.
            </p>
        {/if}
    </div>
</Screen>

<style>
    p {
        margin: 0;
    }

    .under {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }

    .clear {
        min-height: var(--tap);
        padding: 0 14px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--surface-2);
        color: var(--text);
        font: inherit;
        font-size: var(--text-m);
        cursor: pointer;
    }

    .clear:disabled {
        color: var(--muted);
        opacity: 0.5;
        cursor: default;
    }

    .answer {
        display: grid;
        gap: 4px;
    }

    .interval {
        font-size: var(--text-m);
    }

    .interval b {
        margin-right: 6px;
        font-size: var(--text-l);
    }

    ul {
        display: grid;
        margin: 0;
        padding: 0;
        list-style: none;
        border-top: 1px solid var(--line);
    }

    a {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 52px;
        padding-block: 6px;
        border-bottom: 1px solid var(--line);
        color: var(--text);
        text-decoration: none;
    }

    /* What's beside a long name goes under it, where they don't fit on a line. */
    .text {
        flex: 1;
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        justify-content: space-between;
        column-gap: 12px;
        min-width: 0;
    }

    a b {
        font-size: var(--text-l);
    }

    .about {
        color: var(--muted);
    }

    .go {
        color: var(--muted);
        font-size: var(--text-l);
    }
</style>
