import { expect, test, type Page } from '@playwright/test';

/** The path and query the page is on. */
function where(page: Page): string {
    const url = new URL(page.url());
    return url.pathname + url.search;
}

const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const names = (page: Page) => page.getByRole('list', { name: 'Names' }).getByRole('link');
const spot = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('CHD-6 names a shape as it’s set, from the menu, and opens a name’s card on it', async ({ page }) => {
    await page.goto('/chords');
    await page.getByRole('button', { name: 'Fretdex menu' }).click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await menu.getByRole('link', { name: 'Identify' }).click();
    await expect(heading(page)).toHaveText('Identify');
    await expect(page.getByRole('button', { name: 'Pin', exact: true })).toHaveCount(0);

    await spot(page, 'String 6, open').click();
    await expect(page.getByText('Every string sounds E.')).toBeVisible();
    await spot(page, 'String 5, fret 2').click();
    await expect(page.getByText("E up to B. It's the power chord E5.")).toBeVisible();
    for (const name of ['String 6, open', 'String 5, open', 'String 4, fret 2', 'String 3, open']) {
        await spot(page, name).click();
    }
    await spot(page, 'String 2, fret 1').click();
    await expect.poll(() => where(page)).toBe('/chords/identify?f=x0201x');
    await expect(names(page)).toContainText(['Am7', 'C6/A', 'C/A']);

    // In the menu it's a tool, not a screen of Chords.
    await page.getByRole('button', { name: 'Fretdex menu' }).click();
    await expect(menu.getByRole('link', { name: 'Identify' })).toHaveAttribute('aria-current', 'page');
    await expect(menu.getByRole('link', { name: 'Chords' })).not.toHaveAttribute('aria-current');
    await page.keyboard.press('Escape');

    await names(page).nth(1).click();
    await expect(heading(page)).toHaveText('C6/A');
    expect(where(page)).toBe('/chords/C/6?inv=3&v=x0201x');
    await expect(
        page.getByRole('group', { name: 'Voicings', exact: true }).locator('[aria-pressed="true"]')
    ).toHaveCount(1);

    await page.getByRole('link', { name: '‹ Back' }).click();
    await expect(names(page)).toHaveCount(3);
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect.poll(() => where(page)).toBe('/chords/identify');
    await expect(page.getByText('Tap the frets of a shape')).toBeVisible();
});

test('CHD-6.1 keeps every one of a quick run of taps', async ({ page }) => {
    await page.goto('/chords/identify');
    await expect(heading(page)).toHaveText('Identify');
    await page.evaluate(() => {
        for (const name of ['String 5, fret 3', 'String 4, fret 2', 'String 3, open', 'String 2, fret 1']) {
            document.querySelector<HTMLElement>(`[aria-label="${name}"]`)?.click();
        }
    });
    await expect.poll(() => where(page)).toBe('/chords/identify?f=x3201x');
    await expect(names(page)).toContainText(['C']);
});

test('CHD-6.1 keeps a tap that undoes the one before it, however soon', async ({ page }) => {
    await page.goto('/chords/identify?f=x32010');
    await expect(names(page)).toHaveCount(1);
    await page.evaluate(() => {
        const spot = document.querySelector<HTMLElement>('[aria-label="String 5, fret 3"]');
        spot?.click();
        spot?.click();
    });
    // Long enough for a change to the URL to have landed.
    await page.waitForTimeout(300);
    expect(where(page)).toBe('/chords/identify?f=x32010');
    await expect(names(page)).toContainText(['C']);
});

test('CHD-6.1 opens the neck on a shape up it, with bass from the settings', async ({ page }) => {
    await page.goto('/chords/identify?f=x-10-9-8');
    await page.getByRole('button', { name: /Guitar/u }).click();
    const sheet = page.getByRole('dialog', { name: 'Instrument and tuning' });
    await sheet.getByText('Bass', { exact: true }).click();
    await sheet.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByText('Frets 8–')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Frets 8–')).toBeVisible();
    await expect(page.locator('.fretboard .dot')).toHaveCount(3);
});

test('CHD-6.3 names the shape and what it sounds with a capo, in another tuning', async ({ page }) => {
    await page.goto('/chords/identify?f=000232&tuning=drop-d&capo=2');
    await expect(names(page)).toHaveCount(1);
    await expect(names(page)).toContainText('sounds E');
    await names(page).click();
    await expect(heading(page)).toHaveText('D');
    await expect.poll(() => where(page)).toBe('/chords/D/major?v=000232&inst=guitar&tuning=drop-d&capo=2');
});

test('CHD-6.1 and CTX-2.2 set a shape on the fretboard on bass, a note a string', async ({ page }) => {
    await page.goto('/chords/identify?inst=bass&f=x320');
    const dots = page.locator('.fretboard .dot');
    await expect(dots).toHaveText(['C', 'E', 'G']);
    await expect(names(page)).toContainText(['C']);
    await dots.filter({ hasText: 'E' }).click();
    await expect.poll(() => where(page)).toBe('/chords/identify?f=x3x0&inst=bass');
    await expect(page.getByText('C up to G')).toBeVisible();
    await expect(names(page)).toHaveCount(0);
});

test('CHD-6.4 pins a shape by its name, each a pin of its own, and reopens it from its tile', async ({ page }) => {
    await page.goto('/chords/identify?f=032010');
    await page.getByRole('button', { name: 'Pin', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Pinned' })).toBeVisible();
    await spot(page, 'String 6, open').click();
    await expect(page.getByRole('button', { name: 'Pin', exact: true })).toBeVisible();

    await page.goto('/');
    const tile = page.getByRole('main').getByRole('listitem');
    await expect(tile).toContainText('C/E');
    await expect(tile.getByRole('img', { name: 'Frets 032010' })).toBeVisible();
    await tile.getByRole('link').click();
    await expect(heading(page)).toHaveText('Identify');
    expect(where(page)).toBe('/chords/identify?f=032010&inst=guitar');
    await expect(page.getByRole('button', { name: 'Pinned' })).toBeVisible();
});
