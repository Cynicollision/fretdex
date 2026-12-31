import { chordSymbol, inversions, type ChordType, type InversionNumber } from './chord';
import { finder, type MappedNote } from './fretboard';
import { intervalSemitones, type IntervalCode } from './interval';
import { noteMidi, notePitchClass, type NoteName } from './note';
import { pitchClass } from './pitch';
import { spellPitchClass } from './root';
import type { NoteSet } from './scale';
import { MAX_FRET, TUNINGS, openStrings, stringNumber } from './tuning';

/**
 * The frets of a voicing, one per string, lowest string first: 0 is an open string and `null` a muted one. They're
 * counted from the capo, as a shape is written, so a voicing is the same whatever the capo (CTX-3.2).
 */
export type VoicingFrets = readonly (number | null)[];

/** What kind of voicing it is (CHD-3.1), in the order a card lists them (CHD-3.3). */
export type VoicingFamily = 'open' | 'barre' | 'movable' | 'drop-2' | 'drop-3' | 'shell';

/** One finger holding several strings at a fret. */
export interface Barre {
    /** Counted from the capo. */
    readonly fret: number;
    /** The lowest and highest strings it holds (1 = the highest, THY-3.4), so `from` is the larger number. */
    readonly from: number;
    readonly to: number;
}

/** One way to play a chord (CHD-3). */
export interface Voicing {
    readonly frets: VoicingFrets;
    readonly family: VoicingFamily;
    /** Which inversion it is, by its lowest note (CHD-5.1). */
    readonly inversion: InversionNumber;
    /**
     * The open chord whose shape it is, written as `chordSymbol` writes it (`E`, `Am7`), for an open, barre or movable
     * voicing that has one (CHD-3.1).
     */
    readonly shape?: string;
    /** The finger on each string, 1 (index) to 4 (little), `null` where there's none. Curated voicings only (CHD-3.8). */
    readonly fingers?: readonly (number | null)[];
    readonly barres: readonly Barre[];
    /**
     * Whether it's one of the few a card shows first (CHD-3.13): a shape most players use, or the easiest where the
     * chord has none marked so, or another of the five CAGED shapes.
     */
    readonly common?: true;
    /** Whether it's shown first only as one of the five CAGED shapes, and so isn't one to open the card on. */
    readonly caged?: true;
    /** The lowest and highest frets a finger is on, counted from the capo; both 0 when every string is open. */
    readonly from: number;
    readonly to: number;
}

/**
 * A voicing's frets as a URL writes them (`v` and `f`), lowest string first, `x` for a muted string: `x32010`, or with
 * hyphens where any fret has two digits, `8-10-10-9-8-8`.
 */
export function voicingSlug(frets: VoicingFrets): string {
    const parts = frets.map(fret => (fret === null ? 'x' : String(fret)));
    return parts.join(parts.some(part => part.length > 1) ? '-' : '');
}

/**
 * Reads frets as `voicingSlug` writes them, for a tuning with this many strings; hyphens are accepted whatever the
 * frets, and `X` for `x`. Gives `undefined` for anything else: another number of strings, or a fret past `MAX_FRET`.
 */
export function parseVoicing(text: string, stringCount: number): (number | null)[] | undefined {
    const parts = text.includes('-') ? text.split('-') : [...text];
    if (parts.length !== stringCount) return undefined;
    const frets: (number | null)[] = [];
    for (const part of parts) {
        if (part === 'x' || part === 'X') frets.push(null);
        else if (/^\d{1,2}$/u.test(part) && Number(part) <= MAX_FRET) frets.push(Number(part));
        else return undefined;
    }
    return frets;
}

/**
 * The note each string of a voicing sounds, lowest string first, spelled by a set, usually the chord that sounds
 * (CTX-3.6); `undefined` for a muted string or a note the set hasn't. Throws where the frets aren't one per string.
 */
export function voicingNotes(
    strings: readonly NoteName[],
    set: NoteSet,
    frets: VoicingFrets,
    capo = 0
): (MappedNote | undefined)[] {
    checkLength(strings, frets);
    const find = finder(set);
    const open = openStrings(strings, capo);
    return frets.map((fret, i) => (fret === null ? undefined : find((open[i] ?? 0) + fret)));
}

/** Throws unless there's a fret for each string. */
export function checkLength(strings: readonly NoteName[], frets: VoicingFrets): void {
    if (frets.length !== strings.length) throw new Error('A voicing needs a fret for each string');
}

/**
 * The notes of a chord a voicing may leave out (CHD-3.12): the perfect 5th of a chord of four notes or more, and the 9
 * of a chord with an 11 or 13. Not where the notes left would be a simpler chord on the same root: `7#11` and `7b13`
 * without their 5th are `7b5` and `7#5`, and `11` without its 9 is `7sus4`.
 */
function optionalTones(type: ChordType): IntervalCode[] {
    const has = (code: IntervalCode) => type.intervals.includes(code);
    const optional: IntervalCode[] = [];
    if (has('5P') && type.intervals.length >= 4 && !has('11A') && !has('13m')) optional.push('5P');
    if (has('9M') && (has('13M') || (has('11P') && has('3m')))) optional.push('9M');
    return optional;
}

/** The altered chord's 9ths and 5ths, of which a voicing plays at least one each (CHD-3.12). */
const ALTERED_TENSIONS: readonly (readonly IntervalCode[])[] = [
    ['9m', '9A'],
    ['11A', '13m']
];

