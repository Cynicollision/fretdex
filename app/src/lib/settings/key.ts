import {
    PICKER_ROOTS,
    isOfferedRoot,
    noteLabel,
    notePitchClass,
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
    /** What the button shows, a black key's both names (`G♯/A♭`), though the mode may offer only one. */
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
 * A root picker's 12 buttons for a scale or chord quality (THY-2.2, THY-2.5, THY-2.6): each names the root
 * both ways, so either can be found, and offers the spellings `fretkit` does: one, where the other's key would need a
 * double sharp or flat.
 */
export function rootButtons(type: Rooted): KeyRootButton[] {
    return PICKER_ROOTS.map(({ pitchClass, spellings }) => {
        const offered = spellings.filter(spelling => isOfferedRoot(spelling, type));
        return { pitchClass, spellings: offered, label: spellings.map(noteLabel).join('/') };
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

/** The key in another mode, on the same root if it's offered there, or else the spelling that is (A♯ minor to B♭ Dorian). */
export function changeMode(key: PickedKey, mode: KeyMode, accidentals: Accidentals): PickedKey {
    if (isOfferedRoot(key.root, modeScale(mode))) return { root: key.root, mode };
    return pickKey(notePitchClass(key.root), mode, accidentals);
}

/** The key's root's other spelling one tap away, if the mode offers it (D♭ major beside C♯ major). */
export function otherSpelling({ root, mode }: PickedKey): NoteName | undefined {
    const button = rootButtons(modeScale(mode)).find(({ pitchClass }) => pitchClass === notePitchClass(root));
    return button?.spellings.find(spelling => spelling !== root);
}
