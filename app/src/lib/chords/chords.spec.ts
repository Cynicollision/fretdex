import {
    CHORD_TYPES,
    TUNINGS,
    chordType,
    chordVoicings,
    commonInversions,
    parseVoicing,
    readVoicing,
    spellChord,
    voicingSlug,
    type ChordType,
    type InversionNumber
} from '@fretdex/fretkit';
import { describe, expect, it } from 'vitest';
import { pickKey } from '#lib/settings/key.ts';
import { KEY_MODES } from '#lib/settings/settings.ts';
import { cardPath, readCardPath, readListFilter, type ChordCardRef } from '#lib/url/routes.ts';
import { chordLabels, chordSounds, numeralIn } from './card';
import { keyChords } from './key-chords';
import { chordList } from './list';
import { chordName } from './names';
import { chooseVoicing, rowInversions, voicingAfter, voicingDetail, voicingLabel, voicingName } from './voicings';

function type(id: string): ChordType {
    const found = chordType(id);
    if (!found) throw new Error(`No quality ${id}`);
    return found;
}

const card = (root: string, id: string): ChordCardRef => ({ kind: 'chord', root, chord: type(id) });
const tuning = (id: string) => TUNINGS.guitar.find(({ id: other }) => other === id)?.strings ?? [];

const list = (root: string, id: string, inversion: InversionNumber = 0, strings = tuning('standard')) =>
    chordVoicings(strings, spellChord(root, type(id)), inversion);

function voicing(root: string, id: string, slug: string, strings = tuning('standard'), capo = 0) {
    const listed = [0, 1, 2, 3].flatMap(inversion =>
        inversion < type(id).intervals.length
            ? chordVoicings(strings, spellChord(root, type(id)), inversion as InversionNumber, capo)
            : []
    );
    const found = listed.find(({ frets }) => voicingSlug(frets) === slug);
    if (!found) throw new Error(`${slug} isn't listed for ${root}${id}`);
    return found;
}

describe('chord names', () => {
    it('CHD-2.1 and CHD-5.2 show a symbol with ♭ and ♯, and an inversion by its bass note', () => {
        expect(chordName('A', type('m7b5'))).toBe('Am7♭5');
        expect(chordName('Bb', type('7s9'))).toBe('B♭7♯9');
        expect(chordName('C', type('major'), 1)).toBe('C/E');
        expect(chordName('F#', type('7'), 3)).toBe('F♯7/E');
        expect(chordName('G', type('add9'), 3)).toBe('Gadd9/A');
    });

    it("CHD-5.1 names an inversion the chord doesn't have by its symbol alone", () => {
        expect(chordName('C', type('11'), 1)).toBe('C11');
        expect(chordName('C', type('7alt'), 2)).toBe('C7alt');
        expect(chordName('C', type('major'), 3)).toBe('C');
    });

    it('CTX-3.2 names what a shape sounds with a capo, spelled as its key spells it', () => {
        expect(chordSounds(card('G', 'major'), 2, 'auto', undefined)).toBe('A');
        expect(chordSounds(card('F', 'major'), 1, 'auto', undefined)).toBe('F#');
        expect(chordSounds(card('F', 'major'), 1, 'auto', { root: 'Db', mode: 'major' })).toBe('Gb');
        expect(chordSounds(card('Gb', 'major'), 0, 'auto', { root: 'D', mode: 'major' })).toBe('Gb');
    });

    it('CHD-2.3 gives the numeral in a key by the root that sounds, and none outside it', () => {
        expect(numeralIn('A', card('A', 'm7'), { root: 'G', mode: 'major' })).toBe('ii7 in G major');
        expect(numeralIn('A', card('G', 'major'), { root: 'A', mode: 'major' })).toBe('I in A major');
        expect(numeralIn('Eb', card('Eb', 'major'), { root: 'C', mode: 'minor' })).toBe('♭III in C minor');
        expect(numeralIn('C#', card('C#', 'm'), { root: 'G', mode: 'major' })).toBeUndefined();
    });

    it('DIAG-2.4 shows intervals where the setting is scale degrees', () => {
        expect((['notes', 'intervals', 'degrees', 'none'] as const).map(chordLabels)).toEqual([
            'notes',
            'intervals',
            'intervals',
            'none'
        ]);
    });
});

