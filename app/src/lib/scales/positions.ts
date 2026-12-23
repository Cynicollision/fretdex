import {
    intervalLabel,
    noteLabel,
    notePitchName,
    type NoteName,
    type Position,
    type PositionGroup,
    type PositionKind,
    type SpelledScale
} from '@fretdex/fretkit';
import type { ViewOptions } from '#lib/url/routes.ts';

/** The URL option each kind of position is chosen by (SCL-3, SCL-4). */
export const POSITION_OPTION: Readonly<Record<PositionKind, 'pos' | 'nps' | 'oct1' | 'oct2'>> = {
    caged: 'pos',
    pentatonic: 'pos',
    nps: 'nps',
    octave: 'oct1',
    'two-octaves': 'oct2'
};

/** Each kind's choice on the card's Positions row. */
export const KIND_LABELS: Readonly<Record<PositionKind, string>> = {
    caged: 'CAGED',
    pentatonic: 'Boxes',
    nps: '3 per string',
    octave: '1 octave',
    'two-octaves': '2 octaves'
};

/** The position a card's URL chooses, among those it offers, with its group and place there; else the full neck. */
export interface ChosenPosition {
    readonly group: PositionGroup;
    readonly index: number;
    readonly position: Position;
}

export function chosenPosition(groups: readonly PositionGroup[], options: ViewOptions): ChosenPosition | undefined {
    for (const group of groups) {
        const number = options[POSITION_OPTION[group.kind]];
        const index = group.positions.findIndex(position => position.number === number);
        const position = group.positions[index];
        if (position !== undefined) return { group, index, position };
    }
    return undefined;
}

/**
 * The place in a group that Previous (-1) or Next (1) goes to, or `undefined` at an end (SCL-3.5). Guitar's kinds wrap
 * round, so they step through in order from wherever they open; bass boxes stop at either end.
 */
export function stepIndex({ group, index }: ChosenPosition, by: -1 | 1): number | undefined {
    const count = group.positions.length;
    const next = index + by;
    if (next >= 0 && next < count) return next;
    const wraps = group.kind !== 'octave' && group.kind !== 'two-octaves' && count > 1;
    return wraps ? (next + count) % count : undefined;
}

/**
 * A position's full name, for the fretboard's text alternative (SCL-3.4, APP-6.4): its shape or number and its frets.
 * "E shape · frets 2–5" for a major scale, "Em shape" for a minor one; a mode names its parent major (owner, 2026-11-25), "G shape of C
 * major · frets 5–9"; "Box 1 · Em shape · frets 5–8"; "Pattern 3 · from the 3 · frets 7–12"; on bass, with the box's
 * size, "1 octave · Box 1 · from the E string · frets 2–5".
 */
export function positionName(position: Position, scale: SpelledScale, strings: readonly NoteName[]): string {
    return `${positionLabel(position, scale, strings)} · ${positionFrets(position)}`;
}

/**
 * A position's name where no Positions row says its kind, as on a pin's tile (PIN-2.2): its title, with a bass
 * box's size before it, as two sizes share their numbers ("2 octaves · Box 1 · from the E string").
 */
export function positionLabel(position: Position, scale: SpelledScale, strings: readonly NoteName[]): string {
    const title = positionTitle(position, scale, strings);
    return position.kind === 'octave' || position.kind === 'two-octaves'
        ? `${KIND_LABELS[position.kind]} · ${title}`
        : title;
}

/** A CAGED shape by the open chord it's named after: "E shape", or for a minor scale "Em shape". */
function shapeName(position: Position): string {
    return `${position.shape ?? ''}${position.minor ? 'm' : ''} shape`;
}

/** A position's frets, the end of its name: "frets 4–8". */
function positionFrets(position: Position): string {
    return `frets ${String(position.from)}–${String(position.to)}`;
}

/** A position's name as the card shows it, without the frets the neck numbers: "G shape of C major". */
export function positionTitle(position: Position, scale: SpelledScale, strings: readonly NoteName[]): string {
    switch (position.kind) {
        case 'caged': {
            const of = position.shapeOf === undefined ? '' : ` of ${noteLabel(position.shapeOf)} major`;
            return `${shapeName(position)}${of}`;
        }
        case 'pentatonic':
            return `Box ${String(position.number)} · ${shapeName(position)}`;
        case 'nps': {
            const code = scale.codes[position.number - 1];
            const from = code === undefined ? '' : ` · from the ${intervalLabel(code)}`;
            return `Pattern ${String(position.number)}${from}`;
        }
        case 'octave':
        case 'two-octaves': {
            const open = strings[strings.length - (position.rootString ?? strings.length)];
            const string = open === undefined ? '' : ` · from the ${noteLabel(notePitchName(open))} string`;
            return `Box ${String(position.number)}${string}`;
        }
    }
}
