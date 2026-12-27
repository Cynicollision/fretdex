import { CHORD_TYPES, PICKER_ROOTS, SCALE_TYPES } from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '#lib/settings/settings.ts';
import {
    canonicalQuery,
    cardModule,
    cardPath,
    cardTitle,
    moduleOfPath,
    readCardPath,
    readChordCard,
    readKey,
    readModesCard,
    readScaleCard,
    degreesOf,
    readListFilter,
    readViewOptions,
    writeDegrees,
    writeKey,
    writeListQuery,
    withViewOption,
    type Card,
    type ListPath
} from './routes';

function path(card: Card | undefined): string | undefined {
    return card === undefined ? undefined : cardPath(card);
}

function title(card: Card | undefined): string | undefined {
    return card === undefined ? undefined : cardTitle(card);
}

const ROOT_SLUGS = PICKER_ROOTS.flatMap(root => root.spellings).map(note => note.replace('#', 's'));

describe('card paths', () => {
    it('APP-3.1 reads back every card the app writes', () => {
        for (const root of ROOT_SLUGS) {
            for (const scale of SCALE_TYPES) {
                expect(path(readScaleCard(root, scale.id))).toBe(`/scales/${root}/${scale.id}`);
            }
            for (const chord of CHORD_TYPES) {
                expect(path(readCardPath(`/chords/${root}/${chord.id}`))).toBe(`/chords/${root}/${chord.id}`);
            }
        }
    });

    it('APP-3.4 writes sharps as s, and reads # (a decoded %23) and any case', () => {
        expect(path(readScaleCard('F#', 'major'))).toBe('/scales/Fs/major');
        expect(path(readScaleCard('fs', 'major'))).toBe('/scales/Fs/major');
        expect(path(readScaleCard('F♯', 'major'))).toBe('/scales/Fs/major');
        expect(path(readScaleCard('ess', 'lydian'))).toBe('/scales/Ess/lydian');
    });

    it('THY-2.5 opens a root reached by a link as written, even one no picker offers', () => {
        expect(path(readScaleCard('As', 'dorian'))).toBe('/scales/As/dorian');
        expect(path(readScaleCard('Es', 'major'))).toBe('/scales/Es/major');
    });

    it('MODE-1.7 gives each mode one card, its scale card', () => {
        expect(readScaleCard('G', 'dorian')).toMatchObject({ kind: 'scale', scale: { id: 'dorian' } });
        expect(path(readScaleCard('G', 'ionian'))).toBe('/scales/G/ionian');
    });

    it('APP-3.1 reads a card from its whole path, as its route does', () => {
        expect(path(readCardPath('/scales/Fs/dorian'))).toBe('/scales/Fs/dorian');
        expect(path(readCardPath('/scales/F%23/dorian'))).toBe('/scales/Fs/dorian');
        expect(path(readCardPath('/modes/Db'))).toBe('/modes/Db');
        expect(readCardPath('/scales')).toBeUndefined();
        expect(readCardPath('/scales/G/major/extra')).toBeUndefined();
        expect(readCardPath('/chords/G')).toBeUndefined();
        expect(path(readCardPath('/chords/identify'))).toBe('/chords/identify');
        expect(cardModule('identify')).toBe('/');
        expect(readCardPath('/triads/G/major')).toBeUndefined();
    });

    it("APP-3.5 reads nothing for a root or scale it doesn't know", () => {
        expect(readScaleCard('H', 'major')).toBeUndefined();
        expect(readScaleCard('G', 'bebop')).toBeUndefined();
        expect(readScaleCard('E2', 'major')).toBeUndefined();
        expect(readScaleCard('Fsss', 'major')).toBeUndefined();
        expect(readScaleCard('', 'major')).toBeUndefined();
    });
});

