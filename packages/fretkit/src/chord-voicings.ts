import type { ChordType, InversionNumber, SpelledChord } from './chord';
import { curatedVoicings } from './curated';
import { notePitchClass, type NoteName } from './note';
import { MAX_FRET, checkCapo } from './tuning';
import {
    MAX_PER_FAMILY,
    dropVoicings,
    isWide,
    playable,
    searchVoicings,
    shellVoicings,
    voicingEffort,
    type Found
} from './voicing-search';
import {
    barresOf,
    fretSpan,
    shapeFamily,
    standardOffset,
    voicingInversion,
    voicingShape,
    voicingSlug,
    type Voicing,
    type VoicingFamily,
    type VoicingFrets
} from './voicing';

const FAMILIES: readonly VoicingFamily[] = ['open', 'barre', 'movable', 'drop-2', 'drop-3', 'shell'];
const FULL_FAMILIES: ReadonlySet<VoicingFamily> = new Set(['open', 'barre', 'movable']);

/**
 * The voicings a chord card offers in an inversion: the common ones first (CHD-3.13), then the rest family by
 * family, each up the neck (CHD-3.3), the fuller first of two that start at the same fret. The chord is the shape's, whatever it sounds with a capo (CTX-3.2), and the frets count from the capo.
 *
 * - In a tuning with standard's intervals, the curated set's (CHD-3.4), or where it has none, a search's.
 * - In any other tuning, a search's (CHD-3.5).
 * - In every tuning, the chord's drop 2, drop 3 and shell voicings (CHD-3.10).
 *
 * Each set of frets is listed once: a curated voicing over a drop or shell, and either over a searched one. A capo
 * leaves out what would pass `MAX_FRET`, and a computed voicing wider than 4 frets is listed only where the chord has no
 * other (CHD-3.9).
 */
export function chordVoicings(
    strings: readonly NoteName[],
    chord: SpelledChord,
    inversion: InversionNumber = 0,
    capo = 0
): Voicing[] {
    checkCapo(capo);
    const { root, type } = chord;
    const listed = new Map<string, Voicing>();
    const fits = ({ to }: { readonly to: number }) => to + capo <= MAX_FRET;
    const add = (voicing: Voicing) => {
        const slug = voicingSlug(voicing.frets);
        if (!listed.has(slug) && fits(voicing)) listed.set(slug, voicing);
    };

    // Those that don't fit are left out first, so a search makes up for them.
    const curated = curatedFor(strings, root, type).filter(voicing => voicing.inversion === inversion && fits(voicing));
    curated.forEach(add);
    for (const voicings of familyVoicings(strings, chord, inversion)) voicings.slice(0, MAX_PER_FAMILY).forEach(add);
    if (curated.length === 0) searched(strings, root, type, inversion, fits).forEach(add);

    const all = [...listed.values()];
    // A curated voicing is offered however wide it is, as people play it.
    const reachable = all.filter(({ frets, fingers }) => fingers !== undefined || !isWide(frets));
    return commonFirst(strings, chord, reachable.length > 0 ? reachable : all);
}

/**
 * The inversions most players use of a chord (CHD-5.4), those marked common in the curated set, by inversion: the first
 * of each is the one `chordVoicings` lists first in it. None in a tuning without standard's intervals, or for a chord
 * with none marked.
 */
export function commonInversions(strings: readonly NoteName[], chord: SpelledChord, capo = 0): Voicing[] {
    checkCapo(capo);
    const marked = curatedFor(strings, chord.root, chord.type).filter(
        ({ inversion, common, to }) => inversion !== 0 && common && to + capo <= MAX_FRET
    );
    return commonFirst(strings, chord, marked).sort((a, b) => a.inversion - b.inversion);
}

/** A chord's drop 2, drop 3 and shell voicings in an inversion (CHD-3.10), a list for each family. */
function familyVoicings(
    strings: readonly NoteName[],
    { root, type }: SpelledChord,
    inversion: InversionNumber
): Voicing[][] {
    const of = (found: readonly Found[], family: VoicingFamily): Voicing[] =>
        found.map(({ frets, barres }) => ({ frets, family, inversion, barres, ...fretSpan(frets) }));
    return [
        of(dropVoicings(strings, root, type, inversion, 2), 'drop-2'),
        of(dropVoicings(strings, root, type, inversion, 3), 'drop-3'),
        of(inversion === 0 ? shellVoicings(strings, root, type) : [], 'shell')
    ];
}

/**
 * A voicing of a chord from its frets, as a URL's `v` gives them, named as `chordVoicings` names it without its search,
 * and read from the frets alone where it isn't listed: a pin may hold one that has since left the list. `undefined` where the frets aren't a voicing of the chord (`voicingInversion`)
 * or, with the capo, pass `MAX_FRET`.
 */
