import { inversions, type ChordType, type InversionNumber } from './chord';
import { intervalSemitones, type IntervalCode } from './interval';
import { notePitchClass, type NoteName } from './note';
import { pitchClass } from './pitch';
import { openStrings, stringNumber } from './tuning';
import { fretSpan, inversionReader, keepsChord, tonesBySemitone, type Barre, type VoicingFrets } from './voicing';

/** The limits of a computed voicing (CHD-3.9). */
const MAX_SPAN = 4;
const MAX_SPAN_WITH_OPEN = 5;
const MAX_FINGERS = 4;
const MAX_INNER_MUTES = 1;
export const MAX_PER_FAMILY = 8;

/** The highest fret a computed voicing starts at: from the 13th up, each repeats one an octave lower. */
const LAST_START = 12;

/** Frets a computed voicing uses, with the barres it needs and how many fingers it takes. */
export interface Found {
    readonly frets: VoicingFrets;
    readonly barres: readonly Barre[];
    readonly fingers: number;
}

/**
 * How a hand could hold some frets within CHD-3.9's limits, or `undefined` if it couldn't. The index finger lies across
 * the lowest fret where there aren't enough fingers otherwise, or where it holds two strings or more with none open and
 * none muted between them; no string under it can be open. If that still isn't enough, another finger lies across
 * neighbouring strings at the highest fret, as in Drop D's `333211`.
 */
export function playable(frets: VoicingFrets): Found | undefined {
    const { from, to } = fretSpan(frets);
    const hasOpen = frets.includes(0);
    if (to - from + 1 > (hasOpen ? MAX_SPAN_WITH_OPEN : MAX_SPAN)) return undefined;
    if (innerMutes(frets) > MAX_INNER_MUTES) return undefined;

    let fingers = frets.filter(fret => fret !== null && fret > 0).length;
    const barres: Barre[] = [];
    const lay = (fret: number, start: number, end: number) => {
        barres.push({ fret, from: stringNumber(start, frets.length), to: stringNumber(end, frets.length) });
        fingers -= frets.slice(start, end + 1).filter(other => other === fret).length - 1;
    };

    const start = frets.indexOf(from);
    const end = frets.lastIndexOf(from);
    const under = frets.slice(start, end + 1);
    const natural = !hasOpen && !under.includes(null);
    if (from > 0 && end > start && !under.includes(0) && (natural || fingers > MAX_FINGERS)) lay(from, start, end);
    if (fingers > MAX_FINGERS && to > from) {
        const top = frets.indexOf(to);
        let topEnd = top;
        while (frets[topEnd + 1] === to) topEnd++;
        if (topEnd > top) lay(to, top, topEnd);
    }
    return fingers > MAX_FINGERS ? undefined : { frets, barres, fingers };
}

/** Whether some frets are a stretch of more than 4, which is offered only where a chord has no other voicing. */
export function isWide(frets: VoicingFrets): boolean {
    const { from, to } = fretSpan(frets);
    return to - from + 1 > MAX_SPAN;
}

/** How many strings are muted between the lowest and highest that sound. */
function innerMutes(frets: VoicingFrets): number {
    const first = frets.findIndex(fret => fret !== null);
    const last = frets.findLastIndex(fret => fret !== null);
    return frets.slice(first, last + 1).filter(fret => fret === null).length;
}

/**
 * Plays notes a fixed distance apart, given from the bass up in semitones, on the given strings, at the lowest place on
 * the neck where every string has its note and a hand can hold it.
 */
function place(
    open: readonly number[],
    on: readonly number[],
    bassPc: number,
    offsets: readonly number[]
): Found | undefined {
    const bassOpen = open[on[0] ?? 0] ?? 0;
    const lowest = pitchClass(bassPc - bassOpen);
    for (const bassFret of [lowest, lowest + 12]) {
        const frets = open.map((midi, i) => {
            const voice = on.indexOf(i);
            return voice < 0 ? null : bassOpen + bassFret + (offsets[voice] ?? 0) - midi;
        });
        if (frets.some(fret => fret !== null && fret < 0)) continue;
        return fretSpan(frets).from > LAST_START ? undefined : playable(frets);
    }
    return undefined;
}

