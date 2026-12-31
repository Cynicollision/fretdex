import { describe, expect, it } from 'vitest';
import {
    CHORD_TYPES,
    chordSymbol,
    chordType,
    inversions,
    spellChord,
    type ChordType,
    type InversionNumber
} from './chord';
import { chordVoicings, commonInversions, readVoicing } from './chord-voicings';
import { curatedVoicings } from './curated';
import { PICKER_ROOTS, rootFor } from './root';
import { MAX_CAPO, TUNINGS } from './tuning';
import { isWide, playable } from './voicing-search';
import { fretSpan, voicingInversion, voicingNotes, voicingSlug, type Voicing } from './voicing';

const tuning = (id: string) => TUNINGS.guitar.find(({ id: other }) => other === id)?.strings ?? [];
const STANDARD = tuning('standard');

function voicings(root: string, id: string, inversion: InversionNumber = 0, strings = STANDARD, capo = 0): Voicing[] {
    return chordVoicings(strings, spellChord(root, type(id)), inversion, capo);
}

function type(id: string): ChordType {
    const found = chordType(id);
    if (!found) throw new Error(`No quality ${id}`);
    return found;
}

const slugs = (list: readonly Voicing[], family?: string) =>
    list.filter(voicing => family === undefined || voicing.family === family).map(({ frets }) => voicingSlug(frets));

/** Every chord and inversion the app offers, as Auto spells it. */
const EVERY_CHORD = CHORD_TYPES.flatMap(type =>
    PICKER_ROOTS.map(({ pitchClass }) => rootFor(pitchClass, type, 'auto')).flatMap(root =>
        inversions(type).map(({ number }) => ({ root, type, inversion: number }))
    )
);

const FAMILIES = ['open', 'barre', 'movable', 'drop-2', 'drop-3', 'shell'];

/** What `chordVoicings` gives for every chord in a tuning, worked out once for all the tests that ask. */
const everyLists = new Map<string, ReturnType<typeof listEvery>>();
function everyList(id: string) {
    const lists = everyLists.get(id) ?? listEvery(id);
    everyLists.set(id, lists);
    return lists;
}

function listEvery(id: string) {
    return EVERY_CHORD.map(({ root, type, inversion }) => ({
        name: chordSymbol(root, type, inversion),
        root,
        type,
        inversion,
        list: chordVoicings(tuning(id), spellChord(root, type), inversion)
    }));
}

