import { TUNINGS } from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '#lib/settings/settings.ts';
import { NO_CUSTOM_TUNINGS } from '#lib/settings/tunings.ts';
import { chordTile } from '#lib/chords/tile.ts';
import { readChordCard, readScaleCard, type Card, type ListFilter, type ViewOptions } from '#lib/url/routes.ts';
import {
    MAX_GROUP_NAME,
    MAX_PIN_LABEL,
    NO_PINS,
    addGroup,
    deleteGroup,
    moveGroup,
    movePin,
    pinIdentity,
    pinTarget,
    pinTile,
    placeGroup,
    placePin,
    readPinBoard,
    renameGroup,
    type PinBoard,
    type PinTile,
    type Pinnable
} from './pins';

function scale(root: string, type: string): Pinnable {
    const card: Card | undefined = readScaleCard(root, type);
    if (!card) throw new Error(`No card ${root} ${type}`);
    return { kind: 'card', card };
}

function chord(root: string, quality: string, options: ViewOptions): Pinnable {
    const card = readChordCard(root, quality);
    if (!card) throw new Error(`No card ${root} ${quality}`);
    return { kind: 'card', card, options };
}

/** A tile's mini fretboard. */
function neckOf({ diagram }: PinTile) {
    if (diagram === 'later' || diagram?.kind !== 'neck') throw new Error('No neck');
    return diagram;
}

const query = (text: string) => new URLSearchParams(text);
const bass: Settings = { ...DEFAULT_SETTINGS, instrument: 'bass', tuning: TUNINGS.bass[0]?.strings ?? [] };

describe('the pins record', () => {
    it('PIN-6.1 keeps each pin with an id, a URL on this site and a label, in order', () => {
        const board = readPinBoard({
            pins: [
                { id: 'a', url: '/scales/G/major?pos=2', label: '  G major  ' },
                { id: 'b', url: 'https://example.com/', label: 'Elsewhere' },
                { id: 'c', url: '//example.com/scales', label: 'Elsewhere too' },
                { id: 'f', url: '/\\example.com/scales', label: 'Elsewhere by a backslash' },
                { id: 'g', url: '/\t/example.com/scales', label: 'Elsewhere by a tab' },
                { id: 'h', url: '/scales\n', label: 'A newline' },
                { id: 'a', url: '/scales/D/dorian', label: 'Same id' },
                { id: 'd', url: '/scales/D/dorian', label: '   ' },
                { id: 'e', url: '/tuner', label: 'From a newer version' },
                'nonsense'
            ]
        });

        expect(board.pins).toEqual([
            { id: 'a', url: '/scales/G/major?pos=2', label: 'G major' },
            { id: 'e', url: '/tuner', label: 'From a newer version' }
        ]);
    });

    it('PIN-6.1 reads nothing stored, or nothing readable, as no pins', () => {
        expect(readPinBoard(undefined).pins).toEqual([]);
        expect(readPinBoard({ pins: 'all of them' }).pins).toEqual([]);
    });

    it('PIN-1.3 cuts a long label', () => {
        const board = readPinBoard({ pins: [{ id: 'a', url: '/scales', label: 'x'.repeat(100) }] });
        expect(board.pins[0]?.label).toHaveLength(MAX_PIN_LABEL);
    });
});

