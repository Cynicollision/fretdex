import {
    MAX_FRET,
    intervalLabel,
    noteLabel,
    notePitchName,
    parseVoicing,
    stringNumber,
    voicingSlug,
    type ChordName,
    type FretboardCell,
    type IntervalCode,
    type RootAndBass,
    type ShapeInterval,
    type ShapeReading,
    type VoicingFrets
} from '@fretdex/fretkit';
import type { ChordCardRef, ViewOptions } from '#lib/url/routes.ts';
import { symbolLabel } from './names';

/** The frets Identify's box shows at once (CHD-6.1). */
export const BOX_ROWS = 5;

/**
 * The shape in a URL's `f` (CHD-6.4), or every string muted where there's none, or it isn't one for this many strings
 * or passes the neck's end with the capo, as when the instrument has changed.
 */
export function shapeFrets(f: string | undefined, stringCount: number, capo: number): VoicingFrets {
    const frets = f === undefined ? undefined : parseVoicing(f, stringCount);
    return frets?.every(fret => fret === null || fret + capo <= MAX_FRET) ? frets : mutedShape(stringCount);
}

function mutedShape(stringCount: number): VoicingFrets {
    return Array.from({ length: stringCount }, () => null);
}

/** A shape as `f` writes it, or `undefined` with every string muted. */
export function writeShape(frets: VoicingFrets): string | undefined {
    return frets.every(fret => fret === null) ? undefined : voicingSlug(frets);
}

/** A tap on a fret, `at` strings from the lowest: it's set there, or muted if it was already. */
export function tapFret(frets: VoicingFrets, at: number, fret: number): VoicingFrets {
    return frets.with(at, frets[at] === fret ? null : fret);
}

/** The first fret to show of a shape, counted from the capo: the 1st where it's all within reach of it, else its lowest. */
export function shapeStart(frets: VoicingFrets, rows: number): number {
    const fretted = frets.filter(fret => fret !== null && fret > 0) as number[];
    return fretted.length === 0 || Math.max(...fretted) <= rows ? 1 : Math.min(...fretted);
}

/** A shape's notes where they are on the neck, frets counted from the nut, for a fretboard to draw (CHD-6.1). */
export function shapeCells(frets: VoicingFrets, { notes }: ShapeReading, capo: number): FretboardCell[] {
    return frets.flatMap((fret, i) => {
        const note = notes[i];
        return fret === null || note === undefined
            ? []
            : { ...note, string: stringNumber(i, frets.length), fret: fret + capo };
    });
}

function slashName({ root, bass }: RootAndBass, suffix: string): string {
    return noteLabel(root) + suffix + (bass === undefined ? '' : `/${noteLabel(bass)}`);
}

/** One of the names a shape is listed by. */
export interface NameRow {
    /** The chord by its shape, `C/E`. */
    readonly name: string;
    /** What it sounds with a capo (CTX-3.2), `D/F♯`. */
    readonly sounds?: string;
    /** The chord's formula, and the lowest note where the chord hasn't it: "1 3 5 · A♭ in the bass". */
    readonly formula: string;
    readonly card: ChordCardRef;
    /** What its card opens on: this shape, where it's a voicing of the chord. */
    readonly options: ViewOptions;
}

/**
 * The names Identify lists (CHD-6.2), each linking to its chord's card. On guitar the card opens on the shape, but for a
 * chord over a note that makes no inversion, whose card is the chord's own (CHD-5.3); on bass it's the arpeggio's.
 */
export function nameRows({ names }: ShapeReading, frets: VoicingFrets, capo: number, bass: boolean): NameRow[] {
    return names.map(name => ({
        name: chordNameText(name, name),
        ...(capo > 0 && { sounds: chordNameText(name.sounding, name) }),
        formula: formula(name),
        card: { kind: 'chord', root: name.root, chord: name.type },
        options:
            bass || name.inversion === undefined
                ? {}
                : { ...(name.inversion > 0 && { inv: name.inversion }), v: voicingSlug(frets) }
    }));
}

function chordNameText(on: RootAndBass, { type }: ChordName): string {
    return slashName(on, symbolLabel(type.symbol));
}

function formula({ type, inversion, sounding }: ChordName): string {
    const intervals = type.intervals.map(intervalLabel).join(' ');
    const under = inversion === undefined && sounding.bass !== undefined;
    return under ? `${intervals} · ${noteLabel(sounding.bass)} in the bass` : intervals;
}

const INTERVAL_WORDS: Readonly<Record<IntervalCode, string>> = {
    '2m': 'Minor 2nd',
    '2M': 'Major 2nd',
    '3m': 'Minor 3rd',
    '3M': 'Major 3rd',
    '4P': 'Perfect 4th',
    '5d': 'Diminished 5th',
    '5P': 'Perfect 5th',
    '6m': 'Minor 6th',
    '6M': 'Major 6th',
    '7m': 'Minor 7th',
    '7M': 'Major 7th'
};

/** What Identify says of two notes (CHD-6.2). */
export interface IntervalText {
    /** "♭3". */
    readonly short: string;
    /** "Minor 3rd". */
    readonly words: string;
    /** "E up to G.", and the power chord it is: "E up to B. It's the power chord E5." */
    readonly line: string;
}

export function intervalText({ code, lower, upper, power }: ShapeInterval, capo: number): IntervalText {
    const between = `${noteLabel(lower)} up to ${noteLabel(upper)}`;
    const sounds = power && capo > 0 ? ` · sounds ${slashName(power.sounding, '5')}` : '';
    return {
        short: intervalLabel(code),
        words: INTERVAL_WORDS[code] ?? '',
        line: power ? `${between}. It's the power chord ${slashName(power, '5')}${sounds}.` : `${between}.`
    };
}

/** The different notes a shape plays, from the lowest: "E B". */
export function noteNames({ notes }: ShapeReading): string[] {
    const sounding = notes.filter(note => note !== undefined).toSorted((a, b) => a.midi - b.midi);
    return [...new Set(sounding.map(({ note }) => noteLabel(notePitchName(note))))];
}

/**
 * What a shape is called for a heading or a pin's label: its first name, `C/E`, or for two notes the power chord or the
 * interval, "E5" or "Minor 3rd". `undefined` for a shape with no name.
 */
export function shapeTitle({ names, interval }: ShapeReading): string | undefined {
    const [first] = names;
    if (first) return chordNameText(first, first);
    if (interval?.power) return slashName(interval.power, '5');
    return interval && INTERVAL_WORDS[interval.code];
}