describe('chordVoicings', () => {
    it('CHD-3.7 and CHD-5.2 have a voicing of every chord and inversion in standard tuning', () => {
        const without = everyList('standard').filter(({ list }) => list.length === 0);
        expect(without.map(({ name }) => name)).toEqual([]);
    });

    it.each(TUNINGS.guitar.map(({ id }) => id))(
        'CHD-3.9 and CHD-3.12 sound the chord and nothing else, within reach and at most 8 a family, in %s',
        id => {
            const strings = tuning(id);
            const wrong: string[] = [];
            for (const { name, root, type, inversion, list } of everyList(id)) {
                const chord = spellChord(root, type);
                if (new Set(slugs(list)).size !== list.length) wrong.push(`${name} lists one twice`);
                for (const family of FAMILIES) {
                    const computed = list.filter(voicing => voicing.family === family && !voicing.fingers);
                    if (computed.length > 8) wrong.push(`${name} has ${String(computed.length)} ${family}`);
                }
                for (const { frets, fingers, inversion: number, to } of list) {
                    const notes = voicingNotes(strings, chord, frets);
                    const right =
                        notes.every((note, i) => (note === undefined) === (frets[i] === null)) &&
                        voicingInversion(strings, root, type, frets) === inversion &&
                        number === inversion &&
                        // A computed one keeps to the limits; the curated ones are as people play them.
                        (fingers !== undefined || to === 0 || playable(frets) !== undefined);
                    if (!right) wrong.push(`${name} ${voicingSlug(frets)}`);
                }
            }
            expect(wrong).toEqual([]);
        },
        30_000
    );

    it('CHD-3.4 opens the everyday chords on the shapes most books show first', () => {
        const first = (root: string, id: string) => {
            const [voicing] = voicings(root, id);
            return voicing && `${voicingSlug(voicing.frets)} ${(voicing.fingers ?? []).map(f => f ?? 0).join('')}`;
        };
        expect(first('C', 'major')).toBe('x32010 032010');
        expect(first('A', 'major')).toBe('x02220 001230');
        expect(first('G', 'major')).toBe('320003 210003');
        expect(first('E', 'major')).toBe('022100 023100');
        expect(first('D', 'major')).toBe('xx0232 000132');
        expect(first('A', 'm')).toBe('x02210 002310');
        expect(first('E', 'm')).toBe('022000 023000');
        expect(first('D', 'm')).toBe('xx0231 000231');
        expect(first('F', 'major')).toBe('133211 134211');
        expect(first('B', 'm')).toBe('x24432 013421');
        expect(first('B', '7')).toBe('x21202 021304');
        expect(first('E', 'm7')).toBe('020000 020000');
    });

    it('CHD-3.13 opens every root on a shape most players use, not an odd open one', () => {
        const first = (root: string, id: string) => slugs(voicings(root, id))[0];
        expect(first('G', 'm')).toBe('355333');
        expect(first('C', 'm')).toBe('x35543');
        expect(first('Ab', 'major')).toBe('466544');
        expect(first('C', '9')).toBe('x32333');
        expect(slugs(voicings('G', 'major', 1))[0]).toBe('x20003');
        expect(slugs(voicings('D', 'major', 1))[0]).toBe('200232');
    });

    it('CHD-3.13 lists the common voicings first, open ones and then up the neck', () => {
        const list = voicings('E', '7');
        expect(slugs(list.filter(({ common }) => common))).toEqual(['020100', '022130', 'x79797']);
        expect(slugs(list).slice(0, 3)).toEqual(['020100', '022130', 'x79797']);
        for (const id of ['standard', 'dadgad']) {
            const wrong = everyList(id).filter(({ list: every }) => {
                if (every.length === 0) return false;
                const count = every.filter(({ common }) => common).length;
                return count === 0 || count > 5 || !every.slice(0, count).every(({ common }) => common);
            });
            expect(wrong.map(({ name }) => `${name} in ${id}`)).toEqual([]);
        }
    }, 30_000);

    it('CHD-3.13 shows a triad’s five CAGED shapes first, up the neck and round from the one it opens on', () => {
        const shapes = (root: string, id = 'major') =>
            voicings(root, id)
                .filter(({ common }) => common)
                .map(({ shape }) => shape?.[0])
                .join('');
        expect(slugs(voicings('C', 'major').filter(({ common }) => common))).toEqual([
            'x32010',
            'x35553',
            '875558',
            '8-10-10-9-8-8',
            'x-x-10-12-13-12'
        ]);
        for (const id of ['major', 'm']) {
            for (const { pitchClass } of PICKER_ROOTS) {
                const root = rootFor(pitchClass, type(id), 'auto');
                // The order C A G E D, wherever it starts.
                expect('CAGEDCAGED', `${root} ${id}`).toContain(shapes(root, id));
                expect(shapes(root, id), `${root} ${id}`).toHaveLength(5);
            }
        }
        // Db opens on the barre shape most players use, not the C shape nearer the nut.
        expect(shapes('Db')).toBe('AGEDC');
        expect(shapes('A')).toBe('AGEDC');
        // Nor does a minor chord open on a shape shown only as one of the five.
        const minor = (root: string) => slugs(voicings(root, 'm').filter(({ common }) => common));
        expect(minor('C')).toEqual(['x35543', '8655xx', '8-10-10-8-8-8', 'x-x-10-12-13-11', 'x31013']);
        expect(minor('D')).toEqual(['xx0231', 'x5323x', 'x57765', '10-8-7-7-x-x', '10-12-12-10-10-10']);
        expect(minor('G')[0]).toBe('355333');
    });

    it('CHD-5.4 gives a triad’s common inversions, the first of each the one its own list opens on', () => {
        const common = (root: string, id: string, strings = tuning('standard'), capo = 0) =>
            commonInversions(strings, spellChord(root, type(id)), capo);
        expect(slugs(common('C', 'major'))).toEqual(['032010', '332010', 'xx5558']);
        expect(slugs(common('D', 'major'))).toEqual(['200232', 'x00232', 'x-x-7-7-7-10']);
        expect(slugs(common('C#', 'm'))).toEqual(['xx2120', 'xx6999']);
        for (const id of ['major', 'm']) {
            for (const { pitchClass } of PICKER_ROOTS) {
                const root = rootFor(pitchClass, type(id), 'auto');
                const found = common(root, id);
                expect(
                    found.some(({ inversion }) => inversion === 2),
                    `${root} ${id}`
                ).toBe(true);
                for (const number of [1, 2] as const) {
                    const first = found.find(({ inversion }) => inversion === number);
                    if (first) expect(voicings(root, id, number)[0], `${root} ${id} ${String(number)}`).toEqual(first);
                }
            }
        }
        // None where none is marked, in another tuning, or past the neck's end with a capo.
        expect(common('C', 'maj7')).toEqual([]);
        expect(common('C', 'major', tuning('open-g'))).toEqual([]);
        expect(slugs(common('F#', 'major', tuning('standard'), 11))).toEqual([]);
    });

    it('CHD-3.4 has the movable D minor shape on every root', () => {
        for (const { pitchClass } of PICKER_ROOTS) {
            const root = rootFor(pitchClass, type('m'), 'auto');
            const tops = voicings(root, 'm').map(({ frets }) => frets.slice(2));
            const at = (pitchClass + 10) % 12;
            const shape = [at, at + 2, at + 3, at + 1];
            expect(tops, root).toContainEqual(shape);
        }
    });

    it('CHD-3.13 puts the easiest first where no voicing is marked common', () => {
        const openG = voicings('C', 'major', 0, tuning('open-g'));
        expect(slugs(openG)[0]).toBe('x55555');
        expect(slugs(openG.filter(({ common }) => common))).toEqual(['x55555']);
        expect(slugs(voicings('D', 'major', 0, tuning('drop-d')))[0]).toBe('000232');
        // A full chord, though a shell takes fewer fingers.
        expect(
            voicings('A', 'm7', 1)
                .slice(0, 1)
                .map(({ family }) => family)
        ).toEqual(['barre']);
    });

    it('CHD-3.4 has the common shapes chords-db hasn’t got', () => {
        expect(slugs(voicings('E', '7'))).toContain('022130');
        expect(voicings('G', 'maj7').find(({ frets }) => voicingSlug(frets) === 'xx5432')).toMatchObject({
            fingers: [null, null, 4, 3, 2, 1]
        });
    });

    it('CHD-3.1 and CHD-3.3 list the rest open first, then each family up the neck', () => {
        const list = voicings('F', 'major');
        expect(list.map(({ family, shape, from }) => `${family} ${shape ?? '-'} ${String(from)}`)).toEqual([
            'barre E 1',
            'movable D 3',
            'barre C 5',
            'barre A 8',
            'barre G 10',
            'barre E 1'
        ]);
        const others = voicings('C', 'maj7').filter(({ common }) => !common);
        const order = others.map(({ family, from }) => FAMILIES.indexOf(family) * 100 + from);
        expect(order).toEqual([...order].sort((a, b) => a - b));
    });

    it('CHD-3.4 shows a curated voicing over a computed one with the same frets', () => {
        for (const { root, type, inversion } of EVERY_CHORD) {
            const list = chordVoicings(STANDARD, spellChord(root, type), inversion);
            const rootPc = PICKER_ROOTS.findIndex(({ spellings }) => spellings.includes(root));
            const curated = curatedVoicings(type, rootPc).filter(
                ({ frets }) => voicingInversion(STANDARD, root, type, frets) === inversion
            );
            const byFrets = new Map(list.map(voicing => [voicingSlug(voicing.frets), voicing]));
            for (const { frets, fingers } of curated) {
                expect(byFrets.get(voicingSlug(frets))?.fingers, voicingSlug(frets)).toEqual(fingers);
            }
        }
    });

    it('CHD-3.4 and CHD-5.2 compute an inversion the curated set hasn’t', () => {
        expect(slugs(voicings('C', 'major', 1))).toContain('032010');
        expect(slugs(voicings('G', '7', 1))).toContain('x20001');
        expect(slugs(voicings('A', 'm7', 1), 'drop-2')).toEqual(['x3525x', '8-10-7-9-x-x', 'x-x-10-12-10-12']);
    });

    it('CHD-3.10 places drop 2 on strings 2–5, 3–6 and 1–4, and drop 3 with its bass on 5 or 6', () => {
        const major = voicings('C', 'maj7');
        expect(slugs(major, 'drop-2')).toEqual(['x3545x', '8-10-9-9-x-x']);
        // Strings 1–4 are the curated Dmaj7 shape.
        expect(slugs(major, 'barre')).toContain('x-x-10-12-12-12');
        expect(slugs(major, 'drop-3')).toEqual(['x3x453', '8x998x']);
        expect(slugs(voicings('C', '9'), 'drop-2')).toContain('x3233x');
    });

    it('CHD-3.10 plays a shell as its root, 3rd and 7th either way round, only where they name the chord', () => {
        expect(slugs(voicings('C', '7'), 'shell')).toEqual(['x323xx', 'x3x35x', '878xxx', '8x89xx']);
        expect(slugs(voicings('C', '7', 1), 'shell')).toEqual([]);
        for (const id of ['m7b5', 'dim7', '7b5', '9', 'major']) {
            expect(slugs(voicings('C', id), 'shell'), id).toEqual([]);
        }
    });

    it('CHD-3.5 computes the shapes people play in other tunings', () => {
        expect(slugs(voicings('D', 'major', 0, tuning('drop-d')))).toContain('000232');
        expect(slugs(voicings('F', 'major', 0, tuning('drop-d')))).toContain('333211');
        expect(slugs(voicings('G', 'major', 0, tuning('open-g')))).toContain('x00000');
        expect(slugs(voicings('D', 'major', 0, tuning('open-d')))[0]).toBe('000000');
        expect(slugs(voicings('F', 'major', 0, tuning('open-d')))).toContain('333333');
        expect(voicings('D', 'major', 0, tuning('drop-d')).every(({ fingers }) => fingers === undefined)).toBe(true);
    });

    it('CHD-3.5 finds nothing in another tuning only for a few chords of five notes or more', () => {
        const without = (id: string) => everyList(id).filter(({ list }) => list.length === 0);
        expect(without('drop-d')).toEqual([]);
        expect(without('half-step-down')).toEqual([]);
        for (const id of ['dadgad', 'open-g', 'open-d']) {
            const names = without(id).map(({ name }) => name);
            expect(names.length, names.join(' ')).toBeLessThan(15);
            expect(without(id).every(({ type }) => ['7s11', '7b13', '13', 'm13'].includes(type.id))).toBe(true);
        }
    }, 30_000);

    it('CHD-3.5 gives a tuning with standard’s intervals the curated shapes', () => {
        const lowered = voicings('Eb', 'major', 0, tuning('half-step-down'));
        expect(slugs(lowered)).toEqual(slugs(voicings('E', 'major')));
        expect(lowered[0]).toMatchObject({ shape: 'E', family: 'open', fingers: [null, 2, 3, 1, null, null] });
    });

    it('CHD-3.9 keeps to a hand’s reach', () => {
        expect(playable([1, 2, 3, 4, 5, null])).toBeUndefined();
        expect(playable([null, 3, null, null, 5, 3])).toBeUndefined();
        // An open string under the barre it would need.
        expect(playable([2, 4, 0, 4, 3, 2])).toBeUndefined();
        expect(playable([3, 3, 3, 2, 1, 1])?.barres).toEqual([
            { fret: 1, from: 2, to: 1 },
            { fret: 3, from: 6, to: 4 }
        ]);
    });

    it('CHD-3.9 lists a stretch of 5 frets only where a chord has no other voicing', () => {
        const wrong = ['standard', 'dadgad', 'open-g'].flatMap(id =>
            everyList(id)
                .filter(({ list }) => {
                    const wide = list.filter(({ frets, fingers }) => fingers === undefined && isWide(frets));
                    return wide.length > 0 && wide.length < list.length;
                })
                .map(({ name }) => `${name} in ${id}`)
        );
        expect(wrong).toEqual([]);
        expect(slugs(voicings('C', 'major', 0, tuning('open-g')))).not.toContain('x52012');
        // C7b13 has nothing narrower in DADGAD.
        const last = voicings('C', '7b13', 0, tuning('dadgad'));
        expect(last.length).toBeGreaterThan(0);
        expect(last.every(({ frets }) => isWide(frets))).toBe(true);
    }, 30_000);

    it('CTX-3.2 keeps a shape’s frets with a capo, leaving out what would pass the last fret', () => {
        expect(slugs(voicings('C', 'major', 0, STANDARD, 2))).toEqual(slugs(voicings('C', 'major')));
        const high = voicings('B', 'major', 0, STANDARD, 11);
        expect(high.length).toBeLessThan(voicings('B', 'major').length);
        expect(high.every(({ to }) => to + 11 <= 24)).toBe(true);
        expect(() => voicings('C', 'major', 0, STANDARD, 12)).toThrow('No capo');
    });

    it('CHD-3.7 and CTX-3.2 still have a voicing of every chord and inversion with the capo at its highest', () => {
        const without = EVERY_CHORD.filter(
            ({ root, type, inversion }) =>
                chordVoicings(STANDARD, spellChord(root, type), inversion, MAX_CAPO).length === 0
        ).map(({ root, type, inversion }) => chordSymbol(root, type, inversion));
        expect(without).toEqual([]);
        // Its one curated voicing is at the 11th fret.
        expect(slugs(voicings('Db', 'sus2', 1))).toEqual(['11-11-11-13-14-11']);
        expect(slugs(voicings('Db', 'sus2', 1, STANDARD, MAX_CAPO))).toContain('xx1124');
    });

    it.each([
        ['4', ['E1', 'A1', 'D2', 'G2']],
        ['5', ['B0', 'E1', 'A1', 'D2', 'G2']],
        ['7', ['B1', 'E2', 'A2', 'D3', 'G3', 'B3', 'E4']]
    ])('THY-3.2 plays whole chords on %s strings', (_, strings) => {
        const wrong: string[] = [];
        for (const chord of CHORD_TYPES) {
            for (const { number } of inversions(chord)) {
                for (const { frets } of chordVoicings(strings, spellChord('C', chord), number)) {
                    if (voicingInversion(strings, 'C', chord, frets) !== number)
                        wrong.push(`${chordSymbol('C', chord, number)} ${voicingSlug(frets)}`);
                }
            }
        }
        expect(wrong).toEqual([]);
        expect(slugs(voicings('C', '7', 0, strings), 'shell').length).toBeGreaterThan(0);
    });
});

