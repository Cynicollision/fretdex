import {
    TUNINGS,
    chordType,
    parseVoicing,
    readVoicing,
    spellChord,
    voicingNotes,
    type Barre,
    type NoteName
} from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { TILE_BOX } from '#lib/diagrams/chord-box.ts';
import ChordBox from './ChordBox.svelte';

const STANDARD = TUNINGS.guitar[0]?.strings ?? [];

interface Options {
    sounds?: NoteName;
    capo?: number;
    handedness?: 'right' | 'left';
    labels?: 'notes' | 'intervals' | 'none';
    size?: 'full' | 'tile' | 'strip';
    fingers?: readonly (number | null)[];
    barres?: readonly Barre[];
}

async function show(root: NoteName, quality: string, slug: string, options: Options = {}) {
    cleanup();
    const type = chordType(quality);
    const frets = parseVoicing(slug, 6);
    const voicing = type && frets && readVoicing(STANDARD, spellChord(root, type), frets, options.capo);
    if (!voicing) throw new Error(`${slug} isn't ${root}${quality}`);
    await render(ChordBox, {
        frets: voicing.frets,
        notes: voicingNotes(STANDARD, spellChord(options.sounds ?? root, type), voicing.frets, options.capo),
        barres: options.barres ?? voicing.barres,
        ...(options.fingers ? { fingers: options.fingers } : {}),
        capo: options.capo ?? 0,
        labels: options.labels ?? 'intervals',
        handedness: options.handedness ?? 'right',
        size: options.size ?? 'full'
    });
}

const all = (selector: string) => Array.from(document.querySelectorAll<SVGElement>(selector));
const texts = (selector: string) => all(selector).map(element => element.textContent.trim());
const box = (element: Element | undefined) => element?.getBoundingClientRect() ?? new DOMRect();

describe('ChordBox', () => {
    it('DIAG-2.1 marks muted strings with a cross and open ones with a labelled ring, an open root’s a square', async () => {
        await show('A', 'm7', 'x02010');

        expect(all('.muted')).toHaveLength(1);
        expect(texts('.open')).toEqual(['1', '♭7', '5']);
        expect(all('.open.root rect')).toHaveLength(1);
        expect(all('.open circle')).toHaveLength(2);
        expect(texts('.dot')).toEqual(['5', '♭3']);
    });

    it('DIAG-2.3 lies a barre under a label for each string that sounds there, its roots square', async () => {
        await show('F', 'major', '133211');

        const bar = box(all('.barre')[0]);
        const atBarre = all('.dot[data-fret="1"]');
        expect(all('.barre')).toHaveLength(1);
        expect(atBarre.map(dot => dot.textContent.trim())).toEqual(['1', '5', '1']);
        for (const dot of atBarre) {
            expect(box(dot).left).toBeGreaterThanOrEqual(bar.left - 1);
            expect(box(dot).right).toBeLessThanOrEqual(bar.right + 1);
            expect(box(dot.querySelector('rect, circle') ?? undefined).height).toBeCloseTo(bar.height, 0);
        }
        expect(all('.dot.root rect')).toHaveLength(3);
    });

    it('DIAG-2.3 draws two barres on one fret, as in C9/G', async () => {
        await show('C', '9', '332333', {
            barres: [
                { fret: 3, from: 6, to: 5 },
                { fret: 3, from: 3, to: 1 }
            ]
        });
        expect(all('.barre')).toHaveLength(2);
    });

    it('DIAG-2.2 and DIAG-2.6 number a box up the neck from the nut, and draw the capo as its nut below', async () => {
        await show('G', 'major', '355433', { capo: 2, sounds: 'A' });
        expect(texts('.start')).toEqual(['5fr']);
        expect(all('.nut')).toHaveLength(0);

        await show('G', 'major', '320003', { capo: 2, sounds: 'A', labels: 'notes' });
        expect(texts('.side')).toEqual(['Capo 2']);
        expect(all('.nut[data-capo="2"]')).toHaveLength(1);
        // Notes are the ones that sound (CTX-3.6).
        expect(texts('.dot')).toEqual(['A', 'C♯', 'A']);
    });

    it('DIAG-2.4 puts finger numbers under their strings, and none for a voicing without them', async () => {
        await show('C', 'major', 'x32010', { fingers: [null, 3, 2, null, 1, null] });
        expect(texts('.finger')).toEqual(['3', '2', '1']);
        expect(texts('.quiet')).toEqual(['Fingers']);

        await show('C', 'major', 'x32010');
        expect(texts('.finger, .quiet')).toEqual([]);
    });

    it('DIAG-2.1 mirrors for the left hand, its labels upright', async () => {
        await show('C', 'major', 'x32010');
        const right = all('.dot').map(dot => box(dot).left);
        expect(right).toEqual([...right].sort((a, b) => a - b));

        await show('C', 'major', 'x32010', { handedness: 'left' });
        const left = all('.dot').map(dot => box(dot).left);
        expect(left).toEqual([...left].sort((a, b) => b - a));
        expect(texts('.dot')).toEqual(['1', '3', '1']);
    });

    it('DIAG-5.1 draws the strip’s size with its marks and roots but no labels', async () => {
        await show('C', 'major', '8-10-10-9-8-8', { size: 'strip' });
        expect(texts('.dot, .open').join('')).toBe('');
        expect(all('.dot.root rect')).toHaveLength(3);
        expect(texts('text')).toEqual(['8']);
        expect(box(all('svg')[0]).width).toBeLessThanOrEqual(88);
    });

    it('DIAG-5.1 draws a pin tile’s size without labels, centred and the size the tile keeps for it', async () => {
        await show('C', 'major', '8-10-10-9-8-8', { size: 'tile' });
        expect(texts('.dot, .open').join('')).toBe('');
        expect(texts('text')).toEqual(['8']);
        expect(box(all('svg')[0]).width).toBe(TILE_BOX.width);
        expect(box(all('svg')[0]).height).toBe(TILE_BOX.height);
        expect(TILE_BOX.width).toBeLessThanOrEqual(150);
    });
});
