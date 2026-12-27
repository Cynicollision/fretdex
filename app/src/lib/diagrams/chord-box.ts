import {
    noteLabel,
    notePitchName,
    stringNumber,
    type Barre,
    type MappedNote,
    type VoicingFrets
} from '@fretdex/fretkit';

/** A chord box's sizes, in CSS pixels (02-architecture.md's Styling): full on its card, and small on a pin's tile and in the card's strip. */
export const BOX_SIZES = {
    full: {
        /** Between strings, and so at least a tap target (APP-5.1). */
        gap: 44,
        fret: 52,
        dot: 36,
        /** Above the board: the open and muted strings' marks. */
        top: 46,
        /** The gutter by the lowest string, for the starting fret, and the one by the highest. */
        low: 72,
        high: 72,
        /** Below the board: the finger numbers. */
        foot: 34,
        nut: 8,
        /** How far the board reaches past its outer strings. */
        overhang: 14,
        /** An open string's ring, from its centre. */
        ring: 14.4,
        /** A muted string's cross, from its centre. */
        cross: 6.5,
        /** From the board up to the marks' centres. */
        marks: 24
    },
    tile: {
        gap: 17,
        fret: 20,
        dot: 14,
        top: 19,
        // The same either side, so the box is centred on its tile.
        low: 32,
        high: 32,
        foot: 4,
        nut: 4,
        overhang: 0,
        ring: 5,
        cross: 4.5,
        marks: 12
    },
    strip: {
        gap: 10,
        fret: 13,
        dot: 9,
        top: 12,
        low: 28,
        high: 6,
        foot: 3,
        nut: 3,
        overhang: 0,
        ring: 3.2,
        cross: 3,
        marks: 8
    }
} as const;

export type BoxSize = keyof typeof BOX_SIZES;

/** A pin tile's box as most voicings have it, four frets high: what a tile keeps free until its box is drawn. */
export const TILE_BOX = {
    width: BOX_SIZES.tile.low + 5 * BOX_SIZES.tile.gap + BOX_SIZES.tile.high,
    height: BOX_SIZES.tile.top + 4 * BOX_SIZES.tile.fret + BOX_SIZES.tile.foot
} as const;

/** The fewest frets a box shows (DIAG-2.1). */
const MIN_ROWS = 4;

/** A full box's capo, drawn as its nut (DIAG-2.6): how high, and how far it reaches past the board. */
export const CAPO = { height: 14, reach: 4 } as const;

/** Where everything in a chord box goes, mirrored already for the left hand (DIAG-2.1). */
export interface BoxLayout {
    readonly width: number;
    readonly height: number;
    /** The board's top edge, under the nut. */
    readonly top: number;
    readonly bottom: number;
    readonly left: number;
    readonly right: number;
    /** Each string's x, lowest string first. */
    readonly strings: readonly number[];
    /** The frets shown, from the first, counted from the capo as a voicing's are. */
    readonly rows: readonly number[];
    /** Whether it's drawn from the nut, or the capo. */
    readonly nut: boolean;
    /** The first fret's number, from the guitar's own nut (DIAG-2.2). */
    readonly startsAt: number;
    /** The middle of the gutter by the lowest string. */
    readonly gutter: number;
    /** The middle of the gutter under the board, which is wider there, as the board reaches past its strings. */
    readonly fingersLabel: number;
    /** The marks' centres above the board. */
    readonly marks: number;
}

/** Below the board of a box with no row of fingers. */
const VIEW_FOOT = 4;

/**
 * The part of the neck a box shows, whatever its shape, as Identify's does while the shape is being set (CHD-6.1). It
 * has no finger numbers, so nothing under the board.
 */
export interface BoxView {
    /** The first fret, counted from the capo. */
    readonly from: number;
    readonly rows: number;
    /** How wide the gutter by the highest string is, narrower than its usual width where the screen is. */
    readonly high: number;
}

/**
 * Lays out a voicing's box (DIAG-2.2): from the nut where it's within the first four frets with an open string, or
 * starts at the 1st fret, and otherwise from its own lowest fret, so a shape looks the same wherever it is. Given a
 * `view`, it shows those frets.
 */
