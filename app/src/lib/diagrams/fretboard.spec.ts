import { chordType, mapScale, scaleType, spellChord, spellScale, triadShapes, type StringSet } from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import {
    FRET_RATIO,
    SIZES,
    describeFretboard,
    describeShapes,
    fretWidths,
    labelSpot,
    centredStart,
    stretchAt,
    stretchLength,
    stretchStarts
} from './fretboard.ts';

describe('fretWidths', () => {
    it('DIAG-1.8 narrows each fret gently up the neck where there is room', () => {
        const widths = fretWidths(1, 15, 15 * 80) ?? [];
        expect(widths).toHaveLength(15);
        expect(widths.reduce((a, b) => a + b, 0)).toBeCloseTo(1200);
        for (let i = 1; i < widths.length; i++) {
            expect((widths[i] ?? 0) / (widths[i - 1] ?? 1)).toBeCloseTo(FRET_RATIO);
        }
    });

    it('DIAG-1.8 eases toward even rather than make a fret narrower than the tap target', () => {
        const widths = fretWidths(1, 15, 15 * 46) ?? [];
        expect(Math.min(...widths)).toBeCloseTo(SIZES.tap, 3);
        expect(widths[0]).toBeGreaterThan(widths[14] ?? Infinity);
    });

    it('gives nothing when even frets would be narrower than the tap target', () => {
        expect(fretWidths(1, 15, 15 * 43)).toBeUndefined();
    });
});

describe('stretches', () => {
    it('DIAG-1.10 starts a stretch on any fret, the open strings coming with fret 1, and the last ending at the top', () => {
        expect(stretchStarts({ from: 0, to: 15 }, 6)).toEqual({ first: 1, last: 10 });
        expect(stretchAt({ from: 0, to: 15 }, 6, 1)).toEqual({ from: 0, to: 6 });
        expect(stretchAt({ from: 0, to: 15 }, 6, 2)).toEqual({ from: 2, to: 7 });
        expect(stretchAt({ from: 0, to: 15 }, 6, 14)).toEqual({ from: 10, to: 15 });
        expect(stretchAt({ from: 3, to: 8 }, 6, 5)).toEqual({ from: 3, to: 8 });
        expect(stretchStarts({ from: 2, to: 12 }, 6)).toEqual({ first: 2, last: 7 });
    });

    it('DIAG-1.10 centres a stretch on a fret tapped on the strip, held within the range', () => {
        expect(centredStart({ from: 0, to: 15 }, 6, 8)).toBe(6);
        expect(stretchAt({ from: 0, to: 15 }, 6, centredStart({ from: 0, to: 15 }, 6, 8))).toEqual({ from: 6, to: 11 });
        expect(centredStart({ from: 0, to: 15 }, 5, 8)).toBe(6);
        expect(centredStart({ from: 0, to: 15 }, 6, 0)).toBe(1);
        expect(centredStart({ from: 0, to: 15 }, 6, 15)).toBe(10);
    });

    it('DIAG-1.10 fits five or six frets on a phone held upright', () => {
        expect(stretchLength(390 - 32)).toBe(6);
        expect(stretchLength(320 - 32)).toBe(5);
    });
});

describe('describeFretboard', () => {
    it('APP-6.4 lists each string, saying where the capo is', () => {
        const type = scaleType('major');
        if (!type) throw new Error('No major scale');
        const tuning = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'];
        const cells = mapScale(tuning, spellScale('A', type), { from: 0, to: 4 }, 2);
        const lines = describeFretboard('A major', tuning, cells, 2);
        expect(lines[0]).toBe('A major, capo 2.');
        expect(lines[6]).toBe('String 6, E: at the capo F♯, 4 G♯.');
        expect(lines[5]).toBe('String 5, A: at the capo B, 4 C♯.');
    });
});

describe('shapes on the neck', () => {
    const tuning = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'];
    const major = chordType('major');
    if (!major) throw new Error('No major chord');
    const on = (set: StringSet, capo = 0) =>
        triadShapes(tuning, spellChord('C', major), set, { from: 0, to: 12 }, capo).map(({ cells }) => ({
            cells,
            label: '',
            name: 'Shape'
        }));

    it('CHD-7.3 labels a shape on the string below it, or above where it has the lowest', () => {
        expect(on(1).map(shape => labelSpot(shape, 6))).toEqual([
            { string: 4, fret: 0 },
            { string: 4, fret: 5 },
            { string: 4, fret: 9 }
        ]);
        expect(on(4).map(shape => labelSpot(shape, 6))[0]).toEqual({ string: 3, fret: 2 });
        expect(on(1).map(shape => labelSpot(shape, 3))[0]).toBeUndefined();
    });

    it('APP-6.4 lists each shape with its strings, frets and notes', () => {
        expect(describeShapes('C on guitar', on(1).slice(0, 1), 0)).toEqual([
            'C on guitar.',
            'Shape: string 3 open G, string 2 fret 1 C, string 1 open E.'
        ]);
        expect(describeShapes('C on guitar', on(1, 3).slice(0, 1), 3)).toEqual([
            'C on guitar, capo 3.',
            'Shape: string 3 fret 5 C, string 2 fret 5 E, string 1 at the capo G.'
        ]);
        expect(describeShapes('C on guitar', [], 0)).toEqual(['C on guitar.', 'No shapes.']);
    });
});
