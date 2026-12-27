import {
    MAX_STRINGS,
    MIN_STRINGS,
    STRING_SETS,
    chordType,
    noteAlteration,
    noteLabel,
    notePitchName,
    noteSlug,
    parseNote,
    parseVoicing,
    scaleType,
    voicingSlug,
    type ChordType,
    type InversionNumber,
    type NoteName,
    type ScaleType,
    type StringSet
} from '@fretdex/fretkit';
import { chordName } from '#lib/chords/names.ts';
import { KEY_MODES, type Labels, type PickedKey, type Settings } from '#lib/settings/settings.ts';
import { readOverride, writeOverride, type ContextOverride, type QueryParams } from './context';

/** A module's list, so far. */
export type ListPath = '/chords' | '/scales' | '/modes';

/** A screen a back control can fall back to: Home, a module's list, or About, from Credits and licences. */
export type ScreenPath = '/' | ListPath | '/about';

/** Identify's path (CHD-6): a tool, though it's among the chords' URLs. */
export const IDENTIFY_PATH = '/chords/identify';

/** A module or tool in the menu and Home's grid (APP-1.1), with its path, a module's being its list, once it's built. */
export interface ModuleEntry {
    readonly name: string;
    /** Absent for one a later milestone builds. */
    readonly path?: ListPath | typeof IDENTIFY_PATH;
}

/** The five modules (APP-1.1), in the menu's and the grid's order. */
export const MODULES: readonly ModuleEntry[] = [
    { name: 'Chords', path: '/chords' },
    { name: 'Scales', path: '/scales' },
    { name: 'Modes', path: '/modes' },
    { name: 'Keys' },
    { name: 'Progressions' }
];

/** The tools (APP-1.1): Identify, then the tuner and metronome after version 1. */
export const TOOLS: readonly ModuleEntry[] = [
    { name: 'Identify', path: IDENTIFY_PATH },
    { name: 'Tuner' },
    { name: 'Metronome' }
];

/**
 * What a card's path names (APP-3.1): a chord card, a scale card, the Modes overview of a major key (MODE-1), or
 * Identify, whose shape is all in its options (CHD-6.4).
 */
export type Card =
    | { readonly kind: 'chord'; readonly root: NoteName; readonly chord: ChordType }
    | { readonly kind: 'scale'; readonly root: NoteName; readonly scale: ScaleType }
    | { readonly kind: 'modes'; readonly root: NoteName }
    | { readonly kind: 'identify' };

export type CardKind = Card['kind'];

/** A chord card. With a capo its root is the shape's, whatever it sounds (CTX-3.2). */
export type ChordCardRef = Extract<Card, { readonly kind: 'chord' }>;

/** A scale card, the modes' included. */
export type ScaleCardRef = Extract<Card, { readonly kind: 'scale' }>;

/** Each card's route, as SvelteKit names it. */
export const CARD_ROUTES: Readonly<Record<string, CardKind>> = {
    '/chords/[root]/[quality]': 'chord',
    '/chords/identify': 'identify',
    '/scales/[root]/[scale]': 'scale',
    '/modes/[root]': 'modes'
};

/**
 * A root or note as a path writes it (THY-1.3, APP-3.4): a note without an octave, sharps as `s`, `#` or `♯` (so
 * `%23` reads), double sharps and flats too, the letter in either case. Any spelling is read, as THY-2.5 asks of a
 * link: `Fs`, `Gb`, `Ess`.
 */
export function readRoot(slug: string): NoteName | undefined {
    const note = parseNote(slug);
    return note !== undefined && notePitchName(note) === note ? note : undefined;
}

/** A chord card (CHD-2), its quality by its id: `/chords/A/m7b5` is Am7♭5. */
export function readChordCard(root: string, quality: string): ChordCardRef | undefined {
    const note = readRoot(root);
    const chord = chordType(quality);
    if (note === undefined || chord === undefined) return undefined;
    return { kind: 'chord', root: note, chord };
}

/** A scale card, the modes' included (SCL-1.1): `/scales/G/dorian` is G Dorian. */
export function readScaleCard(root: string, scale: string): ScaleCardRef | undefined {
    const note = readRoot(root);
    const type = scaleType(scale);
    if (note === undefined || type === undefined) return undefined;
    return { kind: 'scale', root: note, scale: type };
}

/**
 * The Modes overview of a major key (MODE-1.10): `/modes/Db` shows the modes of D♭ major. A key with a double sharp
 * or flat isn't read, as some of its modes' roots would need a triple one, which no card can open.
 */
export function readModesCard(root: string): Extract<Card, { readonly kind: 'modes' }> | undefined {
    const note = readRoot(root);
    return note === undefined || Math.abs(noteAlteration(note)) > 1 ? undefined : { kind: 'modes', root: note };
}

