<!--
    A chord card (CHD-2 to CHD-5), its box first: the voicing the URL chooses, which a tap plays (AUD-2) and a swipe or
    Previous and Next change, over a strip of the others, without those hidden from its ⋯ menu (CHD-3.6); its inversions
    and root picker; its notes on the neck, with the scale of the key it was opened from behind them, and on a keyboard.
    A triad's neck can show its shapes on a set of three strings instead (CHD-7).
    On bass the neck comes first, with the chord's arpeggio shape, in place of the box and inversions (CHD-4). With a
    capo the card is named by the shape, and its notes are the ones that sound (CTX-3.2, CTX-3.6). Its options are the
    URL's (APP-3.1).
-->
<script lang="ts">
    import {
        arpeggioShape,
        chordOnScale,
        chordVoicings,
        commonInversions,
        intervalLabel,
        inversions,
        mapScale,
        noteLabel,
        notePitchName,
        parseVoicing,
        readVoicing,
        simplerRoot,
        spellChord,
        STRING_SETS,
        triadShapes,
        voicingNotes,
        voicingSlug,
        type FretboardCell,
        type InversionNumber,
        type StringSet,
        type Voicing
    } from '@fretdex/fretkit';
    import { RunPlayer } from '#lib/audio/run-player.svelte.ts';
    import { playChord, playFret, playKey, stringNotes } from '#lib/audio/sound.ts';
    import { chordLabels, chordSounds, keyScale, numeralIn } from '#lib/chords/card.ts';
    import { hiddenVoicings } from '#lib/chords/hidden.svelte.ts';
    import { hiddenVoicing } from '#lib/chords/hidden.ts';
    import { chordName, symbolLabel } from '#lib/chords/names.ts';
    import {
        chooseVoicing,
        fitsInversion,
        rowInversions,
        sameVoicing,
        voicingAfter,
        voicingLabel,
        voicingName
    } from '#lib/chords/voicings.ts';
    import ChordBox from '#lib/components/ChordBox.svelte';
    import Choice from '#lib/components/Choice.svelte';
    import Fretboard from '#lib/components/Fretboard.svelte';
    import Keyboard from '#lib/components/Keyboard.svelte';
    import PinButton from '#lib/components/PinButton.svelte';
    import PlayButtons from '#lib/components/PlayButtons.svelte';
    import VoicingMenu from '#lib/components/VoicingMenu.svelte';
    import RootPicker from '#lib/components/RootPicker.svelte';
    import Screen from '#lib/components/Screen.svelte';
    import StepRow from '#lib/components/StepRow.svelte';
    import { describeBox, fretText } from '#lib/diagrams/chord-box.ts';
    import type { NeckShape, TappedFret } from '#lib/diagrams/fretboard.ts';
    import { tappedLine } from '#lib/scales/card.ts';
    import { runNotes } from '#lib/scales/run.ts';
    import { keyLabel } from '#lib/settings/key.ts';
    import type { ChordPlay, Labels } from '#lib/settings/settings.ts';
    import { settings } from '#lib/settings/store.svelte.ts';
    import { tuningName } from '#lib/settings/tunings.ts';
    import { customTunings } from '#lib/settings/tunings.svelte.ts';
    import { readOverride, viewContext } from '#lib/url/context.ts';
    import { cardLink } from '#lib/url/href.ts';
    import { replaceCard, setViewOption } from '#lib/url/navigate.ts';
    import {
        cardModule,
        cardPath,
        cardTitle,
        readKey,
        readViewOptions,
        writeQuery,
        type ChordCardRef,
        type ViewOptions
    } from '#lib/url/routes.ts';
    import { page } from '$app/state';
    import { untrack } from 'svelte';

    interface Props {
        card: ChordCardRef;
    }

    let { card }: Props = $props();

    const INVERSION_NAMES = ['Root', '1st', '2nd', '3rd'];

    const options = $derived(readViewOptions(card.kind, page.url.searchParams));
    // The card's override, kept on its links to other cards (APP-1.5).
    const override = $derived(readOverride(page.url.searchParams, settings.current));
    const view = $derived(viewContext(settings.current, override));
    const bass = $derived(view.instrument === 'bass');
    const type = $derived(card.chord);
    const key = $derived(readKey(options.key));
    const labels = $derived(chordLabels(options.labels ?? settings.current.labels));

    // An inversion the chord doesn't have is ignored, as is any on bass, which has the root-position shape (CTX-2.2).
    const offered = $derived(bass ? [] : inversions(type));
    const inversion: InversionNumber = $derived(
        offered.some(({ number }) => number === options.inv) ? (options.inv ?? 0) : 0
    );
    const title = $derived(chordName(card.root, type, inversion));

    // The chord is named by its shape and its notes by what sounds (CTX-3.2, CTX-3.6); with no capo they're the same.
    const shape = $derived(spellChord(card.root, type));
    const soundingRoot = $derived(chordSounds(card, view.capo, settings.current.accidentals, key));
    const sounding = $derived(spellChord(soundingRoot, type));
    const soundingName = $derived(chordName(soundingRoot, type, inversion));
    const aside = $derived(view.capo > 0 ? `· sounds ${soundingName}` : type.name.toLowerCase());
    const numeral = $derived(key && numeralIn(soundingRoot, card, key));
    const facts = $derived([
        sounding.notes.map(noteLabel).join(' '),
        type.intervals.map(intervalLabel).join(' '),
        ...(numeral === undefined ? [] : [numeral])
    ]);
    const simpler = $derived(simplerRoot(card.root, type));

    // Voicings (CHD-3): the list for this inversion without the hidden ones (CHD-3.6), and the one the URL chooses,
    // whether or not it's in the list.
    const hiddenSlugs = $derived(bass ? [] : hiddenVoicings.of(view.tuning, card));
    const isHidden = (voicing: Voicing) => hiddenSlugs.includes(voicingSlug(voicing.frets));
    const all = $derived(bass ? [] : chordVoicings(view.tuning, shape, inversion, view.capo));
    const list = $derived(all.filter(voicing => !isHidden(voicing)));
    // Root position's row ends with the common inversions (CHD-5.4).
    const commonInverted = $derived(bass || inversion !== 0 ? [] : commonInversions(view.tuning, shape, view.capo));
    const inverted = $derived(rowInversions(commonInverted, isHidden));
    const asked = $derived(options.v === undefined || bass ? undefined : voicingOf(options.v));
    /** The hidden ones this inversion's row would have, listed or not, or the URL opened, that the capo leaves room for. */
    const hiddenHere = $derived(
        hiddenSlugs
            .flatMap(slug => voicingOf(slug) ?? [])
            .filter(
                voicing =>
                    voicing.inversion === inversion ||
                    sameVoicing(voicing, asked) ||
                    commonInverted.some(other => sameVoicing(other, voicing))
            )
    );

    /** The voicing with these frets, if it's this chord and one that opens here. */
    function voicingOf(slug: string): Voicing | undefined {
        const frets = parseVoicing(slug, view.tuning.length);
        const voicing = frets && readVoicing(view.tuning, shape, frets, view.capo);
        return voicing && fitsInversion(voicing, inversion) ? voicing : undefined;
    }

    const labelOf = (voicing: Voicing) => voicingLabel(voicing, card, inversion, view.capo);

    // What the strip was opened to, and any voicing it took from the URL, for as long as the list is the same one.
    const listKey = $derived([cardPath(card), String(inversion), view.tuning.join('-'), String(view.capo)].join(' '));
    let opened: { readonly listKey: string; readonly extra: Voicing | undefined } | undefined = $state.raw();
    const open = $derived(opened?.listKey === listKey);
    const choice = $derived(chooseVoicing(list, asked, open, open ? opened?.extra : undefined, inverted));
    const chosen = $derived(choice.chosen);
    /** The chord as the voicing shown plays it: C/G on root position's row too. */
    const chosenTitle = $derived(chordName(card.root, type, chosen?.inversion ?? inversion));

    function notesOf(voicing: Voicing) {
        return voicingNotes(view.tuning, sounding, voicing.frets, view.capo);
    }

    /** Shows the whole list from now on, with any voicing it hasn't that the strip shows. */
    function openAll(from: readonly Voicing[] = choice.shown) {
        opened = { listKey, extra: from.find(voicing => ![...list, ...inverted].includes(voicing)) };
    }

    function show(voicing: Voicing | undefined) {
        if (!voicing) return;
        // Once every voicing is shown they stay so, whichever is chosen next.
        if (choice.more === 0) openAll();
        void choose(voicing, list);
    }

    /** Puts a voicing in the URL, which leaves out the first of the list, or takes the last one's out with `undefined`. */
    function choose(voicing: Voicing | undefined, from: readonly Voicing[]): Promise<void> {
        const v = voicing === undefined || sameVoicing(voicing, from[0]) ? undefined : voicingSlug(voicing.frets);
        return setViewOption(page.url, card.kind, settings.current, 'v', v);
    }

    /** Hides the voicing shown and moves to the next (CHD-3.6). */
    async function hide() {
        if (!chosen) return;
        const hiding = chosen;
        const entry = hiddenVoicing(view.tuning, card, hiding.frets);
        // Without any hidden before, which a link had opened: hiding one never moves on to another that's hidden.
        const showing = choice.shown.filter(voicing => !isHidden(voicing));
        const next = voicingAfter(showing, hiding);
        if (choice.more === 0) openAll(showing.filter(voicing => voicing !== hiding));
        // The URL moves on first: one still naming the hidden voicing would open it, as a pin's does.
        await choose(
            next,
            list.filter(voicing => !sameVoicing(voicing, hiding))
        );
        await hiddenVoicings.hide(entry);
    }

    function showAgain(voicings: readonly Voicing[]) {
        void hiddenVoicings.show(...voicings.map(({ frets }) => hiddenVoicing(view.tuning, card, frets)));
    }

    /** Previous and Next, or a swipe: they go round (CHD-3.2). */
    function step(by: -1 | 1) {
        const at = choice.shown.findIndex(voicing => sameVoicing(voicing, chosen));
        show(choice.shown[(at + by + choice.shown.length) % choice.shown.length]);
    }

    // Playing (AUD-2): a tap on the box repeats the last way chosen.
    function playVoicing(how: ChordPlay) {
        if (chosen) playChord(stringNotes(notesOf(chosen)), how, view.instrument);
    }

    // A swipe across the box, by one finger or the main button, steps as the buttons do, and isn't a tap.
    // `touch-action` leaves up and down to the page.
    const SWIPE = 40;
    let swipeFrom: { readonly id: number; readonly x: number; readonly y: number } | undefined;
    let swiped = false;
    function swipeStart(event: PointerEvent) {
        swiped = false;
        const main = event.isPrimary && event.button === 0;
        swipeFrom = main ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined;
    }
    function swipeEnd(event: PointerEvent) {
        if (swipeFrom?.id !== event.pointerId) return;
        const moved = event.clientX - swipeFrom.x;
        const across = Math.abs(moved) > Math.abs(event.clientY - swipeFrom.y);
        swipeFrom = undefined;
        if (!across || Math.abs(moved) < SWIPE || choice.shown.length < 2) return;
        swiped = true;
        step(moved < 0 ? 1 : -1);
    }
    function tapBox(event: MouseEvent) {
        // After a swipe a mouse still clicks but a finger doesn't, so a key press, whose `detail` is 0, always plays.
        if (!swiped || event.detail === 0) playVoicing(settings.current.chordPlay);
        swiped = false;
    }

    // A triad's shapes on a set of three strings, in place of its notes all over the neck (CHD-7). The key's scale is left
    // out, as its notes would be among the shapes'.
    const triad = $derived(!bass && type.group === 'triads');
    const stringSet = $derived(triad ? options.set : undefined);
    const shapes = $derived(
        stringSet &&
            triadShapes(view.tuning, sounding, stringSet, settings.current.fretRange, view.capo).map(shape => ({
                ...shape,
                label: INVERSION_NAMES[shape.inversion] ?? '',
                name: shape.inversion === 0 ? 'Root position' : `${INVERSION_NAMES[shape.inversion] ?? ''} inversion`
            }))
    );
    const setText = (number: StringSet) => `${String(number)}–${String(number + 2)}`;

    // What a pin saves: the voicing shown, even the first, so the pin keeps it if the list changes (CHD-3.2), and none
    // of what the card ignores. An inversion on root position's row is pinned as its own (CHD-5.4).
    const pinnedInversion = $derived(chosen?.inversion ?? inversion);
    const pinned: ViewOptions = $derived({
        ...(pinnedInversion === 0 ? {} : { inv: pinnedInversion }),
        ...(chosen ? { v: voicingSlug(chosen.frets) } : {}),
        ...(stringSet === undefined ? {} : { set: stringSet }),
        ...(options.key === undefined ? {} : { key: options.key }),
        ...(options.labels === undefined ? {} : { labels: options.labels })
    });

    // The strip scrolls sideways to its chosen tile, never moving the page.
    let strip: HTMLElement | undefined = $state();
    $effect(() => {
        void choice;
        const tile = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
        if (strip && tile) strip.scrollLeft = tile.offsetLeft - (strip.clientWidth - tile.offsetWidth) / 2;
    });

    // The neck (CHD-2.5): the chord's tones, with the rest of the key's scale outlined and dimmed behind them.
    const set = $derived(key ? chordOnScale(sounding, keyScale(key)) : sounding);
    const behind = (cell: FretboardCell) => cell.degree > type.intervals.length;
    const instrumentText = $derived(bass ? 'bass' : 'guitar');
    const neckTitle = $derived(
        `${view.capo > 0 ? soundingName : title} on ${instrumentText}, ${tuningName(view.instrument, view.tuning, customTunings.current)} tuning${stringSet ? `, strings ${setText(stringSet)}` : key ? `, over ${keyLabel(key)}` : ''}`
    );

    // Bass (CHD-4): the arpeggio shape, and its run (AUD-3).
    const arpeggio = $derived(bass ? arpeggioShape(view.tuning, sounding, view.capo) : undefined);
    const run = new RunPlayer();
    const runCells = $derived(arpeggio ? runNotes([], arpeggio) : []);
    const neckKey = $derived([cardPath(card), view.instrument, view.tuning.join('-'), String(view.capo)].join(' '));
    $effect(() => {
        void neckKey;
        return () => untrack(() => run.stop());
    });

    // The last fret tapped, named under the neck (DIAG-1.6), until the card, the neck or the key changes.
    const lineKey = $derived([neckKey, String(stringSet), options.key ?? '', settings.current.accidentals].join(' '));
    let tapped: { readonly on: string; readonly line: string } | undefined = $state.raw();
    function tap(fret: TappedFret) {
        const shape = shapes?.find(({ cells }) => cells.some(cell => cell === fret.cell));
        if (shape) {
            // A shape plays whole, as a tap on the box does (CHD-7.3).
            playChord(shape.cells, settings.current.chordPlay, view.instrument);
            tapped = { on: lineKey, line: shapeLine(shape) };
            return;
        }
        playFret(fret, view.instrument);
        const inKey = key && fret.cell && behind(fret.cell);
        tapped = {
            on: lineKey,
            line:
                tappedLine(shapes ? withChordNote(fret) : fret, 'not in the chord') +
                (inKey ? ` · in ${keyLabel(key)}, not the chord` : '')
        };
    }

    /** A fret tapped outside the shapes, with the chord's note there if it has one, which the neck isn't showing. */
    function withChordNote(fret: TappedFret): TappedFret {
        const range = { from: fret.fret, to: fret.fret };
        const cell = mapScale(view.tuning, sounding, range, view.capo).find(({ string }) => string === fret.string);
        return cell ? { ...fret, note: cell.note, cell } : fret;
    }

    /** What the card says about a shape tapped: "1st inversion · C/E · E G C". */
    function shapeLine({ name, cells }: NeckShape): string {
        const inverted = inversions(type).find(({ number }) => number === (cells[0]?.degree ?? 1) - 1)?.number;
        const notes = cells.map(({ note }) => noteLabel(notePitchName(note))).join(' ');
        return `${name} · ${chordName(soundingRoot, type, inverted)} · ${notes}`;
    }

    function openRoot(root: string) {
        // The voicing is the old root's, and the new chord may not be in the key it was opened from.
        const kept = {
            ...(options.inv && { inv: options.inv }),
            ...(options.set && { set: options.set }),
            ...(options.labels && { labels: options.labels })
        };
        void replaceCard({ ...card, root }, writeQuery(card.kind, kept, override));
    }

    const alternatives = $derived(
        type.alternatives.map(symbol => noteLabel(card.root) + symbolLabel(symbol)).join(', ')
    );
    /** A symbol longer than this doesn't fit a quarter of a phone's width, so the inversions take two rows. */
    const LONG_NAME = 6;
