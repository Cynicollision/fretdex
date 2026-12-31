import { expect, test, type Page } from '@playwright/test';
import { storedSettings } from './stored.ts';

/** The path and query the page is on. */
function where(page: Page): string {
    const url = new URL(page.url());
    return url.pathname + url.search;
}

const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const voicing = (page: Page) => page.getByRole('group', { name: 'Voicing', exact: true });
const strip = (page: Page) => page.getByRole('group', { name: 'Voicings', exact: true });

test('CHD-1 lists the everyday chords on a root, with the rest behind More chords, still open on the way back', async ({
    page
}) => {
    await page.goto('/chords');
    await expect(page.getByRole('link', { name: 'Cm7 Minor 7th' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Cm7♭5' })).toHaveCount(0);
    await page.getByText('A', { exact: true }).click();
    await expect.poll(() => where(page)).toBe('/chords?root=A');
    await expect.poll(() => storedSettings(page)).toMatchObject({ key: { root: 'A', mode: 'major' } });

    await page.getByRole('button', { name: 'More chords' }).click();
    await page.getByRole('link', { name: 'Am7♭5' }).click();
    await expect(heading(page)).toHaveText('Am7♭5');
    await expect(page.getByText('A C E♭ G')).toBeVisible();
    await expect(page.getByText('Also written Aø7, A-7♭5.')).toBeVisible();

    await page.getByRole('link', { name: '‹ Back' }).click();
    await expect(page.getByRole('link', { name: 'Am7♭5' })).toBeVisible();
});

test('CHD-3.2 and CHD-3.13 step round the voicings, kept in the URL, and open the rest', async ({ page }) => {
    await page.goto('/chords/D/m7');
    await expect(voicing(page)).toContainText('Dm7 shape');
    await expect(strip(page).getByRole('button')).toHaveCount(3);

    await voicing(page).getByRole('button', { name: 'Next' }).click();
    await expect.poll(() => where(page)).toBe('/chords/D/m7?v=x57565');
    await expect(voicing(page)).toContainText('Am7 shape');
    await expect(voicing(page)).toContainText('Barre, 5th fret');
    // Back to the first, whose URL has no voicing, and round to the last.
    await voicing(page).getByRole('button', { name: 'Previous' }).click();
    await expect.poll(() => where(page)).toBe('/chords/D/m7');
    await voicing(page).getByRole('button', { name: 'Previous' }).click();
    await expect(voicing(page)).toContainText('Em7 shape');

    await page.getByRole('button', { name: 'More voicings (8)' }).click();
    await expect(strip(page).getByRole('button')).toHaveCount(11);
    // Each is named with its frets, as several can share a shape's name (APP-6.4).
    await strip(page).getByRole('button', { name: 'Drop 2, Strings 5–2, 5th fret, frets x 5 7 5 6 x' }).click();
    await expect.poll(() => where(page)).toBe('/chords/D/m7?v=x5756x');

    // A link to one that isn't common opens on it, with the rest in the strip.
    await page.reload();
    await expect(voicing(page)).toContainText('Drop 2');
    await expect(strip(page).getByRole('button')).toHaveCount(11);
});

test('CHD-3.13 shows C’s five CAGED shapes up the neck, and CHD-3.1 the part of one an inversion plays', async ({
    page
}) => {
    await page.goto('/chords/C/major');
    await expect(strip(page).getByRole('button')).toHaveText([
        'C shape',
        '3 A shape',
        '5 G shape',
        '8 E shape',
        '10 D shape',
        'C/E',
        'C/G'
    ]);
    await strip(page).getByRole('button', { name: 'G shape' }).click();
    await expect.poll(() => where(page)).toBe('/chords/C/major?v=875558');
    await expect(voicing(page)).toContainText('Barre, 5th fret');

    await page.goto('/chords/C/major?inv=2&v=xx5558');
    await expect(voicing(page)).toContainText('G shape');
    await expect(voicing(page)).toContainText('Barre, top 4 strings, 5th fret');
});

test('CHD-5.4 ends root position’s row with the common inversions, named and pinned as their own', async ({ page }) => {
    await page.goto('/chords/C/major');
    await strip(page).getByRole('button', { name: 'C/G' }).click();
    await expect.poll(() => where(page)).toBe('/chords/C/major?v=332010');
    await expect(voicing(page)).toContainText('C/G');
    await expect(voicing(page)).toContainText('C shape, open');
    await expect(strip(page).getByRole('button')).toHaveCount(7);
    // Next goes round to the first, and the link opens it again.
    await voicing(page).getByRole('button', { name: 'Next' }).click();
    await expect.poll(() => where(page)).toBe('/chords/C/major');
    await page.goto('/chords/C/major?v=332010');
    await expect(voicing(page)).toContainText('C/G');

    // Hidden, the next C/G takes its place, and the menu has it to show again.
    const menu = page.getByRole('button', { name: 'Hide or show voicings' });
    await menu.click();
    await page.getByRole('button', { name: 'Hide this voicing' }).click();
    await expect(strip(page).getByRole('button', { name: 'C/G, G shape, 5th fret' })).toBeVisible();
    await menu.click();
    await page.getByRole('button', { name: /^Show again: C\/G, C shape, open/u }).click();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(strip(page).getByRole('button', { name: 'C/G, C shape, open' })).toBeVisible();

    await strip(page).getByRole('button', { name: 'C/E' }).click();
    await page.getByRole('button', { name: 'Pin', exact: true }).click();
    await page.goto('/');
    await page.getByRole('link', { name: /C\/E/u }).click();
    await expect.poll(() => where(page)).toContain('/chords/C/major?inv=1&v=032010');
    await expect(heading(page)).toHaveText('C/E');
});

test('CHD-3.13 shows D minor’s five CAGED shapes, and THY-2.2 both names of a black key in its root picker', async ({
    page
}) => {
    await page.goto('/chords/D/m');
    await expect(strip(page).getByRole('button')).toHaveText([
        'Dm shape',
        '2 Cm shape',
        '5 Am shape',
        '7 Gm shape',
        '10 Em shape',
        '7 Dm/A'
    ]);
    await page.goto('/chords/C/major');
    await page.getByText('Root: C').click();
    await page.getByText('G♯/A♭', { exact: true }).click();
    await expect(heading(page)).toHaveText('A♭');
    await expect(page.getByRole('button', { name: 'Spell as G♯' })).toHaveCount(0);
});

/** Counts the audio contexts the page makes: the first sound makes one, and nothing else does (AUD-1.1). */
async function countSounds(page: Page): Promise<() => Promise<number>> {
    await page.addInitScript(() => {
        const counter = window as unknown as { audioContexts: number };
        counter.audioContexts = 0;
        window.AudioContext = class extends window.AudioContext {
            constructor(options?: AudioContextOptions) {
                super(options);
                counter.audioContexts++;
            }
        };
    });
    return () => page.evaluate(() => (window as unknown as { audioContexts: number }).audioContexts);
}

test("CHD-3.2 swipes the box to the next voicing without playing it, and ignores a v that isn't the chord", async ({
    page
}) => {
    const sounds = await countSounds(page);
    await page.goto('/chords/D/m7?v=x32010');
    await expect(voicing(page)).toContainText('Dm7 shape');
    const play = page.getByRole('button', { name: 'Play Dm7' });
    const box = await play.boundingBox();
    if (!box) throw new Error('No box');
    const x = box.x + 250;
    const y = box.y + box.height / 2;
    const drag = async (dx: number, dy: number, button: 'left' | 'right' = 'left') => {
        await page.mouse.move(x, y);
        await page.mouse.down({ button });
        await page.mouse.move(x + dx, y + dy, { steps: 4 });
        await page.mouse.up({ button });
    };

    await drag(-150, 0, 'right');
    await expect(voicing(page)).toContainText('Dm7 shape');
    await drag(-150, 0);
    await expect.poll(() => where(page)).toBe('/chords/D/m7?v=x57565');
    expect(await sounds()).toBe(0);

    // A drag more down than across isn't a swipe.
    await drag(-50, 90);
    await expect(voicing(page)).toContainText('Am7 shape');

    // A finger's swipe sends no click, so the next key press must still play.
    await page.goto('/chords/D/m7');
    expect(await sounds()).toBe(0);
    await play.dispatchEvent('pointerdown', { pointerId: 9, isPrimary: true, button: 0, clientX: x, clientY: y });
    await play.dispatchEvent('pointerup', { pointerId: 9, isPrimary: true, button: 0, clientX: x - 150, clientY: y });
    await expect.poll(() => where(page)).toBe('/chords/D/m7?v=x57565');
    await play.press('Enter');
    await expect.poll(sounds).toBe(1);
});

test('CHD-5 narrows the voicings to an inversion, and a new root keeps it without the voicing or key', async ({
    page
}) => {
    await page.goto('/chords/C/major?v=8-10-10-9-8-8&key=G-major&labels=notes');
    await expect(page.getByText('IV in G major')).toBeVisible();
    await page.getByRole('button', { name: 'C/E 1st' }).click();
    await expect(heading(page)).toHaveText('C/E');
    await expect(page).toHaveTitle('C/E · Fretdex');
    await expect.poll(() => where(page)).toBe('/chords/C/major?inv=1&key=G-major&labels=notes');

    await page.getByText('Root: C').click();
    await page.getByText('F♯/G♭', { exact: true }).click();
    await expect(heading(page)).toHaveText('F♯/A♯');
    await expect.poll(() => where(page)).toBe('/chords/Fs/major?inv=1&labels=notes');
});

test('AUD-2.2 remembers Strum or Block', async ({ page }) => {
    await page.goto('/chords/G/major');
    const how = page.getByRole('group', { name: 'How it plays' });
    await expect(how.getByRole('button', { name: 'Strum' })).toHaveAttribute('aria-pressed', 'true');
    await how.getByRole('button', { name: 'Block' }).click();
    await expect.poll(() => storedSettings(page)).toMatchObject({ chordPlay: 'block' });
    await page.goto('/chords/E/m');
    await expect(how.getByRole('button', { name: 'Block' })).toHaveAttribute('aria-pressed', 'true');
});

test('CTX-3.2, CTX-3.3 and SCL-5.3 link a key’s chords as the shapes to play, saying what they sound', async ({
    page
}) => {
    await page.goto('/scales/A/ionian?capo=2');
    await expect(page.getByText('The shapes to play with the capo at 2.')).toBeVisible();
    await page.getByRole('row', { name: 'IV C Cmaj7' }).getByRole('link', { name: 'C', exact: true }).click();
    await expect(heading(page)).toHaveText('C');
    await expect(page.getByText('· sounds D')).toBeVisible();
    await expect(page.getByText('D F♯ A')).toBeVisible();
    await expect(page.getByText('IV in A major')).toBeVisible();
    await expect.poll(() => where(page)).toBe('/chords/C/major?key=A-major&capo=2');
    await expect(page.locator('.fretboard .dot.ring.dim').first()).toBeVisible();
});

test('CHD-4 and CTX-2.2 show an arpeggio shape on bass, which runs, in place of the box and inversions', async ({
    page
}) => {
    await page.goto('/chords/C/9?inst=bass&inv=1&v=x32010');
    await expect(heading(page)).toHaveText('C9');
    await expect(voicing(page)).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Inversion' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Hide or show voicings' })).toHaveCount(0);
    await expect(page.locator('.fretboard .dot:not(.dim)')).toHaveCount(5);
    await page.getByRole('button', { name: 'Play the arpeggio' }).click();
    await expect(page.locator('.dot.playing')).toHaveCount(1);
    await page.getByRole('button', { name: 'Stop playing the arpeggio' }).click();
    await expect(page.locator('.dot.playing')).toHaveCount(0);
});

