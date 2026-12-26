import {
    noteLabel,
    readShape,
    scalePositions,
    spellScale,
    voicingSlug,
    type FretRange,
    type FretboardCell,
    type MappedNote,
    type NoteName,
    type NoteSet,
    type Voicing,
    type VoicingFrets
} from '@fretdex/fretkit';
import { shapeCells, shapeFrets, shapeStart } from '#lib/chords/identify.ts';
import { chordName } from '#lib/chords/names.ts';
import { chosenPosition, positionLabel } from '#lib/scales/positions.ts';
import { keyLabel } from '#lib/settings/key.ts';
import { DEFAULT_SETTINGS, builtInTuning, type Settings } from '#lib/settings/settings.ts';
import { tuningName, type CustomTunings } from '#lib/settings/tunings.ts';
import type { RecordFormat } from '#lib/storage/record.ts';
import {
    overrides,
    readOverride,
    viewContext,
    type ContextOverride,
    type QueryParams,
    type ViewContext
} from '#lib/url/context.ts';
import {
    cardPath,
    cardTitle,
    readCardPath,
    readListFilter,
    readViewOptions,
    LIST_ROUTES,
    MODULES,
    writeListQuery,
    writeQuery,
    type Card,
    type ChordCardRef,
    type ListFilter,
    type ListPath,
    type ViewOptions
} from '#lib/url/routes.ts';

/**
 * Pins (PIN-1, PIN-2): each a view's URL and a label, kept in the board's order. A pin's URL is a path and query as
 * the app writes them (`/scales/G/dorian?pos=2&inst=bass`), so it opens exactly as pinned (APP-3.1).
 */
export interface Pin {
    /** Stays the same through renames and moves. */
    readonly id: string;
    readonly url: string;
    readonly label: string;
    /** The id of the group it's in (PIN-1.3); without one, it's ungrouped. */
    readonly group?: string;
}

/** A heading on the board that pins are grouped under (PIN-2.4). */
export interface PinGroup {
    /** Stays the same through renames and moves. */
    readonly id: string;
    /** Unique on the board, ignoring case, so an import can match groups by name (PIN-5.2). */
    readonly name: string;
}

/**
 * The home board: its groups in order, and its pins in the order the board shows them, the ungrouped ones first and
 * then each group's in turn (PIN-2.1). `readPinBoard` keeps them so, so the board's order is the pins' order.
 */
export interface PinBoard {
    readonly pins: readonly Pin[];
    readonly groups: readonly PinGroup[];
}

export const NO_PINS: PinBoard = { pins: [], groups: [] };

/** The longest label a pin can have. */
export const MAX_PIN_LABEL = 60;

/** The longest name a group can have. */
export const MAX_GROUP_NAME = 40;

/** The longest URL a pin keeps; the app's own are far shorter. */
const MAX_PIN_URL = 2000;

/**
 * Reads a stored board, keeping each group with an id and a name no group before it has, and each pin with an id, a
 * label and a URL on this site, dropping the rest. A pin whose group isn't there is ungrouped. A pin whose URL this
 * version can't read is kept, as a newer version may have written it; its tile shows its label.
 */
export function readPinBoard(data: unknown): PinBoard {
    const record = typeof data === 'object' && data !== null ? (data as { pins?: unknown; groups?: unknown }) : {};
    const groups: PinGroup[] = [];
    for (const item of Array.isArray(record.groups) ? (record.groups as unknown[]) : []) {
        const group = readGroup(item);
        if (group && !groups.some(other => other.id === group.id || sameName(other.name, group.name))) {
            groups.push(group);
        }
    }
    const pins: Pin[] = [];
    for (const item of Array.isArray(record.pins) ? (record.pins as unknown[]) : []) {
        const pin = readPin(item, groups);
        if (pin && !pins.some(other => other.id === pin.id)) pins.push(pin);
    }
    return { pins: inBoardOrder(pins, groups), groups };
}

/** The pins record (PIN-6.1). Version 2 added groups (PIN-2.4). */
export const PINS_FORMAT: RecordFormat<PinBoard> = {
    key: 'pins',
    version: 2,
    migrations: {
        1: data => (typeof data === 'object' && data !== null ? { ...data, groups: [] } : data)
    },
    read: readPinBoard
};

