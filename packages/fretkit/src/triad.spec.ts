import { describe, expect, it } from 'vitest';
import { CHORD_TYPES, chordType, spellChord } from './chord';
import { intervalSemitones } from './interval';
import { PICKER_ROOTS, rootFor } from './root';
import { STRING_SETS, triadShapes, type StringSet, type TriadShape } from './triad';
import { MAX_FRET, TUNINGS } from './tuning';
import { voicingInversion } from './voicing';

const guitar = (id: string) => TUNINGS.guitar.find(({ id: other }) => other === id)?.strings ?? [];
const STANDARD = guitar('standard');
const TRIADS = CHORD_TYPES.filter(({ group }) => group === 'triads');
const WHOLE = { from: 0, to: MAX_FRET };

function shapes(root: string, id: string, set: StringSet, { strings = STANDARD, range = WHOLE, capo = 0 } = {}) {
    const type = chordType(id);
    if (!type) throw new Error(`No quality ${id}`);
    return triadShapes(strings, spellChord(root, type), set, range, capo);
}

/** A shape as its inversion and its frets, lowest string first: `0: 5 5 3`. */
const written = ({ inversion, cells }: TriadShape) =>
    `${String(inversion)}: ${cells.map(({ fret }) => String(fret)).join(' ')}`;

describe('triadShapes', () => {
    it('CHD-7.2 gives a triad on each set of three strings, up the neck, by inversion', () => {
        const range = { from: 0, to: 12 };
        const on = (set: StringSet) => shapes('C', 'major', set, { range }).map(written);
        expect(on(1)).toEqual(['2: 0 1 0', '0: 5 5 3', '1: 9 8 8']);
        expect(on(2)).toEqual(['1: 2 0 1', '2: 5 5 5', '0: 10 9 8']);
        expect(on(3)).toEqual(['0: 3 2 0', '1: 7 5 5', '2: 10 10 9']);
        expect(on(4)).toEqual(['2: 3 3 2', '0: 8 7 5', '1: 12 10 10']);
        expect(shapes('A', 'm', 1, { range }).map(written)).toEqual(['0: 2 1 0', '1: 5 5 5', '2: 9 10 8']);
        expect(shapes('B', 'dim', 1, { range }).map(written)).toEqual(['0: 4 3 1', '1: 7 6 7', '2: 10 12 10']);
    });

    it('CHD-7.2 spells its notes as the chord does', () => {
        const [first] = shapes('F#', 'major', 1);
        expect(first?.cells.map(({ note, interval }) => `${note} ${interval}`)).toEqual(['A#3 3', 'C#4 5', 'F#4 1']);
    });

    it('CHD-7.2 shows only shapes whole within the frets shown', () => {
        expect(shapes('C', 'major', 1, { range: { from: 4, to: 9 } }).map(written)).toEqual(['1: 9 8 8']);
        expect(shapes('C', 'major', 1, { range: { from: 0, to: 2 } }).map(written)).toEqual(['2: 0 1 0']);
    });

    it('CHD-7.4 works in another tuning, and from the capo up', () => {
        expect(shapes('D', 'major', 1, { strings: guitar('dadgad'), range: { from: 0, to: 12 } }).map(written)).toEqual(
            ['2: 2 5 4', '0: 7 9 7', '1: 11 12 12']
        );
        // A major's `2 2 0` needs a string below the capo, so the first shape left is the next up.
        const range = { from: 0, to: 12 };
        expect(shapes('A', 'major', 1, { range }).map(written)).toEqual(['0: 2 2 0', '1: 6 5 5', '2: 9 10 9']);
        expect(shapes('A', 'major', 1, { range, capo: 2 }).map(written)).toEqual(['1: 6 5 5', '2: 9 10 9']);
    });

    it('CHD-7.2 and CHD-7.4 have every inversion of every triad on every root and set, each note in one shape', () => {
        for (const { strings } of TUNINGS.guitar) {
            for (const type of TRIADS) {
                for (const { pitchClass } of PICKER_ROOTS) {
                    const root = rootFor(pitchClass, type, 'auto');
                    for (const set of STRING_SETS) {
                        const found = triadShapes(strings, spellChord(root, type), set, WHOLE);
                        expect(new Set(found.map(({ inversion }) => inversion)).size).toBe(3);
                        for (const { inversion, cells } of found) {
                            expect(cells.map(({ string }) => string)).toEqual([set + 2, set + 1, set]);
                            const frets = strings.map(
                                (_, i) => cells.find(({ string }) => string === strings.length - i)?.fret ?? null
                            );
                            expect(voicingInversion(strings, root, type, frets)).toBe(inversion);
                            const [low = NaN, middle = NaN, high = NaN] = cells.map(({ midi }) => midi);
                            expect(low < middle && middle < high && high - low < 12).toBe(true);
                        }
                        const spots = found.flatMap(({ cells }) =>
                            cells.map(c => `${String(c.string)}:${String(c.fret)}`)
                        );
                        expect(new Set(spots).size).toBe(spots.length);
                    }
                }
            }
        }
    });

    it('CHD-7.1 is only for a chord of three notes', () => {
        expect(() => shapes('C', '7', 1)).toThrow("7 isn't a triad");
        expect(TRIADS.map(({ intervals }) => intervals.map(intervalSemitones).length)).toEqual([3, 3, 3, 3]);
    });
});
