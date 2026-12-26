import {
    MAX_STRINGS,
    MIN_STRINGS,
    notePitchClass,
    openStrings,
    parseVoicing,
    voicingSlug,
    type NoteName,
    type VoicingFrets
} from '@fretdex/fretkit';
import type { RecordFormat } from '#lib/storage/record.ts';
import type { ChordCardRef } from '#lib/url/routes.ts';

/**
 * A voicing the user has hidden (CHD-3.6), for its chord in its tuning, whatever the capo. The tuning and the root are
 * kept as pitches, so F♯ and G♭ hide the same shapes, as do two spellings of a tuning.
 */
export interface HiddenVoicing {
    /** The open strings' MIDI pitches without a capo, lowest string first: `40-45-50-55-59-64`. */
    readonly tuning: string;
    /** The shape's root, as a pitch class from 0 (C) to 11 (B). */
    readonly root: number;
    /** The quality's id, as the card's path has it. */
    readonly chord: string;
    /** The frets as `voicingSlug` writes them, counted from the capo. */
    readonly frets: string;
}

/** Every hidden voicing, in the order they were hidden. */
export interface HiddenVoicings {
    readonly voicings: readonly HiddenVoicing[];
}

export const NO_HIDDEN_VOICINGS: HiddenVoicings = { voicings: [] };

/** The entry that hides these frets of a card's chord in a tuning. */
export function hiddenVoicing(
    tuning: readonly NoteName[],
    { root, chord }: Pick<ChordCardRef, 'root' | 'chord'>,
    frets: VoicingFrets
): HiddenVoicing {
    return {
        tuning: openStrings(tuning).join('-'),
        root: notePitchClass(root),
        chord: chord.id,
        frets: voicingSlug(frets)
    };
}

function identity({ tuning, root, chord, frets }: HiddenVoicing): string {
    return [tuning, String(root), chord, frets].join(' ');
}

/** The frets hidden for a card's chord in a tuning, in every inversion, as `voicingSlug` writes them. */
export function hiddenFrets(
    { voicings }: HiddenVoicings,
    tuning: readonly NoteName[],
    card: Pick<ChordCardRef, 'root' | 'chord'>
): string[] {
    const { tuning: strings, root, chord } = hiddenVoicing(tuning, card, []);
    return voicings
        .filter(hidden => hidden.tuning === strings && hidden.root === root && hidden.chord === chord)
        .map(({ frets }) => frets);
}

/** Without these entries, which are shown again. */
export function withoutHidden({ voicings }: HiddenVoicings, shown: readonly HiddenVoicing[]): HiddenVoicings {
    const again = new Set(shown.map(identity));
    return { voicings: voicings.filter(hidden => !again.has(identity(hidden))) };
}

/**
 * Reads stored hidden voicings, keeping each that's written as `hiddenVoicing` writes it, once, and dropping the rest.
 * A quality this version doesn't have is kept, as a newer version may have added it.
 */
export function readHiddenVoicings(data: unknown): HiddenVoicings {
    const stored = typeof data === 'object' && data !== null ? (data as { voicings?: unknown }).voicings : undefined;
    if (!Array.isArray(stored)) return NO_HIDDEN_VOICINGS;
    const kept = new Map<string, HiddenVoicing>();
    for (const item of stored as unknown[]) {
        const hidden = readHidden(item);
        if (hidden && !kept.has(identity(hidden))) kept.set(identity(hidden), hidden);
    }
    return { voicings: [...kept.values()] };
}

function readHidden(value: unknown): HiddenVoicing | undefined {
    if (typeof value !== 'object' || value === null) return undefined;
    const { tuning, root, chord, frets } = value as Partial<Record<keyof HiddenVoicing, unknown>>;
    if (typeof tuning !== 'string' || !/^\d{1,3}(-\d{1,3})*$/u.test(tuning)) return undefined;
    const strings = tuning.split('-').length;
    if (strings < MIN_STRINGS || strings > MAX_STRINGS) return undefined;
    if (!Number.isInteger(root) || (root as number) < 0 || (root as number) > 11) return undefined;
    if (typeof chord !== 'string' || !/^[\w-]+$/u.test(chord) || typeof frets !== 'string') return undefined;
    const parsed = parseVoicing(frets, strings);
    if (!parsed || parsed.every(fret => fret === null)) return undefined;
    return { tuning, root: root as number, chord, frets: voicingSlug(parsed) };
}

/** The hidden voicings record (PIN-6.1). */
export const HIDDEN_VOICINGS_FORMAT: RecordFormat<HiddenVoicings> = {
    key: 'hiddenVoicings',
    version: 1,
    read: readHiddenVoicings
};
