import {
    arpeggioShape,
    chordVoicings,
    inversions,
    parseVoicing,
    readVoicing,
    spellChord,
    voicingNotes
} from '@fretdex/fretkit';
import type { DrawChord } from '#lib/pins/pins.ts';
import { ordinal } from '#lib/scales/card.ts';
import { chordSounds } from './card';
import { chordName } from './names';
import { fitsInversion, voicingLine } from './voicings';

/**
 * A chord pin's tile (DIAG-5.1), drawn as its card opens: the URL's voicing, or the first where it has none the chord
 * has (CHD-3.2), and on bass the arpeggio shape (CTX-2.2). It needs the voicing data, so Home imports this module only
 * for a board with a chord on it.
 */
export const chordTile: DrawChord = (card, options, { instrument, tuning, capo }) => {
    // Its notes are the ones that sound (CTX-3.6); a tile has no labels, so how they're spelled doesn't show.
    const sounding = spellChord(chordSounds(card, capo, 'auto', undefined), card.chord);
    if (instrument === 'bass') {
        const shape = arpeggioShape(tuning, sounding, capo);
        if (!shape) return {};
        const detail = `Arpeggio, ${shape.from === 0 ? 'open' : `${ordinal(shape.from)} fret`}`;
        return {
            detail,
            diagram: {
                kind: 'neck',
                tuning,
                set: sounding,
                range: { from: shape.from, to: shape.to },
                capo,
                cells: shape.cells,
                title: `${chordName(card.root, card.chord)}, ${detail}`
            }
        };
    }
    const chord = spellChord(card.root, card.chord);
    const inversion = inversions(card.chord).find(({ number }) => number === options.inv)?.number ?? 0;
    const frets = options.v === undefined ? undefined : parseVoicing(options.v, tuning.length);
    const asked = frets && readVoicing(tuning, chord, frets, capo);
    const voicing = asked && fitsInversion(asked, inversion) ? asked : chordVoicings(tuning, chord, inversion, capo)[0];
    if (!voicing) return {};
    // The strings its neck shows shapes on tell it from a pin of the same voicing (CHD-7.4).
    const strings = card.chord.group === 'triads' ? options.set : undefined;
    const detail =
        voicingLine(voicing, capo) +
        (strings === undefined ? '' : ` · strings ${String(strings)}–${String(strings + 2)}`);
    return {
        detail,
        diagram: {
            kind: 'box',
            voicing,
            notes: voicingNotes(tuning, sounding, voicing.frets, capo),
            capo,
            title: `${chordName(card.root, card.chord, voicing.inversion)}, ${detail}`
        }
    };
};
