import { Note } from 'tonal';
import { accidentalText } from './accidental';
import { chordType, type ChordType } from './chord';
import { intervalSemitones, type IntervalCode } from './interval';
import { notePitchClass, type NoteName } from './note';
import { pitchClass } from './pitch';
import { SCALE_TYPES, spell, type ScaleType } from './scale';

/** What makes one of the seven modes of the major scale a mode (SCL-5, MODE-1). */
export interface ModeInfo {
    /** Its degree in its parent major scale: Ionian 1, Dorian 2 … Locrian 7. */
    readonly degree: number;
    /** The note that sets it apart (SCL-5.1): Dorian's natural 6 is `6M`, and Ionian's the natural 4 that Lydian lacks. */
    readonly characteristic: IntervalCode;
}

const MODES: Readonly<Record<string, ModeInfo>> = {
    lydian: { degree: 4, characteristic: '4A' },
    ionian: { degree: 1, characteristic: '4P' },
    mixolydian: { degree: 5, characteristic: '7m' },
    dorian: { degree: 2, characteristic: '6M' },
    aeolian: { degree: 6, characteristic: '6m' },
    phrygian: { degree: 3, characteristic: '2m' },
    locrian: { degree: 7, characteristic: '5d' }
};

/** The seven modes of the major scale from brightest to darkest, Lydian to Locrian (SCL-5.2, MODE-1.1). */
export const BRIGHTNESS: readonly ScaleType[] = SCALE_TYPES.filter(type => type.group === 'modes');

/** A mode of the major scale's degree and characteristic note, or `undefined` for any other scale (MODE-1.8). */
export function modeInfo(type: ScaleType): ModeInfo | undefined {
    return MODES[type.id];
}

/** The major scale's interval up to each of its degrees, 1 to 7. */
const MAJOR_DEGREES: readonly IntervalCode[] = ['1P', '2M', '3M', '4P', '5P', '6M', '7M'];

/**
 * The root of a mode's parent major scale (SCL-5.1): D Dorian's is C, and A♯ Dorian's G♯. `undefined` for a scale
 * that isn't a mode of the major scale. Throws for a root that isn't a note.
 */
export function parentRoot(root: NoteName, type: ScaleType): NoteName | undefined {
    const mode = modeInfo(type);
    const up = mode === undefined ? undefined : MAJOR_DEGREES[mode.degree - 1];
    if (up === undefined) return undefined;
    const parent = Note.transpose(root, `-${up}`);
    if (parent === '') throw new Error(`Not a note: ${root}`);
    return parent;
}

