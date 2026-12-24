import { describe, expect, it } from 'vitest';
import { CHORD_TYPES, chordType, spellChord, type ChordType } from './chord';
import { intervalSemitones } from './interval';
import { TUNINGS } from './tuning';
import {
    barresOf,
    keepsChord,
    parseVoicing,
    voicingInversion,
    voicingNotes,
    voicingShape,
    voicingSlug,
    type VoicingFrets
} from './voicing';

const tuning = (id: string) => TUNINGS.guitar.find(({ id: other }) => other === id)?.strings ?? [];
const STANDARD = tuning('standard');

function type(id: string): ChordType {
    const found = chordType(id);
    if (!found) throw new Error(`No quality ${id}`);
    return found;
}

function frets(slug: string): VoicingFrets {
    const found = parseVoicing(slug, 6);
    if (!found) throw new Error(`Not a voicing: ${slug}`);
    return found;
}

describe('voicingSlug and parseVoicing', () => {
    it('CHD-3.2 writes a voicing as its frets, lowest string first', () => {
        expect(voicingSlug([null, 3, 2, 0, 1, 0])).toBe('x32010');
        expect(parseVoicing('x32010', 6)).toEqual([null, 3, 2, 0, 1, 0]);
    });

    it('CHD-3.2 separates the frets with hyphens where one has two digits', () => {
        expect(voicingSlug([8, 10, 10, 9, 8, 8])).toBe('8-10-10-9-8-8');
        expect(voicingSlug([null, null, 10, 12, 13, 12])).toBe('x-x-10-12-13-12');
        expect(parseVoicing('8-10-10-9-8-8', 6)).toEqual([8, 10, 10, 9, 8, 8]);
        expect(parseVoicing('X-3-2-0-1-0', 6)).toEqual([null, 3, 2, 0, 1, 0]);
    });

    it.each(['', 'x3201', 'x320100', 'x3201y', '8-10-10-9-8', '8-10-10-9-8-25', '8-10-10-9-8-', '-1-3-2-0-1-0'])(
        'CHD-3.2 reads nothing from %j',
        text => {
            expect(parseVoicing(text, 6)).toBeUndefined();
        }
    );
});

describe('keepsChord', () => {
    const keeps = (id: string, codes: string) => keepsChord(type(id), new Set(codes.split(' ')));

    it('CHD-3.12 lets a perfect 5th go from a chord of four notes or more, and only there', () => {
        expect(keeps('7', '1P 3M 7m')).toBe(true);
        expect(keeps('major', '1P 3M')).toBe(false);
        expect(keeps('m7b5', '1P 3m 7m')).toBe(false);
    });

    it('CHD-3.12 lets the 9 go from an 11th or 13th, and never what names the chord', () => {
        expect(keeps('13', '1P 3M 7m 13M')).toBe(true);
        expect(keeps('m11', '1P 3m 7m 11P')).toBe(true);
        expect(keeps('13', '1P 3M 7m 9M')).toBe(false);
        expect(keeps('9', '1P 3M 5P 7m')).toBe(false);
    });

    it('CHD-3.12 needs an altered 9 and an altered 5 in 7alt', () => {
        expect(keeps('7alt', '1P 3M 7m 9A 13m')).toBe(true);
        expect(keeps('7alt', '1P 3M 7m 9m 9A')).toBe(false);
        expect(keeps('7alt', '3M 7m 9A 13m')).toBe(false);
    });

    it('CHD-3.12 never leaves the notes of a simpler chord on the same root', () => {
        for (const chord of CHORD_TYPES) {
            for (const simpler of CHORD_TYPES.filter(other => other.intervals.length < chord.intervals.length)) {
                // Its notes by pitch, as the chord spells them: a 7#11's #11 sounds as a 7b5's b5 does.
                const pitches = new Set(spellChord('C', simpler).codes.map(semitones));
                const codes = chord.intervals.filter(code => pitches.has(semitones(code)));
                if (codes.length < simpler.intervals.length) continue;
                expect(keepsChord(chord, new Set(codes)), `${chord.id} as ${simpler.id}`).toBe(false);
            }
        }
    });
});

