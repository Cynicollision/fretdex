import {
    SCALE_TYPES,
    notePitchClass,
    rootChoices,
    spellPitchClass,
    type Accidentals,
    type NoteName,
    type ScaleGroup
} from '@fretdex/fretkit';
import type { PickedKey } from '#lib/settings/settings.ts';
import { cardPath, type Card, type ScaleCardRef } from '#lib/url/routes.ts';

/** The Scales list's groups, in order (SCL-1.1). */
export const SCALE_GROUPS: readonly { readonly id: ScaleGroup; readonly name: string }[] = [
    { id: 'major-and-minor', name: 'Major and minor' },
    { id: 'pentatonic-and-blues', name: 'Pentatonic and blues' },
    { id: 'modes', name: 'Modes' },
    { id: 'other', name: 'Other' }
];

/** What the Scales list shows on a root. */
export interface ScaleList {
    /** The root's pitch class, which the picker shows chosen. */
    readonly pitchClass: number;
    readonly groups: readonly {
        readonly id: ScaleGroup;
        readonly name: string;
        readonly cards: readonly ScaleCardRef[];
    }[];
}

/** The root the Scales and Chords lists open on (SCL-1.2, CTX-1.1): the query's if it has one, else the last key picked's, else C. */
export function listRoot(root: NoteName | undefined, picked: PickedKey | null): NoteName {
    return root ?? picked?.root ?? 'C';
}

/**
 * The Scales list on a root (SCL-1.1). Only the root's pitch class counts, as each scale opens on the spelling its
 * picker would (THY-2.1, THY-2.2).
 */
export function scaleList(root: NoteName, accidentals: Accidentals): ScaleList {
    const pitchClass = notePitchClass(root);
    return {
        pitchClass,
        groups: SCALE_GROUPS.map(group => ({
            ...group,
            cards: SCALE_TYPES.filter(type => type.group === group.id).map(scale => ({
                kind: 'scale' as const,
                root: rootChoices(pitchClass, scale, accidentals).root,
                scale
            }))
        }))
    };
}

/**
 * A list's cards that are pinned, in the list's order, to show first under **Pinned** (PIN-3.1): matched by the
 * card's path, whatever the pin's options. They stay in their groups too.
 */
export function pinnedCards<C extends Card>(cards: readonly C[], pinnedPaths: ReadonlySet<string>): C[] {
    return cards.filter(card => pinnedPaths.has(cardPath(card)));
}

/**
 * The root a list's pin saves (PIN-1.1): the query's, or the last key picked's, written as picking it would be.
 * `undefined` until a root has been picked, when the list on C is only the menu's.
 */
export function pinnedRoot(
    root: NoteName | undefined,
    picked: PickedKey | null,
    accidentals: Accidentals
): NoteName | undefined {
    return root ?? (picked === null ? undefined : spellPitchClass(notePitchClass(picked.root), accidentals));
}
