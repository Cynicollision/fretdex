import { CHORD_TYPES, inversions, type ChordType, type InversionNumber } from './chord';
import { finder, type MappedNote } from './fretboard';
import { intervalName, type IntervalCode } from './interval';
import { noteAlteration, notePitchClass, spellMidi, type NoteName } from './note';
import { pitchClass } from './pitch';
import { rootFor, soundingRoot, spellPitchClass, type Accidentals } from './root';
import { noteSet, spell, type NoteSet } from './scale';
import { openStrings } from './tuning';
import { checkLength, keepsChord, tonesBySemitone, type VoicingFrets } from './voicing';

/** A chord's root, with the note under the slash where another is lowest. */
export interface RootAndBass {
    readonly root: NoteName;
    readonly bass?: NoteName;
}

/** A name a shape's notes fit (CHD-6.2), by the shape: with a capo, what it sounds is `sounding` (CTX-3.2). */
export interface ChordName extends RootAndBass {
    readonly type: ChordType;
    readonly sounding: RootAndBass;
    /**
     * Which inversion of the chord the shape is a voicing of, so its card can open on it (`readVoicing`). None where the
     * lowest note makes no inversion: a tension (`C9/D`), or a note the chord hasn't (`C/Ab`).
     */
    readonly inversion?: InversionNumber;
}

/** Two notes, the lower first, as they sound (CHD-6.2). */
export interface ShapeInterval {
    /** From the lower note to the other, within an octave. */
    readonly code: IntervalCode;
    readonly lower: NoteName;
    readonly upper: NoteName;
    /** The power chord (`E5`, `E5/B`) a 5th or a 4th is, by the shape and by what it sounds. */
    readonly power?: RootAndBass & { readonly sounding: RootAndBass };
}

/** What a shape plays. */
export interface ShapeReading {
    /**
     * The note each string sounds, lowest string first, `undefined` for a muted one: spelled and counted as the first
     * name has them, or with no name as lone notes (THY-2.3), whose `degree` is 0 as there's no root.
     */
    readonly notes: readonly (MappedNote | undefined)[];
    /** Every chord the notes fit, simplest first; none for fewer than three notes, or where nothing fits. */
    readonly names: readonly ChordName[];
    /** Where there are just two notes, however many strings play them. */
    readonly interval?: ShapeInterval;
}

/**
 * The qualities from the simplest and most used to the least, by id: of two chords with as many notes, the one a player
 * would say first.
 */
const FAMILIARITY = [
    ...['major', 'm', 'sus4', 'sus2', 'dim', 'aug'],
    ...['7', 'm7', 'maj7', '6', 'm6', 'add9', 'm7b5', 'dim7', '7sus4', 'madd9', 'mmaj7', '7b5', '7s5'],
    ...['9', 'm9', 'maj9', '6-9', '11', '7b9', '7s9', '7s11', '7b13'],
    ...['m11', '13', 'm13', 'maj13', '7alt']
];

/** What makes a name less simple, each weighed against a chord of one note more (`NOTE`). */
const NOTE = 2;
const LEFT_OUT = 1.5;
const INVERTED = 2.5;
const TENSION_LOWEST = 5;
const OUTSIDE_LOWEST = 6;

/** Intervals within an octave as they're usually named, by semitones, for two notes that aren't in a chord. */
const USUAL: readonly IntervalCode[] = ['1P', '2m', '2M', '3m', '3M', '4P', '5d', '5P', '6m', '6M', '7m', '7M'];

/** A name before it's spelled: a chord on a pitch class, and what its lowest note is to it. */
interface Fit {
    readonly rootPc: number;
    readonly type: ChordType;
    readonly bass: IntervalCode;
    readonly inversion?: InversionNumber;
    readonly cost: number;
}

/**
 * Names a shape from its frets, counted from the capo (CHD-6): every chord its notes fit, inversions and slash chords
 * included, simplest first, or the interval two notes make. The notes fit a chord when they're all its own and only
 * ones a voicing may leave out are missing (`keepsChord`), so each voicing on a chord's card is named as that chord; or,
 * with the lowest note apart (`C/Ab`), when the others are a whole chord. Simple means few notes, none left out and the
 * root lowest. Throws where the frets aren't one per string.
 */
