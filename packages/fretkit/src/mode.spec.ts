import { describe, expect, it } from 'vitest';
import { chordType, spellChord } from './chord';
import { BRIGHTNESS, chordNumeral, diatonicChords, modeInfo, parentRoot, stepFormula } from './mode';
import { SCALE_TYPES, scaleType, spell, type ScaleType } from './scale';

function type(id: string): ScaleType {
    const found = scaleType(id);
    if (!found) throw new Error(`No scale ${id}`);
    return found;
}

describe('BRIGHTNESS', () => {
    it('SCL-5.2 orders the seven modes from Lydian to Locrian', () => {
        expect(BRIGHTNESS.map(t => t.id)).toEqual([
            'lydian',
            'ionian',
            'mixolydian',
            'dorian',
            'aeolian',
            'phrygian',
            'locrian'
        ]);
    });

    it('SCL-5.2 flattens one note from each mode to the next darker one', () => {
        for (let i = 1; i < BRIGHTNESS.length; i++) {
            const brighter = spell('C', BRIGHTNESS[i - 1]?.intervals ?? []);
            const darker = spell('C', BRIGHTNESS[i]?.intervals ?? []);
            const changed = darker.filter((note, n) => note !== brighter[n]);
            expect(changed, BRIGHTNESS[i]?.id).toHaveLength(1);
        }
    });
});

describe('modeInfo', () => {
    it('SCL-5.1 names each mode its characteristic note, Ionian its natural 4', () => {
        const names = Object.fromEntries(BRIGHTNESS.map(t => [t.id, modeInfo(t)?.characteristic]));
        expect(names).toEqual({
            lydian: '4A',
            ionian: '4P',
            mixolydian: '7m',
            dorian: '6M',
            aeolian: '6m',
            phrygian: '2m',
            locrian: '5d'
        });
    });

    it("SCL-5.1 picks a characteristic note in the mode's own intervals", () => {
        for (const t of BRIGHTNESS) expect(t.intervals, t.id).toContain(modeInfo(t)?.characteristic);
    });

    it('MODE-1.8 gives nothing for scales that are not modes of the major scale', () => {
        const others = SCALE_TYPES.filter(t => t.group !== 'modes');
        expect(others.map(modeInfo).every(info => info === undefined)).toBe(true);
    });
});

describe('parentRoot', () => {
    it('SCL-5.1 finds the parent major scale: D Dorian is the 2nd mode of C major', () => {
        expect(parentRoot('D', type('dorian'))).toBe('C');
        expect(parentRoot('E', type('phrygian'))).toBe('C');
        expect(parentRoot('A#', type('dorian'))).toBe('G#');
        expect(parentRoot('Bb', type('locrian'))).toBe('Cb');
        expect(parentRoot('F#', type('ionian'))).toBe('F#');
    });

    it("SCL-5.1 gives a parent whose major scale has the mode's notes", () => {
        const major = type('major');
        for (const t of BRIGHTNESS) {
            for (const root of ['C', 'F#', 'Eb', 'B', 'Ab']) {
                const parent = parentRoot(root, t) ?? '';
                expect(new Set(spell(parent, major.intervals)), `${root} ${t.id}`).toEqual(
                    new Set(spell(root, t.intervals))
                );
            }
        }
    });

    it('is undefined for other scales', () => {
        expect(parentRoot('C', type('harmonic-minor'))).toBeUndefined();
    });

    it("throws for a root that isn't a note", () => {
        expect(() => parentRoot('H', type('dorian'))).toThrow('Not a note: H');
    });
});

