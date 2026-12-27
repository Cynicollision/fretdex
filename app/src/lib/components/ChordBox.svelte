<!--
    A chord box (DIAG-2): a voicing drawn upright, its notes labelled, with the open and muted strings marked above and
    any finger numbers below. A pin tile's and the strip's small sizes (DIAG-5.1) have the marks and dots without labels. With a capo, the
    box is drawn from it, and its fret numbers count from the guitar's own nut.
-->
<script lang="ts">
    import type { Barre, MappedNote, VoicingFrets } from '@fretdex/fretkit';
    import { BOX_SIZES, CAPO, barreSpan, fretY, layBox, type BoxSize, type BoxView } from '#lib/diagrams/chord-box.ts';
    import { dotLabel, gauge } from '#lib/diagrams/fretboard.ts';
    import type { Handedness, Labels } from '#lib/settings/settings.ts';

    interface Props {
        /** A fret for each string, lowest first, counted from the capo; `null` is muted. */
        frets: VoicingFrets;
        /** The note each string sounds, lowest string first, `undefined` for a muted one. */
        notes: readonly (MappedNote | undefined)[];
        barres?: readonly Barre[];
        fingers?: readonly (number | null)[];
        capo?: number;
        labels?: Labels;
        handedness: Handedness;
        size?: BoxSize;
        /** The frets to show, whatever the shape; a string fretted past them has its fret's number above it (CHD-6.1). */
        view?: BoxView;
        /** What it shows (`describeBox`), read out in place of the drawing (APP-6.4); without it, it's decoration. */
        description?: string;
    }

    let {
        frets,
        notes,
        barres = [],
        fingers,
        capo = 0,
        labels = 'none',
        handedness,
        size = 'full',
        view,
        description
    }: Props = $props();

    const z = $derived(BOX_SIZES[size]);
    const full = $derived(size === 'full');
    const r = $derived(z.dot / 2);
    const layout = $derived(layBox(frets, capo, size, handedness === 'left', view));
    const capoNut = $derived(full && layout.nut && capo > 0);
    const nutHeight = $derived(capoNut ? CAPO.height : z.nut);
    const reach = $derived(capoNut ? CAPO.reach : 0);
    const footY = $derived(layout.bottom + z.foot / 2 + 3);

    function label(note: MappedNote | undefined): string {
        return note === undefined || !full ? '' : dotLabel(note, labels);
    }
</script>

<svg
    viewBox="0 0 {layout.width} {layout.height}"
    width={layout.width}
    height={layout.height}
    role={description === undefined ? undefined : 'img'}
    aria-label={description}
    aria-hidden={description === undefined ? 'true' : undefined}
    class:small={!full}
    data-from={layout.startsAt}