export function readShape(
    strings: readonly NoteName[],
    frets: VoicingFrets,
    capo: number,
    accidentals: Accidentals
): ShapeReading {
    checkLength(strings, frets);
    const open = openStrings(strings, capo);
    const midis = frets.map((fret, i) => (fret === null ? undefined : (open[i] ?? 0) + fret));
    const played = midis.filter(midi => midi !== undefined);
    if (played.length === 0) return { notes: midis.map(() => undefined), names: [] };

    // Worked out by what sounds, and the shape's names from those a capo lower.
    const lowest = Math.min(...played);
    const pcs = new Set(played.map(pitchClass));
    const fits = pcs.size < 3 ? [] : chordFits(pcs, pitchClass(lowest), lowestIsDoubled(played, lowest));
    const names = fits.map(fit => nameOf(fit, capo, accidentals));

    const [first] = fits;
    const [name] = names;
    if (first && name) {
        const find = finder(namedSet(name, first.bass));
        return { notes: midis.map(midi => (midi === undefined ? undefined : find(midi))), names };
    }

    const interval = pcs.size === 2 ? intervalOf(pcs, pitchClass(lowest), capo, accidentals) : undefined;
    const spelling = (midi: number) =>
        [interval?.lower, interval?.upper].find(
            note => note !== undefined && notePitchClass(note) === pitchClass(midi)
        ) ?? spellPitchClass(midi, accidentals);
    const notes = midis.map(midi => {
        if (midi === undefined) return undefined;
        const code = USUAL[pitchClass(midi - lowest)] ?? '1P';
        return { ...noteOf(midi, spelling(midi), code), degree: 0 };
    });
    return { notes, names, ...(interval && { interval }) };
}

/** The notes a name's chord sounds, with its lowest where the chord hasn't it, spelled as the name spells it. */
function namedSet({ type, sounding: { root, bass } }: ChordName, code: IntervalCode): NoteSet {
    const chord = noteSet(root, type.intervals);
    if (bass === undefined || type.intervals.includes(code)) return chord;
    return {
        root,
        notes: [...chord.notes, bass],
        codes: [...chord.codes, code],
        intervals: [...chord.intervals, intervalName(code)]
    };
}

/** A note counted from another by an interval. */
function noteOf(midi: number, spelling: NoteName, code: IntervalCode): Omit<MappedNote, 'degree'> {
    const [interval = ''] = noteSet(spelling, [code]).intervals;
    return { midi, note: spellMidi(midi, spelling), code, interval };
}

function lowestIsDoubled(played: readonly number[], lowest: number): boolean {
    return played.some(midi => midi !== lowest && pitchClass(midi) === pitchClass(lowest));
}

/** Every chord a set of notes fits over its lowest, simplest first. */
function chordFits(pcs: ReadonlySet<number>, bassPc: number, doubled: boolean): Fit[] {
    const above = new Set([...pcs].filter(pc => pc !== bassPc));
    const own: Fit[] = [];
    const outside: Fit[] = [];
    for (const type of CHORD_TYPES) {
        const tones = tonesBySemitone(type);
        const size = type.intervals.length;
        const base = size * NOTE + FAMILIARITY.indexOf(type.id) / FAMILIARITY.length;
        /** The notes as the chord has them on a root, or `undefined` if one isn't its own. */
        const codesOn = (rootPc: number, notes: ReadonlySet<number>) => {
            const codes = [...notes].flatMap(pc => tones.get(pitchClass(pc - rootPc)) ?? []);
            return codes.length === notes.size ? new Set(codes) : undefined;
        };
        for (let rootPc = 0; rootPc < 12; rootPc++) {
            const interval = pitchClass(bassPc - rootPc);
            const bass = tones.get(interval);
            const codes = codesOn(rootPc, pcs);
            if (codes && bass !== undefined && keepsChord(type, codes)) {
                const inversion = inversions(type).find(other => other.bass === bass)?.number;
                const lowest = inversion === 0 ? 0 : inversion === undefined ? TENSION_LOWEST : INVERTED;
                // An altered chord plays some of its tensions, so none is left out (CHD-3.12).
                const missing = type.id === '7alt' ? 0 : size - codes.size;
                const cost = base + missing * LEFT_OUT + lowest;
                own.push({ rootPc, type, bass, cost, ...(inversion !== undefined && { inversion }) });
            } else if (bass === undefined && codesOn(rootPc, above)?.size === size) {
                // A tritone from the root is read as a #4: C/F♯.
                const code = interval === 6 ? '4A' : (USUAL[interval] ?? '1P');
                outside.push({ rootPc, type, bass: code, cost: base + OUTSIDE_LOWEST });
            }
        }
    }
    // A note played higher up too isn't only the bass, so it's left out of a chord only where there's no other name.
    const fits = doubled && own.length > 0 ? own : [...own, ...outside];
    return fits.sort((a, b) => a.cost - b.cost || pitchClass(a.rootPc - bassPc) - pitchClass(b.rootPc - bassPc));
}