/** The card a path names, read as its route reads it (`/chords/A/m7`, `/scales/Fs/dorian`, `/modes/Db`), or `undefined`. */
export function readCardPath(pathname: string): Card | undefined {
    if (pathname === IDENTIFY_PATH) return { kind: 'identify' };
    const [first, ...rest] = pathname.split('/').slice(1).map(decodeSegment);
    if (first === 'chords' && rest.length === 2) return readChordCard(rest[0] ?? '', rest[1] ?? '');
    if (first === 'scales' && rest.length === 2) return readScaleCard(rest[0] ?? '', rest[1] ?? '');
    if (first === 'modes' && rest.length === 1) return readModesCard(rest[0] ?? '');
    return undefined;
}

function decodeSegment(segment: string): string {
    try {
        return decodeURIComponent(segment);
    } catch {
        return segment;
    }
}

/** A card's path, as the app writes it (APP-3.4): `/scales/Fs/major`, `/scales/Fs/dorian`, `/modes/Fs`. */
export function cardPath(card: Card): string {
    switch (card.kind) {
        case 'chord':
            return `/chords/${noteSlug(card.root)}/${card.chord.id}`;
        case 'scale':
            return `/scales/${noteSlug(card.root)}/${card.scale.id}`;
        case 'modes':
            return `/modes/${noteSlug(card.root)}`;
        case 'identify':
            return IDENTIFY_PATH;
    }
}

/**
 * Where a card's back control goes when there's nothing to go back to (APP-1.3): a card's module list, or Home for
 * the Modes overview, which is its module's screen on another root, and for Identify, a tool.
 */
export function cardModule(kind: CardKind): ScreenPath {
    switch (kind) {
        case 'chord':
            return '/chords';
        case 'scale':
            return '/scales';
        case 'modes':
        case 'identify':
            return '/';
    }
}

/** The list for a path the app can't read, from its first segment, for Not found's link (APP-3.5). */
export function moduleOfPath(pathname: string): ModuleEntry | undefined {
    const first = '/' + (pathname.split('/')[1] ?? '');
    return MODULES.find(module => module.path === first);
}

/** Mode names are proper nouns, so they keep their capital in a card's name: "G Dorian", "G harmonic minor". */
const PROPER = /^(Lydian|Ionian|Mixolydian|Dorian|Aeolian|Phrygian|Locrian)\b/u;

function lowerName(name: string): string {
    return PROPER.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1);
}

/** A card's name, as its heading and title show it (APP-3.6): "Am7♭5", "G major", "D Dorian", "Modes of C major". */
export function cardTitle(card: Card): string {
    switch (card.kind) {
        case 'chord':
            return chordName(card.root, card.chord);
        case 'scale':
            return `${noteLabel(card.root)} ${lowerName(card.scale.name)}`;
        case 'modes':
            return `Modes of ${noteLabel(card.root)} major`;
        case 'identify':
            return 'Identify';
    }
}

/** A page's `<title>` (APP-3.6): "D Dorian · Fretdex". */
export function pageTitle(name: string): string {
    return `${name} · Fretdex`;
}

/** How a card is shown, from its URL's query (APP-3.1). Absent options take their defaults. */
export interface ViewOptions {
    /** A CAGED position, 1–5 for the C, A, G, E and D shapes, or a pentatonic box, 1–5 (SCL-3.1, SCL-3.3). */
    readonly pos?: number;
    /** A 3-notes-per-string pattern, 1–7, by the degree it starts on (SCL-3.2); never with `pos`. */
    readonly nps?: number;
    /** A one-octave bass box, 1–2 up the neck (SCL-4.1); never with another position. */
    readonly oct1?: number;
    /** A two-octave bass box, 1–2 up the neck (SCL-4.1); never with another position. */
    readonly oct2?: number;
    /** A chord's inversion (CHD-5.1); absent for root position. */
    readonly inv?: Exclude<InversionNumber, 0>;
    /** A chord's voicing, its frets as `voicingSlug` writes them (CHD-3.2). */
    readonly v?: string;
    /** The three strings a triad's neck shows its shapes on (CHD-7.1); absent for every string. */
    readonly set?: StringSet;
    /** The shape Identify names, its frets written as `v`'s are (CHD-6.4); absent with every string muted. */
    readonly f?: string;
    /** The key a chord was opened from, as `writeKey` writes it, for its numeral and the scale behind it (CHD-2.3, CHD-2.5). */
    readonly key?: string;
    /** The labels setting for this card alone (CTX-2.4). A chord card has no scale degrees (DIAG-2.4). */
    readonly labels?: Labels;
    /** The degrees highlighted, the rest dimmed (SCL-2.3): their numbers from the root in order, `135`. */
    readonly deg?: string;
}

