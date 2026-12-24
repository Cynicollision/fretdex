import { intervalName, intervalSemitones, type IntervalCode } from './interval';
import { notePitchClass, type NoteName } from './note';
import { pitchClass } from './pitch';
import { noteSet, spell, type NoteSet } from './scale';

/** The Chords list's groups (CHD-1.1). */
export type ChordGroup = 'triads' | 'sixths-and-sevenths' | 'extended' | 'suspended-and-added' | 'altered';

/** A chord quality: what a chord is apart from its root. */
export interface ChordType {
    /** The quality's name in URLs (`/chords/A/m7b5`), sharps written `s` as notes' are (`7s9`). */
    readonly id: string;
    /** What follows the root in the chord's symbol, written with `b` and `#`: `m7b5`, and nothing for a major triad. */
    readonly symbol: string;
    /** The quality in words. */
    readonly name: string;
    readonly group: ChordGroup;
    /** From the root, in the formula's order, each spelled as the chord spells it (THY-1.2). */
    readonly intervals: readonly IntervalCode[];
    /** Other symbols in common use, in the same form as `symbol` (CHD-2.1). */
    readonly alternatives: readonly string[];
    /**
     * The scale whose key on the same root the chord is read in, for choosing the root's spelling (THY-2.6): major
     * for major chords, natural minor for minor ones, Mixolydian for dominants and Locrian for diminished ones.
     */
    readonly signatureFrom: string;
    /** What follows the roman numeral, whose case already says major or minor: `maj7`, `ø7`, `°`. */
    readonly numeral: string;
}

