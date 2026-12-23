import { scalePositions, scaleType, spellScale, type NoteName } from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import { chosenPosition, positionName, stepIndex } from './positions';

const STANDARD = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'];
const BASS = ['E1', 'A1', 'D2', 'G2'];

function scale(root: NoteName, id: string) {
    const type = scaleType(id);
    if (!type) throw new Error(`No scale ${id}`);
    return spellScale(root, type);
}

function names(strings: string[], root: NoteName, id: string, instrument: 'guitar' | 'bass' = 'guitar') {
    const set = scale(root, id);
    return scalePositions(strings, set, instrument).map(group => ({
        kind: group.kind,
        names: group.positions.map(position => positionName(position, set, strings))
    }));
}

describe('positionName', () => {
    it('SCL-3.4 names a position by its shape and frets, with no number (owner, 2026-12-23)', () => {
        expect(names(STANDARD, 'G', 'major')[0]?.names[1]).toBe('E shape · frets 2–5');
    });

    it("SCL-3.4 names a mode's positions by its parent major, and a minor scale's by its own shapes", () => {
        expect(names(STANDARD, 'D', 'dorian')[0]?.names[2]).toBe('G shape of C major · frets 4–8');
        expect(names(STANDARD, 'A', 'natural-minor')[0]?.names[2]).toBe('Em shape · frets 4–8');
        const boxes = names(STANDARD, 'A', 'minor-pentatonic')[0];
        expect(boxes?.kind).toBe('pentatonic');
        expect(boxes?.names[2]).toBe('Box 1 · Em shape · frets 5–8');
        expect(names(STANDARD, 'C', 'major-pentatonic')[0]?.names[2]).toBe('Box 1 · G shape · frets 5–8');
        expect(names(STANDARD, 'F', 'dorian')[0]?.names[0]).toContain('of E♭ major');
    });

    it('SCL-3.4 names 3-notes-per-string patterns by the degree they start on', () => {
        const nps = names(STANDARD, 'D', 'dorian').find(group => group.kind === 'nps');
        expect(nps?.names).toContain('Pattern 3 · from the ♭3 · frets 1–7');
    });

    it('SCL-4.1 names bass boxes by their number up the neck and their root string', () => {
        expect(names(BASS, 'G', 'major', 'bass').map(group => [group.kind, ...group.names])).toEqual([
            [
                'octave',
                '1 octave · Box 1 · from the E string · frets 2–5',
                '1 octave · Box 2 · from the A string · frets 9–12'
            ],
            ['two-octaves', '2 octaves · Box 1 · from the E string · frets 2–12']
        ]);
        expect(names(BASS, 'D', 'major', 'bass')[0]?.names).toEqual([
            '1 octave · Box 1 · from the A string · frets 4–7',
            '1 octave · Box 2 · from the E string · frets 9–12'
        ]);
    });
});

describe('chosenPosition', () => {
    it("chooses the URL's position among those offered, and the full neck for one that isn't", () => {
        const groups = scalePositions(STANDARD, scale('A', 'minor-pentatonic'), 'guitar');
        expect(chosenPosition(groups, { pos: 1 })?.index).toBe(2);
        expect(chosenPosition(groups, { pos: 1 })?.position.from).toBe(5);
        expect(chosenPosition(groups, { nps: 1 })).toBeUndefined();
        expect(chosenPosition(groups, {})).toBeUndefined();
        const bass = scalePositions(BASS, scale('A', 'minor-pentatonic'), 'bass');
        expect(chosenPosition(bass, { pos: 1 })).toBeUndefined();
        expect(chosenPosition(bass, { oct1: 2 })?.position).toMatchObject({ kind: 'octave', number: 2 });
        expect(chosenPosition(bass, { oct2: 1 })?.position).toMatchObject({ kind: 'two-octaves', number: 1 });
        expect(chosenPosition(bass, { oct2: 2 })).toBeUndefined();
    });
});

describe('stepIndex', () => {
    it('SCL-3.5 steps round from the last position to the first on guitar, and stops at either end on bass', () => {
        const step = (strings: string[], options: { nps?: number; oct1?: number }, by: -1 | 1) => {
            const instrument = strings === BASS ? 'bass' : 'guitar';
            const chosen = chosenPosition(scalePositions(strings, scale('C', 'major'), instrument), options);
            const index = chosen && stepIndex(chosen, by);
            return index === undefined ? undefined : chosen?.group.positions[index]?.number;
        };
        // In C, Pattern 2 is the highest on the neck and Pattern 3 the lowest.
        expect([1, 2, 3, 4, 5, 6, 7].map(nps => step(STANDARD, { nps }, 1))).toEqual([2, 3, 4, 5, 6, 7, 1]);
        expect([1, 2, 3, 4, 5, 6, 7].map(nps => step(STANDARD, { nps }, -1))).toEqual([7, 1, 2, 3, 4, 5, 6]);
        expect([step(BASS, { oct1: 1 }, -1), step(BASS, { oct1: 1 }, 1)]).toEqual([undefined, 2]);
        expect(step(BASS, { oct1: 2 }, 1)).toBeUndefined();
    });
});