/** The options each card takes, in the order its URL writes them. */
const CARD_OPTIONS: Readonly<Record<CardKind, readonly (keyof ViewOptions)[]>> = {
    chord: ['inv', 'v', 'set', 'key', 'labels'],
    scale: ['pos', 'nps', 'oct1', 'oct2', 'deg', 'labels'],
    modes: ['labels'],
    identify: ['f']
};

/** The options that choose a position, of which a card shows one at most, in the order the first present wins. */
export const POSITION_OPTIONS = ['pos', 'nps', 'oct1', 'oct2'] as const;

const LABELS: readonly Labels[] = ['notes', 'intervals', 'degrees', 'none'];
const INVERSIONS = [1, 2, 3] as const;

/** A key as a URL writes it (`key`): its root and mode, `C-major`, `Fs-dorian`. */
export function writeKey(key: PickedKey): string {
    return `${noteSlug(key.root)}-${key.mode}`;
}

/** Reads a key as `writeKey` writes it, or gives `undefined`. */
export function readKey(text: string | null | undefined): PickedKey | undefined {
    const [, root = '', id] = /^([^-]+)-([a-z]+)$/u.exec(text ?? '') ?? [];
    const note = readRoot(root);
    const mode = KEY_MODES.find(candidate => candidate.id === id);
    return note === undefined || mode === undefined ? undefined : { root: note, mode: mode.id };
}

/**
 * A voicing's frets rewritten as the app writes them, or `undefined` if they can't be any: on more or fewer strings
 * than a tuning has, or all muted. Whether they suit the tuning and the chord is for the card to say, as the same URL
 * can open in another tuning.
 */
function tidyVoicing(text: string | null): string | undefined {
    if (text === null) return undefined;
    const frets = parseVoicing(text, text.includes('-') ? text.split('-').length : text.length);
    if (!frets || frets.length < MIN_STRINGS || frets.length > MAX_STRINGS) return undefined;
    return frets.every(fret => fret === null) ? undefined : voicingSlug(frets);
}

/**
 * Reads a card's options from its query, ignoring any the card doesn't take or can't read: `pos`, `nps`, `oct1` and
 * `oct2` are whole numbers in range, and with more than one, the first of them wins.
 */
export function readViewOptions(kind: CardKind, params: QueryParams): ViewOptions {
    const takes = CARD_OPTIONS[kind];
    const whole = (name: (typeof POSITION_OPTIONS)[number], max: number) => {
        const text = params.get(name);
        if (!takes.includes(name) || text === null || !/^\d$/u.test(text)) return undefined;
        const value = Number(text);
        return value >= 1 && value <= max ? value : undefined;
    };
    const pos = whole('pos', 5);
    const nps = pos === undefined ? whole('nps', 7) : undefined;
    const oct1 = pos === undefined && nps === undefined ? whole('oct1', 2) : undefined;
    const oct2 = pos === undefined && nps === undefined && oct1 === undefined ? whole('oct2', 2) : undefined;
    const inv = takes.includes('inv') ? INVERSIONS.find(number => String(number) === params.get('inv')) : undefined;
    const v = takes.includes('v') ? tidyVoicing(params.get('v')) : undefined;
    const set = takes.includes('set') ? STRING_SETS.find(number => String(number) === params.get('set')) : undefined;
    const f = takes.includes('f') ? tidyVoicing(params.get('f')) : undefined;
    const key = takes.includes('key') ? readKey(params.get('key')) : undefined;
    const labels = takes.includes('labels')
        ? LABELS.find(label => label === params.get('labels') && !(kind === 'chord' && label === 'degrees'))
        : undefined;
    const deg = takes.includes('deg') ? readDegrees(params.get('deg')) : undefined;
    return {
        ...(pos === undefined ? {} : { pos }),
        ...(nps === undefined ? {} : { nps }),
        ...(oct1 === undefined ? {} : { oct1 }),
        ...(oct2 === undefined ? {} : { oct2 }),
        ...(deg === undefined ? {} : { deg }),
        ...(inv === undefined ? {} : { inv }),
        ...(v === undefined ? {} : { v }),
        ...(set === undefined ? {} : { set }),
        ...(f === undefined ? {} : { f }),
        ...(key === undefined ? {} : { key: writeKey(key) }),
        ...(labels === undefined ? {} : { labels })
    };
}

/**
 * Highlighted degrees as a URL writes them (SCL-2.3): each a digit from 1 to 8, at most once, in order. `undefined`
 * for anything else, so a bad `deg` leaves the URL. A card ignores degrees its scale doesn't have.
 */
function readDegrees(text: string | null): string | undefined {
    if (text === null || !/^[1-8]{1,8}$/u.test(text)) return undefined;
    const digits = [...text];
    return digits.every((digit, i) => i === 0 || digit > (digits[i - 1] ?? '')) ? text : undefined;
}