describe('the Modes overview', () => {
    it('MODE-1.10 reads its root from the path and writes it as the app does', () => {
        expect(path(readModesCard('Fs'))).toBe('/modes/Fs');
        expect(path(readModesCard('F#'))).toBe('/modes/Fs');
        expect(path(readModesCard('bb'))).toBe('/modes/Bb');
        expect(title(readModesCard('Fs'))).toBe('Modes of F♯ major');
        expect(readModesCard('H')).toBeUndefined();
        // G𝄪 major's 7th, and so its Locrian's root, would be F♯𝄪.
        expect(readModesCard('Gss')).toBeUndefined();
        expect(readModesCard('Fbb')).toBeUndefined();
        expect(path(readModesCard('Gs'))).toBe('/modes/Gs');
        expect(readModesCard('E2')).toBeUndefined();
    });

    it('APP-1.3 goes back Home, and MODE-1.15 takes the labels and the override', () => {
        expect(cardModule('modes')).toBe('/');
        const modes = (query: string) => canonicalQuery('modes', new URLSearchParams(query), DEFAULT_SETTINGS);
        expect(modes('mode=dorian&compare=lydian&capo=2')).toBe('?capo=2');
        expect(modes('capo=2&nps=1&labels=notes')).toBe('?labels=notes&capo=2');
    });
});

describe('cardTitle', () => {
    it('APP-3.6 names the card', () => {
        expect(title(readScaleCard('G', 'harmonic-minor'))).toBe('G harmonic minor');
        expect(title(readScaleCard('Fs', 'major'))).toBe('F♯ major');
        expect(title(readScaleCard('Bb', 'phrygian-dominant'))).toBe('B♭ Phrygian dominant');
        expect(title(readScaleCard('D', 'dorian'))).toBe('D Dorian');
    });
});

describe('modules', () => {
    it("APP-1.3 and APP-3.5 know each card's list", () => {
        expect(cardModule('scale')).toBe('/scales');
        expect(moduleOfPath('/scales/H/major')?.name).toBe('Scales');
        expect(moduleOfPath('/intervals/b3')).toBeUndefined();
        expect(moduleOfPath('/chords/A/m7')?.name).toBe('Chords');
        expect(moduleOfPath('/triads/A/m')).toBeUndefined();
        expect(moduleOfPath('/nowhere')).toBeUndefined();
    });
});

describe('view options', () => {
    const options = (kind: Parameters<typeof readViewOptions>[0], query: string) =>
        readViewOptions(kind, new URLSearchParams(query));

    it('APP-3.1 reads the options each card takes', () => {
        expect(options('scale', 'pos=3&labels=notes')).toEqual({ pos: 3, labels: 'notes' });
        expect(options('scale', 'nps=7')).toEqual({ nps: 7 });
        expect(options('scale', 'oct1=2')).toEqual({ oct1: 2 });
        expect(options('scale', 'oct2=1')).toEqual({ oct2: 1 });
        expect(options('scale', 'nps=2&oct1=1')).toEqual({ nps: 2 });
        expect(options('scale', 'oct1=1&oct2=1')).toEqual({ oct1: 1 });
        expect(options('scale', 'oct1=3')).toEqual({});
        expect(options('scale', 'box=1')).toEqual({});
        expect(options('scale', 'pos=5&nps=2')).toEqual({ pos: 5 });
    });

    it("ignores options the card doesn't take or can't read", () => {
        expect(options('scale', 'pos=6&nps=0&labels=frets&compare=dorian')).toEqual({});
        expect(options('scale', 'pos=2&nps=3')).toEqual({ pos: 2 });
    });

    it('SCL-2.3 reads highlighted degrees as digits in order, each once', () => {
        expect(options('scale', 'deg=135')).toEqual({ deg: '135' });
        expect(options('scale', 'deg=6')).toEqual({ deg: '6' });
        for (const bad of ['deg=531', 'deg=133', 'deg=09', 'deg=1,3', 'deg='])
            expect(options('scale', bad)).toEqual({});
    });
});

describe("Identify's options", () => {
    it('CHD-6.4 reads the shape, dropping what cannot be one and the options of other cards', () => {
        const options = (query: string) => readViewOptions('identify', new URLSearchParams(query));
        expect(options('f=X-3-2-0-1-0&v=x32010&labels=notes')).toEqual({ f: 'x32010' });
        expect(options('f=x320')).toEqual({ f: 'x320' });
        for (const bad of ['f=', 'f=xxxxxx', 'f=x3y010', 'f=320']) expect(options(bad), bad).toEqual({});
        expect(readViewOptions('chord', new URLSearchParams('f=x32010'))).toEqual({});
    });
});

