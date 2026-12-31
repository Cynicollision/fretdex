import { stringNumber, voicingSlug, type InversionNumber, type Voicing } from '@fretdex/fretkit';
import { ordinal } from '#lib/scales/card.ts';
import type { ChordCardRef } from '#lib/url/routes.ts';
import { chordName, symbolLabel } from './names';

const FAMILY_NAMES: Readonly<Record<Voicing['family'], string>> = {
    open: 'Open',
    barre: 'Barre',
    movable: 'Movable',
    'drop-2': 'Drop 2',
    'drop-3': 'Drop 3',
    shell: 'Shell'
};

/** The highest fret of a voicing in the open position. */
const OPEN_POSITION = 4;

/** A voicing's name on its card (CHD-3.1): the open chord whose shape it is, "Am7 shape", or else its family. */
export function voicingName({ shape, family }: Voicing): string {
    return shape === undefined ? FAMILY_NAMES[family] : `${symbolLabel(shape)} shape`;
}

/** How many strings each open chord plays, from the highest. */
const OPEN_CHORD_STRINGS: Readonly<Record<string, number>> = { C: 5, A: 5, G: 6, E: 6, D: 4 };

/**
 * How many of the highest strings a voicing plays, where that's only the top of its shape (CHD-3.1), as C/G's `xx5558`
 * is of the G shape; `undefined` where it's the whole shape, or leaves out a string higher up.
 */
function topStrings({ frets, shape }: Voicing): number | undefined {
    const first = frets.findIndex(fret => fret !== null);
    const count = frets.length - first;
    const whole = OPEN_CHORD_STRINGS[shape?.[0] ?? ''];
    if (whole === undefined || count >= whole || frets.includes(null, first)) return undefined;
    return count;
}

/**
 * The line under a voicing's name (CHD-3.1): what its name doesn't say of its family or strings, and where it is, its
 * fret counted from the guitar's own nut (DIAG-2.2): "Barre, 8th fret", "Open", "Barre, top 4 strings, 5th fret",
 * "Strings 4–1, 5th fret".
 */
export function voicingDetail(voicing: Voicing, capo: number): string {
    const { frets, family, shape, from, to } = voicing;
    const inOpenPosition = frets.includes(0) && to <= OPEN_POSITION;
    const fret = `${ordinal(from + capo)} fret`;
    if (family === 'drop-2' || family === 'drop-3' || family === 'shell') {
        return `Strings ${stringsText(voicing)}, ${inOpenPosition ? 'open' : fret}`;
    }
    if (shape !== undefined) {
        const top = topStrings(voicing);
        const parts = [FAMILY_NAMES[family], ...(top === undefined ? [] : [`top ${String(top)} strings`])];
        return [...parts, ...(family === 'open' ? [] : [fret])].join(', ');
    }
    return from === 0 ? 'Every string open' : fret;
}

/**
 * A voicing's line on a pin's tile, shorter than its card's: its name and where it is, "E shape, 1st fret", "C shape,
 * open", "Drop 2, 5th fret", its fret counted from the guitar's own nut (DIAG-2.2).
 */
export function voicingLine(voicing: Voicing, capo: number): string {
    const { frets, from, to } = voicing;
    const name = voicingName(voicing);
    if (!frets.includes(0) || to > OPEN_POSITION) return `${name}, ${ordinal(from + capo)} fret`;
    return name === FAMILY_NAMES.open ? name : `${name}, open`;
}

/** What a card calls a voicing. */
export interface VoicingLabel {
    readonly name: string;
    /** The line under its name. */
    readonly detail: string;
}

/**
 * A voicing's name and the line under it on a card showing an inversion (CHD-3.1). One of another inversion, at the end
 * of root position's row (CHD-5.4), is named by its slash chord, with its shape beside its fret: "C/G", "C shape, open".
 */
export function voicingLabel(
    voicing: Voicing,
    { root, chord }: Pick<ChordCardRef, 'root' | 'chord'>,
    inversion: InversionNumber,
    capo: number
): VoicingLabel {
    if (voicing.inversion === inversion) return { name: voicingName(voicing), detail: voicingDetail(voicing, capo) };
    return { name: chordName(root, chord, voicing.inversion), detail: voicingLine(voicing, capo) };
}