/** The four notes a chord with a 7th or 6th is played with in drop voicings: each choice that still sounds like it. */
function fourNotes(type: ChordType): IntervalCode[][] {
    if (!type.intervals.some(code => ['7M', '7m', '7d', '6M'].includes(code))) return [];
    const choices = type.intervals.reduce<IntervalCode[][]>(
        (sets, code) => [...sets, ...sets.map(set => [...set, code])],
        [[]]
    );
    return choices.filter(set => set.length === 4 && keepsChord(type, new Set(set)));
}

/**
 * A chord's drop 2 or drop 3 voicings with an inversion's note in the bass (CHD-3.10). Its four notes are stacked
 * within an octave, and the second or third from the top is played an octave lower. Drop 2 is on four neighbouring
 * strings (1–4, 2–5 and 3–6 on a guitar); drop 3 leaves out the string above its bass, which is on string 6 or 5.
 */
export function dropVoicings(
    strings: readonly NoteName[],
    root: NoteName,
    type: ChordType,
    inversion: InversionNumber,
    drop: 2 | 3
): Found[] {
    const bass = inversions(type).find(({ number }) => number === inversion)?.bass;
    if (bass === undefined) return [];
    const open = openStrings(strings);
    const bassPc = pitchClass(notePitchClass(root) + intervalSemitones(bass));
    const gaps = drop === 2 ? [0, 1, 2, 3] : [0, 2, 3, 4];
    const found: Found[] = [];
    for (const notes of fourNotes(type)) {
        if (!notes.includes(bass)) continue;
        // The other three as semitones above the bass, within an octave.
        const above = notes
            .filter(code => code !== bass)
            .map(code => pitchClass(intervalSemitones(code) - intervalSemitones(bass)))
            .sort((a, b) => a - b);
        // Before it dropped, the bass was second or third from the top of the stack: one or two notes were above it,
        // and the rest below it, which are now within the octave above.
        const over = drop - 1;
        const offsets = [0, ...above.slice(over), ...above.slice(0, over).map(semitones => semitones + 12)];
        for (let lowest = 0; lowest + (gaps.at(-1) ?? 0) < strings.length; lowest++) {
            const voicing = place(
                open,
                gaps.map(gap => lowest + gap),
                bassPc,
                offsets
            );
            if (voicing) found.push(voicing);
        }
    }
    return found;
}

/** The qualities whose shell still sounds like them: those a root, 3rd and 7th (or what stands in for them) tell apart. */
const SHELL_TYPES = new Set(['6', 'm6', '7', 'maj7', 'm7', 'mmaj7', '7sus4']);

/**
 * A chord's shells (CHD-3.10): its root on either of the lowest two strings, with its 3rd and 7th (or 4th, or 6th) on
 * the next two strings, or its 7th and then its 3rd with a string skipped after the root.
 */
export function shellVoicings(strings: readonly NoteName[], root: NoteName, type: ChordType): Found[] {
    if (!SHELL_TYPES.has(type.id)) return [];
    const [third = 0, seventh = 0] = type.intervals
        .filter(code => code !== '1P' && code !== '5P')
        .map(intervalSemitones);
    const open = openStrings(strings);
    const rootPc = notePitchClass(root);
    const found: Found[] = [];
    for (const lowest of [0, 1]) {
        for (const [gaps, offsets] of [
            [
                [0, 1, 2],
                [0, third, seventh]
            ],
            [
                [0, 2, 3],
                [0, seventh, third + 12]
            ]
        ] as const) {
            const on = gaps.map(gap => lowest + gap);
            // Four strings have no string left for the 3rd above a skipped one.
            if ((on.at(-1) ?? 0) >= strings.length) continue;
            const voicing = place(open, on, rootPc, offsets);
            if (voicing) found.push(voicing);
        }
    }
    return found;
}

/** The fewest strings a searched voicing sounds. */
const MIN_SOUNDING = 4;

/** How much more effort than the easiest a searched voicing may take. */
const MAX_EXTRA_EFFORT = 6;

/** How much easier a voicing must be than one it's part of to be listed too. */
const WORTH_MUTING = 1;

/**
 * The voicings of a chord a hand can hold within CHD-3.9's limits with an inversion's note in the bass, on any tuning,
 * easiest first; those much harder than the easiest are left out, and wide ones (`isWide`) unless there are no others. One that's another with a string or more muted is too,
 * unless it's easier, as open G's `x00000` is than its `500000`.
 */