test('CHD-1.3 and CTX-2.6 filter the list to a key picked on screen, a mode too, and remember it', async ({ page }) => {
    await page.goto('/chords?root=D');
    await page.getByText('In a key', { exact: true }).click();
    await expect.poll(() => where(page)).toBe('/chords?key=D-major');
    await expect(page.getByRole('heading', { name: 'Chords in D major' })).toBeVisible();
    await expect(page.getByRole('row', { name: 'V A A7' })).toBeVisible();

    await page.getByRole('button', { name: 'Other modes' }).click();
    await page.getByText('Dorian', { exact: true }).click();
    await expect.poll(() => where(page)).toBe('/chords?key=D-dorian');
    await expect.poll(() => storedSettings(page)).toMatchObject({ key: { root: 'D', mode: 'dorian' } });
    await page.getByRole('row', { name: 'i Dm Dm7' }).getByRole('link', { name: 'Dm7' }).click();
    await expect(heading(page)).toHaveText('Dm7');
    await expect(page.getByText('i7 in D Dorian')).toBeVisible();

    // Back keeps the key, and the switch keeps the root.
    await page.getByRole('link', { name: '‹ Back' }).click();
    await expect(page.getByRole('heading', { name: 'Chords in D Dorian' })).toBeVisible();
    await page.getByText('On a root', { exact: true }).click();
    await expect.poll(() => where(page)).toBe('/chords?root=D');
    await expect(page.getByRole('link', { name: 'Dm7 Minor 7th' })).toBeVisible();
    await page.getByText('In a key', { exact: true }).click();
    await expect.poll(() => where(page)).toBe('/chords?key=D-dorian');
});