function readGroup(value: unknown): PinGroup | undefined {
    if (typeof value !== 'object' || value === null) return undefined;
    const { id, name } = value as { id?: unknown; name?: unknown };
    if (typeof id !== 'string' || id === '' || typeof name !== 'string') return undefined;
    const trimmed = cleanGroupName(name);
    return trimmed === '' ? undefined : { id, name: trimmed };
}

function readPin(value: unknown, groups: readonly PinGroup[]): Pin | undefined {
    if (typeof value !== 'object' || value === null) return undefined;
    const { id, url, label, group } = value as { id?: unknown; url?: unknown; label?: unknown; group?: unknown };
    if (typeof id !== 'string' || id === '' || typeof url !== 'string' || typeof label !== 'string') return undefined;
    if (!isOwnPath(url)) return undefined;
    const trimmed = cleanLabel(label);
    if (trimmed === '') return undefined;
    return inGroup({ id, url, label: trimmed }, groups.find(other => other.id === group)?.id);
}

/** A pin in a group, or ungrouped with none. */
function inGroup(pin: Pin, group: string | undefined): Pin {
    const { id, url, label } = pin;
    return group === undefined ? { id, url, label } : { id, url, label, group };
}

/** The board's sections in order: the ungrouped pins (`undefined`), then each group's. */
function sections(groups: readonly PinGroup[]): (string | undefined)[] {
    return [undefined, ...groups.map(group => group.id)];
}

/** The pins in the board's order, each section's in the order given. */
function inBoardOrder(pins: readonly Pin[], groups: readonly PinGroup[]): Pin[] {
    return sections(groups).flatMap(section => pins.filter(pin => pin.group === section));
}

/** Whether two group names are the same, ignoring case. */
function sameName(a: string, b: string): boolean {
    return a.toLocaleLowerCase() === b.toLocaleLowerCase();
}

const ORIGIN = 'https://fretdex.invalid';

/**
 * Whether a URL is a path on this site: from `/`, and with no backslash or control character, which a browser reads
 * past (`/\evil.example` and `/<tab>/evil.example` open another site), so a stored or imported pin can't link away.
 */
function isOwnPath(url: string): boolean {
    // eslint-disable-next-line no-control-regex -- control characters are what it looks for
    if (url.length > MAX_PIN_URL || !url.startsWith('/') || /[\u0000-\u001f\u007f\\]/u.test(url)) return false;
    try {
        return new URL(url, ORIGIN).origin === ORIGIN;
    } catch {
        return false;
    }
}

/** A label as a pin keeps it: trimmed, and cut to `MAX_PIN_LABEL`. */
export function cleanLabel(label: string): string {
    return label.trim().slice(0, MAX_PIN_LABEL).trim();
}

/** A name as a group keeps it: trimmed, and cut to `MAX_GROUP_NAME`. */
export function cleanGroupName(name: string): string {
    return name.trim().slice(0, MAX_GROUP_NAME).trim();
}

/** A new id for a pin or a group, unique among the ones given. */
export function newId(taken: readonly { readonly id: string }[]): string {
    let id: string;
    do id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    while (taken.some(item => item.id === id));
    return id;
}

/** The group with this name, ignoring case. */
export function groupNamed(board: PinBoard, name: string): PinGroup | undefined {
    const cleaned = cleanGroupName(name);
    return board.groups.find(group => sameName(group.name, cleaned));
}

/**
 * Puts a pin in a group, or ungrouped (`undefined`), at this place among that section's other pins, or last when
 * the place is past the end (PIN-1.3, PIN-2.3). A pin or group that isn't there leaves the board as it was.
 */
export function placePin(board: PinBoard, id: string, group: string | undefined, index: number): PinBoard {
    const pin = board.pins.find(other => other.id === id);
    if (!pin || (group !== undefined && !board.groups.some(other => other.id === group))) return board;
    const others = board.pins.filter(other => other.id !== id);
    const section = others.filter(other => other.group === group);
    section.splice(Math.max(0, index), 0, inGroup(pin, group));
    const pins = sections(board.groups).flatMap(each =>
        each === group ? section : others.filter(other => other.group === each)
    );
    return { ...board, pins };
}

