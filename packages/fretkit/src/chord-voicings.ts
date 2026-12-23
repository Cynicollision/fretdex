import type { ChordType, InversionNumber, SpelledChord } from './chord';
import { curatedVoicings } from './curated';
import { notePitchClass, type NoteName } from './note';
import { MAX_FRET, checkCapo } from './tuning';
import { MAX_PER_FAMILY, dropVoicings, isWide, searchVoicings, shellVoicings, type Found } from './voicing-search';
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

/**
 * The voicings a chord card offers in an inversion, open ones first and then family by family, each up the neck
 * (CHD-3.3), the fuller first of two that start at the same fret. The chord is the shape's, whatever it sounds with a capo (CTX-3.2), and the frets count from the capo.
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
    const computed = (found: readonly Found[], family: VoicingFamily) => {
        for (const { frets, barres } of found.slice(0, MAX_PER_FAMILY))
            add({ frets, family, inversion, barres, ...fretSpan(frets) });
    };
    computed(dropVoicings(strings, root, type, inversion, 2), 'drop-2');
    computed(dropVoicings(strings, root, type, inversion, 3), 'drop-3');
    if (inversion === 0) computed(shellVoicings(strings, root, type), 'shell');
    if (curated.length === 0) searched(strings, root, type, inversion, fits).forEach(add);

    const all = [...listed.values()];
    // A curated voicing is offered however wide it is, as people play it.
    const reachable = all.filter(({ frets, fingers }) => fingers !== undefined || !isWide(frets));
    return (reachable.length > 0 ? reachable : all).sort(
        (a, b) =>
            FAMILIES.indexOf(a.family) - FAMILIES.indexOf(b.family) ||
            a.from - b.from ||
            mutedStrings(a) - mutedStrings(b) ||
            a.to - b.to
    );
}

function mutedStrings({ frets }: Voicing): number {
    return frets.filter(fret => fret === null).length;
}

/** The curated set's voicings of a chord in every inversion, on a tuning with standard's intervals. */
function curatedFor(strings: readonly NoteName[], root: NoteName, type: ChordType): Voicing[] {
    const offset = standardOffset(strings);
    if (offset === undefined) return [];
    return curatedVoicings(type, notePitchClass(root) - offset).map(({ frets, fingers }) => {
        const inversion = voicingInversion(strings, root, type, frets);
        if (inversion === undefined) throw new Error(`${voicingSlug(frets)} isn't ${root}${type.symbol}`);
        const barres = fingers === undefined ? [] : barresOf(frets, fingers);
        return { ...shaped(strings, root, type, frets, barres, inversion), ...(fingers && { fingers }) };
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
