import { chordType, scaleType } from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import { changeMode, keyLabel, otherSpelling, pickKey, rootButtons } from './key';

function buttons(id: string) {
    const type = scaleType(id);
    if (!type) throw new Error(`No scale ${id}`);
    return rootButtons(type);
}

describe('the key picker', () => {
    it('THY-2.6 offers a chord quality the roots its family has', () => {
        const type = chordType('dim7');
        if (!type) throw new Error('No dim7');
        expect(rootButtons(type)[8]?.spellings).toEqual(['G#']);
    });

    it('CTX-2.6 names a key by its root and mode', () => {
        expect(keyLabel({ root: 'F#', mode: 'dorian' })).toBe('F♯ Dorian');
        expect(keyLabel({ root: 'Bb', mode: 'minor' })).toBe('B♭ minor');
    });

    it('THY-2.2 offers the 12 roots, a black key showing both its names even where one isn’t offered', () => {
        // D♭ minor would need B𝄫, and G♭ minor E𝄫 too (THY-2.5).
        expect(buttons('natural-minor').map(button => button.label)).toEqual([
            'C',
            'C♯/D♭',
            'D',
            'D♯/E♭',
            'E',
            'F',
            'F♯/G♭',
            'G',
            'G♯/A♭',
            'A',
            'A♯/B♭',
            'B'
        ]);
    });

    it('THY-2.5 doesn’t offer a spelling whose key would need a double sharp or flat', () => {
        const major = buttons('major');
        expect(major[8]?.spellings).toEqual(['Ab']); // G♯ major needs F𝄪
        expect(major[1]?.spellings).toEqual(['C#', 'Db']);
        expect(buttons('dorian')[10]?.spellings).toEqual(['Bb']); // A♯ Dorian needs F𝄪
    });

    it('THY-2.2 opens the spelling Auto prefers, or the one the accidentals setting asks for', () => {
        expect(pickKey(1, 'major', 'auto')).toEqual({ root: 'Db', mode: 'major' });
        expect(pickKey(1, 'major', 'sharps')).toEqual({ root: 'C#', mode: 'major' });
        expect(pickKey(3, 'minor', 'auto')).toEqual({ root: 'Eb', mode: 'minor' });
        expect(pickKey(10, 'dorian', 'sharps')).toEqual({ root: 'Bb', mode: 'dorian' });
        expect(pickKey(2, 'lydian', 'flats')).toEqual({ root: 'D', mode: 'lydian' });
    });

    it('CTX-2.6 changes the mode on the same root where the mode offers it, and otherwise on the spelling it does', () => {
        expect(changeMode({ root: 'C#', mode: 'major' }, 'minor', 'auto')).toEqual({ root: 'C#', mode: 'minor' });
        expect(changeMode({ root: 'A#', mode: 'minor' }, 'dorian', 'auto')).toEqual({ root: 'Bb', mode: 'dorian' });
    });

    it('THY-2.2 offers a root’s other spelling where the mode has it', () => {
        expect(otherSpelling({ root: 'Db', mode: 'major' })).toBe('C#');
        expect(otherSpelling({ root: 'Bb', mode: 'dorian' })).toBeUndefined();
        expect(otherSpelling({ root: 'D', mode: 'major' })).toBeUndefined();
    });
});