/** Moves a pin a place earlier (-1) or later (1) within its group (PIN-2.3); at either end it stays. */
export function movePin(board: PinBoard, id: string, by: -1 | 1): PinBoard {
    const pin = board.pins.find(other => other.id === id);
    if (!pin) return board;
    const section = board.pins.filter(other => other.group === pin.group);
    const to = section.indexOf(pin) + by;
    return to < 0 || to >= section.length ? board : placePin(board, id, pin.group, to);
}

/**
 * Adds a group at the end of the board, or takes the one of that name if there is one, and moves a pin into it,
 * last, if one is given (PIN-1.3, PIN-2.4). An empty name leaves the board as it was.
 */
export function addGroup(board: PinBoard, name: string, pin?: string): PinBoard {
    const cleaned = cleanGroupName(name);
    if (cleaned === '') return board;
    const existing = groupNamed(board, cleaned);
    const group = existing ?? { id: newId(board.groups), name: cleaned };
    const next = existing ? board : { ...board, groups: [...board.groups, group] };
    return pin === undefined ? next : placePin(next, pin, group.id, Infinity);
}

/** Renames a group (PIN-2.4); an empty name, or another group's, leaves it as it was. */
export function renameGroup(board: PinBoard, id: string, name: string): PinBoard {
    const cleaned = cleanGroupName(name);
    const taken = groupNamed(board, cleaned);
    if (cleaned === '' || (taken && taken.id !== id)) return board;
    return { ...board, groups: board.groups.map(group => (group.id === id ? { ...group, name: cleaned } : group)) };
}

/** Puts a group at this place among the others, its pins with it (PIN-2.3, PIN-2.4). */
export function placeGroup(board: PinBoard, id: string, index: number): PinBoard {
    const group = board.groups.find(other => other.id === id);
    if (!group) return board;
    const groups = board.groups.filter(other => other.id !== id);
    groups.splice(Math.max(0, index), 0, group);
    return { pins: inBoardOrder(board.pins, groups), groups };
}

/** Moves a group a place earlier (-1) or later (1); at either end it stays. */
export function moveGroup(board: PinBoard, id: string, by: -1 | 1): PinBoard {
    const to = board.groups.findIndex(group => group.id === id) + by;
    return to < 0 || to >= board.groups.length ? board : placeGroup(board, id, to);
}

/** Deletes a group with its pins, or moves them, in their order, to the end of the ungrouped ones (PIN-2.4). */
export function deleteGroup(board: PinBoard, id: string, pins: 'delete' | 'ungroup'): PinBoard {
    const groups = board.groups.filter(group => group.id !== id);
    const kept =
        pins === 'delete'
            ? board.pins.filter(pin => pin.group !== id)
            : board.pins.map(pin => (pin.group === id ? inGroup(pin, undefined) : pin));
    return { pins: inBoardOrder(kept, groups), groups };
}

/** A pin's path, without its query: what PIN-3.1 matches a list's items by. */
export function pinPath(url: string): string {
    const query = url.indexOf('?');
    return query === -1 ? url : url.slice(0, query);
}

/**
 * What a pin is of, whatever its options: a card's path, or a list's path and filter (`/chords?key=A-minor`). A card or
 * list with a pin of the same identity shows it's pinned (PIN-1.2). A shape in Identify is its whole URL, as each is a
 * thing of its own rather than another view of one card.
 */
export function pinIdentity(url: string): string {
    const view = readPinnedView(url);
    if (view?.kind === 'card' && view.card.kind === 'identify') return url;
    if (view?.kind !== 'list') return pinPath(url);
    return view.list + writeListQuery(view.list, readListFilter(view.list, view.params), {});
}

/** What a screen pins: a card, or a list with its filter (PIN-1.1). */
export type Pinnable =
    | {
          readonly kind: 'card';
          readonly card: Card;
          /** What the card shows, where that's more than its URL says: a chord card's voicing. */
          readonly options?: ViewOptions;
          /** The pin's first label, where it isn't the card's title: what Identify calls the shape. */
          readonly label?: string;
      }
    | { readonly kind: 'list'; readonly list: ListPath; readonly filter: ListFilter };