/** Degrees chosen on a card as `deg` writes them, or `undefined` for none (SCL-2.3). */
export function writeDegrees(degrees: Iterable<number>): string | undefined {
    const text = [...new Set(degrees)]
        .filter(degree => Number.isInteger(degree) && degree >= 1 && degree <= 8)
        .sort((a, b) => a - b)
        .join('');
    return text === '' ? undefined : text;
}

/** Degrees as `deg` writes them, read back into numbers. */
export function degreesOf(deg: string | undefined): number[] {
    return deg === undefined ? [] : [...deg].map(Number);
}

/** Each list's route, as SvelteKit names it, for the lists that take a filter. */
export const LIST_ROUTES: Readonly<Record<string, ListPath>> = {
    '/chords': '/chords',
    '/scales': '/scales'
};

/**
 * What a list is filtered to: the root its cards are on, or, on the Chords list, a key whose chords it shows
 * (CHD-1.3); at most one. With neither, the list takes the last key picked's root (SCL-1.2).
 */
export interface ListFilter {
    readonly root?: NoteName;
    readonly key?: PickedKey;
}

/**
 * A list's filter from its query (`/scales?root=Eb`, `/chords?key=A-minor`): a root is read as `readRoot` reads a
 * path's, and a key wins over a root. As with the Modes overview's (`readModesCard`), a key on a double sharp or flat
 * isn't read, as some of its chords would need a triple one.
 */
export function readListFilter(list: ListPath, params: QueryParams): ListFilter {
    const key = list === '/chords' ? readKey(params.get('key')) : undefined;
    if (key && Math.abs(noteAlteration(key.root)) <= 1) return { key };
    const text = list === '/modes' ? null : params.get('root');
    const root = text === null ? undefined : readRoot(text);
    return root === undefined ? {} : { root };
}

/** A list's query as the app writes it: its filter, then the override (APP-3.1, APP-3.3). */
export function writeListQuery(list: ListPath, { root, key }: ListFilter, override: ContextOverride): string {
    const params = new URLSearchParams();
    if (list === '/chords' && key) params.set('key', writeKey(key));
    else if (list !== '/modes' && root !== undefined) params.set('root', noteSlug(root));
    writeOverride(params, override);
    const query = params.toString();
    return query === '' ? '' : `?${query}`;
}

/** A query as the app writes it: the card's options in order, then the override (APP-3.3). Empty, or from `?`. */
export function writeQuery(kind: CardKind | undefined, options: ViewOptions, override: ContextOverride): string {
    const params = new URLSearchParams();
    for (const name of kind === undefined ? [] : CARD_OPTIONS[kind]) {
        const value = options[name];
        if (value !== undefined) params.set(name, String(value));
    }
    writeOverride(params, override);
    const query = params.toString();
    return query === '' ? '' : `?${query}`;
}

/**
 * A card's query with one option changed, or removed with `undefined`, written as the app writes it. Choosing a
 * position, pattern or bass box of either size clears the others, as a card shows one at most, and choosing an
 * inversion clears the voicing, which is another inversion's.
 */
export function withViewOption<K extends keyof ViewOptions>(
    kind: CardKind,
    params: QueryParams,
    settings: Settings,
    name: K,
    value: ViewOptions[K] | undefined
): string {
    const options: ViewOptions = { ...readViewOptions(kind, params), [name]: value };
    const { pos, nps, oct1, oct2, v, ...others } = options;
    const positions = { pos, nps, oct1, oct2 };
    // One at most: the one just chosen, else the first already there.
    const chosen =
        POSITION_OPTIONS.find(option => option === name && value !== undefined) ??
        POSITION_OPTIONS.find(option => positions[option] !== undefined);
    const position = chosen === undefined ? {} : { [chosen]: positions[chosen] };
    // `writeQuery` leaves out an option that's undefined.
    const voicing = v === undefined || name === 'inv' ? {} : { v };
    return writeQuery(kind, { ...others, ...voicing, ...position }, readOverride(params, settings));
}

/**
 * A URL's query as the app would write it: what it can read, in order, and nothing else, so a bad or unknown
 * option falls back to its default and leaves the URL. A list takes its filter (`list`), and any other screen only
 * the override.
 */
export function canonicalQuery(
    kind: CardKind | undefined,
    params: QueryParams,
    settings: Settings,
    list?: ListPath
): string {
    if (kind === undefined && list !== undefined) {
        return writeListQuery(list, readListFilter(list, params), readOverride(params, settings));
    }
    const options = kind === undefined ? {} : readViewOptions(kind, params);
    return writeQuery(kind, options, readOverride(params, settings));
}
