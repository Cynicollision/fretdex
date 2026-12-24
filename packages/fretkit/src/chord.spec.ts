import { describe, expect, it } from 'vitest';
import { CHORD_TYPES, chordOnScale, chordSymbol, chordType, inversions, spellChord, type ChordType } from './chord';
import { intervalName, intervalSemitones } from './interval';
import { notePitchClass } from './note';
import { pitchClass } from './pitch';
import { scaleType, spellScale } from './scale';

function type(id: string): ChordType {
    const found = chordType(id);
    if (!found) throw new Error(`No chord ${id}`);
    return found;
}

function notes(root: string, id: string): string {
    return spellChord(root, type(id)).notes.join(' ');
}

function formula(id: string): string {
    return type(id).intervals.map(intervalName).join(' ');
}

describe('CHORD_TYPES', () => {
    it('CHD-1.1 offers every quality, in the order and groups of the list', () => {
        const groups = [...new Set(CHORD_TYPES.map(t => t.group))];
        const symbols = Object.fromEntries(
            groups.map(group => [
                group,
                CHORD_TYPES.filter(t => t.group === group)
                    .map(t => t.symbol)
                    .join(' ')
            ])
        );
        expect(symbols).toEqual({
            triads: ' m dim aug',
            'sixths-and-sevenths': '6 m6 7 maj7 m7 m(maj7) m7b5 dim7 7sus4',
            extended: '9 maj9 m9 11 m11 13 maj13 m13',
            'suspended-and-added': 'sus2 sus4 add9 madd9 6/9',
            altered: '7b9 7#9 7b5 7#5 7#11 7b13 7alt'
        });
    });

    it('has ids that are unique and safe in a URL path', () => {
        expect(new Set(CHORD_TYPES.map(t => t.id)).size).toBe(CHORD_TYPES.length);
        for (const t of CHORD_TYPES) expect(encodeURIComponent(t.id)).toBe(t.id);
    });

    it('CHD-2.1 gives no two qualities the same symbol, alternatives included', () => {
        const symbols = CHORD_TYPES.flatMap(t => [t.symbol, ...t.alternatives]);
        expect(new Set(symbols).size).toBe(symbols.length);
    });

    it('CHD-2.1 gives no two qualities the same formula', () => {
        expect(new Set(CHORD_TYPES.map(t => t.intervals.join(' '))).size).toBe(CHORD_TYPES.length);
    });

    it('CHD-2.1 rises through its formula from the root, within two octaves', () => {
        for (const t of CHORD_TYPES) {
            const semitones = t.intervals.map(intervalSemitones);
            expect(semitones[0], t.id).toBe(0);
            expect(semitones, t.id).toEqual([...new Set(semitones)].sort((a, b) => a - b));
            expect(Math.max(...semitones), t.id).toBeLessThan(24);
        }
    });

    it('CHD-2.6 settles the formulas references disagree on', () => {
        expect(formula('7alt')).toBe('1 3 b7 b9 #9 #11 b13');
        expect(formula('11')).toBe('1 5 b7 9 11');
        expect(formula('m11')).toBe('1 b3 5 b7 9 11');
        expect(formula('13')).toBe('1 3 5 b7 9 13');
        expect(formula('7b13')).toBe('1 3 5 b7 b13');
    });

    it("CHD-2.6 gives 7alt the altered scale's notes", () => {
        const pitches = (codes: readonly string[]) => new Set(codes.map(code => intervalSemitones(code) % 12));
        expect(pitches(type('7alt').intervals)).toEqual(pitches(scaleType('altered')?.intervals ?? []));
    });

    it('THY-2.6 reads every quality in a scale that exists', () => {
        for (const t of CHORD_TYPES) expect(scaleType(t.signatureFrom), t.id).toBeDefined();
    });
});

describe('spellChord', () => {
    it('THY-1.2 spells chords from their root by interval', () => {
        expect(notes('C#', '7')).toBe('C# E# G# B');
        expect(notes('Gb', '7')).toBe('Gb Bb Db Fb');
        expect(notes('A', 'm7b5')).toBe('A C Eb G');
        expect(notes('B', 'dim7')).toBe('B D F Ab');
        expect(notes('C', 'dim7')).toBe('C Eb Gb Bbb');
        expect(notes('C', '7alt')).toBe('C E Bb Db D# F# Ab');
        expect(notes('E', '7s9')).toBe('E G# B D F##');
    });

    it('CHD-2.1 gives the formula with the notes', () => {
        expect(spellChord('A', type('m7b5')).intervals).toEqual(['1', 'b3', 'b5', 'b7']);
        expect(spellChord('C', type('6-9')).intervals).toEqual(['1', '3', '5', '6', '9']);
    });

    it('THY-1.2 lands every note on the pitch its interval says', () => {
        for (const t of CHORD_TYPES) {
            for (const root of ['C', 'F#', 'Gb', 'A#', 'Fb']) {
                spellChord(root, t).notes.forEach((note, i) => {
                    const expected = pitchClass(notePitchClass(root) + intervalSemitones(t.intervals[i] ?? ''));
                    expect(notePitchClass(note), `${root} ${t.id} ${note}`).toBe(expected);
                });
            }
        }
    });

    it("throws for a root that isn't a note", () => {
        expect(() => spellChord('Fs', type('major'))).toThrow('Not a note: Fs');
    });
});

