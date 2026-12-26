import { AudioEngine, type Voice } from '@fretdex/audio';
import { stringNumber, type Instrument, type MappedNote } from '@fretdex/fretkit';
import type { TappedFret } from '#lib/diagrams/fretboard.ts';
import type { ChordPlay } from '#lib/settings/settings.ts';

/**
 * The app's one audio engine. It makes no audio context until the first tap plays something (AUD-1.1); the root
 * layout keeps its volume and mute in step with the settings (AUD-1.2).
 */
export const sound = new AudioEngine();

/** The voice an instrument's fretboard plays in (AUD-7.1). */
export function instrumentVoice(instrument: Instrument): Voice {
    return instrument === 'guitar' ? 'guitar' : 'bass';
}

/** Plays a tapped fret at the pitch it sounds, capo included, cutting only the note on its string (AUD-4.1, AUD-1.3). */
export function playFret(tapped: Pick<TappedFret, 'string' | 'midi'>, instrument: Instrument): void {
    sound.play({ midi: tapped.midi, voice: instrumentVoice(instrument), channel: `string:${String(tapped.string)}` });
}

/** Plays a key tapped on the enlarged keyboard in the electric piano (AUD-4.1, AUD-7.1). */
export function playKey(midi: number): void {
    sound.play({ midi, voice: 'piano', channel: `key:${String(midi)}` });
}

/** A note of a chord: the string it's on (1 = the highest) and the pitch it sounds. */
export interface StringNote {
    readonly string: number;
    readonly midi: number;
}

/** The notes of a shape, given as each string's, lowest first, `undefined` for a muted one, for `playChord`. */
export function stringNotes(notes: readonly (MappedNote | undefined)[]): StringNote[] {
    return notes.flatMap((note, i) =>
        note === undefined ? [] : { string: stringNumber(i, notes.length), midi: note.midi }
    );
}

/** How far apart a strum's notes are, in seconds (AUD-2.1). */
const STRUM_GAP = 0.03;

/**
 * Plays a chord's notes, given lowest string first, one after another (**Strum**) or all at once (**Block**), stopping
 * what was sounding (AUD-2, AUD-1.3). Each rings on its own string's channel. No notes play nothing.
 */
export function playChord(notes: readonly StringNote[], how: ChordPlay, instrument: Instrument): void {
    if (notes.length === 0) return;
    const voice = instrumentVoice(instrument);
    const gap = how === 'strum' ? STRUM_GAP : 0;
    sound.run(
        {
            events: notes.map((note, i) => ({ beat: i * gap, event: note })),
            length: notes.length * STRUM_GAP,
            loop: false
        },
        {
            // A beat a second, so the gap is in seconds.
            bpm: 60,
            note: ({ string, midi }) => ({ midi, voice, channel: `string:${String(string)}` })
        }
    );
}
