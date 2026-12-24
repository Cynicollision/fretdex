import {
    PICKER_ROOTS,
    isOfferedRoot,
    noteLabel,
    rootChoices,
    scaleType,
    type Accidentals,
    type NoteName,
    type Rooted,
    type ScaleType
} from '@fretdex/fretkit';
import { KEY_MODES, type PickedKey, type KeyMode } from './settings';

/** A key picker's button for one of the 12 roots (THY-2.2). */
export interface KeyRootButton {
    readonly pitchClass: number;
    /** The spellings it offers in the mode: a white key's letter, or a black key's sharp and flat unless one is refused. */
    readonly spellings: readonly NoteName[];
    /** The spellings as the button shows them: `C♯/D♭`. */
    readonly label: string;
}

/** The scale a key's mode is read as. */
export function modeScale(mode: KeyMode): ScaleType {
    const id = KEY_MODES.find(candidate => candidate.id === mode)?.scale ?? 'major';
    const type = scaleType(id);
    if (type === undefined) throw new Error(`No scale ${id}`);
    return type;
}

/**
 * A root picker's 12 buttons for a scale or chord quality (THY-2.2, THY-2.5, THY-2.6): each shows the spellings `fretkit` offers for it, so
 * a black key whose other spelling would need a double sharp or flat shows one name.
 */
export function rootButtons(type: Rooted): KeyRootButton[] {
    return PICKER_ROOTS.map(({ pitchClass, spellings }) => {
        const offered = spellings.filter(spelling => isOfferedRoot(spelling, type));
        return { pitchClass, spellings: offered, label: offered.map(noteLabel).join('/') };
    });
}

/** A key's name as shown: "C major", "F♯ Dorian". */
export function keyLabel({ root, mode }: PickedKey): string {
    return `${noteLabel(root)} ${KEY_MODES.find(candidate => candidate.id === mode)?.name ?? mode}`;
}

/** The key a root button opens: the spelling `rootChoices` gives on the accidentals setting (THY-2.2). */
export function pickKey(pitchClass: number, mode: KeyMode, accidentals: Accidentals): PickedKey {
    return { root: rootChoices(pitchClass, modeScale(mode), accidentals).root, mode };
}