describe('inversions', () => {
    const basses = (id: string) => inversions(type(id)).map(({ number, bass }) => [number, intervalName(bass)]);

    it('CHD-5.1 gives a triad two inversions and a four-note chord three', () => {
        expect(basses('m')).toEqual([
            [0, '1'],
            [1, 'b3'],
            [2, '5']
        ]);
        expect(basses('dim7')).toEqual([
            [0, '1'],
            [1, 'b3'],
            [2, 'b5'],
            [3, 'bb7']
        ]);
        expect(basses('6')[3]).toEqual([3, '6']);
        expect(basses('add9')[3]).toEqual([3, '9']);
    });

    it("CHD-5.1 counts a suspended chord's 2 or 4 as its 3rd", () => {
        expect(basses('sus2')[1]).toEqual([1, '2']);
        expect(basses('7sus4')[1]).toEqual([1, '4']);
    });

    it('CHD-5.1 never puts a tension in the bass of a chord with a 7th or 6th', () => {
        expect(basses('13').map(([, bass]) => bass)).toEqual(['1', '3', '5', 'b7']);
        expect(basses('6-9').map(([, bass]) => bass)).toEqual(['1', '3', '5', '6']);
    });

    it('CHD-5.1 leaves out the inversion of a note the chord lacks', () => {
        expect(basses('11').map(([number]) => number)).toEqual([0, 2, 3]);
        expect(basses('7alt').map(([number]) => number)).toEqual([0, 1, 3]);
    });

    it('CHD-5.1 gives every chord but those a full set', () => {
        for (const t of CHORD_TYPES.filter(t => t.id !== '11' && t.id !== '7alt')) {
            expect(inversions(t), t.id).toHaveLength(Math.min(t.intervals.length, 4));
        }
    });
});

describe('chordSymbol', () => {
    it('CHD-2.1 writes a root and its quality', () => {
        expect(chordSymbol('A', type('m7b5'))).toBe('Am7b5');
        expect(chordSymbol('F#', type('major'))).toBe('F#');
    });

    it('CHD-5.2 names an inversion with a slash, its bass spelled as the chord spells it', () => {
        expect(chordSymbol('C', type('major'), 1)).toBe('C/E');
        expect(chordSymbol('A', type('m7'), 3)).toBe('Am7/G');
        expect(chordSymbol('D#', type('m7b5'), 2)).toBe('D#m7b5/A');
        expect(chordSymbol('C#', type('7'), 1)).toBe('C#7/E#');
        expect(chordSymbol('G', type('add9'), 3)).toBe('Gadd9/A');
    });

    it("throws for a root that isn't a note, in root position too", () => {
        expect(() => chordSymbol('Fs', type('major'))).toThrow('Not a note: Fs');
        expect(() => chordSymbol('Fs', type('major'), 1)).toThrow('Not a note: Fs');
    });

    it("throws for an inversion the chord doesn't have", () => {
        expect(() => chordSymbol('C', type('major'), 3)).toThrow('major has no inversion 3');
    });
});

describe('chordOnScale', () => {
    const on = (root: string, id: string, keyRoot: string, scale: string) => {
        const key = scaleType(scale);
        if (!key) throw new Error(`No scale ${scale}`);
        const set = chordOnScale(spellChord(root, type(id)), spellScale(keyRoot, key));
        return set.notes.map((note, i) => `${note} ${set.intervals[i] ?? ''}`).join(', ');
    };

    it("CHD-2.5 puts a scale's other notes after the chord's, by interval from the chord's root", () => {
        expect(on('D', 'm7', 'C', 'major')).toBe('D 1, F b3, A 5, C b7, E 2, G 4, B 6');
        expect(on('F', 'major', 'C', 'major')).toBe('F 1, A 3, C 5, G 2, B #4, D 6, E 7');
        expect(on('B', 'dim', 'C', 'major')).toBe('B 1, D b3, F b5, C b2, E 4, G b6, A b7');
    });

    it('CHD-2.5 names the notes of a chord outside the scale too, each pitch once', () => {
        expect(on('C#', 'm', 'G', 'major')).toBe('C# 1, E b3, G# 5, D b2, F# 4, G b5, A b6, B b7, C 7');
        // Spelled the other way from the key, as a capo's sounding chord may be.
        expect(on('Db', 'major', 'C#', 'major')).toBe('Db 1, F 3, Ab 5, D# 2, F# 4, A# 6, B# 7');
    });
});
