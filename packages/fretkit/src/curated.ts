import type { ChordType } from './chord';
import data from './data/voicings.json';
import { pitchClass } from './pitch';
import { spellPitchClass } from './root';
import { parseVoicing, type VoicingFrets } from './voicing';

/** A voicing from the curated set, in standard tuning. */
export interface CuratedVoicing {
    readonly frets: VoicingFrets;
    readonly fingers?: readonly (number | null)[];
    /** Whether it's one of the shapes most players use for the chord (CHD-3.13). */
    readonly common: boolean;
    /** Whether it's another of a chord's five CAGED shapes, shown with the common ones (CHD-3.13). */
    readonly caged: boolean;
    /** Whether it isn't as chords-db has it: a string muted, its fingering put right, or not there at all (CHD-3.11). */
    readonly changed: boolean;
}

/** The set by quality, then by root as Auto names a lone note. */
type Chords = Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;

/** The standard guitar's strings. */
const STRING_COUNT = 6;

/**
 * The curated set's voicings of a chord on a root's pitch class, in every inversion it has, the common ones first
 * (CHD-3.13). `data/voicings.json` has each as its frets as `voicingSlug` writes them, its fingers (0 for none), then
 * `common` or `caged`, and `changed` or `added` where it's not as chords-db has it. `app/scripts/import-chords-db.ts` writes the file.
 */
export function curatedVoicings(type: ChordType, rootPc: number): CuratedVoicing[] {
    // Read here rather than as the module loads, so that a build leaves the data out of screens that don't use it.
    const chords: Chords = data.chords;
    const entries = chords[type.id]?.[spellPitchClass(pitchClass(rootPc), 'auto')] ?? [];
    return entries.map(entry => {
        const [slug = '', fingering = '', ...marks] = entry.split(' ');
        const frets = parseVoicing(slug, STRING_COUNT);
        if (frets === undefined) throw new Error(`Not a voicing: ${entry}`);
        const fingers = [...fingering].map(finger => (finger === '0' ? null : Number(finger)));
        const fretted = fingers.some(finger => finger !== null);
        return {
            frets,
            ...(fretted && { fingers }),
            common: marks.includes('common'),
            caged: marks.includes('caged'),
            changed: marks.includes('changed') || marks.includes('added')
        };
    });
}