export function searchVoicings(
    strings: readonly NoteName[],
    root: NoteName,
    type: ChordType,
    inversion: InversionNumber
): Found[] {
    const tones = tonesBySemitone(type);
    const rootPc = notePitchClass(root);
    const open = openStrings(strings);
    const inChord = (i: number, fret: number) => tones.has(pitchClass((open[i] ?? 0) + fret - rootPc));
    const inversionOf = inversionReader(strings, root, type);
    const found: Found[] = [];

    // Each voicing is looked for once, from its own lowest fret; 0 is every string open or muted.
    for (let start = 0; start <= LAST_START; start++) {
        const options = open.map((_, i) => {
            const frets: number[] = inChord(i, 0) ? [0] : [];
            for (let fret = start; start > 0 && fret < start + MAX_SPAN_WITH_OPEN; fret++) {
                if (inChord(i, fret)) frets.push(fret);
            }
            return frets;
        });
        const frets: (number | null)[] = open.map(() => null);
        // Goes on from string `i`, giving up as soon as too many strings are muted for a voicing to come of it.
        // `gap` is how many strings are muted since the last that sounds, and `inner` how many before it.
        const extend = (i: number, sounding: number, gap: number, inner: number) => {
            if (i === frets.length) {
                if (sounding < MIN_SOUNDING || (start > 0 && !frets.includes(start))) return;
                if (inversionOf(frets) !== inversion) return;
                const voicing = playable([...frets]);
                if (voicing) found.push(voicing);
                return;
            }
            if (sounding + frets.length - i < MIN_SOUNDING) return;
            frets[i] = null;
            extend(i + 1, sounding, sounding > 0 ? gap + 1 : 0, inner);
            if (inner + gap <= MAX_INNER_MUTES) {
                for (const fret of options[i] ?? []) {
                    frets[i] = fret;
                    extend(i + 1, sounding + 1, 0, inner + gap);
                }
            }
            frets[i] = null;
        };
        extend(0, 0, 0, 0);
    }

    const reachable = found.filter(({ frets }) => !isWide(frets));
    const ranked = (reachable.length > 0 ? reachable : found)
        .map(voicing => ({ voicing, effort: effort(voicing, missingTones(open, tones, rootPc, voicing.frets)) }))
        .sort((a, b) => a.effort - b.effort);
    const limit = (ranked[0]?.effort ?? 0) + MAX_EXTRA_EFFORT;
    const wholes = ranked.filter(({ effort }) => effort <= limit + WORTH_MUTING);
    return wholes
        .filter(
            ({ voicing, effort }) =>
                effort <= limit &&
                !wholes.some(
                    whole => whole.effort - effort <= WORTH_MUTING && isPartOf(voicing.frets, whole.voicing.frets)
                )
        )
        .map(({ voicing }) => voicing);
}

/** How many of a chord's notes some frets leave out. */
function missingTones(
    open: readonly number[],
    tones: ReadonlyMap<number, IntervalCode>,
    rootPc: number,
    frets: VoicingFrets
): number {
    const played = frets.flatMap((fret, i) => (fret === null ? [] : [pitchClass((open[i] ?? 0) + fret - rootPc)]));
    return tones.size - new Set(played).size;
}

/** How hard a voicing of a chord is to play, less being easier; `Infinity` past CHD-3.9's limits. */
export function voicingEffort(
    strings: readonly NoteName[],
    root: NoteName,
    type: ChordType,
    frets: VoicingFrets
): number {
    const held = playable(frets);
    if (held === undefined) return Infinity;
    return effort(held, missingTones(openStrings(strings), tonesBySemitone(type), notePitchClass(root), frets));
}

/** Whether some frets are another voicing's with one string or more muted. */
function isPartOf(frets: VoicingFrets, whole: VoicingFrets): boolean {
    return frets.every((fret, i) => fret === null || fret === whole[i]) && frets.some((fret, i) => fret !== whole[i]);
}

/**
 * How hard a voicing is to play and how thin it sounds, for choosing which to offer; less is better. `missing` is how
 * many of the chord's notes it leaves out.
 */
function effort({ frets, barres, fingers }: Found, missing: number): number {
    const { from, to } = fretSpan(frets);
    const muted = frets.filter(fret => fret === null).length;
    return (
        fingers +
        barres.length +
        muted +
        innerMutes(frets) * 2 +
        Math.max(to - from - 2, 0) * 2 +
        // Open strings under a hand up the neck, away from the notes it plays.
        (frets.includes(0) ? Math.max(to - 4, 0) : 0) +
        from / 4 +
        missing
    );
}