describe('diatonicChords', () => {
    const triads = (root: string, id: string) => diatonicChords(root, type(id), 3);
    const sevenths = (root: string, id: string) => diatonicChords(root, type(id), 4);

    it("SCL-5.3 numbers D Dorian's triads relative to the mode", () => {
        expect(triads('D', 'dorian').map(c => c.numeral)).toEqual(['i', 'ii', 'bIII', 'IV', 'v', 'vi°', 'bVII']);
        expect(triads('D', 'dorian').map(c => c.root + c.suffix)).toEqual(['Dm', 'Em', 'F', 'G', 'Am', 'Bdim', 'C']);
    });

    it("SCL-5.3 numbers every mode's triads relative to the mode", () => {
        const numerals = Object.fromEntries(BRIGHTNESS.map(t => [t.id, triads('C', t.id).map(c => c.numeral)]));
        expect(numerals).toEqual({
            lydian: ['I', 'II', 'iii', '#iv°', 'V', 'vi', 'vii'],
            ionian: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
            mixolydian: ['I', 'ii', 'iii°', 'IV', 'v', 'vi', 'bVII'],
            dorian: ['i', 'ii', 'bIII', 'IV', 'v', 'vi°', 'bVII'],
            aeolian: ['i', 'ii°', 'bIII', 'iv', 'v', 'bVI', 'bVII'],
            phrygian: ['i', 'bII', 'bIII', 'iv', 'v°', 'bVI', 'bvii'],
            locrian: ['i°', 'bII', 'biii', 'iv', 'bV', 'bVI', 'bvii']
        });
    });

    it("SCL-5.3 gives the 7th chords, D Dorian's i7 ii7 bIIImaj7 IV7 v7 viø7 bVIImaj7", () => {
        expect(sevenths('D', 'dorian').map(c => c.numeral)).toEqual([
            'i7',
            'ii7',
            'bIIImaj7',
            'IV7',
            'v7',
            'viø7',
            'bVIImaj7'
        ]);
        expect(sevenths('D', 'dorian').map(c => c.root + c.suffix)).toEqual([
            'Dm7',
            'Em7',
            'Fmaj7',
            'G7',
            'Am7',
            'Bm7b5',
            'Cmaj7'
        ]);
    });

    it("SCL-5.3 spells chord tones as the mode spells them: C# Dorian's bIII is E G# B", () => {
        expect(triads('C#', 'dorian')[2]?.notes).toEqual(['E', 'G#', 'B']);
        expect(sevenths('Bb', 'locrian')[0]?.notes).toEqual(['Bb', 'Db', 'Fb', 'Ab']);
    });

    it("names harmonic minor's augmented chords apart from major ones", () => {
        expect(triads('C', 'harmonic-minor').map(c => c.numeral)).toEqual([
            'i',
            'ii°',
            'bIII+',
            'iv',
            'V',
            'bVI',
            'vii°'
        ]);
        expect(sevenths('C', 'harmonic-minor').map(c => `${c.numeral} ${c.root}${c.suffix}`)).toEqual([
            'imaj7 Cm(maj7)',
            'iiø7 Dm7b5',
            'bIII+maj7 Ebmaj7#5',
            'iv7 Fm7',
            'V7 G7',
            'bVImaj7 Abmaj7',
            'vii°7 Bdim7'
        ]);
    });

    it("CHD-1.3 names each chord's quality, spelled as the chord card spells it, in every mode", () => {
        for (const t of BRIGHTNESS) {
            for (const root of ['C', 'F#', 'Eb', 'B', 'Ab']) {
                for (const chord of [...triads(root, t.id), ...sevenths(root, t.id)]) {
                    const quality = chord.type;
                    if (quality === undefined) throw new Error(`No quality for ${chord.root}${chord.suffix}`);
                    expect(spellChord(chord.root, quality).notes, `${root} ${t.id} ${chord.numeral}`).toEqual(
                        chord.notes
                    );
                    expect(quality.symbol).toBe(chord.suffix);
                }
            }
        }
    });

    it('CHD-1.3 has no quality only for maj7#5, which no mode of the major scale has', () => {
        const unnamed = SCALE_TYPES.flatMap(t => [...triads('C', t.id), ...sevenths('C', t.id)]).filter(
            chord => chord.type === undefined
        );
        expect(new Set(unnamed.map(chord => chord.suffix))).toEqual(new Set(['maj7#5']));
    });

    it('is empty for scales without seven notes', () => {
        expect(triads('C', 'minor-pentatonic')).toEqual([]);
    });
});