describe('the curated set', () => {
    it('CHD-3.11 has at most 6 voicings for a chord and bass note, each fingered', () => {
        for (const type of CHORD_TYPES) {
            for (let pc = 0; pc < 12; pc++) {
                const root = PICKER_ROOTS[pc]?.spellings[0] ?? '';
                const counts = new Map<InversionNumber | undefined, number>();
                for (const { frets, fingers } of curatedVoicings(type, pc)) {
                    const inversion = voicingInversion(STANDARD, root, type, frets);
                    expect(inversion).toBeDefined();
                    counts.set(inversion, (counts.get(inversion) ?? 0) + 1);
                    if (fretSpan(frets).to > 0) {
                        expect(fingers?.map(finger => finger !== null)).toEqual(
                            frets.map(fret => fret !== null && fret > 0)
                        );
                    }
                }
                expect(Math.max(0, ...counts.values())).toBeLessThanOrEqual(6);
            }
        }
    });

    it('CHD-3.11 marks what was changed from chords-db', () => {
        const bMinor = curatedVoicings(type('m'), 11);
        const changed = bMinor.filter(voicing => voicing.changed).map(({ frets }) => voicingSlug(frets));
        // Bm without the 5th chords-db puts under it.
        expect(changed).toContain('x24432');
        expect(changed).not.toContain('799777');
    });
});