/** What pinning a view saves: its URL, written as the app writes it, and its first label. */
export interface PinTarget {
    readonly url: string;
    readonly label: string;
}

/**
 * The pin a view makes (PIN-1.1, PIN-1.4): its URL with its options, and its instrument, tuning and capo. Those are
 * the URL's override where it has one, and otherwise the settings' where they aren't the defaults (guitar in
 * Standard, no capo), so the pin opens as it was pinned on a device whose settings differ. A chord's voicing always
 * has its instrument and tuning, as its frets are only that chord in that tuning, and so does Identify's shape.
 */
export function pinTarget(view: Pinnable, params: QueryParams, settings: Settings): PinTarget {
    if (view.kind === 'list') {
        const label = MODULES.find(module => module.path === view.list)?.name ?? view.list;
        return { url: view.list + writeListQuery(view.list, view.filter, pinOverride(params, settings)), label };
    }
    const { card } = view;
    const options = view.options ?? readViewOptions(card.kind, params);
    const override = pinOverride(params, settings, options.v !== undefined || options.f !== undefined);
    return {
        url: cardPath(card) + writeQuery(card.kind, options, override),
        label: view.label ?? (card.kind === 'chord' ? chordName(card.root, card.chord, options.inv) : cardTitle(card))
    };
}

function pinOverride(params: QueryParams, settings: Settings, keepTuning = false): ContextOverride {
    const override = readOverride(params, settings);
    const view = viewContext(settings, override);
    const standard =
        view.instrument === DEFAULT_SETTINGS.instrument &&
        builtInTuning(view.instrument, view.tuning)?.id === 'standard';
    return {
        ...(keepTuning || override.instrument !== undefined || !standard
            ? { instrument: view.instrument, tuning: view.tuning }
            : {}),
        ...(override.capo !== undefined || view.capo !== DEFAULT_SETTINGS.capo ? { capo: view.capo } : {})
    };
}

/** A pin's view, read from its URL, or `undefined` for one this version can't read. */
export type PinnedView =
    | { readonly kind: 'card'; readonly card: Card; readonly params: URLSearchParams }
    | { readonly kind: 'list'; readonly list: ListPath; readonly params: URLSearchParams };

export function readPinnedView(url: string): PinnedView | undefined {
    const query = url.indexOf('?');
    const params = new URLSearchParams(query === -1 ? '' : url.slice(query + 1));
    const path = pinPath(url);
    const list = LIST_ROUTES[path];
    if (list !== undefined) return { kind: 'list', list, params };
    const card = readCardPath(path);
    return card === undefined ? undefined : { kind: 'card', card, params };
}

/** A tile's mini fretboard (DIAG-5.1): the pinned position's or shape's frets and notes, else an octave of the neck. */
export interface TileNeck {
    readonly kind: 'neck';
    readonly tuning: readonly NoteName[];
    /** The scale's or chord's notes; absent for Identify's shape, which is its `cells`. */
    readonly set?: NoteSet;
    readonly range: FretRange;
    readonly capo: number;
    /** The position's or shape's notes, drawn in place of every note of the scale in the range. */
    readonly cells?: readonly FretboardCell[];
    readonly title: string;
}

/** A tile's chord box (DIAG-5.1). */
export interface TileBox {
    readonly kind: 'box';
    readonly voicing: Pick<Voicing, 'frets' | 'barres'>;
    /** The note each string sounds, lowest string first. */
    readonly notes: readonly (MappedNote | undefined)[];
    readonly capo: number;
    readonly title: string;
}

/** What a pin's tile shows under its label (PIN-2.2, PIN-2.6). */
export interface PinTile {
    /** What it shows: the position or voicing, or a list's filter. */
    readonly detail?: string;
    /** The instrument, tuning and capo, when they aren't what the settings would show. */
    readonly context?: string;
    /** `later` for a chord, until `chords/tile.ts` has loaded and drawn it (`pinTile`). */
    readonly diagram?: TileNeck | TileBox | 'later';
}

