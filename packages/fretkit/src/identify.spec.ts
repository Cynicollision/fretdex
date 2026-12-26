import { describe, expect, it } from 'vitest';
import { CHORD_TYPES, chordSymbol, inversions, spellChord } from './chord';
import { chordVoicings, readVoicing } from './chord-voicings';
import { readShape, type ChordName, type RootAndBass, type ShapeReading } from './identify';
import { PICKER_ROOTS, rootFor, type Accidentals } from './root';
import { TUNINGS } from './tuning';
import { parseVoicing, voicingSlug } from './voicing';

const tuning = (id: string, instrument: 'guitar' | 'bass' = 'guitar') =>
    TUNINGS[instrument].find(({ id: other }) => other === id)?.strings ?? [];
const STANDARD = tuning('standard');

interface Options {
    readonly strings?: readonly string[];
    readonly capo?: number;
    readonly accidentals?: Accidentals;
}

function read(slug: string, { strings = STANDARD, capo = 0, accidentals = 'auto' }: Options = {}): ShapeReading {
    const frets = parseVoicing(slug, strings.length);
    if (!frets) throw new Error(`Not a voicing: ${slug}`);
    return readShape(strings, frets, capo, accidentals);
}

const slash = ({ root, bass }: RootAndBass, suffix = '') => root + suffix + (bass === undefined ? '' : `/${bass}`);
const symbol = (name: ChordName) => slash(name, name.type.symbol);
const names = (...args: Parameters<typeof read>) => read(...args).names.map(symbol);
const notes = (...args: Parameters<typeof read>) => read(...args).notes.map(note => note?.note);

