import { afterEach, describe, expect, it, vi } from 'vitest';
import { playChord, playFret, playKey, sound } from './sound';

describe('sound', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("AUD-4.1 and AUD-7.1 play a tapped fret in the instrument's voice, on its string's channel", () => {
        const play = vi.spyOn(sound, 'play').mockImplementation(() => {});

        playFret({ string: 6, fret: 3, midi: 43, note: 'G2' }, 'guitar');
        playFret({ string: 4, fret: 0, midi: 28, note: 'E1' }, 'bass');

        expect(play.mock.calls).toEqual([
            [{ midi: 43, voice: 'guitar', channel: 'string:6' }],
            [{ midi: 28, voice: 'bass', channel: 'string:4' }]
        ]);
    });

    it('AUD-2.1 and AUD-2.2 strum a chord 30 ms a note from the lowest, or play it all at once', () => {
        const run = vi.spyOn(sound, 'run').mockReturnValue({ setTempo: () => {}, stop: () => {}, playing: true });
        const notes = [
            { string: 5, midi: 48 },
            { string: 4, midi: 52 },
            { string: 3, midi: 55 }
        ];

        playChord(notes, 'strum', 'guitar');
        playChord(notes, 'block', 'guitar');

        const seconds = run.mock.calls.map(([track, { bpm }]) =>
            track.events.map(({ beat }) => Number(((beat * 60) / bpm).toFixed(3)))
        );
        expect(seconds).toEqual([
            [0, 0.03, 0.06],
            [0, 0, 0]
        ]);
        const [track, options] = run.mock.calls[0] ?? [];
        expect(track?.events.map(({ event }) => options?.note(event))).toEqual([
            { midi: 48, voice: 'guitar', channel: 'string:5' },
            { midi: 52, voice: 'guitar', channel: 'string:4' },
            { midi: 55, voice: 'guitar', channel: 'string:3' }
        ]);
    });

    it('AUD-2 plays nothing for no notes', () => {
        const run = vi.spyOn(sound, 'run');
        run.mockClear();
        playChord([], 'strum', 'guitar');
        expect(run).not.toHaveBeenCalled();
    });

    it('AUD-4.1 and AUD-7.1 play a tapped key in the electric piano, each key on its own channel', () => {
        const play = vi.spyOn(sound, 'play').mockImplementation(() => {});

        playKey(60);

        expect(play).toHaveBeenCalledWith({ midi: 60, voice: 'piano', channel: 'key:60' });
    });
});
