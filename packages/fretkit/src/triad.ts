import type { InversionNumber, SpelledChord } from './chord';
import { mapScale, type FretboardCell, type FretRange } from './fretboard';
import { intervalSemitones } from './interval';
import type { NoteName } from './note';

/** Three neighbouring strings, by the highest of them: set 1 is strings 1 to 3, set 4 strings 4 to 6 (CHD-7.1). */
export type StringSet = 1 | 2 | 3 | 4;

export const STRING_SETS: readonly StringSet[] = [1, 2, 3, 4];

/** A triad on three neighbouring strings, one note on each, all within an octave (CHD-7.2). */
export interface TriadShape {
    /** Which inversion it is, by its lowest note (CHD-5.1). */
    readonly inversion: Exclude<InversionNumber, 3>;
    /** Its three notes, lowest string first. */
    readonly cells: readonly FretboardCell[];
}

/**
 * Every shape of a triad on a string set, whole within a range of frets, in order up the neck (CHD-7). A note on the
 * set's lowest string has one shape above it, the chord's next two notes on the next two strings, so each note on the
 * set is in one shape at most. Worked out from the strings' own pitches, for any tuning (THY-3.2); with a capo, only
 * from the capo up. Throws for a chord that doesn't have three notes.
 */
export function triadShapes(
    strings: readonly NoteName[],
    chord: SpelledChord,
    set: StringSet,
    range: FretRange,
    capo = 0
): TriadShape[] {
    const heights = chord.codes.map(intervalSemitones);
    const [root, third, fifth] = heights;
    if (root === undefined || third === undefined || fifth === undefined || heights.length !== 3) {
        throw new Error(`${chord.type.id} isn't a triad`);
    }
    /** What the two notes above each inversion's lowest are, in semitones from it. */
    const above = [
        [third - root, fifth - root],
        [fifth - third, root + 12 - third],
        [root + 12 - fifth, third + 12 - fifth]
    ] as const;
    const cells = mapScale(strings, chord, range, capo);
    const at = (string: number, midi: number) => cells.find(cell => cell.string === string && cell.midi === midi);
    return cells
        .filter(({ string }) => string === set + 2)
        .flatMap(low => {
            const inversion = ([0, 1, 2] as const).find(number => number === low.degree - 1);
            if (inversion === undefined) return [];
            const middle = at(set + 1, low.midi + above[inversion][0]);
            const high = at(set, low.midi + above[inversion][1]);
            return middle && high ? [{ inversion, cells: [low, middle, high] }] : [];
        });
}