/** Whether a voicing with these notes of a chord, and no others, still sounds like it (CHD-3.12). */
export function keepsChord(type: ChordType, codes: ReadonlySet<IntervalCode>): boolean {
    if (type.id === '7alt') {
        return (
            ['1P', '3M', '7m'].every(code => codes.has(code)) &&
            ALTERED_TENSIONS.every(group => group.some(code => codes.has(code)))
        );
    }
    const optional = optionalTones(type);
    return type.intervals.every(code => codes.has(code) || optional.includes(code));
}

/** A chord's notes by how many semitones above the root they are, 0 to 11. */
export function tonesBySemitone(type: ChordType): Map<number, IntervalCode> {
    return new Map(type.intervals.map(code => [pitchClass(intervalSemitones(code)), code]));
}

/**
 * Which inversion of a chord some frets play (CHD-5.1), or `undefined` if they aren't a voicing of it: a note the chord
 * hasn't, one it needs left out (CHD-3.12), or a tension lowest. Throws where the frets aren't one per string.
 */
export function voicingInversion(
    strings: readonly NoteName[],
    root: NoteName,
    type: ChordType,
    frets: VoicingFrets
): InversionNumber | undefined {
    checkLength(strings, frets);
    return inversionReader(strings, root, type)(frets);
}

/** `voicingInversion` for one chord on one tuning, which it reads once, for a search that asks thousands of times. */
export function inversionReader(
    strings: readonly NoteName[],
    root: NoteName,
    type: ChordType
): (frets: VoicingFrets) => InversionNumber | undefined {
    const tones = tonesBySemitone(type);
    const rootPc = notePitchClass(root);
    const open = openStrings(strings);
    const byBass = new Map(inversions(type).map(({ number, bass }) => [pitchClass(intervalSemitones(bass)), number]));
    // Whether each set of notes keeps the chord, the set written as a bit for each semitone above the root.
    const kept = new Map<number, boolean>();
    const keeps = (played: number) => {
        let answer = kept.get(played);
        if (answer === undefined) {
            answer = keepsChord(
                type,
                new Set([...tones].flatMap(([above, code]) => (played & (1 << above) ? code : [])))
            );
            kept.set(played, answer);
        }
        return answer;
    };
    return frets => {
        let played = 0;
        let lowest = Infinity;
        for (let i = 0; i < frets.length; i++) {
            const fret = frets[i];
            if (fret === null || fret === undefined) continue;
            const midi = (open[i] ?? 0) + fret;
            const above = pitchClass(midi - rootPc);
            if (!tones.has(above)) return undefined;
            played |= 1 << above;
            lowest = Math.min(lowest, midi);
        }
        const inversion = byBass.get(pitchClass(lowest - rootPc));
        return inversion !== undefined && keeps(played) ? inversion : undefined;
    };
}

/** The lowest and highest frets a finger is on; both 0 when every string that sounds is open. */
export function fretSpan(frets: VoicingFrets): { from: number; to: number } {
    const fretted = frets.filter(fret => fret !== null && fret > 0) as number[];
    return fretted.length === 0 ? { from: 0, to: 0 } : { from: Math.min(...fretted), to: Math.max(...fretted) };
}

/** The barres a fingering has: each finger on more than one string. */
export function barresOf(frets: VoicingFrets, fingers: readonly (number | null)[]): Barre[] {
    const barres: Barre[] = [];
    for (const finger of [1, 2, 3, 4]) {
        const first = fingers.indexOf(finger);
        const last = fingers.lastIndexOf(finger);
        const fret = frets[first];
        if (last > first && fret !== null && fret !== undefined) {
            barres.push({ fret, from: stringNumber(first, frets.length), to: stringNumber(last, frets.length) });
        }
    }
    return barres;
}

/** An open, barre or movable voicing's family (CHD-3.1): any open string makes it Open, whatever its fingering. */
export function shapeFamily(frets: VoicingFrets, barres: readonly Barre[]): VoicingFamily {
    if (frets.includes(0)) return 'open';
    return barres.length > 0 ? 'barre' : 'movable';
}

/** The roots of the open chords that shapes are named by, by pitch class: C, D, E, G and A. */
const CAGED_ROOTS = new Set([0, 2, 4, 7, 9]);

/** The highest fret an open chord reaches. */
const OPEN_CHORD_REACH = 4;

/**
 * How many semitones a tuning is from standard guitar tuning when its strings are the same distances apart (half-step
 * down is -1), so it has standard's shapes; `undefined` for any other tuning.
 */
export function standardOffset(strings: readonly NoteName[]): number | undefined {
    const standard = TUNINGS.guitar[0]?.strings ?? [];
    if (strings.length !== standard.length) return undefined;
    const offsets = strings.map((note, i) => (noteMidi(note) ?? NaN) - (noteMidi(standard[i] ?? '') ?? NaN));
    const [first] = offsets;
    return first !== undefined && offsets.every(offset => offset === first) ? first : undefined;
}

/**
 * The open chord whose shape a voicing is (CHD-3.1), on a tuning with standard's intervals: the chord it would be with
 * its lowest fret moved down to the nut, if that's on C, A, G, E or D. F's `133211` is `E`, Bm7's `x24232` is `Am7`,
 * and an open C is `C`. `undefined` where there's none, as for an open B7.
 */
export function voicingShape(
    strings: readonly NoteName[],
    root: NoteName,
    type: ChordType,
    frets: VoicingFrets
): string | undefined {
    const offset = standardOffset(strings);
    if (offset === undefined) return undefined;
    const { from, to } = fretSpan(frets);
    const moved = frets.includes(0) ? 0 : from;
    const shapeRoot = pitchClass(notePitchClass(root) - offset - moved);
    if (to - moved > OPEN_CHORD_REACH || !CAGED_ROOTS.has(shapeRoot)) return undefined;
    return chordSymbol(spellPitchClass(shapeRoot, 'auto'), type);
}