/** Draws a chord card's tile from its options, instrument, tuning and capo (`chordTile` in `chords/tile.ts`). */
export type DrawChord = (card: ChordCardRef, options: ViewOptions, context: ViewContext) => PinTile;

/** The notes an octave of the neck spans, from the capo or the nut. */
const OCTAVE = 12;

/**
 * A pin's tile, drawn from its URL for the current settings (PIN-2.2): a scale card's mini fretboard and its
 * position, a list's filter as text (PIN-2.6), and nothing more for a URL this version can't read. A chord is drawn by
 * `drawChord`, which comes with the voicing data, so Home loads it only for a board that has one.
 */
export function pinTile(url: string, settings: Settings, saved: CustomTunings, drawChord?: DrawChord): PinTile {
    const view = readPinnedView(url);
    if (view === undefined) return {};
    const override = readOverride(view.params, settings);
    const context = viewContext(settings, override);
    const contextText = overrides(settings, override)
        ? [
              context.instrument === 'guitar' ? 'Guitar' : 'Bass',
              tuningName(context.instrument, context.tuning, saved),
              ...(context.capo > 0 ? [`Capo ${String(context.capo)}`] : [])
          ].join(' · ')
        : undefined;
    const withContext = contextText === undefined ? {} : { context: contextText };

    if (view.kind === 'list') {
        const { root, key } = readListFilter(view.list, view.params);
        const filter = key ? `in ${keyLabel(key)}` : root === undefined ? undefined : `on ${noteLabel(root)}`;
        return { ...(filter === undefined ? {} : { detail: filter }), ...withContext };
    }
    if (view.card.kind === 'chord') {
        const options = readViewOptions(view.card.kind, view.params);
        return { ...(drawChord ? drawChord(view.card, options, context) : { diagram: 'later' }), ...withContext };
    }
    if (view.card.kind === 'identify') {
        const { f } = readViewOptions(view.card.kind, view.params);
        return { ...shapeTile(shapeFrets(f, context.tuning.length, context.capo), context), ...withContext };
    }
    if (view.card.kind !== 'scale') return withContext;

    const set = spellScale(view.card.root, view.card.scale);
    const options = readViewOptions(view.card.kind, view.params);
    const groups = scalePositions(context.tuning, set, context.instrument, context.capo);
    const chosen = chosenPosition(groups, options);
    const detail = chosen ? positionLabel(chosen.position, set, context.tuning) : 'Full neck';
    const title = `${cardTitle(view.card)}, ${detail}`;
    const diagram: TileNeck = chosen
        ? {
              kind: 'neck',
              tuning: context.tuning,
              set,
              range: { from: chosen.position.from, to: chosen.position.to },
              capo: context.capo,
              cells: chosen.position.cells,
              title
          }
        : {
              kind: 'neck',
              tuning: context.tuning,
              set,
              range: { from: context.capo, to: context.capo + OCTAVE },
              capo: context.capo,
              title
          };
    return { detail, ...withContext, diagram };
}

/** The fewest frets a shape's tile shows on bass. */
const SHAPE_FRETS = 4;

/** The tile of a shape in Identify (CHD-6.4): its box, or on bass its notes on the neck, with its frets as text. */
function shapeTile(frets: VoicingFrets, { instrument, tuning, capo }: ViewContext): PinTile {
    if (frets.every(fret => fret === null)) return {};
    // The notes have no labels here, so how they're spelled doesn't show.
    const reading = readShape(tuning, frets, capo, 'auto');
    const detail = `Frets ${voicingSlug(frets)}`;
    if (instrument === 'guitar') {
        const voicing = { frets, barres: [] };
        return { detail, diagram: { kind: 'box', voicing, notes: reading.notes, capo, title: detail } };
    }
    const cells = shapeCells(frets, reading, capo);
    const first = shapeStart(frets, SHAPE_FRETS);
    // From the nut where the shape is at it, so its open strings have their place.
    const from = first === 1 || frets.includes(0) ? capo : first + capo;
    const to = Math.max(from + SHAPE_FRETS - 1, ...cells.map(cell => cell.fret));
    return { detail, diagram: { kind: 'neck', tuning, range: { from, to }, capo, cells, title: detail } };
}
