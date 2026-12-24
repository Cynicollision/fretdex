import type { Playback } from '@fretdex/audio';
import type { FretboardCell, Instrument } from '@fretdex/fretkit';
import { runTrack, type RunNote } from '#lib/scales/run.ts';
import { instrumentVoice, sound } from './sound';

/** A card's run (AUD-3): plays some notes up and back down, saying which one sounds so that the card can light it. */
export class RunPlayer {
    /** The note that sounds now. */
    lit: RunNote | undefined = $state();
    running = $state(false);
    #playback: Playback | undefined;
    /** Notes handed over ahead of their time, lit once the audio clock reaches it (AUD-3.2). */
    #due: { readonly note: RunNote; readonly time: number }[] = [];
    #frame: number | undefined;

    /** Plays notes, lowest first, up and back down (`runTrack`) at a tempo; nothing where there are none. */
    play(cells: readonly FretboardCell[], instrument: Instrument, bpm: number): void {
        this.stop();
        if (cells.length === 0) return;
        const voice = instrumentVoice(instrument);
        const finished = () => this.#finished();
        this.running = true;
        this.#playback = sound.run(runTrack(cells), {
            bpm,
            note: ({ cell }) => ({ midi: cell.midi, voice, channel: `string:${String(cell.string)}` }),
            onevent: (note, time) => this.#due.push({ note, time }),
            onend: finished,
            // Stopped by a tap or another sound (AUD-1.3).
            onstop: finished
        });
        this.#frame = requestAnimationFrame(this.#light);
    }

    stop(): void {
        if (this.#playback) this.#playback.stop();
        else this.#finished();
    }

    // Read from the audio clock on each frame rather than timed by the page's, as the clock stands still while a
    // phone starts audio on the first sound.
    #light = () => {
        const now = sound.currentTime;
        while (this.#due[0] && this.#due[0].time <= now) this.lit = this.#due.shift()?.note;
        this.#frame = requestAnimationFrame(this.#light);
    };

    #finished(): void {
        if (this.#frame !== undefined) cancelAnimationFrame(this.#frame);
        this.#frame = undefined;
        this.#due = [];
        this.#playback = undefined;
        this.lit = undefined;
        this.running = false;
    }
}
