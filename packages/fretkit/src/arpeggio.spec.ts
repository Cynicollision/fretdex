import { describe, expect, it } from 'vitest';
import { arpeggioShape } from './arpeggio';
import { CHORD_TYPES, chordType, spellChord } from './chord';
import { intervalSemitones } from './interval';
import { PICKER_ROOTS, rootFor } from './root';
import { MAX_CAPO, MAX_FRET, TUNINGS } from './tuning';

const bass = (id: string) => TUNINGS.bass.find(({ id: other }) => other === id)?.strings ?? [];
const STANDARD = bass('standard');

function shape(root: string, id: string, strings = STANDARD, capo = 0) {
    const type = chordType(id);
    if (!type) throw new Error(`No quality ${id}`);
    return arpeggioShape(strings, spellChord(root, type), capo);
}

/** A shape's notes from the lowest up, as string and fret with their interval: `4/3 1`. */
const played = (found: ReturnType<typeof shape>) =>
    [...(found?.cells ?? [])]
        .sort((a, b) => a.midi - b.midi)
        .map(({ string, fret, interval }) => `${String(string)}/${String(fret)} ${interval}`);

describe('arpeggioShape', () => {
    it('CHD-4.1 climbs a chord from the lowest root on the 4th or 3rd string to its octave', () => {
        expect(played(shape('G', 'major'))).toEqual(['4/3 1', '3/2 3', '3/5 5', '2/5 1']);
        expect(played(shape('C', 'major'))).toEqual(['3/3 1', '2/2 3', '2/5 5', '1/5 1']);
        expect(played(shape('A', 'm7'))).toEqual(['3/0 1', '3/3 b3', '2/2 5', '1/0 b7', '1/2 1']);
    });

    it('CHD-4.1 plays a 9, 11 or 13 above the octave', () => {
        expect(played(shape('C', '9'))).toEqual(['3/3 1', '3/7 3', '2/5 5', '1/3 b7', '1/7 9']);
        expect(played(shape('G', '9'))).toEqual(['4/3 1', '3/2 3', '3/5 5', '2/3 b7', '1/2 9']);
        // From the 3rd string it would reach 8 frets.
        expect(shape('C', '11')).toMatchObject({ rootString: 4, from: 7, to: 10 });
        // One position, then a shift for the 13.
        expect(played(shape('G', '13'))).toEqual(['4/3 1', '3/2 3', '3/5 5', '2/3 b7', '1/2 9', '1/9 13']);
        expect(shape('C', '13')).toMatchObject({ rootString: 4, from: 7, to: 14 });
    });

    it('CHD-4.1 plays every note of every chord on every root, each once, the root lowest, in every bass tuning', () => {
        for (const { strings } of TUNINGS.bass) {
            for (const type of CHORD_TYPES) {
                for (const { pitchClass } of PICKER_ROOTS) {
                    const chord = spellChord(rootFor(pitchClass, type, 'auto'), type);
                    const cells = [...(arpeggioShape(strings, chord)?.cells ?? [])].sort((a, b) => a.midi - b.midi);
                    const lowest = cells[0]?.midi ?? NaN;
                    const heights = type.intervals.map(intervalSemitones);
                    const top = Math.max(...heights) < 12 ? [12] : [];
                    expect(
                        cells.map(({ midi }) => midi - lowest),
                        chord.root + type.symbol
                    ).toEqual([...heights, ...top]);
                    expect(cells[0]?.degree).toBe(1);
                }
            }
        }
    });

    it('CTX-3.4 moves a shape above the capo, and gives none that would pass the last fret', () => {
        expect(played(shape('A', 'major', STANDARD, 2))).toEqual(['4/5 1', '3/4 3', '3/7 5', '2/7 1']);
        for (const type of CHORD_TYPES) {
            for (const { pitchClass } of PICKER_ROOTS) {
                const chord = spellChord(rootFor(pitchClass, type, 'auto'), type);
                const found = arpeggioShape(STANDARD, chord, MAX_CAPO);
                if (!found) continue;
                expect(found.from).toBeGreaterThanOrEqual(MAX_CAPO);
                expect(found.to).toBeLessThanOrEqual(MAX_FRET);
            }
        }
        expect(shape('D', '13', STANDARD, MAX_CAPO)).toBeUndefined();
    });
});