describe("the board's groups", () => {
    // Ungrouped A and B, then Practice with C and D, then Gig with E.
    const board: PinBoard = readPinBoard({
        groups: [
            { id: 'practice', name: 'Practice' },
            { id: 'gig', name: 'Gig' }
        ],
        pins: [
            { id: 'e', url: '/scales/E/major', label: 'E', group: 'gig' },
            { id: 'c', url: '/scales/C/major', label: 'C', group: 'practice' },
            { id: 'a', url: '/scales/A/major', label: 'A' },
            { id: 'd', url: '/scales/D/major', label: 'D', group: 'practice' },
            { id: 'b', url: '/scales/B/major', label: 'B' }
        ]
    });

    /** The board as its sections, ungrouped (`-`) first, each with its pins' labels. */
    const layout = (each: PinBoard) =>
        [undefined, ...each.groups.map(group => group.id)].map(section => [
            section ?? '-',
            each.pins
                .filter(pin => pin.group === section)
                .map(pin => pin.label)
                .join('')
        ]);
    const order = (each: PinBoard) => each.pins.map(pin => pin.label).join('');

    it("PIN-2.1 keeps the ungrouped pins first, then each group's in the groups' order", () => {
        expect(order(board)).toBe('ABCDE');
        expect(layout(board)).toEqual([
            ['-', 'AB'],
            ['practice', 'CD'],
            ['gig', 'E']
        ]);
    });

    it('PIN-2.4 keeps each group with an id and a name no group before it has', () => {
        const read = readPinBoard({
            groups: [
                { id: 'a', name: '  Practice  ' },
                { id: 'b', name: 'PRACTICE' },
                { id: 'a', name: 'Same id' },
                { id: 'c', name: '   ' },
                { id: '', name: 'No id' },
                { id: 'd', name: 'x'.repeat(100) },
                'nonsense'
            ],
            pins: [{ id: 'p', url: '/scales', label: 'Scales', group: 'b' }]
        });

        expect(read.groups.map(group => group.id)).toEqual(['a', 'd']);
        expect(read.groups[0]?.name).toBe('Practice');
        expect(read.groups[1]?.name).toHaveLength(MAX_GROUP_NAME);
        // A pin whose group wasn't kept is ungrouped.
        expect(read.pins[0]).toEqual({ id: 'p', url: '/scales', label: 'Scales' });
    });

    it('PIN-1.3 puts a pin in a group, last, or ungrouped', () => {
        expect(layout(placePin(board, 'a', 'gig', Infinity))).toEqual([
            ['-', 'B'],
            ['practice', 'CD'],
            ['gig', 'EA']
        ]);
        expect(layout(placePin(board, 'c', undefined, Infinity))).toEqual([
            ['-', 'ABC'],
            ['practice', 'D'],
            ['gig', 'E']
        ]);
        expect(placePin(board, 'a', 'nowhere', 0)).toBe(board);
        expect(placePin(board, 'z', 'gig', 0)).toBe(board);
    });

    it('PIN-2.3 drops a pin at a place in any group', () => {
        expect(layout(placePin(board, 'e', 'practice', 1))).toEqual([
            ['-', 'AB'],
            ['practice', 'CED'],
            ['gig', '']
        ]);
        expect(layout(placePin(board, 'a', undefined, 1))).toEqual([
            ['-', 'BA'],
            ['practice', 'CD'],
            ['gig', 'E']
        ]);
        expect(order(placePin(board, 'b', undefined, -3))).toBe('BACDE');
    });

    it('PIN-2.3 moves a pin up and down within its group, staying put at either end', () => {
        expect(order(movePin(board, 'd', -1))).toBe('ABDCE');
        expect(order(movePin(board, 'c', 1))).toBe('ABDCE');
        expect(movePin(board, 'c', -1)).toBe(board);
        expect(movePin(board, 'b', 1)).toBe(board);
        expect(movePin(board, 'e', 1)).toBe(board);
    });

    it('PIN-1.3 and PIN-2.4 add a group from a pin, or take the one of that name', () => {
        const added = addGroup(board, '  Bass ', 'a');
        expect(added.groups.map(group => group.name)).toEqual(['Practice', 'Gig', 'Bass']);
        expect(layout(added).at(-1)?.[1]).toBe('A');

        const taken = addGroup(board, 'gig', 'a');
        expect(taken.groups).toEqual(board.groups);
        expect(layout(taken)).toEqual([
            ['-', 'B'],
            ['practice', 'CD'],
            ['gig', 'EA']
        ]);

        expect(addGroup(board, '   ', 'a')).toBe(board);
        expect(addGroup(NO_PINS, 'Empty').groups.map(group => group.name)).toEqual(['Empty']);
    });

    it("PIN-2.4 renames a group, but not to nothing or another group's name", () => {
        expect(renameGroup(board, 'gig', ' Saturday ').groups[1]?.name).toBe('Saturday');
        expect(renameGroup(board, 'gig', 'GIG').groups[1]?.name).toBe('GIG');
        expect(renameGroup(board, 'gig', 'practice')).toBe(board);
        expect(renameGroup(board, 'gig', '  ')).toBe(board);
    });

    it('PIN-2.3 and PIN-2.4 move and drop a group with its pins', () => {
        expect(order(moveGroup(board, 'gig', -1))).toBe('ABECD');
        expect(order(moveGroup(board, 'practice', 1))).toBe('ABECD');
        expect(moveGroup(board, 'practice', -1)).toBe(board);
        expect(moveGroup(board, 'gig', 1)).toBe(board);
        expect(placeGroup(board, 'gig', 0).groups.map(group => group.id)).toEqual(['gig', 'practice']);
        expect(placeGroup(board, 'practice', 5).groups.map(group => group.id)).toEqual(['gig', 'practice']);
    });

    it('PIN-2.4 deletes a group with its pins, or moves them to the end of the ungrouped ones', () => {
        expect(layout(deleteGroup(board, 'practice', 'ungroup'))).toEqual([
            ['-', 'ABCD'],
            ['gig', 'E']
        ]);
        expect(layout(deleteGroup(board, 'practice', 'delete'))).toEqual([
            ['-', 'AB'],
            ['gig', 'E']
        ]);
    });
});

