// Writes fretkit's curated guitar voicings (CHD-3.11) from chords-db: `node app/scripts/import-chords-db.ts
// <guitar.json> <commit>` from the repository root. guitar.json is lib/guitar.json from
// https://github.com/tombatossals/chords-db (MIT; its licence is beside the data), at the commit named, which is
// recorded in the file. The result is committed; rerun it only to take a newer chords-db or change what's below.
//
// chords-db names chords its own way, and some of its voicings have notes the chord hasn't, a fingering no hand could
// play, or the 5th under the root of a shape usually played without it. This keeps what sounds like the chord as
// fretkit spells it, corrects fingerings (FINGERINGS, oneBarre), adds each shape without its low 5th, marks the common
// and CAGED shapes in common-voicings.ts and adds those missing, and keeps at most MAX_VOICINGS for each chord and bass
// note, the common ones and then the CAGED ones before the rest. Those it changes or adds are marked.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { runnerImport } from 'vite';
import {
    CAGED_SHAPES,
    MOVABLE_INVERSIONS,
    MOVABLE_SHAPES,
    OPEN_CAGED_SHAPES,
    OPEN_CHORDS,
    OPEN_INVERSIONS,
    OTHER_SHAPES
} from './common-voicings.ts';

type Fretkit = typeof import('@fretdex/fretkit');

interface Position {
    /** From baseFret, 1 being baseFret itself; 0 is open and -1 muted. */
    readonly frets: readonly number[];
    readonly fingers: readonly number[];
    readonly baseFret: number;
}

interface ChordsDb {
    readonly chords: Readonly<Record<string, readonly { suffix: string; positions: readonly Position[] }[]>>;
}

/** What the data marks a shape as: one of the common ones, or another of the five CAGED shapes (CHD-3.13). */
type Mark = 'common' | 'caged';

interface Entry {
    readonly frets: readonly (number | null)[];
    readonly fingers: readonly number[];
    readonly source: 'chords-db' | 'changed' | 'added';
}

const MAX_VOICINGS = 6;
/** The highest fret a movable shape is added at. From the 12th up it's the open position's again. */
const HIGHEST_START = 11;
const MAX_INNER_MUTES = 1;
/** The fewest strings left sounding when the low 5th is muted. */
const MIN_SOUNDING = 4;

/**
 * chords-db's suffix for each quality it has. Its `11` has a major 3rd, and its `alt` no 7th, so neither is the chord
 * fretkit means (CHD-2.6); it has no `m13`, `7#11` or `7b13`.
 */
const SUFFIXES: Readonly<Record<string, string>> = {
    major: 'major',
    m: 'minor',
    dim: 'dim',
    aug: 'aug',
    '6': '6',
    m6: 'm6',
    '7': '7',
    maj7: 'maj7',
    m7: 'm7',
    mmaj7: 'mmaj7',
    m7b5: 'm7b5',
    dim7: 'dim7',
    '7sus4': '7sus4',
    '9': '9',
    maj9: 'maj9',
    m9: 'm9',
    m11: 'm11',
    '13': '13',
    maj13: 'maj13',
    sus2: 'sus2',
    sus4: 'sus4',
    add9: 'add9',
    madd9: 'madd9',
    '6-9': '69',
    '7b9': '7b9',
    '7s9': '7#9',
    '7b5': '7b5',
    '7s5': 'aug7'
};

/** The suffixes of its slash chords, which give the major and minor triads their inversions. */
const SLASHES: Readonly<Record<string, RegExp>> = { major: /^\/[A-G]/, m: /^m\/[A-G]/ };

const ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

/** Fingerings put right, by the frets as `voicingSlug` writes them. */
const FINGERINGS: Readonly<Record<string, string>> = {
    '12-14-14-x-12-14': '123014',
    '322232': '211131',
    '68x786': '130241',
    '96689x': '311240',
    '9x6679': '301124',
    x25243: '014132',
    '9-11-9-9-9-9': '131111',
    '11-13-11-11-11-11': '131111',
    x31013: '031024',
    x32233: '021134',
    x41311: '041311',
    'x-10-8-x-8-9': '031012',
    'x-11-9-11-11-9': '021341',
    'x-7-10-9-9-x': '014230'
};

/** Voicings left out by hand: Em7 as a thin `0x000x`, which would come before the open chord everyone plays. */
const LEFT_OUT = new Set(['0x000x']);

const [file, commit] = process.argv.slice(2);
if (file === undefined || commit === undefined) throw new Error('Give the path to guitar.json and its commit');

const packageDir = path.resolve(import.meta.dirname, '../../packages/fretkit');
const { module: fretkit } = await runnerImport<Fretkit>(path.join(packageDir, 'src/index.ts'));
const { TUNINGS, chordType, parseVoicing, voicingInversion, voicingSlug } = fretkit;
const strings = TUNINGS.guitar[0]?.strings ?? [];
const db = JSON.parse(await readFile(file, 'utf8')) as ChordsDb;