describe('readShape', () => {
    it('CHD-6.2 names a shape, an inversion by its slash name', () => {
        expect(names('x32010')).toEqual(['C']);
        expect(names('032010')).toEqual(['C/E']);
        expect(names('xx0232')).toEqual(['D']);
        expect(names('020100')).toEqual(['E7']);
        expect(names('x7678x')).toEqual(['E7#9']);
    });

    it('CHD-6.2 gives every name the notes fit, simplest first', () => {
        expect(names('x02010')).toEqual(['Am7', 'C6/A', 'C/A']);
        expect(names('3x2010')).toEqual(['C/G']);
        expect(names('3x2210')).toEqual(['Am7/G', 'C6/G', 'Am/G']);
        expect(names('x35555')).toEqual(['C6', 'Am7/C']);
        expect(names('x32210')).toEqual(['Am/C', 'C6']);
        expect(names('x33333').slice(0, 2)).toEqual(['C11', 'Gm7/C']);
    });

    it('CHD-6.2 names a chord over a note it hasn’t, or over one of its tensions', () => {
        expect(names('4x2010')).toEqual(['C/Ab']);
        expect(names('2x2010')).toContain('C/F#');
        expect(names('x54030')).toContain('Em9/D');
        // Counted from G♭, D would be E𝄫.
        expect(names('xx0322', { accidentals: 'flats' })).toEqual(['Gb/D']);
    });

    it('CHD-6.2 names a chord over a note that’s doubled only where nothing else fits', () => {
        expect(names('x02213')).not.toContain('C/A');
        expect(names('4x201x')).toEqual(['C/Ab']);
        expect(names('4x2014')).toEqual(['C/Ab']);
    });

    it('CHD-6.2 gives no name where the notes fit no chord, and none for nothing', () => {
        // B A B F♯, a B7 without its 3rd.
        expect(read('x2x202')).toMatchObject({ names: [] });
        expect(read('xxxxxx')).toEqual({ notes: Array.from({ length: 6 }, () => undefined), names: [] });
        expect(read('0xxxx0')).toMatchObject({ names: [] });
        expect(read('0xxxx0').interval).toBeUndefined();
    });

    it('CHD-6.2 names two notes as an interval from the lower, whatever strings double them', () => {
        expect(read('0xx0xx').interval).toEqual({ code: '3m', lower: 'E', upper: 'G' });
        expect(read('022xxx').interval).toEqual({
            code: '5P',
            lower: 'E',
            upper: 'B',
            power: { root: 'E', sounding: { root: 'E' } }
        });
        expect(read('x22xxx').interval).toEqual({
            code: '4P',
            lower: 'B',
            upper: 'E',
            power: { root: 'E', bass: 'B', sounding: { root: 'E', bass: 'B' } }
        });
        expect(read('022xxx', { capo: 2 }).interval).toEqual({
            code: '5P',
            lower: 'F#',
            upper: 'C#',
            power: { root: 'E', sounding: { root: 'F#' } }
        });
    });

    it('THY-2.3 spells two notes as the interval they make, in the setting’s accidentals where it can', () => {
        const pair = (slug: string, accidentals: Accidentals = 'auto') => {
            const { lower, upper } = read(slug, { accidentals }).interval ?? {};
            return [lower, upper];
        };
        expect(pair('4x4xxx')).toEqual(['Ab', 'Gb']);
        expect(pair('4x4xxx', 'sharps')).toEqual(['G#', 'F#']);
        expect(pair('42xxxx')).toEqual(['G#', 'B']);
        // A♭ to B𝄫 would need a double flat.
        expect(pair('40xxxx', 'flats')).toEqual(['G#', 'A']);
    });

    it('CHD-6.1 spells the notes as the first name does, its root the 1st degree', () => {
        expect(notes('x02020')).toEqual([undefined, 'A2', 'E3', 'G3', 'C#4', 'E4']);
        expect(notes('xx1222')).toEqual([undefined, undefined, 'D#3', 'A3', 'C#4', 'F#4']);
        expect(read('032010').notes.map(note => note?.degree)).toEqual([2, 1, 2, 3, 1, 2]);
        expect(notes('4x2010')[0]).toBe('Ab2');
    });

    it('CHD-6.1 spells a lowest note the chord hasn’t as the name does, never doubly flat', () => {
        expect(names('x03121')).toEqual(['Db/A']);
        expect(notes('x03121')[1]).toBe('A2');
        expect(notes('xx0322', { accidentals: 'flats' })[2]).toBe('D3');
        const capoed = read('4x2010', { capo: 1 });
        expect(capoed.names[0]?.sounding).toEqual({ root: 'Db', bass: 'A' });
        expect(capoed.notes[0]?.note).toBe('A2');
    });

    it('CHD-6.1 spells notes with no name as lone notes with no root', () => {
        const { notes: lone } = read('x4xxxx', { accidentals: 'flats' });
        expect(lone[1]).toMatchObject({ note: 'Db3', degree: 0 });
        expect(read('022xxx').notes.map(note => note?.degree)).toEqual([0, 0, 0, undefined, undefined, undefined]);
    });

    it('CHD-6.3 and CTX-3.6 name the shape, what it sounds and the notes that sound with a capo', () => {
        const reading = read('320003', { capo: 2 });
        expect(reading.names[0]).toMatchObject({ root: 'G', sounding: { root: 'A' }, inversion: 0 });
        expect(reading.notes.map(note => note?.note)).toEqual(['A2', 'C#3', 'E3', 'A3', 'C#4', 'A4']);
        expect(read('x20003', { capo: 2 }).names[0]).toMatchObject({
            root: 'G',
            bass: 'B',
            sounding: { root: 'A', bass: 'C#' },
            inversion: 1
        });
    });

    it('CHD-6.3 works in any tuning, and on bass', () => {
        expect(names('000232', { strings: tuning('drop-d') })).toEqual(['D']);
        expect(names('000000', { strings: tuning('open-g') })).toEqual(['G/D']);
        expect(names('x320', { strings: tuning('standard', 'bass') })).toEqual(['C']);
    });

    it('CTX-1.6 spells roots as the accidentals setting does', () => {
        expect(names('x46664', { accidentals: 'sharps' })).toEqual(['C#']);
        expect(names('x46664')).toEqual(['Db']);
    });

    it('CHD-6.2 names every voicing a chord card lists in standard tuning as that chord, among its first four names', () => {
        const missed: string[] = [];
        let voicings = 0;
        let most = 0;
        for (const type of CHORD_TYPES) {
            for (const { pitchClass } of PICKER_ROOTS) {
                const root = rootFor(pitchClass, type, 'auto');
                for (const { number } of inversions(type)) {
                    const own = chordSymbol(root, type, number);
                    for (const { frets } of chordVoicings(STANDARD, spellChord(root, type), number)) {
                        const found = readShape(STANDARD, frets, 0, 'auto').names;
                        voicings++;
                        most = Math.max(most, found.length);
                        if (!found.slice(0, 4).some(name => symbol(name) === own && name.inversion === number)) {
                            missed.push(`${own} ${voicingSlug(frets)}: ${found.map(symbol).join(', ')}`);
                        }
                    }
                }
            }
        }
        expect(voicings).toBeGreaterThan(10_000);
        expect(missed).toEqual([]);
        // Few enough for the screen to list them all.
        expect(most).toBeLessThanOrEqual(6);
    }, 60_000);

    it('CHD-6.2 gives an inversion only where the chord’s card opens on the shape', () => {
        for (const slug of ['x02010', '3x2210', 'x33333', '4x2010', 'x54030', '300010', 'xx2323', 'x12110']) {
            const frets = parseVoicing(slug, 6) ?? [];
            const reading = read(slug);
            expect(reading.names.length, slug).toBeGreaterThan(0);
            for (const { root, type, inversion } of reading.names) {
                expect(readVoicing(STANDARD, spellChord(root, type), frets)?.inversion, slug).toBe(inversion);
            }
        }
    });
});