/** The strings a voicing sounds, lowest first: "4–1", or "6, 4–2" with one skipped. */
function stringsText({ frets }: Voicing): string {
    const runs: number[][] = [];
    frets.forEach((fret, i) => {
        if (fret === null) return;
        const string = stringNumber(i, frets.length);
        const run = runs.at(-1);
        if (run?.at(-1) === string + 1) run.push(string);
        else runs.push([string]);
    });
    return runs.map(run => (run.length === 1 ? String(run[0]) : `${String(run[0])}–${String(run.at(-1))}`)).join(', ');
}

/** What a chord card's box and strip show. */
export interface VoicingChoice {
    /** The voicing in the box, or `undefined` for a chord with none in the tuning (CHD-3.5). */
    readonly chosen: Voicing | undefined;
    /** The voicings in the strip, which Previous and Next go round. */
    readonly shown: readonly Voicing[];
    /** How many are behind **More voicings** (CHD-3.13). */
    readonly more: number;
}

/**
 * Whether a card showing an inversion opens a voicing the URL gives. Root position opens any of the chord's, as its row
 * has inversions too (CHD-5.4).
 */
export function fitsInversion(voicing: Voicing, inversion: InversionNumber): boolean {
    return inversion === 0 || voicing.inversion === inversion;
}

export function sameVoicing(a: Voicing, b: Voicing | undefined): boolean {
    return b !== undefined && voicingSlug(a.frets) === voicingSlug(b.frets);
}

/** The inversions root position's row ends with (CHD-5.4): the first of each that isn't hidden, of `commonInversions`'. */
export function rowInversions(common: readonly Voicing[], isHidden: (voicing: Voicing) => boolean): Voicing[] {
    const left = common.filter(voicing => !isHidden(voicing));
    return left.filter(({ inversion }, i) => left.findIndex(other => other.inversion === inversion) === i);
}

/**
 * Chooses what a card shows of a chord's voicings (CHD-3.2, CHD-3.13): the URL's (`asked`), or the first. The common ones
 * are shown, and all of them once **More voicings** is opened, when the chosen one isn't common, and where the chord
 * has only one common, as there'd be nothing to step through. A voicing the list doesn't have, as an old pin's may not
 * be, or one that's hidden (CHD-3.6), comes first: the URL's, or an `earlier` one the card was opened on. The `inverted`
 * ones (`rowInversions`) are always last.
 */
export function chooseVoicing(
    list: readonly Voicing[],
    asked: Voicing | undefined,
    opened: boolean,
    earlier?: Voicing,
    inverted: readonly Voicing[] = []
): VoicingChoice {
    const known = [...list, ...inverted];
    const listed = known.find(voicing => sameVoicing(voicing, asked));
    const chosen = listed ?? asked ?? known[0];
    const all = [asked, earlier].reduce<readonly Voicing[]>(
        (voicings, extra) =>
            extra === undefined || [...voicings, ...inverted].some(voicing => sameVoicing(voicing, extra))
                ? voicings
                : [extra, ...voicings],
        list
    );
    const common = list.filter(voicing => voicing.common);
    const isCommon = chosen !== undefined && [...common, ...inverted].some(voicing => sameVoicing(voicing, chosen));
    const shown = opened || common.length < 2 || !isCommon ? all : common;
    return { chosen, shown: [...shown, ...inverted], more: all.length - shown.length };
}

/**
 * The voicing a card moves to when the one it shows is hidden (CHD-3.6): the next in the strip, going round, or
 * `undefined` when it was the last left.
 */
export function voicingAfter(shown: readonly Voicing[], hidden: Voicing): Voicing | undefined {
    const at = shown.findIndex(voicing => sameVoicing(voicing, hidden));
    const next = shown[(at + 1) % shown.length];
    return next && sameVoicing(next, hidden) ? undefined : next;
}
