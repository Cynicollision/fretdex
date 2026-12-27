import { expect, test } from '@playwright/test';

/** Screens with the most to fit across a narrow phone: long names, four inversions, the root picker, a capo. */
const SCREENS = [
    '/chords?root=C',
    '/chords?key=Bb-minor&capo=2',
    '/chords/A/m7b5',
    '/chords/Fs/mmaj7?capo=2',
    '/chords/C/major?set=2',
    '/chords/identify?f=x32010',
    '/scales/D/dorian?pos=2'
];

/** What doesn't fit: the page scrolling sideways, a control running past its edges, and a name broken inside a word. */
function misfits(): string[] {
    const found: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth) found.push(`the page is ${String(root.scrollWidth)} wide`);
    for (const element of document.querySelectorAll('main button, main label, main h1')) {
        if (!element.checkVisibility() || element.closest('[aria-label="Shape"]')) continue;
        const name = element.textContent.trim();
        if (element.scrollWidth > element.clientWidth + 1) found.push(`"${name}" runs out of its box`);
        const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        while (texts.nextNode()) {
            const text = texts.currentNode as Text;
            for (const word of text.data.matchAll(/[\p{L}\p{N}♯♭()]+/gu)) {
                const range = document.createRange();
                range.setStart(text, word.index);
                range.setEnd(text, word.index + word[0].length);
                // A word in two fonts has a box for each, side by side; on two lines, one is a line lower.
                const boxes = [...range.getClientRects()];
                const drop = Math.max(...boxes.map(box => box.top)) - Math.min(...boxes.map(box => box.top));
                if (drop > Math.min(...boxes.map(box => box.height)) / 2) found.push(`"${word[0]}" is broken`);
            }
        }
    }
    return found;
}

for (const size of ['100%', '150%', '200%']) {
    test(`APP-5.6 and APP-6.5 fit a 320-wide phone with the system text at ${size}`, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 700 });
        for (const path of SCREENS) {
            await page.goto(path);
            await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
            await page.evaluate(fontSize => {
                document.documentElement.style.fontSize = fontSize;
                for (const details of document.querySelectorAll('details')) details.open = true;
            }, size);
            await expect.poll(() => page.evaluate(misfits), path).toEqual([]);
        }
    });
}
