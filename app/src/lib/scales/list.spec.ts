import { describe, expect, it } from 'vitest';
import { cardTitle } from '#lib/url/routes.ts';
import { listRoot, pinnedCards, pinnedRoot, scaleList } from './list';

const titles = (list: ReturnType<typeof scaleList>) => list.groups.flatMap(group => group.cards.map(cardTitle));

describe('scaleList', () => {
    it('SCL-1.1 lists every scale in four groups, the modes brightest first', () => {
        const list = scaleList('C', 'auto');
        expect(list.groups.map(group => group.name)).toEqual([
            'Major and minor',
            'Pentatonic and blues',
            'Modes',
            'Other'
        ]);
        expect(list.groups[2]?.cards.map(cardTitle)).toEqual([
            'C Lydian',
            'C Ionian',
            'C Mixolydian',
            'C Dorian',
            'C Aeolian',
            'C Phrygian',
            'C Locrian'
        ]);
        expect(titles(list)).toHaveLength(21);
    });

    it('SCL-1.1 opens each scale on the spelling its picker would', () => {
        const list = scaleList('C#', 'auto');
        const titled = titles(list);
        expect(titled).toContain('D♭ major');
        expect(titled).toContain('C♯ natural minor');
        expect(titled).toContain('C♯ Dorian');
        expect(titles(scaleList('Db', 'sharps'))[0]).toBe('C♯ major');
    });
});

describe('listRoot', () => {
    it("SCL-1.2 opens on the query's root, else the last key picked's, else C", () => {
        expect(listRoot('E', { root: 'D', mode: 'major' })).toBe('E');
        expect(listRoot(undefined, { root: 'Db', mode: 'major' })).toBe('Db');
        expect(listRoot(undefined, null)).toBe('C');
    });
});

describe('pinnedRoot', () => {
    it("PIN-1.1 saves the query's root, or the last key picked's as picking it would write it, or none", () => {
        expect(pinnedRoot('E', { root: 'D', mode: 'major' }, 'auto')).toBe('E');
        expect(pinnedRoot(undefined, { root: 'C#', mode: 'dorian' }, 'flats')).toBe('Db');
        expect(pinnedRoot(undefined, null, 'auto')).toBeUndefined();
    });
});

describe('pinnedCards', () => {
    it("PIN-3.1 lists the root's pinned scales first, matched by path, in the list's order", () => {
        const list = scaleList('D', 'auto');
        const cards = list.groups.flatMap(group => group.cards);
        const pinned = pinnedCards(cards, new Set(['/scales/D/major', '/scales/D/dorian', '/scales/E/major']));

        expect(pinned.map(cardTitle)).toEqual(['D major', 'D Dorian']);
    });
});