describe('pinning a view', () => {
    it("PIN-1.1 saves a card's URL with its options, and its title as the label", () => {
        expect(pinTarget(scale('G', 'major'), query('pos=2&labels=notes'), DEFAULT_SETTINGS)).toEqual({
            url: '/scales/G/major?pos=2&labels=notes',
            label: 'G major'
        });
    });

    it('PIN-1.1 writes the URL as the app does, dropping what it cannot read', () => {
        expect(pinTarget(scale('Fs', 'dorian'), query('nps=9&deg=31&oct1=2'), DEFAULT_SETTINGS).url).toBe(
            '/scales/Fs/dorian?oct1=2'
        );
    });

    it("PIN-1.4 keeps the URL's instrument, tuning and capo", () => {
        expect(pinTarget(scale('D', 'major'), query('tuning=drop-d&capo=2'), DEFAULT_SETTINGS).url).toBe(
            '/scales/D/major?inst=guitar&tuning=drop-d&capo=2'
        );
    });

    it("PIN-1.4 adds the settings' instrument, tuning and capo when they aren't the defaults", () => {
        expect(pinTarget(scale('G', 'major'), query(''), DEFAULT_SETTINGS).url).toBe('/scales/G/major');
        expect(pinTarget(scale('G', 'major'), query('oct1=1'), bass).url).toBe('/scales/G/major?oct1=1&inst=bass');
        expect(pinTarget(scale('G', 'major'), query(''), { ...DEFAULT_SETTINGS, capo: 3 }).url).toBe(
            '/scales/G/major?capo=3'
        );
        const dropD = TUNINGS.guitar.find(tuning => tuning.id === 'drop-d')?.strings ?? [];
        expect(pinTarget(scale('G', 'major'), query(''), { ...DEFAULT_SETTINGS, tuning: dropD }).url).toBe(
            '/scales/G/major?inst=guitar&tuning=drop-d'
        );
    });

    it('PIN-1.1 saves a filtered list with its filter', () => {
        expect(
            pinTarget({ kind: 'list', list: '/scales', filter: { root: 'Eb' } }, query('root=Eb'), DEFAULT_SETTINGS)
        ).toEqual({
            url: '/scales?root=Eb',
            label: 'Scales'
        });
    });

    it('PIN-1.1 saves the Chords list on a root or in a key, and tells them apart', () => {
        const key = { root: 'A', mode: 'minor' } as const;
        const list = (filter: ListFilter): Pinnable => ({ kind: 'list', list: '/chords', filter });
        expect(pinTarget(list({ key }), query('key=A-minor'), DEFAULT_SETTINGS)).toEqual({
            url: '/chords?key=A-minor',
            label: 'Chords'
        });
        expect(pinTarget(list({ root: 'A' }), query(''), DEFAULT_SETTINGS).url).toBe('/chords?root=A');
        expect(pinIdentity('/chords?key=A-minor&capo=2')).toBe('/chords?key=A-minor');
        expect(pinIdentity('/chords?root=A')).toBe('/chords?root=A');
    });

    it('PIN-1.4 saves a chord with the voicing shown and its tuning, even Standard, named with its inversion', () => {
        const options = { inv: 1, v: '032010', key: 'G-major' } as const;
        expect(pinTarget(chord('C', 'major', options), query('key=G-major'), DEFAULT_SETTINGS)).toEqual({
            url: '/chords/C/major?inv=1&v=032010&key=G-major&inst=guitar',
            label: 'C/E'
        });
        // Its card gives the options, not the URL, which on bass may hold what the card ignores.
        expect(pinTarget(chord('C', 'major', {}), query('inv=1&v=032010&inst=bass'), DEFAULT_SETTINGS)).toEqual({
            url: '/chords/C/major?inst=bass',
            label: 'C'
        });
    });

    it("PIN-1.2 knows a card's pins by its path, and a list's by its filter, whatever their options", () => {
        expect(pinIdentity('/scales/G/major?pos=2&inst=bass')).toBe('/scales/G/major');
        expect(pinIdentity('/scales?root=Eb&capo=2')).toBe('/scales?root=Eb');
        expect(pinIdentity('/scales?root=D')).not.toBe(pinIdentity('/scales?root=Eb'));
    });
});