/** Every chord quality in the Chords list (CHD-1.1), in the list's order. */
export const CHORD_TYPES: readonly ChordType[] = [
    // Triads
    {
        id: 'major',
        symbol: '',
        name: 'Major',
        group: 'triads',
        intervals: ['1P', '3M', '5P'],
        alternatives: ['maj', 'M'],
        signatureFrom: 'major',
        numeral: ''
    },
    {
        id: 'm',
        symbol: 'm',
        name: 'Minor',
        group: 'triads',
        intervals: ['1P', '3m', '5P'],
        alternatives: ['min', '-'],
        signatureFrom: 'natural-minor',
        numeral: ''
    },
    {
        id: 'dim',
        symbol: 'dim',
        name: 'Diminished',
        group: 'triads',
        intervals: ['1P', '3m', '5d'],
        alternatives: ['°'],
        signatureFrom: 'locrian',
        numeral: '°'
    },
    {
        id: 'aug',
        symbol: 'aug',
        name: 'Augmented',
        group: 'triads',
        intervals: ['1P', '3M', '5A'],
        alternatives: ['+'],
        signatureFrom: 'major',
        numeral: '+'
    },
    // Sixths and sevenths
    {
        id: '6',
        symbol: '6',
        name: 'Major 6th',
        group: 'sixths-and-sevenths',
        intervals: ['1P', '3M', '5P', '6M'],
        alternatives: ['maj6', 'M6'],
        signatureFrom: 'major',
        numeral: '6'
    },
    {
        id: 'm6',
        symbol: 'm6',
        name: 'Minor 6th',
        group: 'sixths-and-sevenths',
        intervals: ['1P', '3m', '5P', '6M'],
        alternatives: ['min6', '-6'],
        signatureFrom: 'natural-minor',
        numeral: '6'
    },
    {
        id: '7',
        symbol: '7',
        name: 'Dominant 7th',
        group: 'sixths-and-sevenths',
        intervals: ['1P', '3M', '5P', '7m'],
        alternatives: ['dom7'],
        signatureFrom: 'mixolydian',
        numeral: '7'
    },
    {
        id: 'maj7',
        symbol: 'maj7',
        name: 'Major 7th',
        group: 'sixths-and-sevenths',
        intervals: ['1P', '3M', '5P', '7M'],
        alternatives: ['M7', '△7'],
        signatureFrom: 'major',
        numeral: 'maj7'
    },
    {
        id: 'm7',
        symbol: 'm7',
        name: 'Minor 7th',
        group: 'sixths-and-sevenths',
        intervals: ['1P', '3m', '5P', '7m'],
        alternatives: ['min7', '-7'],
        signatureFrom: 'natural-minor',
        numeral: '7'
    },
    {
        id: 'mmaj7',
        symbol: 'm(maj7)',
        name: 'Minor major 7th',
        group: 'sixths-and-sevenths',
        intervals: ['1P', '3m', '5P', '7M'],
        alternatives: ['mM7', '-△7'],
        signatureFrom: 'natural-minor',
        numeral: 'maj7'
    },
    {
        id: 'm7b5',
        symbol: 'm7b5',
        name: 'Half-diminished 7th',
        group: 'sixths-and-sevenths',
        intervals: ['1P', '3m', '5d', '7m'],
        alternatives: ['ø7', '-7b5'],
        signatureFrom: 'locrian',
        numeral: 'ø7'
    },
    {
        id: 'dim7',
        symbol: 'dim7',
        name: 'Diminished 7th',
        group: 'sixths-and-sevenths',
        intervals: ['1P', '3m', '5d', '7d'],
        alternatives: ['°7'],
        signatureFrom: 'locrian',
        numeral: '°7'
    },
    {
        id: '7sus4',
        symbol: '7sus4',
        name: '7th suspended 4th',
        group: 'sixths-and-sevenths',
        intervals: ['1P', '4P', '5P', '7m'],
        alternatives: ['7sus'],
        signatureFrom: 'mixolydian',
        numeral: '7sus4'
    },
    // Extended
    {
        id: '9',
        symbol: '9',
        name: 'Dominant 9th',
        group: 'extended',
        intervals: ['1P', '3M', '5P', '7m', '9M'],
        alternatives: ['dom9'],
        signatureFrom: 'mixolydian',
        numeral: '9'
    },
    {
        id: 'maj9',
        symbol: 'maj9',
        name: 'Major 9th',
        group: 'extended',
        intervals: ['1P', '3M', '5P', '7M', '9M'],
        alternatives: ['M9', '△9'],
        signatureFrom: 'major',
        numeral: 'maj9'
    },
    {
        id: 'm9',
        symbol: 'm9',
        name: 'Minor 9th',
        group: 'extended',
        intervals: ['1P', '3m', '5P', '7m', '9M'],
        alternatives: ['min9', '-9'],
        signatureFrom: 'natural-minor',
        numeral: '9'
    },
    // Without the major 3rd, which clashes with the 11 and is left out when it's played (CHD-2.6).
    {
        id: '11',
        symbol: '11',
        name: 'Dominant 11th',
        group: 'extended',
        intervals: ['1P', '5P', '7m', '9M', '11P'],
        alternatives: ['dom11'],
        signatureFrom: 'mixolydian',
        numeral: '11'
    },
    {
        id: 'm11',
        symbol: 'm11',
        name: 'Minor 11th',
        group: 'extended',
        intervals: ['1P', '3m', '5P', '7m', '9M', '11P'],
        alternatives: ['min11', '-11'],
        signatureFrom: 'natural-minor',
        numeral: '11'
    },
    // The 13ths leave out the 11 (CHD-2.6).
    {
        id: '13',
        symbol: '13',
        name: 'Dominant 13th',
        group: 'extended',
        intervals: ['1P', '3M', '5P', '7m', '9M', '13M'],
        alternatives: ['dom13'],
        signatureFrom: 'mixolydian',
        numeral: '13'
    },
    {
        id: 'maj13',
        symbol: 'maj13',
        name: 'Major 13th',
        group: 'extended',
        intervals: ['1P', '3M', '5P', '7M', '9M', '13M'],
        alternatives: ['M13', '△13'],
        signatureFrom: 'major',
        numeral: 'maj13'
    },
    {
        id: 'm13',
        symbol: 'm13',
        name: 'Minor 13th',
        group: 'extended',
        intervals: ['1P', '3m', '5P', '7m', '9M', '13M'],
        alternatives: ['min13', '-13'],
        signatureFrom: 'natural-minor',
        numeral: '13'
    },
    // Suspended and added
    {
        id: 'sus2',
        symbol: 'sus2',
        name: 'Suspended 2nd',
        group: 'suspended-and-added',
        intervals: ['1P', '2M', '5P'],
        alternatives: [],
        signatureFrom: 'major',
        numeral: 'sus2'
    },
    {
        id: 'sus4',
        symbol: 'sus4',
        name: 'Suspended 4th',
        group: 'suspended-and-added',
        intervals: ['1P', '4P', '5P'],
        alternatives: ['sus'],
        signatureFrom: 'major',
        numeral: 'sus4'
    },
    {
        id: 'add9',
        symbol: 'add9',
        name: 'Added 9th',
        group: 'suspended-and-added',
        intervals: ['1P', '3M', '5P', '9M'],
        alternatives: ['add2'],
        signatureFrom: 'major',
        numeral: 'add9'
    },
    {
        id: 'madd9',
        symbol: 'madd9',
        name: 'Minor added 9th',
        group: 'suspended-and-added',
        intervals: ['1P', '3m', '5P', '9M'],
        alternatives: ['m(add9)', 'madd2'],
        signatureFrom: 'natural-minor',
        numeral: 'add9'
    },
    {
        id: '6-9',
        symbol: '6/9',
        name: '6th added 9th',
        group: 'suspended-and-added',
        intervals: ['1P', '3M', '5P', '6M', '9M'],
        alternatives: ['69', '6add9'],
        signatureFrom: 'major',
        numeral: '6/9'
    },
    // Altered
    {
        id: '7b9',
        symbol: '7b9',
        name: '7th flat 9',
        group: 'altered',
        intervals: ['1P', '3M', '5P', '7m', '9m'],
        alternatives: ['7(b9)'],
        signatureFrom: 'mixolydian',
        numeral: '7b9'
    },
    {
        id: '7s9',
        symbol: '7#9',
        name: '7th sharp 9',
        group: 'altered',
        intervals: ['1P', '3M', '5P', '7m', '9A'],
        alternatives: ['7(#9)'],
        signatureFrom: 'mixolydian',
        numeral: '7#9'
    },
    {
        id: '7b5',
        symbol: '7b5',
        name: '7th flat 5',
        group: 'altered',
        intervals: ['1P', '3M', '5d', '7m'],
        alternatives: ['7(b5)'],
        signatureFrom: 'mixolydian',
        numeral: '7b5'
    },
    {
        id: '7s5',
        symbol: '7#5',
        name: '7th sharp 5',
        group: 'altered',
        intervals: ['1P', '3M', '5A', '7m'],
        alternatives: ['aug7', '+7'],
        signatureFrom: 'mixolydian',
        numeral: '7#5'
    },
    {
        id: '7s11',
        symbol: '7#11',
        name: '7th sharp 11',
        group: 'altered',
        intervals: ['1P', '3M', '5P', '7m', '11A'],
        alternatives: ['7(#11)'],
        signatureFrom: 'mixolydian',
        numeral: '7#11'
    },
    // Keeps its 5th: without it, it would be the same pitches as 7#5 (CHD-2.6).
    {
        id: '7b13',
        symbol: '7b13',
        name: '7th flat 13',
        group: 'altered',
        intervals: ['1P', '3M', '5P', '7m', '13m'],
        alternatives: ['7(b13)'],
        signatureFrom: 'mixolydian',
        numeral: '7b13'
    },
    // Every tension the altered scale has, of which a voicing plays some (CHD-2.6).
    {
        id: '7alt',
        symbol: '7alt',
        name: 'Altered dominant',
        group: 'altered',
        intervals: ['1P', '3M', '7m', '9m', '9A', '11A', '13m'],
        alternatives: ['alt'],
        signatureFrom: 'mixolydian',
        numeral: '7alt'
    }
];