export function layBox(frets: VoicingFrets, capo: number, size: BoxSize, left: boolean, view?: BoxView): BoxLayout {
    const z = BOX_SIZES[size];
    const fretted = frets.filter(fret => fret !== null && fret > 0) as number[];
    const lowest = fretted.length === 0 ? 1 : Math.min(...fretted);
    const highest = fretted.length === 0 ? 1 : Math.max(...fretted);
    const nut = view ? view.from === 1 : (frets.includes(0) && highest <= MIN_ROWS) || lowest === 1;
    const first = view?.from ?? (nut ? 1 : lowest);
    const count = view?.rows ?? Math.max(MIN_ROWS, highest - first + 1);
    // The capo is thicker than the nut, so a full box makes room for it.
    const lift = size === 'full' && nut && capo > 0 ? CAPO.height - z.nut + 2 : 0;
    const top = z.top + lift;
    const width = z.low + (frets.length - 1) * z.gap + (view?.high ?? z.high);
    const mx = (x: number) => (left ? width - x : x);
    const strings = frets.map((_, i) => mx(z.low + i * z.gap));
    return {
        width,
        height: top + count * z.fret + (view ? VIEW_FOOT : z.foot),
        top,
        bottom: top + count * z.fret,
        left: Math.min(...strings) - z.overhang,
        right: Math.max(...strings) + z.overhang,
        strings,
        rows: Array.from({ length: count }, (_, i) => first + i),
        nut,
        startsAt: first + capo,
        gutter: mx((z.low - z.dot / 2) / 2 - 1),
        fingersLabel: mx((z.low - 10) / 2),
        marks: top - z.marks - lift
    };
}

/** A fret's middle, for its dots. */
export function fretY(layout: BoxLayout, fret: number, size: BoxSize): number {
    return layout.top + (fret - (layout.rows[0] ?? 1) + 0.5) * BOX_SIZES[size].fret;
}

/** A voicing's frets in words, counted from the capo: "frets x 3 2 0 1 0". */
export function fretText(frets: VoicingFrets): string {
    return `frets ${frets.map(fret => (fret === null ? 'x' : String(fret))).join(' ')}`;
}

/** What a voicing's box shows, beside its frets. */
export interface BoxNotes {
    readonly frets: VoicingFrets;
    /** The note each string sounds, lowest string first, `undefined` for a muted one. */
    readonly notes: readonly (MappedNote | undefined)[];
    readonly barres: readonly Barre[];
    readonly fingers?: readonly (number | null)[];
}

/**
 * A chord box's text alternative (APP-6.4): "C, C shape: C, E, G, C, E; frets x 3 2 0 1 0, lowest string first;
 * fingers x 3 2 0 1 0." Its frets are counted from the capo, which it names.
 */
export function describeBox(title: string, { frets, notes, barres, fingers }: BoxNotes, capo: number): string {
    const names = notes.flatMap(note => (note === undefined ? [] : noteLabel(notePitchName(note.note))));
    const parts = [
        `${title}: ${names.length === 0 ? 'no notes' : names.join(', ')}`,
        `${fretText(frets)}, lowest string first${capo > 0 ? `, counted from the capo at fret ${String(capo)}` : ''}`,
        ...barres.map(
            ({ fret, from, to }) =>
                `a barre at fret ${String(fret)} from string ${String(from)} to string ${String(to)}`
        )
    ];
    if (fingers) {
        parts.push(`fingers ${fingers.map((finger, i) => finger ?? (frets[i] === null ? 'x' : 0)).join(' ')}`);
    }
    return `${parts.join('; ')}.`;
}

/** Where a barre's bar goes, end to end: as long as the strings it holds, with a dot's radius past each. */
export function barreSpan(layout: BoxLayout, { from, to }: Barre): { readonly x0: number; readonly x1: number } {
    const count = layout.strings.length;
    const ends = layout.strings.filter((_, i) => {
        const string = stringNumber(i, count);
        return string === from || string === to;
    });
    return { x0: Math.min(...ends), x1: Math.max(...ends) };
}
