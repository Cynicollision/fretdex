import {
    chordNumeral,
    notePitchClass,
    soundingRoot,
    spellScale,
    type Accidentals,
    type NoteName,
    type SpelledScale
} from '@fretdex/fretkit';
import { keyLabel, modeScale } from '#lib/settings/key.ts';
import type { Labels, PickedKey } from '#lib/settings/settings.ts';
import type { ChordCardRef } from '#lib/url/routes.ts';
import { symbolLabel } from './names';

/** A key's scale (CHD-2.5). */
export function keyScale({ root, mode }: PickedKey): SpelledScale {
    return spellScale(root, modeScale(mode));
}

/**
 * What a chord card's shape sounds with a capo (CTX-3.2): its root, spelled as the key it was opened from spells it
 * where it's in that key, and otherwise as a picker would.
 */
export function chordSounds(
    { root, chord }: ChordCardRef,
    capo: number,
    accidentals: Accidentals,
    key: PickedKey | undefined
): NoteName {
    const sounding = soundingRoot(root, chord, capo, accidentals);
    if (capo === 0 || key === undefined) return sounding;
    return keyScale(key).notes.find(note => notePitchClass(note) === notePitchClass(sounding)) ?? sounding;
}

/** A chord's numeral in a key, by the root that sounds (CHD-2.3): "ii7 in C major", or `undefined` outside the key. */
export function numeralIn(sounding: NoteName, { chord }: ChordCardRef, key: PickedKey): string | undefined {
    const numeral = chordNumeral(sounding, chord, key.root, modeScale(key.mode));
    return numeral === undefined ? undefined : `${symbolLabel(numeral)} in ${keyLabel(key)}`;
}

/** The labels a chord's diagrams take from the setting: a chord has no scale degrees, so intervals (DIAG-2.4). */
export function chordLabels(labels: Labels): Exclude<Labels, 'degrees'> {
    return labels === 'degrees' ? 'intervals' : labels;
}