/** The chord quality with this id, or `undefined`. */
export function chordType(id: string): ChordType | undefined {
    return CHORD_TYPES.find(type => type.id === id);
}

/** A chord spelled on a root. */
export interface SpelledChord extends NoteSet {
    readonly type: ChordType;
}

/**
 * Spells a chord on a root, by interval from the root (THY-1.2), its notes in its formula's order: C♯7 is C♯ E♯ G♯ B
 * and G♭7 is G♭ B♭ D♭ F♭. The root is kept as written, and must be a `NoteName`; anything else throws.
 */
export function spellChord(root: NoteName, type: ChordType): SpelledChord {
    return { ...noteSet(root, type.intervals), type };
}

/**
 * A chord's notes with a scale's others after them (CHD-2.5), each interval counted from the chord's root: Dm7 on C
 * major is D F A C, then E G B as its 2, 4 and 6. A `degree` past the chord's own notes is one of the scale's.
 */
export function chordOnScale(chord: NoteSet, scale: NoteSet): NoteSet {
    const played = new Set(chord.notes.map(notePitchClass));
    const others = scale.notes
        .filter(note => !played.has(notePitchClass(note)))
        .map(note => ({ note, code: intervalAbove(chord.root, note) }))
        .sort((a, b) => intervalSemitones(a.code) - intervalSemitones(b.code));
    const codes = [...chord.codes, ...others.map(({ code }) => code)];
    return {
        root: chord.root,
        notes: [...chord.notes, ...others.map(({ note }) => note)],
        codes,
        intervals: codes.map(intervalName)
    };
}