const dropped = { notes: 0, mutes: 0, fingers: [] as string[], extra: 0 };
const chords: Record<string, Record<string, string[]>> = {};
for (const [id, suffix] of Object.entries(SUFFIXES)) {
    const type = chordType(id);
    if (type === undefined) throw new Error(`No quality ${id}`);
    const byRoot: Record<string, string[]> = {};
    chords[id] = byRoot;
    for (const root of ROOTS) {
        const listed = db.chords[root.replace('#', 'sharp')] ?? [];
        const positions = [
            ...listed.filter(chord => chord.suffix === suffix),
            ...listed.filter(chord => SLASHES[id]?.test(chord.suffix))
        ].flatMap(chord => chord.positions);
        const kept = new Map<string, Entry>();
        const withoutFifth = new Map<string, Entry>();
        for (const position of positions) {
            const entry = read(position);
            const inversion = voicingInversion(strings, root, type, entry.frets);
            if (inversion === undefined) {
                dropped.notes++;
                continue;
            }
            if (innerMutes(entry.frets) > MAX_INNER_MUTES) {
                dropped.mutes++;
                continue;
            }
            const slug = voicingSlug(entry.frets);
            if (LEFT_OUT.has(slug)) continue;
            if (!canFinger(entry)) {
                dropped.fingers.push(`${root}${type.symbol} ${slug} ${entry.fingers.join('')}`);
                continue;
            }
            if (!kept.has(slug)) kept.set(slug, entry);
            const muted = muteLowest(entry);
            if (
                inversion !== 0 &&
                muted.frets.filter(fret => fret !== null).length >= MIN_SOUNDING &&
                voicingInversion(strings, root, type, muted.frets) === 0
            )
                withoutFifth.set(voicingSlug(muted.frets), muted);
        }
        // Not where it's only part of a root position shape that's listed already, as xx2100 is of an open E.
        for (const [slug, entry] of withoutFifth) {
            const whole = [...kept.values()].some(
                other => isPartOf(entry, other) && voicingInversion(strings, root, type, other.frets) === 0
            );
            if (!whole) kept.set(slug, entry);
        }

        const marked = new Map<string, Mark>();
        for (const { shape, mark } of handPicked(id, root)) {
            const [slug = '', fingering = ''] = shape.split(' ');
            const frets = parseVoicing(slug, strings.length) ?? [];
            const entry: Entry = { frets, fingers: [...fingering].map(Number), source: 'added' };
            const inversion = voicingInversion(strings, root, type, frets);
            if (inversion === undefined || !canFinger(entry))
                throw new Error(`${shape} isn't a ${root}${type.symbol} a hand can play`);
            const isPart = [...kept.values()].some(
                other => isPartOf(entry, other) && voicingInversion(strings, root, type, other.frets) === inversion
            );
            if (mark === undefined && isPart) continue;
            if (!kept.has(slug)) kept.set(slug, entry);
            if (mark !== undefined) marked.set(slug, mark);
        }
        const rank = (slug: string) => ['common', 'caged', undefined].indexOf(marked.get(slug));
        const ordered = [...kept].sort(([a], [b]) => rank(a) - rank(b));

        const perBass = new Map<number, number>();
        byRoot[root] = ordered.flatMap(([slug, { frets, fingers, source }]) => {
            const inversion = voicingInversion(strings, root, type, frets) ?? 0;
            const count = (perBass.get(inversion) ?? 0) + 1;
            perBass.set(inversion, count);
            if (count > MAX_VOICINGS) {
                dropped.extra++;
                return [];
            }
            const marks = [marked.get(slug) ?? '', source === 'chords-db' ? '' : source];
            return [slug, fingers.join(''), ...marks].filter(mark => mark !== '').join(' ');
        });
    }
}

const source = `https://github.com/tombatossals/chords-db/blob/${commit}/lib/guitar.json`;
await writeFile(path.join(packageDir, 'src/data/voicings.json'), write(source, chords));
console.log(
    `Left out: ${dropped.notes} for their notes, ${dropped.mutes} for their mutes, ${dropped.extra} past the limit`
);
console.log(`and ${dropped.fingers.length} for a fingering no hand could play:\n${dropped.fingers.join('\n')}`);

/** A position's frets counted from the nut, and its fingering, put right where FINGERINGS has it. */
function read({ frets: written, fingers, baseFret }: Position): Entry {
    const frets = written.map(fret => (fret < 0 ? null : fret === 0 ? 0 : fret + baseFret - 1));
    // It writes a muted string's finger as 0 or, here and there, -1.
    const given = fingers.map(finger => Math.max(finger, 0));
    const corrected = FINGERINGS[voicingSlug(frets)];
    const right = corrected === undefined ? oneBarre(frets, given) : [...corrected].map(Number);
    return { frets, fingers: right, source: right.some((finger, i) => finger !== given[i]) ? 'changed' : 'chords-db' };
}

