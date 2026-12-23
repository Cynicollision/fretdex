import { scaleType } from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import { pickKey, rootButtons } from './key';

function buttons(id: string) {
    const type = scaleType(id);
    if (!type) throw new Error(`No scale ${id}`);
    return rootButtons(type);
}

describe('the key picker', () => {
    it('THY-2.2 offers the 12 roots, a black key showing both its names where both are offered', () => {
        // D♭ minor would need B𝄫, and G♭ minor E𝄫 too (THY-2.5).
        expect(buttons('natural-minor').map(button => button.label)).toEqual([
            'C',
            'C♯',
            'D',
            'D♯/E♭',
            'E',
            'F',
            'F♯',
            'G',
            'G♯/A♭',
            'A',
            'A♯/B♭',
            'B'
        ]);
    });

    it('THY-2.5 hides a spelling whose key would need a double sharp or flat', () => {
        const major = buttons('major');
        expect(major[8]?.label).toBe('A♭'); // G♯ major needs F𝄪
        expect(major[1]?.label).toBe('C♯/D♭');
        expect(buttons('dorian')[10]?.label).toBe('B♭'); // A♯ Dorian needs F𝄪
    });

    it('THY-2.2 opens the spelling Auto prefers, or the one the accidentals setting asks for', () => {
        expect(pickKey(1, 'major', 'auto')).toEqual({ root: 'Db', mode: 'major' });
        expect(pickKey(1, 'major', 'sharps')).toEqual({ root: 'C#', mode: 'major' });
        expect(pickKey(3, 'minor', 'auto')).toEqual({ root: 'Eb', mode: 'minor' });
        expect(pickKey(10, 'dorian', 'sharps')).toEqual({ root: 'Bb', mode: 'dorian' });
        expect(pickKey(2, 'lydian', 'flats')).toEqual({ root: 'D', mode: 'lydian' });
    });
});