</script>

{#snippet neck()}
    {#if triad}
        <Choice
            legend="Strings"
            name="string-set"
            columns={5}
            options={[
                { value: 'all', label: 'All' },
                ...STRING_SETS.map(number => ({ value: String(number), label: setText(number) }))
            ]}
            value={String(stringSet ?? 'all')}
            onchange={value =>
                setViewOption(
                    page.url,
                    card.kind,
                    settings.current,
                    'set',
                    STRING_SETS.find(number => String(number) === value)
                )}
        />
    {/if}
    <Fretboard
        tuning={view.tuning}
        {set}
        range={settings.current.fretRange}
        capo={view.capo}
        {labels}
        handedness={settings.current.handedness}
        accidentals={settings.current.accidentals}
        title={neckTitle}
        {...key ? { dimmed: behind, outlined: behind } : {}}
        {...shapes ? { shapes } : {}}
        {...arpeggio ? { focus: arpeggio, roam: true } : {}}
        {...run.lit ? { playing: run.lit.cell } : {}}
        ontap={tap}
    />
    <div class="under">
        <p class="muted" aria-live="polite">
            {tapped?.on === lineKey
                ? tapped.line
                : shapes
                  ? shapes.length > 0
                      ? 'Tap a shape to hear it.'
                      : 'No shape fits on these strings within the fret range.'
                  : 'Tap a fret to hear and name it.'}
        </p>
        {#if arpeggio}
            <button
                type="button"
                class="run"
                aria-label={run.running ? 'Stop playing the arpeggio' : 'Play the arpeggio'}
                onclick={() => (run.running ? run.stop() : run.play(runCells, view.instrument, settings.current.tempo))}
            >
                <span aria-hidden="true">{run.running ? '■' : '▶'}</span>
            </button>
        {/if}
    </div>
{/snippet}

<Screen {title} {aside} back={cardModule(card.kind)} wide>
    {#snippet actions()}
        {#if chosen || hiddenHere.length > 0}
            <VoicingMenu
                of={listKey}
                title="{title} voicings"
                {chosen}
                hidden={hiddenHere}
                capo={view.capo}
                {notesOf}
                {labelOf}
                onhide={() => void hide()}
                onshow={showAgain}
            />
        {/if}
        <PinButton view={{ kind: 'card', card, options: pinned }} />
    {/snippet}
    <p class="facts">
        {#each facts as fact, i (i)}{#if i > 0}<span class="dot" aria-hidden="true">·</span>{/if}<span>
                {fact}
            </span>{/each}
    </p>

    {#if simpler}
        <div class="note">
            <p>
                {title}'s key needs a double sharp or flat; it's usually written as {cardTitle({
                    ...card,
                    root: simpler
                })}.
            </p>
            <a class="link" href={cardLink({ ...card, root: simpler }, override)}>
                Open {cardTitle({ ...card, root: simpler })}
            </a>
        </div>
    {/if}

    {#if bass}
        {#if !arpeggio}
            <p class="muted">No shape of this chord fits on the neck above the capo.</p>
        {/if}
        {@render neck()}
    {:else if chosen}
        {@const alone = choice.shown.length < 2}
        {@const label = labelOf(chosen)}
        <StepRow label="Voicing">
            {#snippet before()}
                <button type="button" disabled={alone} onclick={() => step(-1)}>‹ Previous</button>
            {/snippet}
            <p class="name" aria-live="polite">
                <b>{label.name}</b>
                <small>{label.detail}</small>
            </p>
            {#snippet after()}
                <button type="button" disabled={alone} onclick={() => step(1)}>Next ›</button>
            {/snippet}
        </StepRow>

        <div class="voicing">
            <button
                type="button"
                class="box"
                aria-label="Play {chosenTitle}"
                onpointerdown={swipeStart}
                onpointerup={swipeEnd}
                onpointercancel={() => (swipeFrom = undefined)}
                onclick={tapBox}
            >
                <ChordBox
                    frets={chosen.frets}
                    notes={notesOf(chosen)}
                    barres={chosen.barres}
                    {...chosen.fingers ? { fingers: chosen.fingers } : {}}
                    capo={view.capo}
                    {labels}
                    handedness={settings.current.handedness}
                />
            </button>
            <!-- A button's own name hides what's drawn in it, so the box is described beside it (APP-6.4). -->
            <p class="visually-hidden">
                {describeBox(
                    `${chosenTitle}, ${voicingName(chosen)}`,
                    { ...chosen, notes: notesOf(chosen) },
                    view.capo
                )}
            </p>
        </div>

        <div class="under">
            <p class="muted">Tap the box to hear it.</p>
            <PlayButtons onplay={playVoicing} />
        </div>

        <div class="voicings">
            <div class="strip" role="group" aria-label="Voicings" bind:this={strip}>
                {#each choice.shown as voicing (voicingSlug(voicing.frets))}
                    {@const { name, detail } = labelOf(voicing)}
                    <button
                        type="button"
                        aria-pressed={sameVoicing(voicing, chosen)}
                        aria-label="{name}, {detail}, {fretText(voicing.frets)}"
                        onclick={() => show(voicing)}
                    >
                        <ChordBox
                            size="strip"
                            frets={voicing.frets}
                            notes={notesOf(voicing)}
                            barres={voicing.barres}
                            capo={view.capo}
                            handedness={settings.current.handedness}
                        />
                        <span>{name}</span>
                    </button>
                {/each}
            </div>
            {#if choice.more > 0}
                <button type="button" class="more" onclick={() => openAll()}>More voicings ({choice.more})</button>
            {/if}
        </div>
    {:else if hiddenHere.length > 0}
        <div class="note">
            <p>You've hidden every voicing of {title} in this tuning. Its notes are on the neck below.</p>
            <button type="button" class="again" onclick={() => showAgain(hiddenHere)}>Show them again</button>
        </div>
    {:else}
        <p class="note">
            {title} has no voicing a hand can hold in this tuning. Its notes are on the neck below.
        </p>
    {/if}

    {#if offered.length > 1}
        <div class="room">
            <div
                class="inversions"
                class:four={offered.length === 4}
                class:long={cardTitle(card).length > LONG_NAME}
                role="group"
                aria-label="Inversion"
            >
                {#each offered as { number } (number)}
                    <button
                        type="button"
                        aria-pressed={number === inversion}
                        onclick={() =>
                            setViewOption(
                                page.url,
                                card.kind,
                                settings.current,
                                'inv',
                                number === 0 ? undefined : number
                            )}
                    >
                        <!-- A long name breaks before its bass note rather than anywhere. -->
                        <span>
                            {cardTitle(card)}<wbr />{chordName(card.root, type, number).slice(cardTitle(card).length)}
                        </span>
                        <small>{INVERSION_NAMES[number]}</small>
                    </button>
                {/each}
            </div>
        </div>
    {/if}

    <RootPicker root={card.root} {type} onpick={openRoot} />

    {#if !bass}
        {@render neck()}
    {/if}

    <Keyboard
        set={sounding}
        {labels}
        title={view.capo > 0 ? soundingName : title}
        {...run.lit?.key !== undefined ? { playing: run.lit.key } : {}}
        ontap={playKey}
    />

    {#if alternatives}
        <p>Also written {alternatives}.</p>
    {/if}

    <Choice
        legend="Labels on this card"
        name="card-labels"
        options={[
            { value: 'intervals', label: 'Intervals' },
            { value: 'notes', label: 'Note names' },
            { value: 'none', label: 'None' }
        ]}
        value={labels}
        onchange={(next: Labels) =>
            setViewOption(
                page.url,
                card.kind,
                settings.current,
                'labels',
                next === chordLabels(settings.current.labels) ? undefined : next
            )}
    />
</Screen>

<style>
    p {
        margin: 0;
    }

    .muted {
        color: var(--muted);
    }

    .facts {
        margin-top: -8px;
        font-weight: 600;
    }

    .facts .dot {
        margin-inline: 6px;
        color: var(--muted);
        font-weight: 400;
    }

    .note {
        display: grid;
        padding: 8px 12px;
        border-left: 3px solid var(--accent);
        background: var(--surface);
    }

    .again {
        justify-self: start;
        margin-block: 8px 4px;
    }

    .link {
        display: inline-flex;
        align-items: center;
        min-height: var(--tap);
        justify-self: start;
        color: var(--accent);
        font-size: var(--text-m);
    }

    button {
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

    button:disabled {
        color: var(--muted);
        opacity: 0.5;
        cursor: default;
    }

    button[aria-pressed='true'] {
        background: var(--accent);
        border-color: var(--accent);
        color: var(--accent-ink);
        font-weight: 600;
    }

    small {
        font-size: var(--text-xs);
        font-weight: 400;
    }

    .name {
        display: grid;
        line-height: 1.25;
    }

    .name b {
        font-size: var(--text-m);
    }

    .name small {
        color: var(--muted);
    }

    .voicing {
        display: grid;
        justify-items: center;
        /* To the screen's edges, as Identify's box, so a phone 364 wide or more shows it, and its labels, full size. */
        margin-inline: -16px;
    }

    .box {
        max-width: 100%;
        padding: 0;
        border: 0;
        background: none;
        /* Sideways is a swipe; up and down still scrolls the page. */
        touch-action: pan-y;
        -webkit-tap-highlight-color: transparent;
    }

    .under {
        display: flex;
        /* With large text, Strum and Block go under the words rather than off the screen (APP-6.5). */
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }

    .under p {
        flex: 1 1 8rem;
    }

    .run {
        flex: none;
        padding: 0;
    }

    .voicings {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
    }

    .strip {
        position: relative;
        display: flex;
        gap: 8px;
        /* To the screen's edges, so a tile cut off there shows that there are more. */
        margin-inline: -16px;
        padding: 3px 16px 8px;
        overflow-x: auto;
        scrollbar-width: none;
    }

    .strip button {
        flex: none;
        display: grid;
        align-content: start;
        justify-items: center;
        gap: 2px;
        width: 5.5rem;
        padding: 6px 0;
        background: var(--surface);
        font-size: var(--text-xs);
    }

    .strip button[aria-pressed='true'] {
        color: var(--text);
        font-weight: 400;
        box-shadow: 0 0 0 2px var(--accent);
    }

    .more {
        justify-self: start;
    }

    .room {
        container-type: inline-size;
    }

    .inversions {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        gap: 8px;
    }

    .inversions.long {
        grid-auto-flow: row;
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    /* Fewer to a row with large text, in rem so both the phone's width and its text size count (APP-6.5). */
    @container (width < 19rem) {
        .inversions.four {
            grid-auto-flow: row;
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }

    @container (width < 12rem) {
        .inversions {
            grid-auto-flow: row;
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .inversions.long {
            grid-template-columns: minmax(0, 1fr);
        }
    }

    @container (width < 10rem) {
        .inversions,
        .inversions.four {
            grid-template-columns: minmax(0, 1fr);
        }
    }

    .inversions button {
        min-width: 0;
        display: grid;
        align-content: center;
        padding: 5px 2px;
        line-height: 1.25;
    }
</style>