describe('chord card options', () => {
    const options = (query: string) => readViewOptions('chord', new URLSearchParams(query));

    it('APP-3.5 and APP-3.6 name a chord card by its symbol, and read no other quality', () => {
        expect(title(readChordCard('A', 'm7b5'))).toBe('Am7♭5');
        expect(title(readChordCard('Bb', '7s9'))).toBe('B♭7♯9');
        expect(readChordCard('A', 'm7#5')).toBeUndefined();
        expect(readChordCard('H', 'm7')).toBeUndefined();
        expect(cardModule('chord')).toBe('/chords');
    });

    it('CHD-3.2 and CHD-5.1 read a voicing and an inversion, dropping what they cannot be', () => {
        expect(options('inv=1&v=x32010')).toEqual({ inv: 1, v: 'x32010' });
        expect(options('v=X-3-2-0-1-0')).toEqual({ v: 'x32010' });
        expect(options('v=8-10-10-9-8-8')).toEqual({ v: '8-10-10-9-8-8' });
        for (const bad of [
            'inv=0',
            'inv=4',
            'v=',
            'v=x3y010',
            'v=99-1-1-1-1-1',
            'v=1',
            'v=000000000',
            'v=xxxxxx',
            'pos=2',
            'deg=1'
        ]) {
            expect(options(bad), bad).toEqual({});
        }
    });

    it('CHD-7.1 reads a set of three strings, and keeps it when another option changes', () => {
        expect(options('set=1')).toEqual({ set: 1 });
        expect(options('set=4')).toEqual({ set: 4 });
        for (const bad of ['set=0', 'set=5', 'set=', 'set=1-3']) expect(options(bad), bad).toEqual({});
        expect(readViewOptions('scale', new URLSearchParams('set=1'))).toEqual({});
        const from = new URLSearchParams('set=2&v=x32010&key=G-major');
        expect(withViewOption('chord', from, DEFAULT_SETTINGS, 'inv', 1)).toBe('?inv=1&set=2&key=G-major');
        expect(withViewOption('chord', from, DEFAULT_SETTINGS, 'set', undefined)).toBe('?v=x32010&key=G-major');
    });

    it('CHD-2.3 reads a key as it writes it', () => {
        expect(writeKey({ root: 'F#', mode: 'dorian' })).toBe('Fs-dorian');
        expect(readKey('Bb-minor')).toEqual({ root: 'Bb', mode: 'minor' });
        expect(options('key=f%23-major')).toEqual({ key: 'Fs-major' });
        for (const bad of ['key=C', 'key=C-ionian', 'key=H-major', 'key=C-major-x']) {
            expect(options(bad), bad).toEqual({});
        }
    });

    it('DIAG-2.4 takes no scale degrees', () => {
        expect(options('labels=notes')).toEqual({ labels: 'notes' });
        expect(options('labels=degrees')).toEqual({});
    });

    it('CHD-5.2 drops the voicing when the inversion changes, and keeps it otherwise', () => {
        const from = new URLSearchParams('v=x32010&key=G-major&capo=2');
        expect(withViewOption('chord', from, DEFAULT_SETTINGS, 'inv', 2)).toBe('?inv=2&key=G-major&capo=2');
        expect(withViewOption('chord', from, DEFAULT_SETTINGS, 'labels', 'notes')).toBe(
            '?v=x32010&key=G-major&labels=notes&capo=2'
        );
    });
});

describe('degrees', () => {
    it('SCL-2.3 writes chosen degrees in order, each once, and reads them back', () => {
        expect(writeDegrees([5, 1, 3, 3])).toBe('135');
        expect(writeDegrees([])).toBeUndefined();
        expect(degreesOf('246')).toEqual([2, 4, 6]);
        expect(degreesOf(undefined)).toEqual([]);
    });
});

