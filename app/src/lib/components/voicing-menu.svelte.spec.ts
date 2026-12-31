import '#lib/styles/tokens.css';
import '#lib/styles/base.css';
import { TUNINGS, chordType, chordVoicings, spellChord, voicingNotes, type Voicing } from '@fretdex/fretkit';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { voicingDetail, voicingName } from '#lib/chords/voicings.ts';
import VoicingMenu from './VoicingMenu.svelte';

const STANDARD = TUNINGS.guitar[0]?.strings ?? [];

afterEach(() => {
    document.documentElement.style.fontSize = '';
});

describe('VoicingMenu', () => {
    it.each(['100%', '150%', '200%'])(
        'CHD-3.6 and APP-6.5 fit the hidden voicings to a narrow phone with the system text at %s',
        async size => {
            await page.viewport(320, 700);
            document.documentElement.style.fontSize = size;
            const type = chordType('mmaj7');
            if (!type) throw new Error('No quality');
            const chord = spellChord('C', type);
            const [chosen, ...hidden] = chordVoicings(STANDARD, chord);
            await render(VoicingMenu, {
                of: 'x',
                title: 'Cm(maj7) voicings',
                chosen,
                hidden,
                capo: 0,
                notesOf: ({ frets }: Voicing) => voicingNotes(STANDARD, chord, frets),
                labelOf: (voicing: Voicing) => ({ name: voicingName(voicing), detail: voicingDetail(voicing, 0) }),
                onhide: () => undefined,
                onshow: () => undefined
            });
            await page.getByRole('button', { name: 'Hide or show voicings' }).click();
            await expect.element(page.getByRole('button', { name: /^Show again/u }).first()).toBeVisible();

            const dialog = document.querySelector('dialog');
            expect(dialog?.scrollWidth).toBe(dialog?.clientWidth);
            for (const row of document.querySelectorAll('dialog li')) {
                expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
                // On one line, rather than squeezed until its words break.
                const button = row.querySelector('button');
                if (!button) throw new Error('No button');
                expect(button.offsetHeight).toBeLessThan(2.6 * parseFloat(getComputedStyle(button).fontSize));
            }
        }
    );
});
