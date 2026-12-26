import { TUNINGS, parseVoicing, readShape } from '@fretdex/fretkit';
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import ShapeBox from './ShapeBox.svelte';

const STANDARD = TUNINGS.guitar[0]?.strings ?? [];

interface Options {
    readonly capo?: number;
    readonly handedness?: 'right' | 'left';
}

async function show(slug: string, { capo = 0, handedness = 'right' }: Options = {}) {
    cleanup();
    const frets = parseVoicing(slug, 6) ?? [];
    const ontap = vi.fn();
    await render(ShapeBox, {
        frets,
        notes: readShape(STANDARD, frets, capo, 'auto').notes,
        capo,
        handedness,
        ontap
    });
    return ontap;
}

const spot = (name: string) => page.getByRole('button', { name, exact: true });
const spots = () => Array.from(document.querySelectorAll<HTMLElement>('.spot'));
const texts = (selector: string) =>
    Array.from(document.querySelectorAll(selector)).map(element => element.textContent.trim());

describe('ShapeBox', () => {
    it('CHD-6.1 starts blank, five frets from the nut, and reports a tap on a fret or above a string', async () => {
        const ontap = await show('xxxxxx');
        expect(document.querySelectorAll('.muted')).toHaveLength(6);
        expect(spots()).toHaveLength(36);
        await spot('String 6, fret 3').click();
        await spot('String 1, open').click();
        expect(ontap.mock.calls).toEqual([
            [0, 3],
            [5, 0]
        ]);
    });

    it('CHD-6.1 labels its dots with note names, the first name’s root a square', async () => {
        await show('x02010');
        expect(texts('.dot')).toEqual(['E', 'C']);
        expect(texts('.open')).toEqual(['A', 'G', 'E']);
        expect(texts('.open.root')).toEqual(['A']);
        await expect.element(spot('String 4, fret 2')).toHaveAttribute('aria-pressed', 'true');
        await expect.element(spot('String 5, open')).toHaveAttribute('aria-pressed', 'true');
        await expect.element(spot('String 6, open')).toHaveAttribute('aria-pressed', 'false');
    });

    it('CHD-6.1 moves a fret at a time, a string set out of view showing its fret above it', async () => {
        await show('x32010');
        await expect.element(page.getByRole('button', { name: /Lower/u })).toBeDisabled();
        for (let i = 0; i < 2; i++) await page.getByRole('button', { name: /Higher/u }).click();
        await expect.element(page.getByText('Frets 3–7')).toBeVisible();
        expect(texts('.away')).toEqual(['2', '1']);
        expect(texts('.dot')).toEqual(['C']);
        expect(texts('.start')).toEqual(['3fr']);
    });

    it('CHD-6.1 opens on a shape up the neck, and goes no higher than its end', async () => {
        await show('x-x-x-22-22-22');
        await expect.element(page.getByText('Frets 20–24')).toBeVisible();
        await expect.element(page.getByRole('button', { name: /Higher/u })).toBeDisabled();
        expect(texts('.dot')).toHaveLength(3);
    });

    it('CHD-6.3 counts its frets from the guitar’s nut with a capo, which is drawn, and taps from the capo', async () => {
        const ontap = await show('x32010', { capo: 2 });
        await expect.element(page.getByText('Frets 3–7')).toBeVisible();
        expect(texts('.side')).toEqual(['Capo 2']);
        expect(texts('.dot')).toEqual(['D', 'F♯', 'D']);
        await spot('String 5, fret 5').click();
        expect(ontap).toHaveBeenCalledWith(1, 3);
    });

    it('APP-5.1 and APP-5.6 keep every spot a tap target within a 320 px screen, either way round', async () => {
        await page.viewport(320, 700);
        document.body.style.margin = '0';
        document.body.style.padding = '0 16px';
        for (const handedness of ['right', 'left'] as const) {
            await show('8-10-10-9-8-8', { handedness });
            for (const button of spots()) {
                const box = button.getBoundingClientRect();
                expect(box.width).toBeGreaterThan(43.9);
                expect(box.height).toBeGreaterThan(43.9);
                expect(box.left).toBeGreaterThanOrEqual(0);
                expect(box.right).toBeLessThanOrEqual(320);
            }
        }
        document.body.removeAttribute('style');
    });

    it('DIAG-2.1 mirrors its spots with its strings for the left hand', async () => {
        await show('x32010', { handedness: 'left' });
        const dot = document.querySelector('.dot[data-fret="3"]')?.getBoundingClientRect();
        const button = spot('String 5, fret 3').element().getBoundingClientRect();
        expect((dot?.left ?? 0) + (dot?.width ?? 0) / 2).toBeCloseTo(button.left + button.width / 2, 0);
    });
});