describe('chordNumeral', () => {
    const numeral = (root: string, quality: string, key: string, scale: string) => {
        const chord = chordType(quality);
        if (!chord) throw new Error(`No chord ${quality}`);
        return chordNumeral(root, chord, key, type(scale));
    };

    it('CHD-2.3 gives a diatonic chord its numeral in a key', () => {
        expect(numeral('A', 'm7', 'G', 'major')).toBe('ii7');
        expect(numeral('E', 'm7b5', 'D', 'natural-minor')).toBe('iiø7');
        expect(numeral('Bb', 'major', 'D', 'natural-minor')).toBe('bVI');
    });

    it('CHD-2.3 counts from the mode when the key is one', () => {
        expect(numeral('A', 'm7', 'D', 'dorian')).toBe('v7');
        expect(numeral('B', 'dim', 'F', 'lydian')).toBe('#iv°');
    });

    it("CHD-2.3 gives none to a chord that isn't diatonic", () => {
        expect(numeral('A', '7', 'G', 'major')).toBeUndefined();
        expect(numeral('Bb', 'major', 'G', 'major')).toBeUndefined();
        expect(numeral('G', '7alt', 'C', 'major')).toBeUndefined();
        expect(numeral('A', 'm7', 'G', 'major-pentatonic')).toBeUndefined();
    });

    it('CHD-2.3 gives one to sixths, extended and suspended chords, upper case with no 3rd', () => {
        expect(numeral('C', '9', 'F', 'major')).toBe('V9');
        expect(numeral('D', 'm9', 'C', 'major')).toBe('ii9');
        expect(numeral('G', 'sus4', 'C', 'major')).toBe('Vsus4');
        expect(numeral('C', '6-9', 'C', 'major')).toBe('I6/9');
    });

    it('CHD-2.3 matches a chord spelled the other way, as a capo may name it', () => {
        expect(numeral('Db', 'm7', 'B', 'major')).toBe('ii7');
        expect(numeral('C#', 'm7', 'B', 'major')).toBe('ii7');
    });

    it('CHD-2.3 agrees with diatonicChords on every degree of every mode', () => {
        for (const t of BRIGHTNESS) {
            for (const root of ['C', 'F#', 'Eb']) {
                for (const chord of [...diatonicChords(root, t, 3), ...diatonicChords(root, t, 4)]) {
                    if (chord.type === undefined) throw new Error(`No quality for ${chord.root}${chord.suffix}`);
                    expect(chordNumeral(chord.root, chord.type, root, t), `${root} ${t.id}`).toBe(chord.numeral);
                }
            }
        }
    });
});

describe('stepFormula', () => {
    it('SCL-2.1 writes the major scale as W W H W W W H', () => {
        expect(stepFormula(type('major')).join(' ')).toBe('W W H W W W H');
    });

    it('SCL-2.1 writes a minor 3rd leap as 1½', () => {
        expect(stepFormula(type('minor-pentatonic')).join(' ')).toBe('1½ W W 1½ W');
        expect(stepFormula(type('minor-blues')).join(' ')).toBe('1½ W H H 1½ W');
        expect(stepFormula(type('harmonic-minor')).join(' ')).toBe('W H W W H 1½ H');
    });

    it('SCL-2.1 spans an octave for every scale', () => {
        const size: Record<string, number> = { H: 1, W: 2, '1½': 3 };
        for (const t of SCALE_TYPES) {
            const steps = stepFormula(t);
            expect(steps, t.id).toHaveLength(t.intervals.length);
            expect(
                steps.reduce((sum, step) => sum + (size[step] ?? NaN), 0),
                t.id
            ).toBe(12);
        }
    });
});
