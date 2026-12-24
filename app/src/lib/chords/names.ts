import {
    inversions,
    noteLabel,
    spellChord,
    type ChordType,
    type InversionNumber,
    type NoteName
} from '@fretdex/fretkit';

/** Text written with `b` and `#`, as `fretkit` writes chord symbols and numerals, as shown on screen (THY-1.5). */
export function symbolLabel(text: string): string {
    return text.replaceAll('b', '♭').replaceAll('#', '♯');
}

/**
 * A chord's symbol as shown, an inversion with its bass note (CHD-5.2): `Am7♭5`, `C/E`. An inversion the chord doesn't
 * have (CHD-5.1) gives the symbol alone.
 */
export function chordName(root: NoteName, type: ChordType, inversion: InversionNumber = 0): string {
    const name = noteLabel(root) + symbolLabel(type.symbol);
    const bass = inversions(type).find(({ number }) => number === inversion)?.bass;
    if (inversion === 0 || bass === undefined) return name;
    const note = spellChord(root, type).notes[type.intervals.indexOf(bass)];
    return note === undefined ? name : `${name}/${noteLabel(note)}`;
}
