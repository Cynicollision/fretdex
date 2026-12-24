import type { SpelledChord } from './chord';
import { mapScale, type FretboardCell } from './fretboard';
import { intervalSemitones } from './interval';
import { notePitchClass, type NoteName } from './note';
import { pitchClass } from './pitch';
import { MAX_FRET, openStrings, stringNumber } from './tuning';

/** A chord's notes played one at a time from its root (CHD-4.1). */
export interface ArpeggioShape {
    /** The string its root is on (1 = the highest, THY-3.4). */
    readonly rootString: number;
    /** The lowest and highest frets it uses, counted from the nut. */
    readonly from: number;
    readonly to: number;
    /** Its notes, highest string first and then up the neck, as `mapScale` lists them. */
    readonly cells: readonly FretboardCell[];
}

/** The most frets apart that notes are in one hand position. */
const ONE_POSITION = 4;

/** The strings a shape's root can be on, from the lowest: a bass's 4th and 3rd. */
const ROOT_STRINGS = [0, 1];

/** A shape as it's placed: a fret for each note, counted from the capo, and the string it's on, lowest first. */
interface Placed {
    readonly spots: readonly { readonly index: number; readonly fret: number }[];
    readonly rootFret: number;
    /** How many of its notes, at the end, are out of the hand position it starts in. */
    readonly shifted: number;
    /** The frets that position spans, and the whole shape does. */
    readonly hold: number;
    readonly span: number;
}

/**
 * The root-position shape a bass's chord card shows (CHD-4.1): the chord's notes in pitch order from the root, each on
 * the string of the one before or a higher one. A chord within an octave ends on the root's octave; a 9, 11 or 13 is
 * played above the octave, where the chord has it. It's the lowest shape that one hand position holds, its root on
 * either of the two lowest strings. Where none does, as for a 13th, it holds a position as long as it can and then
 * shifts up, the least that will do. `undefined` where
 * none fits under `MAX_FRET`, as with a high capo.
 */
export function arpeggioShape(strings: readonly NoteName[], chord: SpelledChord, capo = 0): ArpeggioShape | undefined {
    const heights = chord.codes.map(intervalSemitones).sort((a, b) => a - b);
    if ((heights.at(-1) ?? 0) < 12) heights.push(12);
    const open = openStrings(strings, capo);
    const rootPc = notePitchClass(chord.root);
    const placed = ROOT_STRINGS.filter(index => index < open.length).flatMap(index => {
        const lowest = pitchClass(rootPc - (open[index] ?? 0));
        return [lowest, lowest + 12].flatMap(rootFret => place(open, heights, index, rootFret, MAX_FRET - capo) ?? []);
    });
    const [best] = placed.sort(
        (a, b) => a.shifted - b.shifted || (a.shifted > 0 ? a.span - b.span : 0) || a.rootFret - b.rootFret
    );
    if (best === undefined) return undefined;

    const frets = best.spots.map(({ fret }) => fret + capo);
    const range = { from: Math.min(...frets), to: Math.max(...frets) };
    const keys = new Set(
        best.spots.map(({ index, fret }) => `${String(stringNumber(index, strings.length))}:${String(fret + capo)}`)
    );
    return {
        rootString: stringNumber(best.spots[0]?.index ?? 0, strings.length),
        ...range,
        cells: mapScale(strings, chord, range, capo).filter(cell =>
            keys.has(`${String(cell.string)}:${String(cell.fret)}`)
        )
    };
}

/** How far a hand moves to play frets in order: how many it holds in one position from the first, then all of them. */
function reach(frets: readonly number[]): Pick<Placed, 'shifted' | 'hold' | 'span'> {
    const spanOf = (some: readonly number[]) => Math.max(...some) - Math.min(...some);
    let held = frets.length;
    while (spanOf(frets.slice(0, held)) > ONE_POSITION) held--;
    return { shifted: frets.length - held, hold: spanOf(frets.slice(0, held)), span: spanOf(frets) };
}

function easier(a: Placed, b: Placed): number {
    return a.shifted - b.shifted || a.hold - b.hold || a.span - b.span;
}

/**
 * Climbs from a root fret, `heights` semitones above it, the easiest way (`reach`); the first found of two equal, which
 * stays on a string longest, so G's 5th is on fret 5 rather than an open string, in a shape that moves.
 */
function place(
    open: readonly number[],
    heights: readonly number[],
    rootIndex: number,
    rootFret: number,
    maxFret: number
): Placed | undefined {
    const root = (open[rootIndex] ?? 0) + rootFret;
    let best: Placed | undefined;
    const climb = (spots: Placed['spots']) => {
        const height = heights[spots.length];
        if (height === undefined) {
            const placed = { spots, rootFret, ...reach(spots.map(({ fret }) => fret)) };
            if (best === undefined || easier(placed, best) < 0) best = placed;
            return;
        }
        for (let index = spots.at(-1)?.index ?? rootIndex; index < open.length; index++) {
            const fret = root + height - (open[index] ?? 0);
            if (fret >= 0 && fret <= maxFret) climb([...spots, { index, fret }]);
        }
    };
    if (rootFret <= maxFret) climb([{ index: rootIndex, fret: rootFret }]);
    return best;
}