>
    <rect
        class="neck"
        x={layout.left}
        y={layout.top}
        width={layout.right - layout.left}
        height={layout.bottom - layout.top}
    />
    {#each { length: layout.rows.length + 1 }, i (i)}
        {@const y = layout.top + i * z.fret}
        {#if i > 0 || !layout.nut}
            <line class="fret" x1={layout.left} x2={layout.right} y1={y} y2={y} />
        {/if}
    {/each}
    {#each layout.strings as x, i (i)}
        <line
            class="string"
            x1={x}
            x2={x}
            y1={layout.top}
            y2={layout.bottom}
            stroke-width={gauge(frets.length - i, frets.length) * (full ? 1 : 0.5)}
        />
    {/each}
    {#if layout.nut}
        <rect
            class="nut"
            data-capo={capo > 0 ? capo : undefined}
            x={layout.left - reach}
            y={layout.top - nutHeight}
            width={layout.right - layout.left + 2 * reach}
            height={nutHeight}
            rx={capoNut ? 5 : 0}
        />
        {#if capoNut}
            <text class="side capo" class:wide={capo > 9} x={layout.gutter} y={layout.top - nutHeight / 2}>
                Capo {capo}
            </text>
        {/if}
    {:else}
        <text class="start" x={layout.gutter} y={layout.top + z.fret / 2}>
            {layout.startsAt}{full ? 'fr' : ''}
        </text>
    {/if}
    {#each barres as barre (`${String(barre.fret)}:${String(barre.from)}`)}
        {@const { x0, x1 } = barreSpan(layout, barre)}
        <rect
            class="barre"
            data-barre={barre.fret}
            x={x0 - r}
            y={fretY(layout, barre.fret, size) - r}
            width={x1 - x0 + z.dot}
            height={z.dot}
            rx={r}
        />
    {/each}
    {#each layout.strings as x, i (i)}
        {@const fret = frets[i] ?? null}
        {@const note = notes[i]}
        {@const root = note?.degree === 1}
        {@const text = label(note)}
        {#if fret === null}
            <path
                class="muted"
                d="M{x - z.cross} {layout.marks - z.cross}l{2 * z.cross} {2 * z.cross}m0 {-2 * z.cross}l{-2 *
                    z.cross} {2 * z.cross}"
            />
        {:else if fret === 0}
            <g class="open" class:root data-note={note?.note}>
                {#if root}
                    <rect
                        x={x - z.ring}
                        y={layout.marks - z.ring}
                        width={2 * z.ring}
                        height={2 * z.ring}
                        rx={full ? 4 : 1}
                    />
                {:else}
                    <circle cx={x} cy={layout.marks} r={z.ring} />
                {/if}
                {#if text}<text {x} y={layout.marks}>{text}</text>{/if}
            </g>
        {:else if !layout.rows.includes(fret)}
            <text class="away" class:root {x} y={layout.marks} data-note={note?.note}>{fret + capo}</text>
        {:else}
            {@const y = fretY(layout, fret, size)}
            <g class="dot" class:root data-note={note?.note} data-fret={fret}>
                {#if root}
                    <rect x={x - r} y={y - r} width={z.dot} height={z.dot} rx={full ? 5 : 2} />
                {:else}
                    <circle cx={x} cy={y} {r} />
                {/if}
                {#if text}<text class:long={[...text].length > 2} {x} {y}>{text}</text>{/if}
            </g>
        {/if}
        {#if full && fingers?.[i]}
            <text class="finger" {x} y={footY}>{fingers[i]}</text>
        {/if}
    {/each}
    {#if full && fingers}
        <text class="side quiet" x={layout.fingersLabel} y={footY}>Fingers</text>
    {/if}
</svg>

<style>
    svg {
        display: block;
        max-width: 100%;
        height: auto;
        user-select: none;
    }

    .neck {
        fill: var(--neck);
    }

    .fret {
        stroke: var(--fret);
        stroke-width: 2.5;
    }

    .small .fret {
        stroke-width: 1;
    }

    .string {
        stroke: var(--string);
    }

    .nut {
        fill: var(--nut);
        stroke: var(--nut-edge);
        stroke-width: 1;
    }

    .barre,
    .dot circle {
        fill: var(--note);
    }

    .dot.root rect {
        fill: var(--root);
    }

    .open circle,
    .open rect {
        fill: none;
        stroke: var(--text);
        stroke-width: 2.5;
    }

    .open.root rect {
        stroke: var(--accent);
    }

    .muted {
        fill: none;
        stroke: var(--muted);
        stroke-width: 3;
        stroke-linecap: round;
    }

    .small .open circle,
    .small .open rect {
        stroke-width: 1.5;
    }

    .small .muted {
        stroke-width: 1.75;
    }

    text {
        text-anchor: middle;
        dominant-baseline: central;
        font-family: var(--font);
        /* Each size grows with the system text only as far as its dot, ring or gutter holds it, as those don't (APP-6.5). */
        font-size: min(var(--text-m), 22px);
        font-weight: 700;
        fill: var(--text);
    }

    .dot text {
        fill: var(--note-ink);
    }

    .dot.root text {
        fill: var(--root-ink);
    }

    .dot .long {
        font-size: min(var(--text-s), 20px);
    }

    .open text {
        font-size: min(var(--text-s), 18px);
    }

    .open.root text {
        fill: var(--accent);
    }

    .away.root {
        fill: var(--accent);
    }

    /* It fills its gutter already. */
    .side {
        font-size: 16px;
    }

    .capo {
        font-size: 15px;
    }

    .capo.wide {
        font-size: 14px;
    }

    .small .start {
        font-size: min(var(--text-xs), 17px);
    }

    .quiet,
    .small .start {
        fill: var(--muted);
        font-weight: 600;
    }
</style>
