import {
    TUNINGS,
    chordType,
    chordVoicings,
    spellChord,
    voicingNotes,
    voicingSlug,
    type VoicingFrets
} from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import { BOX_SIZES, barreSpan, describeBox, layBox } from './chord-box';

const x = null;
const lay = (frets: VoicingFrets, capo = 0, left = false) => layBox(frets, capo, 'full', left);

describe('layBox', () => {
    it('DIAG-2.2 draws from the nut within four frets with an open string, or from the 1st fret', () => {
        expect(lay([x, 3, 2, 0, 1, 0])).toMatchObject({ nut: true, rows: [1, 2, 3, 4] });
        expect(lay([x, 0, 2, 2, 2, 0])).toMatchObject({ nut: true, rows: [1, 2, 3, 4] });
        expect(lay([1, 3, 3, 2, 1, 1])).toMatchObject({ nut: true });
        expect(lay([0, 0, 0, 0, 0, 0])).toMatchObject({ nut: true, rows: [1, 2, 3, 4] });
    });

    it('DIAG-2.2 starts any other at its lowest fret, numbered from the nut whatever the capo', () => {
        expect(lay([x, 2, 4, 4, 4, 2])).toMatchObject({ nut: false, startsAt: 2, rows: [2, 3, 4, 5] });
        expect(lay([x, 0, 7, 6, 5, 0])).toMatchObject({ nut: false, startsAt: 5 });
        expect(lay([3, 5, 5, 4, 3, 3], 2)).toMatchObject({ nut: false, startsAt: 5, rows: [3, 4, 5, 6] });
    });

    it('DIAG-2.1 shows more than four frets for a voicing that spans more', () => {
        expect(lay([1, x, 3, 5, 4, x]).rows).toEqual([1, 2, 3, 4, 5]);
    });

    it('DIAG-2.1 runs the strings lowest to highest, mirrored for the left hand with its gutters', () => {
        const right = lay([x, 2, 4, 4, 4, 2]);
        const left = lay([x, 2, 4, 4, 4, 2], 0, true);
        expect(right.strings).toEqual([72, 116, 160, 204, 248, 292]);
        expect(left.strings).toEqual([292, 248, 204, 160, 116, 72]);
        expect(right.gutter).toBeLessThan(right.left);
        expect(left.gutter).toBeGreaterThan(left.right);
    });

    it('CHD-6.1 shows the frets asked for, with a narrower gutter by the highest string', () => {
        const view = { from: 4, rows: 5, high: 24 };
        const shown = layBox([x, 3, 2, 0, 1, 0], 2, 'full', false, view);
        expect(shown).toMatchObject({ nut: false, rows: [4, 5, 6, 7, 8], startsAt: 6, width: 72 + 220 + 24 });
        expect(layBox([x, x, x, x, x, x], 0, 'full', false, { ...view, from: 1 }).nut).toBe(true);
        expect(layBox([x, 3, 2, 0, 1, 0], 0, 'full', true, view).strings.at(-1)).toBe(24);
    });

    it('DIAG-2.6 makes room for the capo above the marks’ place on the nut', () => {
        const open = [x, 3, 2, 0, 1, 0];
        expect(lay(open, 2).top).toBeGreaterThan(lay(open).top);
        expect(lay(open, 2).marks).toBe(lay(open).marks);
    });

    it('APP-5.1 keeps every string and fret of the full box at least 44 px', () => {
        expect(Math.min(BOX_SIZES.full.gap, BOX_SIZES.full.fret)).toBeGreaterThanOrEqual(44);
    });
});

describe('barreSpan', () => {
    it('DIAG-2.3 runs from the lowest string the finger holds to the highest, either way round', () => {
        const barre = { fret: 2, from: 5, to: 1 };
        expect(barreSpan(lay([x, 2, 4, 4, 4, 2]), barre)).toEqual({ x0: 116, x1: 292 });
        expect(barreSpan(lay([x, 2, 4, 4, 4, 2], 0, true), barre)).toEqual({ x0: 72, x1: 248 });
    });
});

describe('describeBox', () => {
    const strings = TUNINGS.guitar[0]?.strings ?? [];
    const describe = (root: string, sounds: string, slug: string, capo = 0) => {
        const type = chordType('major');
        if (!type) throw new Error('No major');
        const voicing = chordVoicings(strings, spellChord(root, type), 0, capo).find(
            ({ frets }) => voicingSlug(frets) === slug
        );
        if (!voicing) throw new Error(`No ${slug}`);
        const notes = voicingNotes(strings, spellChord(sounds, type), voicing.frets, capo);
        return describeBox(root, { ...voicing, notes }, capo);
    };

    it('APP-6.4 lists the notes, frets, barres and fingers', () => {
        expect(describe('C', 'C', 'x32010')).toBe(
            'C: C, E, G, C, E; frets x 3 2 0 1 0, lowest string first; fingers x 3 2 0 1 0.'
        );
        expect(describe('F', 'F', '133211')).toBe(
            'F: F, C, F, A, C, F; frets 1 3 3 2 1 1, lowest string first; a barre at fret 1 from string 6 to string 1; fingers 1 3 4 2 1 1.'
        );
    });

    it('CHD-6.1 says a blank box has no notes', () => {
        const frets = [x, x, x, x, x, x];
        const notes = frets.map(() => undefined);
        expect(describeBox('Shape', { frets, notes, barres: [] }, 0)).toBe(
            'Shape: no notes; frets x x x x x x, lowest string first.'
        );
    });

    it('CTX-3.6 names the notes that sound with a capo, and where the frets count from', () => {
        expect(describe('G', 'A', '320003', 2)).toBe(
            'G: A, C♯, E, A, C♯, A; frets 3 2 0 0 0 3, lowest string first, counted from the capo at fret 2; fingers 2 1 0 0 0 3.'
        );
    });
});