export function readVoicing(
    strings: readonly NoteName[],
    chord: SpelledChord,
    frets: VoicingFrets,
    capo = 0
): Voicing | undefined {
    checkCapo(capo);
    const { root, type } = chord;
    const inversion = voicingInversion(strings, root, type, frets);
    if (inversion === undefined || fretSpan(frets).to + capo > MAX_FRET) return undefined;
    const slug = voicingSlug(frets);
    const same = (voicing: Voicing) => voicingSlug(voicing.frets) === slug;
    return (
        curatedFor(strings, root, type).find(same) ??
        familyVoicings(strings, chord, inversion).flat().find(same) ??
        shaped(strings, root, type, frets, playable(frets)?.barres ?? [], inversion)
    );
}

/**
 * Puts a chord's voicings in a card's order (CHD-3.3, CHD-3.13): the common ones, open before the rest and then up the
 * neck, and after them the others, family by family. With the five CAGED shapes among them, the common ones go up the
 * neck from the one the card opens on and round again from the nut, so they're in the order C A G E D wherever they start.
 */
function commonFirst(
    strings: readonly NoteName[],
    { root, type }: SpelledChord,
    voicings: readonly Voicing[]
): Voicing[] {
    const position = (a: Voicing, b: Voicing) => a.from - b.from || mutedStrings(a) - mutedStrings(b) || a.to - b.to;
    const family = (a: Voicing, b: Voicing) => FAMILIES.indexOf(a.family) - FAMILIES.indexOf(b.family);
    const others = voicings.filter(({ common }) => !common).sort((a, b) => family(a, b) || position(a, b));
    const common = voicings
        .filter(voicing => voicing.common)
        .sort((a, b) => Number(b.family === 'open') - Number(a.family === 'open') || position(a, b));
    if (common.some(({ caged }) => caged)) {
        // An open chord is at the nut, though its lowest finger may be higher than another shape's.
        const start = ({ frets, from }: Voicing) => (frets.includes(0) ? 0 : from);
        const upTheNeck = [...common].sort((a, b) => start(a) - start(b));
        const opening = common.find(({ caged }) => !caged);
        const at = opening === undefined ? 0 : upTheNeck.indexOf(opening);
        return [...upTheNeck.slice(at), ...upTheNeck.slice(0, at), ...others];
    }
    if (common.length > 0) return [...common, ...others];

    // Full chords before drops and shells, which leave most strings out.
    const full = others.filter(voicing => FULL_FAMILIES.has(voicing.family));
    const [easiest] = (full.length > 0 ? full : others)
        .map(voicing => ({ voicing, effort: voicingEffort(strings, root, type, voicing.frets) }))
        .sort((a, b) => a.effort - b.effort);
    if (easiest === undefined) return [];
    return [{ ...easiest.voicing, common: true }, ...others.filter(voicing => voicing !== easiest.voicing)];
}

function mutedStrings({ frets }: Voicing): number {
    return frets.filter(fret => fret === null).length;
}

/** The curated set's voicings of a chord in every inversion, on a tuning with standard's intervals. */
function curatedFor(strings: readonly NoteName[], root: NoteName, type: ChordType): Voicing[] {
    const offset = standardOffset(strings);
    if (offset === undefined) return [];
    return curatedVoicings(type, notePitchClass(root) - offset).map(({ frets, fingers, common, caged }) => {
        const inversion = voicingInversion(strings, root, type, frets);
        if (inversion === undefined) throw new Error(`${voicingSlug(frets)} isn't ${root}${type.symbol}`);
        const barres = fingers === undefined ? [] : barresOf(frets, fingers);
        return {
            ...shaped(strings, root, type, frets, barres, inversion),
            ...(fingers && { fingers }),
            ...((common || caged) && { common: true as const }),
            ...(caged && { caged })
        };
    });
}

/** The most searched voicings of a family that start at the same fret. */
const MAX_PER_START = 2;

/** The easiest of a search's voicings that fit the neck, spread up it. */
function searched(
    strings: readonly NoteName[],
    root: NoteName,
    type: ChordType,
    inversion: InversionNumber,
    fits: (voicing: Voicing) => boolean
): Voicing[] {
    const kept: Voicing[] = [];
    for (const { frets, barres } of searchVoicings(strings, root, type, inversion)) {
        const voicing = shaped(strings, root, type, frets, barres, inversion);
        if (!fits(voicing)) continue;
        const family = kept.filter(other => other.family === voicing.family);
        if (family.length >= MAX_PER_FAMILY) continue;
        if (family.filter(other => other.from === voicing.from).length >= MAX_PER_START) continue;
        kept.push(voicing);
    }
    return kept;
}

/** An open, barre or movable voicing, with the open chord whose shape it is. */
function shaped(
    strings: readonly NoteName[],
    root: NoteName,
    type: ChordType,
    frets: VoicingFrets,
    barres: Voicing['barres'],
    inversion: InversionNumber
): Voicing {
    const shape = voicingShape(strings, root, type, frets);
    return {
        frets,
        family: shapeFamily(frets, barres),
        inversion,
        ...(shape !== undefined && { shape }),
        barres,
        ...fretSpan(frets)
    };
}