/** A chord built on a degree of a seven-note scale from its own notes (SCL-5.3). */
export interface DiatonicChord {
    /** Its degree in the scale, from 1. */
    readonly degree: number;
    /** Its root, spelled as the scale spells it. */
    readonly root: NoteName;
    /** Its notes, root first, spelled as the scale spells them. */
    readonly notes: readonly NoteName[];
    /** Its quality, or `undefined` for `maj7#5`, which the Chords list doesn't offer and no mode of the major scale has. */
    readonly type?: ChordType;
    /** Its quality's symbol, written with `b` and `#` as `ChordType` writes it: `''`, `m`, `dim`, `maj7`, `m7b5`. */
    readonly suffix: string;
    /** Its roman numeral relative to the scale, written with `b` and `#`: `bIII`, `vi°`, `bVIImaj7`, `iiø7`. */
    readonly numeral: string;
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;

/** The quality of each stack of 3rds, by its intervals' semitones above its root (3rd, 5th, and 7th when there is one). */
const STACKS: Readonly<Record<string, string>> = {
    '4,7': 'major',
    '3,7': 'm',
    '3,6': 'dim',
    '4,8': 'aug',
    '4,7,11': 'maj7',
    '4,7,10': '7',
    '3,7,10': 'm7',
    '3,6,10': 'm7b5',
    '3,6,9': 'dim7',
    '3,7,11': 'mmaj7'
};

/** The one stack of 3rds the Chords list doesn't offer, as on harmonic and melodic minor's bIII. */
const AUGMENTED_MAJOR_7TH = { steps: '4,8,11', symbol: 'maj7#5', numeral: '+maj7' };

/**
 * The triads (`size` 3) or 7th chords (`size` 4) on each degree of a seven-note scale, stacked in 3rds from its own
 * notes, with roman numerals relative to the scale (SCL-5.3): D Dorian's triads are `i ii bIII IV v vi° bVII`. A
 * numeral takes the flat or sharp of its degree against the major scale, and is upper case for a major 3rd. Empty for
 * a scale without seven notes.
 */
export function diatonicChords(root: NoteName, type: ScaleType, size: 3 | 4): DiatonicChord[] {
    const count = type.intervals.length;
    if (count !== 7) return [];
    const notes = spell(root, type.intervals);
    const semitones = type.intervals.map(intervalSemitones);
    return type.intervals.map((code, i) => {
        const stack = Array.from({ length: size }, (_, k) => (i + 2 * k) % count);
        const steps = stack
            .slice(1)
            .map(index => ((semitones[index] ?? 0) - (semitones[i] ?? 0) + 12) % 12)
            .join(',');
        const chord = chordType(STACKS[steps] ?? '');
        const quality = chord ?? (steps === AUGMENTED_MAJOR_7TH.steps ? AUGMENTED_MAJOR_7TH : undefined);
        if (quality === undefined) throw new Error(`No chord quality for ${steps}`);
        return {
            degree: i + 1,
            root: notes[i] ?? root,
            notes: stack.map(index => notes[index] ?? root),
            ...(chord && { type: chord }),
            suffix: quality.symbol,
            numeral: degreeNumeral(i, semitones[i] ?? 0, steps.startsWith('3')) + quality.numeral
        };
    });
}

/** A degree's roman numeral, with the flat or sharp it has against the major scale's: `bIII`, or `biii` for a minor chord. */
function degreeNumeral(index: number, semitones: number, minor: boolean): string {
    const numeral = NUMERALS[index] ?? '';
    const alteration = semitones - intervalSemitones(MAJOR_DEGREES[index] ?? '1P');
    return accidentalText(alteration) + (minor ? numeral.toLowerCase() : numeral);
}

/**
 * A chord's roman numeral in a key (CHD-2.3): Am7 is `ii7` in G major and `v7` in D Dorian. `undefined` unless every
 * note of the chord is in the key, or if the key's scale hasn't seven notes. Any quality can have one, not only the
 * triads and 7ths `diatonicChords` lists: C9 is `V9` in F major, and a chord with no 3rd takes an upper-case numeral.
 * Notes are matched by pitch, so that a chord named by its capo shape's sound (`soundingRoot`), which may be spelled
 * the other way, still gets its numeral.
 */
export function chordNumeral(
    root: NoteName,
    type: ChordType,
    keyRoot: NoteName,
    keyType: ScaleType
): string | undefined {
    if (keyType.intervals.length !== 7) return undefined;
    const semitones = keyType.intervals.map(intervalSemitones);
    const above = notePitchClass(root) - notePitchClass(keyRoot);
    if (!type.intervals.every(code => semitones.includes(pitchClass(above + intervalSemitones(code))))) {
        return undefined;
    }
    const from = pitchClass(above);
    return degreeNumeral(semitones.indexOf(from), from, type.intervals.includes('3m')) + type.numeral;
}

/** A step's name by its size in semitones (SCL-2.1): `H`, `W`, and `1½` for a minor 3rd's leap. */
const STEP_NAMES: Readonly<Record<number, string>> = { 1: 'H', 2: 'W', 3: '1½', 4: '2' };

/**
 * A scale's formula in steps, from the root to the octave above (SCL-2.1): the major scale's is `W W H W W W H`,
 * and the minor pentatonic's `1½ W W 1½ W`.
 */
export function stepFormula(type: ScaleType): string[] {
    const semitones = [...type.intervals.map(intervalSemitones), 12];
    return semitones.slice(1).map((value, i) => {
        const size = value - (semitones[i] ?? 0);
        return STEP_NAMES[size] ?? String(size);
    });
}