describe("a pin's tile", () => {
    it('PIN-2.2 draws a pinned position on its frets, with only its notes', () => {
        const tile = pinTile('/scales/G/major?pos=2', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS);

        expect(tile.detail).toBe('A shape');
        expect(tile.context).toBeUndefined();
        const diagram = neckOf(tile);
        expect(diagram.cells?.length).toBeGreaterThan(0);
        for (const cell of diagram.cells ?? []) {
            expect(cell.fret).toBeGreaterThanOrEqual(diagram.range.from);
            expect(cell.fret).toBeLessThanOrEqual(diagram.range.to);
        }
    });

    it('PIN-2.2 names a pinned bass box with its size, as Home has no Positions row', () => {
        expect(pinTile('/scales/G/major?oct1=1', bass, NO_CUSTOM_TUNINGS).detail).toBe(
            '1 octave · Box 1 · from the E string'
        );
        // A pin of a two-octave box, which v0.1.0 had, is the full neck.
        expect(pinTile('/scales/G/major?oct2=1', bass, NO_CUSTOM_TUNINGS).detail).toBe('Full neck');
    });

    it('PIN-2.2 draws the full neck as an octave from the capo', () => {
        const tile = pinTile('/scales/A/minor-pentatonic?capo=2', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS);

        expect(tile.detail).toBe('Full neck');
        expect(neckOf(tile).range).toEqual({ from: 2, to: 14 });
        expect(neckOf(tile).cells).toBeUndefined();
    });

    it('PIN-2.2 names the instrument, tuning and capo when they differ from the settings', () => {
        expect(pinTile('/scales/G/major?inst=bass', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS).context).toBe(
            'Bass · Standard'
        );
        expect(pinTile('/scales/G/major?inst=bass', bass, NO_CUSTOM_TUNINGS).context).toBeUndefined();
        expect(pinTile('/scales/G/major?tuning=drop-d&capo=2', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS).context).toBe(
            'Guitar · Drop D · Capo 2'
        );
    });

    it('DIAG-5.1 draws a chord’s voicing, named as on its card, once its drawing has loaded', () => {
        const tile = (url: string, settings = DEFAULT_SETTINGS) => pinTile(url, settings, NO_CUSTOM_TUNINGS, chordTile);
        expect(pinTile('/chords/F/major?v=133211', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS)).toEqual({ diagram: 'later' });

        const f = tile('/chords/F/major?v=133211&inst=guitar');
        expect(f).toMatchObject({
            detail: 'E shape, 1st fret',
            diagram: { kind: 'box', title: 'F, E shape, 1st fret' }
        });
        expect(tile('/chords/C/major?v=x32010').detail).toBe('C shape, open');
        expect(tile('/chords/D/m7?v=x5756x').detail).toBe('Drop 2, 5th fret');
        // A triad's string set is named too (CHD-7.4), and ignored on any other chord.
        expect(tile('/chords/C/major?v=x32010&set=1').detail).toBe('C shape, open · strings 1–3');
        expect(tile('/chords/D/m7?v=x5756x&set=1').detail).toBe('Drop 2, 5th fret');
        expect(tile('/chords/G/major?v=355433&capo=2')).toMatchObject({
            detail: 'E shape, 5th fret',
            context: 'Guitar · Standard · Capo 2'
        });
        expect(tile('/chords/C/major?inv=1&v=032010')).toMatchObject({ diagram: { title: 'C/E, C shape, open' } });
    });

    it('CHD-3.2 draws the voicing a chord’s card opens on where the URL has none it can use', () => {
        const tile = (url: string) => pinTile(url, DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS, chordTile);
        expect(tile('/chords/C/major').detail).toBe('C shape, open');
        expect(tile('/chords/C/major?v=x02220').detail).toBe('C shape, open');
    });

    it('CTX-2.2 draws a chord on bass as its arpeggio', () => {
        const tile = pinTile('/chords/C/9', bass, NO_CUSTOM_TUNINGS, chordTile);
        expect(tile.detail).toMatch(/^Arpeggio, \d+(st|nd|rd|th) fret$/u);
        expect(neckOf(tile).cells).toHaveLength(5);
        // From an open string, as E's is, it has no fret to name.
        expect(pinTile('/chords/E/major', bass, NO_CUSTOM_TUNINGS, chordTile).detail).toBe('Arpeggio, open');
    });

    it('CHD-6.4 draws a shape from Identify, without the voicing data, on guitar and bass', () => {
        const tile = pinTile('/chords/identify?f=032010&inst=guitar', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS);
        expect(tile).toMatchObject({
            detail: 'Frets 032010',
            diagram: { kind: 'box', voicing: { frets: [0, 3, 2, 0, 1, 0] }, title: 'Frets 032010' }
        });
        const range = (url: string) => neckOf(pinTile(url, bass, NO_CUSTOM_TUNINGS)).range;
        expect(range('/chords/identify?f=x320')).toEqual({ from: 0, to: 3 });
        expect(range('/chords/identify?f=8-7-5-x')).toEqual({ from: 5, to: 8 });
        expect(range('/chords/identify?f=x-10-9-0')).toEqual({ from: 0, to: 10 });
        expect(pinTile('/chords/identify', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS)).toEqual({});
    });

    it('CHD-6.4 and PIN-1.2 pin each shape on its own, in its tuning, by the name given', () => {
        const pin = (f: string) =>
            pinTarget(
                { kind: 'card', card: { kind: 'identify' }, options: { f }, label: 'C/E' },
                new URLSearchParams(),
                DEFAULT_SETTINGS
            );
        expect(pin('032010')).toEqual({ url: '/chords/identify?f=032010&inst=guitar', label: 'C/E' });
        expect(pinIdentity(pin('032010').url)).not.toBe(pinIdentity(pin('x32010').url));
    });

    it('PIN-2.6 names the key of a pinned Chords list', () => {
        expect(pinTile('/chords?key=Fs-dorian', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS).detail).toBe('in F♯ Dorian');
        expect(pinTile('/chords?root=Eb', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS).detail).toBe('on E♭');
    });

    it("PIN-2.6 shows a pinned list's filter as text, without a diagram", () => {
        expect(pinTile('/scales?root=Eb', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS)).toEqual({ detail: 'on E♭' });
    });

    it('PIN-2.2 shows only the label for a URL this version cannot read', () => {
        expect(pinTile('/tuner', DEFAULT_SETTINGS, NO_CUSTOM_TUNINGS)).toEqual({});
    });
});