describe('voicing names', () => {
    const named = (...args: Parameters<typeof voicing>) => {
        const found = voicing(...args);
        return `${voicingName(found)} | ${voicingDetail(found, args[4] ?? 0)}`;
    };

    it('CHD-3.1 name a shape by its open chord, with its family and fret', () => {
        expect(named('C', 'major', 'x32010')).toBe('C shape | Open');
        expect(named('C', 'major', '8-10-10-9-8-8')).toBe('E shape | Barre, 8th fret');
        expect(named('B', 'm7', 'x24232')).toBe('Am7 shape | Barre, 2nd fret');
    });

    it('CHD-3.1 say when a voicing is only the top strings of its shape', () => {
        expect(named('C', 'major', 'xx5558')).toBe('G shape | Barre, top 4 strings, 5th fret');
        expect(named('F', 'major', 'xx3211')).toBe('E shape | Barre, top 4 strings, 1st fret');
        expect(named('G', 'major', 'x20003')).toBe('G shape | Open, top 5 strings');
        // The whole shape, one with a string added under it, and one without its highest.
        expect(named('C', 'major', 'x-x-10-12-13-12')).toBe('D shape | Movable, 10th fret');
        expect(named('D', 'major', '200232')).toBe('D shape | Open');
        expect(named('Ab', 'major', '43111x')).toBe('G shape | Barre, 1st fret');
    });

    it('CHD-3.1 name a drop or shell by its family and strings', () => {
        expect(named('D', 'm7', 'x5756x')).toBe('Drop 2 | Strings 5–2, 5th fret');
        expect(named('D', 'm7', '10-x-10-10-x-x')).toBe('Shell | Strings 6, 4–3, 10th fret');
    });

    it('DIAG-2.2 count the fret from the nut with a capo', () => {
        expect(named('G', 'major', '355433', tuning('standard'), 2)).toBe('E shape | Barre, 5th fret');
    });

    it('CHD-3.1 say where a voicing with no shape is', () => {
        expect(named('G', 'major', '000000', tuning('open-g'))).toBe('Open | Every string open');
    });
});

describe('chooseVoicing', () => {
    const slugs = (voicings: readonly { readonly frets: readonly (number | null)[] }[]) =>
        voicings.map(({ frets }) => voicingSlug(frets));

    it('CHD-3.13 shows the common voicings, the first chosen, with the rest behind More voicings', () => {
        const all = list('D', 'm7');
        const { chosen, shown, more } = chooseVoicing(all, undefined, false);
        expect(chosen).toBe(all[0]);
        expect(shown).toEqual(all.filter(({ common }) => common));
        expect(shown.length + more).toBe(all.length);
        expect(chooseVoicing(all, undefined, true)).toMatchObject({ shown: all, more: 0 });
    });

    it("CHD-3.13 shows every voicing when the URL's isn't a common one", () => {
        const all = list('D', 'm7');
        const last = all.at(-1);
        expect(last?.common).toBeUndefined();
        expect(chooseVoicing(all, last, false)).toMatchObject({ chosen: last, shown: all, more: 0 });
    });

    it('CHD-3.13 shows every voicing of a chord with only one common, so Next always has somewhere to go', () => {
        for (const strings of [tuning('standard'), tuning('drop-d')]) {
            for (const quality of CHORD_TYPES) {
                const all = list('A', quality.id, 0, strings);
                expect(chooseVoicing(all, undefined, false).shown.length, quality.id).toBeGreaterThan(1);
            }
        }
    });

    it("CHD-3.2 puts a voicing the list doesn't have first, and keeps it when another is chosen", () => {
        const all = list('F', 'major');
        const frets = parseVoicing('13321x', 6) ?? [];
        const asked = readVoicing(tuning('standard'), spellChord('F', type('major')), frets);
        const first = chooseVoicing(all, asked, false);
        expect(first.chosen).toBe(asked);
        expect(slugs(first.shown)).toEqual(['13321x', ...slugs(all)]);

        const next = chooseVoicing(all, all[1], true, asked);
        expect(next.chosen).toBe(all[1]);
        expect(slugs(next.shown)).toEqual(['13321x', ...slugs(all)]);
    });

    it("CHD-3.6 shows a hidden common voicing the URL asks for, first in a strip it isn't in otherwise", () => {
        const all = list('D', 'm7');
        const [hidden, ...left] = all;
        const { chosen, shown, more } = chooseVoicing(left, hidden, false);
        expect(chosen).toBe(hidden);
        expect(slugs(shown)).toEqual(slugs(all));
        expect(more).toBe(0);
    });

    it('CHD-3.6 moves to the next voicing when one is hidden, going round, and to none after the last', () => {
        const all = list('D', 'm7');
        const [first, second] = all;
        const last = all.at(-1);
        if (!first || !second || !last) throw new Error('Too few voicings');
        expect(voicingAfter(all, first)).toBe(second);
        expect(voicingAfter(all, last)).toBe(first);
        expect(voicingAfter([first], first)).toBeUndefined();
    });

    describe('CHD-5.4 with the common inversions', () => {
        const all = list('C', 'major');
        const marked = commonInversions(tuning('standard'), spellChord('C', type('major')));
        const row = rowInversions(marked, () => false);

        it('ends the row with one of each inversion, the next where one is hidden', () => {
            expect(slugs(row)).toEqual(['032010', '332010']);
            expect(slugs(rowInversions(marked, ({ frets }) => voicingSlug(frets) === '332010'))).toEqual([
                '032010',
                'xx5558'
            ]);
        });

        it('keeps them last, whether or not the rest are shown, and doesn’t count them as more', () => {
            const closed = chooseVoicing(all, undefined, false, undefined, row);
            expect(closed.chosen).toBe(all[0]);
            expect(slugs(closed.shown).slice(-3)).toEqual(['x-x-10-12-13-12', '032010', '332010']);
            const open = chooseVoicing(all, undefined, true, undefined, row);
            expect(open.shown).toEqual([...all, ...row]);
            expect(open.more).toBe(0);
            expect(closed.shown.length + closed.more).toBe(open.shown.length);
        });

        it('chooses one without opening the rest, and opens on one with every other hidden', () => {
            const { chosen, shown, more } = chooseVoicing(all, row[1], false, undefined, row);
            expect(chosen).toBe(row[1]);
            expect(shown.length).toBe(7);
            expect(more).toBe(chooseVoicing(all, undefined, false, undefined, row).more);
            expect(chooseVoicing([], undefined, false, undefined, row).chosen).toBe(row[0]);
        });

        it('names them by their slash chord, and as usual on their own inversion', () => {
            const c = card('C', 'major');
            const [first] = row;
            if (!first) throw new Error('No C/E');
            expect(voicingLabel(first, c, 0, 0)).toEqual({ name: 'C/E', detail: 'C shape, open' });
            expect(voicingLabel(first, c, 1, 0)).toEqual({ name: 'C shape', detail: 'Open' });
        });
    });

    it('CHD-3.5 chooses none where the chord has none', () => {
        expect(chooseVoicing([], undefined, false)).toEqual({ chosen: undefined, shown: [], more: 0 });
    });
});