test('CTX-3.3 lists the shapes that sound the key with a capo', async ({ page }) => {
    await page.goto('/chords?key=A-major&capo=2');
    await expect(page.getByText('The shapes to play with the capo at 2.')).toBeVisible();
    await expect(page.getByRole('row', { name: 'I G Gmaj7' })).toBeVisible();
});

test('CHD-1.2, PIN-1.4 and DIAG-5.1: a pinned voicing shows its box on Home, comes first in the list, and reopens after a relaunch', async ({
    page
}) => {
    await page.goto('/chords/F/major');
    await expect(voicing(page)).toContainText('E shape');
    await page.getByRole('button', { name: 'Pin', exact: true }).click();
    await page.getByRole('button', { name: 'F/A 1st' }).click();
    await expect(heading(page)).toHaveText('F/A');
    await page.getByRole('button', { name: 'Pinned' }).click();
    await page.getByRole('dialog', { name: 'Pinned' }).getByRole('button', { name: 'Pin again' }).click();

    await page.goto('/');
    const tiles = page.getByRole('main').getByRole('listitem');
    await expect(tiles).toHaveCount(2);
    await expect(tiles.nth(1)).toContainText('F/A');
    await page.reload();
    await expect(tiles.first().getByRole('img', { name: 'F, E shape, 1st fret' })).toBeVisible();
    await tiles.first().getByRole('link').click();
    await expect(heading(page)).toHaveText('F');
    expect(where(page)).toBe('/chords/F/major?v=133211&inst=guitar');
    await expect(page.getByRole('button', { name: 'Pinned' })).toBeVisible();

    for (const list of ['/chords?root=F', '/chords?key=C-major']) {
        await page.goto(list);
        await expect(page.getByRole('region', { name: 'Pinned' }).getByRole('link')).toHaveText(['F Major']);
    }
    await page.getByRole('button', { name: 'Pin', exact: true }).click();
    await page.goto('/');
    await expect(tiles.nth(2)).toContainText('in C major');
    await tiles.nth(2).getByRole('link').click();
    await expect(page.getByRole('heading', { name: 'Chords in C major' })).toBeVisible();
});

