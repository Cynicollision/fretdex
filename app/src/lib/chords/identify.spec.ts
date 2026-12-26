import { TUNINGS, parseVoicing, readShape } from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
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
} from './identify';

const STANDARD = TUNINGS.guitar[0]?.strings ?? [];
const x = null;
const frets = (slug: string) => parseVoicing(slug, 6) ?? [];
const read = (slug: string, capo = 0) => readShape(STANDARD, frets(slug), capo, 'auto');
const rows = (slug: string, capo = 0, bass = false) => nameRows(read(slug, capo), frets(slug), capo, bass);

describe("Identify's shape", () => {
    it('CHD-6.4 reads the URL’s frets, or none it can’t use on this many strings or this side of the neck’s end', () => {
        const muted = [x, x, x, x, x, x];
        expect(shapeFrets('x32010', 6, 0)).toEqual([x, 3, 2, 0, 1, 0]);
        expect(shapeFrets(undefined, 6, 0)).toEqual(muted);
        expect(shapeFrets('x320', 6, 0)).toEqual(muted);
        expect(shapeFrets('20-x-x-x-x-x', 6, 4)).toEqual([20, x, x, x, x, x]);
        expect(shapeFrets('20-x-x-x-x-x', 6, 5)).toEqual(muted);
        expect(writeShape([x, 3, 2, 0, 1, 0])).toBe('x32010');
        expect(writeShape(muted)).toBeUndefined();
    });

    it('CHD-6.1 sets a tapped fret, mutes one tapped again, and turns a string open and back', () => {
        const start = [x, 3, 2, 0, 1, 0];
        expect(tapFret(start, 0, 3)).toEqual([3, 3, 2, 0, 1, 0]);
        expect(tapFret(start, 1, 3)).toEqual([x, x, 2, 0, 1, 0]);
        expect(tapFret(start, 1, 5)).toEqual([x, 5, 2, 0, 1, 0]);
        expect(tapFret(start, 0, 0)).toEqual([0, 3, 2, 0, 1, 0]);
        expect(tapFret(start, 1, 0)).toEqual([x, 0, 2, 0, 1, 0]);
        expect(tapFret(start, 3, 0)).toEqual([x, 3, 2, x, 1, 0]);
        expect(start).toEqual([x, 3, 2, 0, 1, 0]);
    });

    it('CHD-6.1 opens at the nut on a shape within reach of it, and otherwise at its lowest fret', () => {
        expect(shapeStart(frets('x32010'), BOX_ROWS)).toBe(1);
        expect(shapeStart(frets('x35553'), BOX_ROWS)).toBe(1);
        expect(shapeStart(frets('8-10-10-9-8-8'), BOX_ROWS)).toBe(8);
        expect(shapeStart(frets('x07650'), BOX_ROWS)).toBe(5);
        expect(shapeStart(frets('xxxxxx'), BOX_ROWS)).toBe(1);
    });

    it('CHD-6.3 puts its notes on the neck counted from the nut, at the pitch that sounds', () => {
        expect(shapeCells(frets('x3xxxx'), read('x3xxxx', 2), 2)).toMatchObject([
            { string: 5, fret: 5, note: 'D3', midi: 50 }
        ]);
    });
});

describe("Identify's names", () => {
    it('CHD-6.2 lists each with its formula, opening its card on the shape', () => {
        expect(rows('x02010')).toMatchObject([
            { name: 'Am7', formula: '1 ♭3 5 ♭7', card: { root: 'A' }, options: { v: 'x02010' } },
            { name: 'C6/A', formula: '1 3 5 6', card: { root: 'C' }, options: { inv: 3, v: 'x02010' } },
            { name: 'C/A', formula: '1 3 5 · A in the bass', card: { root: 'C' }, options: {} }
        ]);
        expect(rows('x02010')[0]).not.toHaveProperty('sounds');
        expect(rows('x02010')[0]?.options).not.toHaveProperty('inv');
    });

    it('CTX-3.2 says what each sounds with a capo, its bass note too', () => {
        expect(rows('x20003', 2)).toMatchObject([{ name: 'G/B', sounds: 'A/C♯' }]);
        expect(rows('4x2010', 2)).toMatchObject([{ name: 'C/A♭', sounds: 'D/B♭', formula: '1 3 5 · B♭ in the bass' }]);
    });

    it('CTX-2.2 opens the chord’s arpeggio on bass, which has no voicing or inversion', () => {
        const bass = TUNINGS.bass[0]?.strings ?? [];
        const shape = parseVoicing('0320', 4) ?? [];
        expect(nameRows(readShape(bass, shape, 0, 'auto'), shape, 0, true)).toMatchObject([
            { name: 'C/E', options: {} }
        ]);
        expect(rows('032010', 0, true)[0]?.options).toEqual({});
    });

    it('CHD-6.2 names two notes as an interval, and a 5th or 4th as a power chord too', () => {
        const text = (slug: string, capo = 0) => {
            const { interval } = read(slug, capo);
            return interval && intervalText(interval, capo);
        };
        expect(text('0xx0xx')).toEqual({ short: '♭3', words: 'Minor 3rd', line: 'E up to G.' });
        expect(text('022xxx')).toEqual({
            short: '5',
            words: 'Perfect 5th',
            line: "E up to B. It's the power chord E5."
        });
        expect(text('x22xxx', 2)?.line).toBe("C♯ up to F♯. It's the power chord E5/B · sounds F♯5/C♯.");
    });

    it('CHD-6.2 has words for every interval within an octave', () => {
        for (let fret = 1; fret < 12; fret++) {
            const { interval } = readShape(STANDARD, [0, x, x, x, x, fret], 0, 'auto');
            expect(interval && intervalText(interval, 0).words, String(fret)).toMatch(/^[A-Z][a-z]+ \d/u);
        }
    });

    it('PIN-1.1 labels a shape by its first name, its power chord or its interval', () => {
        expect(shapeTitle(read('032010'))).toBe('C/E');
        expect(shapeTitle(read('022xxx'))).toBe('E5');
        expect(shapeTitle(read('0xx0xx'))).toBe('Minor 3rd');
        expect(shapeTitle(read('x2x202'))).toBeUndefined();
    });

    it('CHD-6.2 lists the notes of a shape with no name, each once from the lowest', () => {
        expect(noteNames(read('x2x202'))).toEqual(['B', 'A', 'F♯']);
        expect(noteNames(read('xxxxxx'))).toEqual([]);
    });
});
