import {
    CHORD_TYPES,
    notePitchClass,
    rootChoices,
    type Accidentals,
    type ChordGroup,
    type ChordType,
    type NoteName
} from '@fretdex/fretkit';
import type { ChordCardRef } from '#lib/url/routes.ts';

/** The Chords list's groups, in order (CHD-1.1). */
const CHORD_GROUPS: readonly { readonly id: ChordGroup; readonly name: string }[] = [
    { id: 'triads', name: 'Triads' },
    { id: 'sixths-and-sevenths', name: 'Sixths and sevenths' },
    { id: 'extended', name: 'Extended' },
    { id: 'suspended-and-added', name: 'Suspended and added' },
    { id: 'altered', name: 'Altered' }
];

/** The qualities the list shows first, by id, in its order (CHD-1.4). */
const EVERYDAY = ['major', 'm', '7', 'm7', 'maj7', 'sus2', 'sus4', 'add9'];

/** What the Chords list shows on a root. */
export interface ChordList {
    /** The root's pitch class, which the picker shows chosen. */
    readonly pitchClass: number;
    readonly everyday: readonly ChordCardRef[];
    /** The rest of each group, behind **More chords**. */
    readonly groups: readonly {
        readonly id: ChordGroup;
        readonly name: string;
        readonly cards: readonly ChordCardRef[];
    }[];
}

/**
 * The Chords list on a root (CHD-1.1, CHD-1.4). Only the root's pitch class counts, as each chord opens on the spelling
 * its picker would (THY-2.6).
 */
export function chordList(root: NoteName, accidentals: Accidentals): ChordList {
    const pitchClass = notePitchClass(root);
    const card = (chord: ChordType): ChordCardRef => ({
        kind: 'chord',
        root: rootChoices(pitchClass, chord, accidentals).root,
        chord
    });
    return {
        pitchClass,
        everyday: EVERYDAY.flatMap(id => CHORD_TYPES.filter(type => type.id === id).map(card)),
        groups: CHORD_GROUPS.map(group => ({
            ...group,
            cards: CHORD_TYPES.filter(type => type.group === group.id && !EVERYDAY.includes(type.id)).map(card)
        }))
    };
}