/** Intervals within an octave as they're usually named, by semitones, for a note that isn't spelled from the root. */
const USUAL: readonly IntervalCode[] = ['1P', '2m', '2M', '3m', '3M', '4P', '5d', '5P', '6m', '6M', '7m', '7M'];

/** A note's interval above a root, as the two are spelled, or as it's usually named where that's a doubled one. */
function intervalAbove(root: NoteName, note: NoteName): IntervalCode {
    const semitones = pitchClass(notePitchClass(note) - notePitchClass(root));
    const usual = USUAL[semitones] ?? '1P';
    return ['2A', '4A', '5A'].find(code => spell(root, [code])[0] === note) ?? usual;
}

/** Root position (0) or an inversion by its number (CHD-5.1). */
export type InversionNumber = 0 | 1 | 2 | 3;

export interface Inversion {
    readonly number: InversionNumber;
    /** The chord tone in the bass. */
    readonly bass: IntervalCode;
}

/** Each inversion by the intervals that make it when they're in the bass; a chord has one of each at most. */
const INVERSION_BASSES: readonly { readonly number: InversionNumber; readonly basses: readonly IntervalCode[] }[] = [
    { number: 0, basses: ['1P'] },
    { number: 1, basses: ['3M', '3m', '2M', '4P'] },
    { number: 2, basses: ['5P', '5d', '5A'] },
    { number: 3, basses: ['7M', '7m', '7d', '6M'] }
];

/**
 * The positions a chord has, root position first (CHD-5.1), each numbered by its bass note: a 3rd, or the 2 or 4 that
 * stands in for it in a suspended chord, is the 1st inversion, a 5th the 2nd, and a 7th or 6th the 3rd, as is the 9 of
 * a chord with neither (add9). An 11th has no 3rd, so no 1st inversion, and 7alt no 5th, so no 2nd. The tensions of a
 * chord with a 7th or 6th are never its bass.
 */
export function inversions(type: ChordType): Inversion[] {
    const found = INVERSION_BASSES.flatMap(({ number, basses }) => {
        const bass = basses.find(code => type.intervals.includes(code));
        return bass === undefined ? [] : [{ number, bass }];
    });
    const hasSixthOrSeventh = found.some(inversion => inversion.number === 3);
    return !hasSixthOrSeventh && type.intervals.includes('9M') ? [...found, { number: 3, bass: '9M' }] : found;
}

/**
 * A chord's symbol, written with `b` and `#`: `Am7b5`, or the slash name of an inversion, `C/E` (CHD-5.2). Throws for
 * a root that isn't a note or an inversion the chord doesn't have.
 */
export function chordSymbol(root: NoteName, type: ChordType, inversion: InversionNumber = 0): string {
    const bass = inversions(type).find(({ number }) => number === inversion)?.bass;
    if (bass === undefined) throw new Error(`${type.id} has no inversion ${String(inversion)}`);
    const symbol = root + type.symbol;
    const bassNote = spell(root, [bass]).join('');
    return inversion === 0 ? symbol : `${symbol}/${bassNote}`;
}