test('CTX-3.2 spells what a pinned shape sounds as the key does', async ({ page }) => {
    await page.goto('/chords/F/major');
    await page.getByRole('button', { name: 'Pin', exact: true }).click();
    const pinned = page.getByRole('region', { name: 'Pinned' });
    await page.goto('/chords?key=Db-major&capo=1');
    await expect(pinned).toContainText('sounds G♭');
    await page.goto('/chords?root=F&capo=1');
    await expect(pinned).toContainText('sounds F♯');
});

test('PIN-2.2 keeps a pinned chord’s name, without room for a box, when its drawing cannot load', async ({
    browser
}) => {
    // Without the service worker, whose precache would have it.
    const context = await browser.newContext({ serviceWorkers: 'block' });
    const page = await context.newPage();
    await page.goto('/chords/F/major');
    await page.getByRole('button', { name: 'Pin', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Pinned' })).toBeVisible();
    const script = await page.evaluate(async () => {
        // The script with the voicing data, by a voicing in it.
        for (const { name } of performance.getEntriesByType('resource')) {
            if (name.endsWith('.js') && (await (await fetch(name)).text()).includes('x32010')) return name;
        }
        return undefined;
    });
    if (script === undefined) throw new Error('No voicing data');
    await context.route(script, route => route.abort());
    await page.goto('/');
    const tile = page.getByRole('main').getByRole('listitem');
    await expect(tile).toContainText('F');
    await expect.poll(async () => (await tile.boundingBox())?.height ?? 999).toBeLessThan(100);
    await context.close();
});

test('CTX-2.2 pins a chord on bass as its arpeggio', async ({ page }) => {
    await page.goto('/chords/C/9?inst=bass&inv=1&v=x32010');
    await page.getByRole('button', { name: 'Pin', exact: true }).click();
    await page.goto('/');
    const tile = page.getByRole('main').getByRole('link', { name: /C9/u });
    await expect(tile.getByRole('img', { name: /^C9, Arpeggio/u })).toBeVisible();
    await tile.click();
    await expect.poll(() => where(page)).toBe('/chords/C/9?inst=bass');
});

test('CHD-3.6 hides a voicing for good, still opens it from a link, and shows it again from the menu', async ({
    page
}) => {
    await page.goto('/chords/D/m7');
    const menu = page.getByRole('button', { name: 'Hide or show voicings' });
    const sheet = page.getByRole('dialog', { name: 'Dm7 voicings' });
    await expect(voicing(page)).toContainText('Dm7 shape');
    await menu.click();
    await sheet.getByRole('button', { name: 'Hide this voicing' }).click();
    await expect(sheet).toHaveCount(0);
    await expect(voicing(page)).toContainText('Am7 shape');
    expect(where(page)).toBe('/chords/D/m7');

    // The next one's hidden from its own URL, which goes with it.
    await voicing(page).getByRole('button', { name: 'Next' }).click();
    await expect.poll(() => where(page)).toBe('/chords/D/m7?v=10-12-10-10-10-10');
    await menu.click();
    await sheet.getByRole('button', { name: 'Hide this voicing' }).click();
    await expect.poll(() => where(page)).not.toContain('v=10-12-10-10-10-10');

    await page.goto('/chords/D/m7');
    await page.reload();
    await expect(voicing(page)).toContainText('Am7 shape');
    await expect(strip(page).getByRole('button')).toHaveCount(9);
    await expect(strip(page).getByRole('button', { name: 'Dm7 shape' })).toHaveCount(0);

    // A capo doesn't bring them back; a link opens one.
    await page.goto('/chords/D/m7?capo=2');
    await expect(voicing(page)).toContainText('Am7 shape');
    await page.goto('/chords/D/m7?v=xx0211');
    await expect(voicing(page)).toContainText('Dm7 shape');
    await menu.click();
    await expect(sheet).toContainText('This voicing is hidden.');
    await sheet.getByRole('button', { name: /^Show again: Dm7 shape/u }).click();
    await expect(sheet.getByRole('button', { name: 'Hide this voicing' })).toBeVisible();
    await expect(sheet.getByRole('listitem')).toHaveCount(1);
    await sheet.getByRole('button', { name: 'Done' }).click();

    await page.goto('/chords/D/m7');
    await expect(voicing(page)).toContainText('Dm7 shape');
});

test('CHD-3.6 says when every voicing is hidden, and shows them again', async ({ page }) => {
    await page.goto('/chords/C/11?tuning=dadgad');
    await expect(voicing(page)).toBeVisible();
    const count = await strip(page).getByRole('button').count();
    for (let left = count; left > 0; left--) {
        await expect(strip(page).getByRole('button')).toHaveCount(left);
        await page.getByRole('button', { name: 'Hide or show voicings' }).click();
        await page.getByRole('button', { name: 'Hide this voicing' }).click();
    }
    await expect(page.getByText("You've hidden every voicing of C11 in this tuning.")).toBeVisible();
    expect(where(page)).toBe('/chords/C/11?inst=guitar&tuning=dadgad');
    await page.getByRole('button', { name: 'Show them again' }).click();
    await expect(strip(page).getByRole('button')).toHaveCount(count);
});

test('CHD-3.6 never moves on to a voicing already hidden, though a link opened it', async ({ page }) => {
    const hide = async () => {
        await page.getByRole('button', { name: 'Hide or show voicings' }).click();
        await page.getByRole('button', { name: 'Hide this voicing' }).click();
        await expect(page.getByRole('dialog')).toHaveCount(0);
    };
    await page.goto('/chords/D/m7');
    await expect(voicing(page)).toContainText('Dm7 shape');
    await hide();
    await expect(voicing(page)).toContainText('Am7 shape');

    await page.goto('/chords/D/m7?v=xx0211');
    await expect(strip(page).getByRole('button')).toHaveCount(11);
    // Back from the hidden one is the last of the strip, whose next would be the hidden one again.
    await voicing(page).getByRole('button', { name: 'Previous' }).click();
    await expect.poll(() => where(page)).not.toContain('v=xx0211');
    await hide();
    await expect(voicing(page)).toContainText('Am7 shape');
    await expect.poll(() => where(page)).toBe('/chords/D/m7');
    await expect(strip(page).getByRole('button')).toHaveCount(9);
});

test('CHD-7 shows a triad’s shapes on three strings, plays one tapped, and keeps the set on another root', async ({
    page
}) => {
    await page.goto('/chords/C/major?key=G-major');
    const strings = page.getByRole('group', { name: 'Strings', exact: true });
    await expect(strings.getByRole('radio', { name: 'All' })).toBeChecked();
    await expect(page.locator('.fretboard .dot.ring').first()).toBeVisible();

    await strings.getByText('1–3').click();
    await expect.poll(() => where(page)).toBe('/chords/C/major?set=1&key=G-major');
    // The key's scale is left out, as its notes would be among the shapes'.
    await expect(page.locator('.fretboard .dot.ring')).toHaveCount(0);
    await expect(page.locator('.fretboard .dot')).toHaveCount(6);
    await expect(page.locator('.fretboard .shape-label')).toHaveText(['2nd', 'Root']);
    await page.locator('.dot[data-string="3"][data-fret="5"]').click();
    await expect(page.getByText('Root position · C · C E G')).toBeVisible();
    // Off the shapes, a fret is still named as the chord's note, or as outside it, by itself.
    await page.locator('.fretboard svg[data-frets]').click({ position: await fretSpot(page, 5, 3) });
    await expect(page.getByText('C3 · string 5, fret 3 · 1')).toBeVisible();
    await page.locator('.fretboard svg[data-frets]').click({ position: await fretSpot(page, 5, 5) });
    await expect(page.getByText('D3 · string 5, fret 5 · not in the chord')).toBeVisible();

    await page.getByText('Root: C').click();
    await page.getByText('F', { exact: true }).click();
    await expect.poll(() => where(page)).toBe('/chords/F/major?set=1');
    await page.reload();
    await expect(strings.getByRole('radio', { name: '1–3' })).toBeChecked();
});

/** Where a string and fret are on the neck, by the dots of C's shapes on strings 1 to 3: one on each fret asked for. */
async function fretSpot(page: Page, string: number, fret: number): Promise<{ x: number; y: number }> {
    return page.locator('.fretboard svg[data-frets]').evaluate(
        (svg, at) => {
            const centre = (selector: string) => {
                const box = svg.querySelector(`${selector} :is(circle, rect)`)?.getBoundingClientRect();
                if (!box) throw new Error(`No dot at ${selector}`);
                return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
            };
            const from = svg.getBoundingClientRect();
            const first = centre('.dot[data-string="1"]').y;
            const gap = centre('.dot[data-string="2"]').y - first;
            return {
                x: centre(`.dot[data-fret="${String(at.fret)}"]`).x - from.x,
                y: first + gap * (at.string - 1) - from.y
            };
        },
        { string, fret }
    );
}

test('CHD-7.2 says so when no shape fits on the strings chosen', async ({ page }) => {
    // Sounding G, its shapes on strings 1 to 3 are 7 8 7, below the capo, and 12 12 10 and 16 15 15, each partly out.
    await page.goto('/chords/Ab/major?set=1&capo=11');
    await expect(page.getByText('No shape fits on these strings within the fret range.')).toBeVisible();
    await expect(page.getByText('Tap a shape to hear it.')).toHaveCount(0);
});

test('CHD-7.1 has no string sets on another chord, or on bass', async ({ page }) => {
    await page.goto('/chords/C/7?set=1');
    await expect(heading(page)).toHaveText('C7');
    await expect(page.locator('.fretboard .dot').first()).toBeVisible();
    await expect(page.getByRole('group', { name: 'Strings', exact: true })).toHaveCount(0);
    await expect(page.locator('.fretboard .shape-label')).toHaveCount(0);

    await page.goto('/chords/C/major?set=1&inst=bass');
    await expect(page.getByRole('button', { name: 'Play the arpeggio' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Strings', exact: true })).toHaveCount(0);
});

test('CHD-7.4 pins a triad on its string set', async ({ page }) => {
    await page.goto('/chords/A/m?set=2');
    await page.getByRole('button', { name: 'Pin', exact: true }).click();
    await page.goto('/');
    const tile = page.getByRole('link', { name: 'Am' });
    await expect(tile).toContainText('strings 2–4');
    await tile.click();
    await expect.poll(() => where(page)).toContain('set=2');
    await expect(page.getByRole('radio', { name: '2–4' })).toBeChecked();
});