describe('list queries', () => {
    const read = (list: ListPath, query: string) => readListFilter(list, new URLSearchParams(query));

    it("SCL-1.1 reads the Scales list's root, any spelling", () => {
        expect(read('/scales', 'root=Fs')).toEqual({ root: 'F#' });
        expect(read('/scales', 'root=eb&key=C-major')).toEqual({ root: 'Eb' });
        expect(read('/scales', 'root=H')).toEqual({});
        expect(read('/scales', '')).toEqual({});
    });

    it("CHD-1.3 reads the Chords list's root, or its key over it", () => {
        expect(read('/chords', 'root=Bb')).toEqual({ root: 'Bb' });
        expect(read('/chords', 'key=Fs-dorian&root=Bb')).toEqual({ key: { root: 'F#', mode: 'dorian' } });
        expect(read('/chords', 'key=nonsense&root=Bb')).toEqual({ root: 'Bb' });
        // Some of its chords would need a triple flat.
        expect(read('/chords', 'key=Bbb-minor')).toEqual({});
    });

    it('APP-3.1 writes the filter before the override, each list its own', () => {
        expect(writeListQuery('/scales', { root: 'F#' }, { capo: 2 })).toBe('?root=Fs&capo=2');
        expect(writeListQuery('/chords', { root: 'Bb' }, {})).toBe('?root=Bb');
        const key = { root: 'A', mode: 'minor' } as const;
        expect(writeListQuery('/chords', { key }, { capo: 2 })).toBe('?key=A-minor&capo=2');
        expect(writeListQuery('/scales', { key }, {})).toBe('');
        expect(writeListQuery('/modes', { root: 'F#' }, {})).toBe('');
        expect(canonicalQuery(undefined, new URLSearchParams('root=C&key=a-minor'), DEFAULT_SETTINGS, '/chords')).toBe(
            '?key=A-minor'
        );
    });
});

describe('canonicalQuery', () => {
    const canonical = (kind: Parameters<typeof canonicalQuery>[0], query: string) =>
        canonicalQuery(kind, new URLSearchParams(query), DEFAULT_SETTINGS);

    it('drops what it cannot read and writes the rest in order', () => {
        expect(canonical('scale', 'capo=2&labels=notes&utm=x&pos=9&nps=2')).toBe('?nps=2&labels=notes&capo=2');
        expect(canonical(undefined, 'pos=2&tuning=drop-d')).toBe('?inst=guitar&tuning=drop-d');
        expect(canonical('scale', 'compare=dorian')).toBe('');
        expect(canonical('scale', 'labels=notes&deg=35')).toBe('?deg=35&labels=notes');
    });

    it("keeps a list's filter and drops what it doesn't take", () => {
        const list = (query: string) =>
            canonicalQuery(undefined, new URLSearchParams(query), DEFAULT_SETTINGS, '/scales');
        expect(list('pos=2&root=%23&root=fs')).toBe('');
        expect(list('pos=2&root=fs')).toBe('?root=Fs');
        expect(list('root=Bb&capo=3')).toBe('?root=Bb&capo=3');
    });

    it('keeps a query it wrote as it is', () => {
        for (const query of ['?pos=2&labels=degrees&inst=bass&tuning=drop-d&capo=0', '']) {
            expect(canonical('scale', query)).toBe(query);
        }
    });
});

describe('withViewOption', () => {
    const query = (text: string) => new URLSearchParams(text);

    it('APP-3.2 changes one option and writes the query in order, before the override', () => {
        expect(withViewOption('scale', query('inst=bass&capo=2'), DEFAULT_SETTINGS, 'labels', 'notes')).toBe(
            '?labels=notes&inst=bass&capo=2'
        );
        expect(withViewOption('scale', query('labels=notes&pos=1'), DEFAULT_SETTINGS, 'labels', undefined)).toBe(
            '?pos=1'
        );
    });

    it('keeps one of a position and a 3-notes-per-string pattern, the one just chosen', () => {
        expect(withViewOption('scale', query('pos=2&labels=notes'), DEFAULT_SETTINGS, 'nps', 3)).toBe(
            '?nps=3&labels=notes'
        );
        expect(withViewOption('scale', query('nps=3'), DEFAULT_SETTINGS, 'pos', 1)).toBe('?pos=1');
        expect(withViewOption('scale', query('nps=3'), DEFAULT_SETTINGS, 'pos', undefined)).toBe('?nps=3');
        expect(withViewOption('scale', query('nps=3&labels=notes'), DEFAULT_SETTINGS, 'oct1', 2)).toBe(
            '?oct1=2&labels=notes'
        );
        expect(withViewOption('scale', query('oct1=2'), DEFAULT_SETTINGS, 'oct2', 1)).toBe('?oct2=1');
        expect(withViewOption('scale', query('oct2=1'), DEFAULT_SETTINGS, 'nps', 1)).toBe('?nps=1');
    });
});