describe("a key's chords", () => {
    const names = (...args: Parameters<typeof keyChords>) =>
        keyChords(...args).map(({ numeral, triad, seventh }) => `${numeral} ${triad.label} ${seventh.label}`);

    it('CHD-1.3 lists its triads and 7ths by numeral, in a mode too', () => {
        expect(names({ root: 'C', mode: 'major' }, 0, 'auto')).toEqual([
            'I C Cmaj7',
            'ii Dm Dm7',
            'iii Em Em7',
            'IV F Fmaj7',
            'V G G7',
            'vi Am Am7',
            'vii° B° Bm7♭5'
        ]);
        expect(names({ root: 'D', mode: 'dorian' }, 0, 'auto').slice(0, 3)).toEqual([
            'i Dm Dm7',
            'ii Em Em7',
            '♭III F Fmaj7'
        ]);
    });

    it('CTX-3.3 lists the shapes that sound the key with a capo', () => {
        const triads = keyChords({ root: 'A', mode: 'major' }, 2, 'auto').map(({ triad }) => triad.label);
        expect(triads).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯°']);
    });

    it('CTX-2.6 has a card for every chord of every key', () => {
        for (const mode of KEY_MODES) {
            for (let pitchClass = 0; pitchClass < 12; pitchClass++) {
                expect(keyChords(pickKey(pitchClass, mode.id, 'auto'), 3, 'auto')).toHaveLength(7);
            }
        }
    });

    it('APP-3.5 links only to cards that open, in every key a list’s URL can have', () => {
        const roots = [...'ABCDEFG'].flatMap(letter => [`${letter}b`, letter, `${letter}#`]);
        for (const { id } of KEY_MODES) {
            for (const root of roots) {
                const { key } = readListFilter('/chords', new URLSearchParams({ key: `${root}-${id}` }));
                if (!key) throw new Error(`${root} ${id} isn't read`);
                for (const { triad, seventh } of keyChords(key, 0, 'auto')) {
                    for (const { card } of [triad, seventh]) expect(readCardPath(cardPath(card))).toEqual(card);
                }
            }
        }
    });
});

describe('the Chords list', () => {
    it('CHD-1.1 and CHD-1.4 list the everyday qualities, then the rest in their groups, each quality once', () => {
        const { everyday, groups } = chordList('C', 'auto');
        expect(everyday.map(({ root, chord }) => chordName(root, chord))).toEqual([
            'C',
            'Cm',
            'C7',
            'Cm7',
            'Cmaj7',
            'Csus2',
            'Csus4',
            'Cadd9'
        ]);
        expect(groups.map(({ name }) => name)).toEqual([
            'Triads',
            'Sixths and sevenths',
            'Extended',
            'Suspended and added',
            'Altered'
        ]);
        const ids = [...everyday, ...groups.flatMap(({ cards }) => cards)].map(({ chord }) => chord.id);
        expect(ids.toSorted()).toEqual(CHORD_TYPES.map(({ id }) => id).toSorted());
    });

    it('THY-2.6 spells each chord on a black key as its own picker would', () => {
        const names = chordList('C#', 'auto').everyday.map(({ root, chord }) => chordName(root, chord));
        expect(names.slice(0, 3)).toEqual(['D♭', 'C♯m', 'C♯7']);
    });
});