/** Semitones above the root, within an octave. */
function semitones(code: string): number {
    return intervalSemitones(code) % 12;
}

describe('voicingInversion', () => {
    it('CHD-5.1 goes by the lowest note', () => {
        expect(voicingInversion(STANDARD, 'C', type('major'), frets('x32010'))).toBe(0);
        expect(voicingInversion(STANDARD, 'C', type('major'), frets('032010'))).toBe(1);
        expect(voicingInversion(STANDARD, 'C', type('major'), frets('332010'))).toBe(2);
        expect(voicingInversion(STANDARD, 'C', type('7'), frets('x-x-8-9-8-8'))).toBe(3);
    });

    it('CHD-3.12 gives nothing for a note the chord hasn’t, one it needs, or a tension lowest', () => {
        expect(voicingInversion(STANDARD, 'C', type('major'), frets('x32011'))).toBeUndefined();
        expect(voicingInversion(STANDARD, 'C', type('7'), frets('x32010'))).toBeUndefined();
        expect(voicingInversion(STANDARD, 'C', type('9'), frets('x-5-5-3-5-3'))).toBeUndefined();
    });
});

describe('voicingShape', () => {
    const shape = (root: string, id: string, slug: string, strings = STANDARD) =>
        voicingShape(strings, root, type(id), frets(slug));

    it('CHD-3.1 names a shape by its open chord', () => {
        expect(shape('F', 'major', '133211')).toBe('E');
        expect(shape('B', 'm', 'x24432')).toBe('Am');
        expect(shape('B', 'm7', 'x24232')).toBe('Am7');
        expect(shape('E', 'major', 'x76454')).toBe('C');
        expect(shape('F', 'major', 'xx3565')).toBe('D');
        expect(shape('C', 'major', 'x32010')).toBe('C');
    });

    it('CHD-3.1 names none where there’s no open chord it could be', () => {
        expect(shape('B', '7', 'x21202')).toBeUndefined();
        expect(shape('C', '9', 'x32333')).toBeUndefined();
        expect(shape('A', 'major', 'x-0-7-9-10-9')).toBeUndefined();
        expect(shape('D', 'major', '000232', tuning('drop-d'))).toBeUndefined();
    });

    it('CHD-3.1 names shapes the same in a tuning with standard’s intervals', () => {
        expect(shape('Eb', 'major', '022100', tuning('half-step-down'))).toBe('E');
    });
});

describe('voicingNotes and barresOf', () => {
    it('CTX-3.6 gives each string’s note as it sounds, with a capo', () => {
        const notes = voicingNotes(STANDARD, spellChord('A', type('major')), frets('320003'), 2);
        expect(notes.map(note => note?.note)).toEqual(['A2', 'C#3', 'E3', 'A3', 'C#4', 'A4']);
        expect(notes.map(note => note?.interval)).toEqual(['1', '3', '5', '1', '3', '1']);
    });

    it('CHD-3.1 leaves muted strings and notes outside the chord out', () => {
        const notes = voicingNotes(STANDARD, spellChord('C', type('major')), frets('x32011'));
        expect(notes.map(note => note?.note)).toEqual([undefined, 'C3', 'E3', 'G3', 'C4', undefined]);
        expect(() => voicingNotes(STANDARD, spellChord('C', type('major')), [0, 0])).toThrow('a fret for each string');
    });

    it('DIAG-2.3 finds each barre from the fingers', () => {
        expect(barresOf(frets('133211'), [1, 3, 4, 2, 1, 1])).toEqual([{ fret: 1, from: 6, to: 1 }]);
        expect(barresOf(frets('x35553'), [null, 1, 3, 3, 3, 1])).toEqual([
            { fret: 3, from: 5, to: 1 },
            { fret: 5, from: 4, to: 2 }
        ]);
        expect(barresOf(frets('x32010'), [null, 3, 2, null, 1, null])).toEqual([]);
    });
});