describe('readVoicing', () => {
    const read = (root: string, id: string, frets: readonly (number | null)[], capo = 0) =>
        readVoicing(STANDARD, spellChord(root, type(id)), frets, capo);

    it("CHD-3.2 reads a voicing the chord's list doesn't have, with its family, shape and barres", () => {
        const frets = [1, 3, 3, 2, 1, null];
        expect(slugs(voicings('F', 'major'))).not.toContain(voicingSlug(frets));
        expect(read('F', 'major', frets)).toEqual({
            frets,
            family: 'barre',
            inversion: 0,
            shape: 'E',
            barres: [{ fret: 1, from: 6, to: 2 }],
            from: 1,
            to: 3
        });
        expect(read('C', 'major', [0, 3, 2, 0, 1, 0])?.inversion).toBe(1);
    });

    it('CHD-3.1 names a listed voicing as the list does, with its fingers, in any tuning', () => {
        for (const tuning of TUNINGS.guitar) {
            for (const quality of CHORD_TYPES) {
                const chord = spellChord(rootFor(9, quality, 'auto'), quality);
                for (const { number } of inversions(quality)) {
                    for (const listed of chordVoicings(tuning.strings, chord, number)) {
                        const read = readVoicing(tuning.strings, chord, listed.frets);
                        // Only the list marks the easiest as common, where the chord has no common shape.
                        const unmarked = { ...listed, common: undefined };
                        expect(read && { ...read, common: undefined }).toEqual(unmarked);
                    }
                }
            }
        }
    });

    it("CHD-3.2 gives nothing for frets that aren't the chord, or that pass the last fret with the capo", () => {
        expect(read('C', 'major', [null, 0, 2, 2, 2, 0])).toBeUndefined();
        expect(read('C', 'major', [null, null, null, null, null, null])).toBeUndefined();
        // The open D shape an octave up, whose 15th fret is the 26th above the capo.
        const high = [null, null, 12, 14, 15, 14];
        expect(read('D', 'major', high)).toBeDefined();
        expect(read('D', 'major', high, MAX_CAPO)).toBeUndefined();
    });

    it('CTX-3 refuses a capo that no instrument has, as the rest of fretkit does', () => {
        for (const capo of [-5, 20, 1.5]) {
            expect(() => readVoicing(STANDARD, spellChord('C', type('major')), [null, 3, 2, 0, 1, 0], capo)).toThrow();
        }
    });
});
