import { diatonicChords, shapeRoot, type Accidentals, type DiatonicChord } from '@fretdex/fretkit';
import { chordLabel, numeralLabel } from '#lib/scales/card.ts';
import { modeScale } from '#lib/settings/key.ts';
import type { PickedKey } from '#lib/settings/settings.ts';
import type { ChordCardRef } from '#lib/url/routes.ts';

/** One of a key's chords: the shape to play, and its name as a table lists it (`B°`). */
export interface KeyChord {
    readonly card: ChordCardRef;
    readonly label: string;
}

/** The chords on one degree of a key. */
export interface KeyDegree {
    readonly degree: number;
    /** The triad's roman numeral in the key, as shown: `♭III`, `vi°`. */
    readonly numeral: string;
    readonly triad: KeyChord;
    readonly seventh: KeyChord;
}

/**
 * A key's triads and 7th chords, degree by degree (CHD-1.3, SCL-5.3). The key is the one that sounds, so with a capo
 * they're the shapes that sound its chords (CTX-3.3): A major with the capo at 2 has G, Am, Bm, C and so on.
 */
export function keyChords({ root, mode }: PickedKey, capo: number, accidentals: Accidentals): KeyDegree[] {
    const scale = modeScale(mode);
    const chord = ({ root, type, suffix }: DiatonicChord): KeyChord => {
        // The major scale's modes stack only into chords the Chords list has (`DiatonicChord.type`).
        if (type === undefined) throw new Error(`No chord card for ${root}${suffix}`);
        const shape = shapeRoot(root, type, capo, accidentals);
        return { card: { kind: 'chord', root: shape, chord: type }, label: chordLabel(shape, suffix) };
    };
    const sevenths = diatonicChords(root, scale, 4);
    return diatonicChords(root, scale, 3).flatMap((triad, i) => {
        const seventh = sevenths[i];
        return seventh === undefined
            ? []
            : {
                  degree: triad.degree,
                  numeral: numeralLabel(triad.numeral),
                  triad: chord(triad),
                  seventh: chord(seventh)
              };
    });
}
