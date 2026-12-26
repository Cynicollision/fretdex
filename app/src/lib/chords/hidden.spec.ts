import { TUNINGS, chordType, type ChordType } from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import { NO_HIDDEN_VOICINGS, hiddenFrets, hiddenVoicing, readHiddenVoicings, withoutHidden } from './hidden';

function type(id: string): ChordType {
    const found = chordType(id);
    if (!found) throw new Error(`No quality ${id}`);
    return found;
}

const card = (root: string, id: string) => ({ root, chord: type(id) });
const tuning = (id: string) => TUNINGS.guitar.find(({ id: other }) => other === id)?.strings ?? [];
const STANDARD = tuning('standard');
const BARRE = [2, 4, 4, 3, 2, 2];

describe('hidden voicings', () => {
    const entry = hiddenVoicing(STANDARD, card('F#', 'major'), BARRE);

    it('CHD-3.6 hides a voicing for its chord in its tuning', () => {
        expect(entry).toEqual({ tuning: '40-45-50-55-59-64', root: 6, chord: 'major', frets: '244322' });
        const hidden = { voicings: [entry] };
        expect(hiddenFrets(hidden, STANDARD, card('F#', 'major'))).toEqual(['244322']);
        expect(hiddenFrets(hidden, STANDARD, card('F#', 'm'))).toEqual([]);
        expect(hiddenFrets(hidden, STANDARD, card('G', 'major'))).toEqual([]);
        expect(hiddenFrets(hidden, tuning('drop-d'), card('F#', 'major'))).toEqual([]);
    });

    it('CHD-3.6 hides it however the chord and the tuning are spelled', () => {
        const hidden = { voicings: [entry] };
        expect(hiddenFrets(hidden, STANDARD, card('Gb', 'major'))).toEqual(['244322']);
        expect(hiddenFrets(hidden, ['Fb2', 'A2', 'D3', 'G3', 'B3', 'Fb4'], card('F#', 'major'))).toEqual(['244322']);
    });

    it('CHD-3.6 shows some again and leaves the rest', () => {
        const other = hiddenVoicing(STANDARD, card('C', 'major'), [8, 10, 10, 9, 8, 8]);
        expect(withoutHidden({ voicings: [entry, other] }, [{ ...entry }])).toEqual({ voicings: [other] });
    });

    it('PIN-6.1 reads the record, keeping what is valid, each once, and a quality it does not know', () => {
        const unknown = { ...entry, chord: 'maj7s11' };
        expect(readHiddenVoicings({ voicings: [entry, unknown, { ...entry }] })).toEqual({
            voicings: [entry, unknown]
        });
        const bad = [
            null,
            'x',
            { ...entry, tuning: 'E2-A2-D3-G3-B3-E4' },
            { ...entry, tuning: '40-45-50' },
            { ...entry, root: 12 },
            { ...entry, root: '6' },
            { ...entry, chord: '' },
            { ...entry, frets: '24432' },
            { ...entry, frets: 'xxxxxx' },
            { ...entry, frets: 244322 }
        ];
        expect(readHiddenVoicings({ voicings: [...bad, entry] })).toEqual({ voicings: [entry] });
        for (const data of [undefined, null, [], {}, { voicings: 'x' }]) {
            expect(readHiddenVoicings(data)).toEqual(NO_HIDDEN_VOICINGS);
        }
    });
});