function nameOf({ rootPc, type, bass, inversion }: Fit, capo: number, accidentals: Accidentals): ChordName {
    const on = (root: NoteName): RootAndBass =>
        inversion === 0 ? { root } : { root, bass: bassNote(root, type, bass) };
    const root = rootFor(rootPc - capo, type, accidentals);
    return {
        ...on(root),
        type,
        sounding: on(soundingRoot(root, type, capo, accidentals)),
        ...(inversion !== undefined && { inversion })
    };
}

/** The note under the slash, spelled from the root; one the chord hasn't never takes a double sharp or flat. */
function bassNote(root: NoteName, type: ChordType, bass: IntervalCode): NoteName {
    const [note = root] = spell(root, [bass]);
    const plain = type.intervals.includes(bass) || Math.abs(noteAlteration(note)) <= 1;
    return plain ? note : spellPitchClass(notePitchClass(note), 'auto');
}

/** The interval from the lower of two notes to the other, and the power chord it is, if it's one. */
function intervalOf(
    pcs: ReadonlySet<number>,
    lowerPc: number,
    capo: number,
    accidentals: Accidentals
): ShapeInterval | undefined {
    const upperPc = [...pcs].find(pc => pc !== lowerPc);
    const code = upperPc === undefined ? undefined : USUAL[pitchClass(upperPc - lowerPc)];
    if (code === undefined) return undefined;
    const [lower, upper] = spellPair(lowerPc, code, accidentals);
    const shape = spellPair(lowerPc - capo, code, accidentals);
    const power = (pair: readonly [NoteName, NoteName]): RootAndBass =>
        code === '5P' ? { root: pair[0] } : { root: pair[1], bass: pair[0] };
    const isPower = code === '5P' || code === '4P';
    return { code, lower, upper, ...(isPower && { power: { ...power(shape), sounding: power([lower, upper]) } }) };
}

/**
 * Two notes an interval apart, spelled so it reads as that interval: from whichever spelling of the lower note gives
 * fewer sharps and flats (G♯ to B, D♭ to F), the setting's where that needs no double one.
 */
function spellPair(lowerPc: number, code: IntervalCode, accidentals: Accidentals): readonly [NoteName, NoteName] {
    const usual = spellPitchClass(lowerPc, accidentals);
    const pairs = [usual, spellPitchClass(lowerPc, 'sharps'), spellPitchClass(lowerPc, 'flats')].map(lower => {
        const [upper = lower] = spell(lower, [code]);
        const doubled = Math.abs(noteAlteration(upper)) > 1;
        const signs = Math.abs(noteAlteration(lower)) + Math.abs(noteAlteration(upper));
        const asked = accidentals !== 'auto' && lower === usual;
        return { pair: [lower, upper] as const, cost: (doubled ? 10 : 0) + (asked ? 0 : signs) };
    });
    // Stable, so the usual spelling wins a tie.
    return pairs.sort((a, b) => a.cost - b.cost)[0]?.pair ?? [usual, usual];
}