/**
 * A fingering whose barre covers three or more neighbouring strings at one fret, where chords-db has another finger on
 * one of them: C9's `x32333` is 2 1 3 3 3, not 2 1 3 3 4.
 */
function oneBarre(frets: Entry['frets'], given: readonly number[]): number[] {
    const fingers = [...given];
    for (let start = 0; start < frets.length; start++) {
        if (!fingers[start]) continue;
        let end = start + 1;
        while (end < frets.length && frets[end] === frets[start]) end++;
        const run = fingers.slice(start, end);
        const different = new Set(run).size;
        if (run.length >= 3 && different > 1 && different < run.length) fingers.fill(Math.min(...run), start, end);
        start = end - 1;
    }
    return fingers;
}

/** The shapes chosen by hand for a chord on a root, the movable ones moved to it. */
function handPicked(id: string, root: (typeof ROOTS)[number]): { shape: string; mark?: Mark }[] {
    const type = chordType(id);
    if (type === undefined) throw new Error(`No quality ${id}`);
    const moved = (shapes: readonly string[], inverted = false) =>
        shapes.flatMap(shape => {
            const [slug = '', fingering = ''] = shape.split(' ');
            const frets = parseVoicing(slug, strings.length) ?? [];
            for (let up = 0; up < HIGHEST_START; up++) {
                const at = frets.map(fret => (fret === null ? null : fret + up));
                const inversion = voicingInversion(strings, root, type, at);
                if (inversion !== undefined && inversion > 0 === inverted) return `${voicingSlug(at)} ${fingering}`;
            }
            return [];
        });
    return [
        ...[
            ...(OPEN_CHORDS[id]?.[root] ?? []),
            ...moved(MOVABLE_SHAPES[id] ?? []),
            ...(OPEN_INVERSIONS[id]?.[root] ?? []),
            ...moved(MOVABLE_INVERSIONS[id] ?? [], true)
        ].map(shape => ({
            shape,
            mark: 'common' as const
        })),
        ...[...(OPEN_CAGED_SHAPES[id]?.[root] ?? []), ...moved(CAGED_SHAPES[id] ?? [])].map(shape => ({
            shape,
            mark: 'caged' as const
        })),
        ...moved(OTHER_SHAPES[id] ?? []).map(shape => ({ shape }))
    ];
}

/** An entry with its lowest string muted. */
function muteLowest({ frets, fingers }: Entry): Entry {
    const lowest = frets.findIndex(fret => fret !== null);
    return {
        frets: frets.map((fret, i) => (i === lowest ? null : fret)),
        fingers: fingers.map((finger, i) => (i === lowest ? 0 : finger)),
        source: 'changed'
    };
}

/** Whether an entry's frets are all another's, which may have more. */
function isPartOf(entry: Entry, other: Entry): boolean {
    return entry.frets.every((fret, i) => fret === null || fret === other.frets[i]);
}

function innerMutes(frets: Entry['frets']): number {
    const first = frets.findIndex(fret => fret !== null);
    const last = frets.findLastIndex(fret => fret !== null);
    return frets.slice(first, last).filter(fret => fret === null).length;
}

/**
 * Whether a fingering can be played: a finger on every fretted string and no other, each at one fret, no finger at a
 * higher fret than one after it, and nothing under a barre lower than it.
 */
function canFinger({ frets, fingers }: Entry): boolean {
    const held = new Map<number, number>();
    for (const [i, fret] of frets.entries()) {
        const finger = fingers[i] ?? 0;
        if (finger > 0 !== (fret !== null && fret > 0)) return false;
        if (finger === 0 || fret === null) continue;
        if ((held.get(finger) ?? fret) !== fret) return false;
        held.set(finger, fret);
    }
    const byFinger = [...held].sort(([a], [b]) => a - b).map(([, fret]) => fret);
    if (byFinger.some((fret, i) => fret < (byFinger[i - 1] ?? 0))) return false;
    return [...held].every(([finger, at]) =>
        frets.slice(fingers.indexOf(finger), fingers.lastIndexOf(finger) + 1).every(fret => fret === null || fret >= at)
    );
}

/** The file as JSON with a line for each chord, so a change shows as the chords it changes. */
function write(source: string, chords: Record<string, Record<string, string[]>>): string {
    const qualities = Object.entries(chords).map(([id, byRoot]) => {
        const roots = Object.entries(byRoot).map(
            ([root, voicings]) =>
                `            ${JSON.stringify(root)}: [${voicings.map(v => JSON.stringify(v)).join(', ')}]`
        );
        return `        ${JSON.stringify(id)}: {\n${roots.join(',\n')}\n        }`;
    });
    return `{\n    "source": ${JSON.stringify(source)},\n    "chords": {\n${qualities.join(',\n')}\n    }\n}\n`;
}
