import { describe, expect, it } from 'vitest';
import { noteMidi } from './note';
import { scalePositions, type Position, type PositionKind } from './position';
import { PICKER_ROOTS, rootChoices } from './root';
import { SCALE_TYPES, scaleType, spellScale } from './scale';
import type { Instrument } from './tuning';

const standard = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'];
const dropD = ['D2', 'A2', 'D3', 'G3', 'B3', 'E4'];
const bass = ['E1', 'A1', 'D2', 'G2'];
const fiveString = ['B0', 'E1', 'A1', 'D2', 'G2'];

function scale(root: string, id: string) {
    const type = scaleType(id);
    if (!type) throw new Error(`No scale ${id}`);
    return spellScale(root, type);
}

function group(
    strings: string[],
    root: string,
    id: string,
    kind: PositionKind,
    instrument: Instrument = 'guitar',
    capo = 0
) {
    return scalePositions(strings, scale(root, id), instrument, capo).find(g => g.kind === kind)?.positions ?? [];
}

/** A position's frets string by string, lowest string first: `0 2 3 | 0 2 3 | …`. */
function frets(position: Position | undefined, count = 6): string {
    const strings: string[] = [];
    for (let string = count; string >= 1; string--) {
        strings.push(
            (position?.cells ?? [])
                .filter(cell => cell.string === string)
                .map(cell => String(cell.fret))
                .join(' ')
        );
    }
    return strings.join(' | ');
}

/** Whether a position's pitches climb the scale with none missing and none twice. */
function climbsTheScale(position: Position, pcs: number[]): boolean {
    const midis = position.cells.map(cell => cell.midi).sort((a, b) => a - b);
    if (new Set(midis).size !== midis.length) return false;
    for (let i = 1; i < midis.length; i++) {
        const gap = (midis[i] ?? 0) - (midis[i - 1] ?? 0);
        for (let between = 1; between < gap; between++) {
            if (pcs.includes(((midis[i - 1] ?? 0) + between) % 12)) return false;
        }
    }
    return true;
}

const autoRoots = (id: string) => {
    const type = scaleType(id);
    if (!type) throw new Error(`No scale ${id}`);
    return PICKER_ROOTS.map(button => rootChoices(button.pitchClass, type, 'auto').root);
};

describe('scalePositions', () => {
    it('SCL-3.1 gives the major scale five CAGED positions, in the order C A G E D up the neck', () => {
        const positions = group(standard, 'G', 'major', 'caged');
        expect(positions.map(p => `${String(p.number)} ${p.shape ?? ''} ${String(p.from)}-${String(p.to)}`)).toEqual([
            '3 G 0-4',
            '4 E 2-5',
            '5 D 4-8',
            '1 C 7-10',
            '2 A 9-13'
        ]);
        // The open G major scale, its B on the open B string rather than the G string's 4th fret.
        expect(frets(positions[0])).toBe('0 2 3 | 0 2 3 | 0 2 4 | 0 2 | 0 1 3 | 0 2 3');
        expect(frets(positions[1])).toBe('2 3 5 | 2 3 5 | 2 4 5 | 2 4 5 | 3 5 | 2 3 5');
        expect(positions.every(p => p.shapeOf === undefined)).toBe(true);
    });

    it('SCL-3.1 plays every note of the scale once in each CAGED position, in five frets, on every root', () => {
        for (const root of autoRoots('major')) {
            const pcs = scale(root, 'major').notes.map(note => (noteMidi(`${note}4`) ?? 0) % 12);
            const positions = group(standard, root, 'major', 'caged');
            expect(positions).toHaveLength(5);
            for (const position of positions) {
                expect(climbsTheScale(position, pcs), `${root} ${String(position.number)}`).toBe(true);
                expect(position.to - position.from).toBeLessThanOrEqual(4);
                expect(position.from).toBeLessThan(12);
            }
        }
    });

    it('SCL-3.1 places every shape round its own chord, the open chord moved up by less than an octave, on every root', () => {
        // Frets from the lowest string; undefined where the chord leaves a string out.
        const _ = undefined;
        const chords = {
            major: {
                C: [_, 3, 2, 0, 1, 0],
                A: [_, 0, 2, 2, 2, 0],
                G: [3, 2, 0, 0, 0, 3],
                E: [0, 2, 2, 1, 0, 0],
                D: [_, _, 0, 2, 3, 2]
            },
            'natural-minor': {
                C: [_, 3, 1, 0, 1, _],
                A: [_, 0, 2, 2, 1, 0],
                G: [3, 1, 0, 0, _, 3],
                E: [0, 2, 2, 0, 0, 0],
                D: [_, _, 0, 2, 3, 1]
            }
        };
        const pc = (note: string) => (noteMidi(`${note}4`) ?? 0) % 12;
        for (const [id, shapes] of Object.entries(chords)) {
            for (const root of autoRoots(id)) {
                const positions = group(standard, root, id, 'caged');
                expect(positions).toHaveLength(5);
                for (const [shape, chord] of Object.entries(shapes)) {
                    const up = (pc(root) - pc(shape) + 12) % 12;
                    const cells = positions
                        .find(p => p.shape === shape)
                        ?.cells.map(c => `${String(c.string)}:${String(c.fret)}`);
                    chord.forEach((fret, i) => {
                        if (fret !== undefined) {
                            expect(cells, `${root} ${id}, ${shape} shape`).toContain(
                                `${String(6 - i)}:${String(fret + up)}`
                            );
                        }
                    });
                }
            }
        }
    });

    it("SCL-3.1 plays each shape as commonly taught, checked against the owner's CAGED chart, on every root", () => {
        // Frets string by string from the lowest, counted from the shape's lowest.
        const chart = {
            major: {
                C: '0 1 3 | 0 2 3 | 0 2 3 | 0 2 | 0 1 3 | 0 1 3',
                A: '1 3 | 0 1 3 | 0 1 3 | 0 2 3 | 1 3 4 | 1 3',
                G: '1 3 4 | 1 3 4 | 1 3 | 0 1 3 | 1 2 4 | 1 3 4',
                E: '0 1 3 | 0 1 3 | 0 2 3 | 0 2 3 | 1 3 | 0 1 3',
                D: '1 3 4 | 1 3 | 0 1 3 | 0 1 3 | 1 3 4 | 1 3 4'
            },
            'natural-minor': {
                C: '1 3 4 | 1 3 | 0 1 3 | 0 1 3 | 1 3 4 | 1 3 4',
                A: '0 1 3 | 0 2 3 | 0 2 3 | 0 2 | 0 1 3 | 0 1 3',
                G: '1 3 | 0 1 3 | 0 1 3 | 0 2 3 | 1 3 4 | 1 3',
                E: '1 3 4 | 1 3 4 | 1 3 | 0 1 3 | 1 2 4 | 1 3 4',
                D: '0 1 3 | 0 1 3 | 0 2 3 | 0 2 3 | 1 3 | 0 1 3'
            }
        };
        // Round these open chords the note below the nut moves to the string below (the next test).
        const atTheNut = ['G major', 'E major', 'A major', 'D major', 'E natural-minor'];
        for (const [id, shapes] of Object.entries(chart)) {
            for (const root of autoRoots(id)) {
                const positions = group(standard, root, id, 'caged');
                for (const [shape, taught] of Object.entries(shapes)) {
                    if (shape === root && atTheNut.includes(`${root} ${id}`)) continue;
                    const position = positions.find(p => p.shape === shape);
                    const from = position?.from ?? 0;
                    const relative = frets(position).replace(/\d+/gu, fret => String(Number(fret) - from));
                    expect(relative, `${root} ${id}, ${shape} shape`).toBe(taught);
                }
            }
        }
    });

    it('SCL-3.1 plays E, A and D major in the open position round their open chords (owner, 2026-12-23)', () => {
        const open = (root: string) => frets(group(standard, root, 'major', 'caged').find(p => p.shape === root));
        expect(open('E')).toBe('0 2 4 | 0 2 4 | 1 2 4 | 1 2 | 0 2 4 | 0 2 4');
        expect(open('A')).toBe('0 2 4 | 0 2 4 | 0 2 4 | 1 2 | 0 2 3 | 0 2 4');
        expect(open('D')).toBe('0 2 3 | 0 2 4 | 0 2 4 | 0 2 | 0 2 3 | 0 2 3');
        // Up the neck from there, as from any other shape.
        expect(group(standard, 'E', 'major', 'caged').map(p => p.shape)).toEqual(['E', 'D', 'C', 'A', 'G']);
        // A capo is the nut: E shapes at the 2nd fret sound F sharp major.
        expect(group(standard, 'F#', 'major', 'caged', 'guitar', 2)[0]).toMatchObject({ shape: 'E', from: 2 });
    });

    it("SCL-3.1 gives a mode its parent major's positions, named by the parent's shapes (owner, 2026-11-25)", () => {
        const dorian = group(standard, 'D', 'dorian', 'caged');
        const major = group(standard, 'C', 'major', 'caged');
        expect(dorian.map(p => frets(p))).toEqual(major.map(p => frets(p)));
        expect(dorian.map(p => `${p.shape ?? ''} of ${p.shapeOf ?? ''}`)).toEqual(
            major.map(p => `${p.shape ?? ''} of C`)
        );
        // Only the root differs.
        expect(dorian[0]?.cells.filter(cell => cell.degree === 1).map(cell => cell.note)).toEqual(['D4', 'D3']);
    });

    it("SCL-3.1 names natural minor's positions by its own shapes (owner, 2026-12-23)", () => {
        const minor = group(standard, 'A', 'natural-minor', 'caged');
        // The relative major's frets.
        expect(minor.map(p => frets(p))).toEqual(group(standard, 'C', 'major', 'caged').map(p => frets(p)));
        expect(minor.map(p => `${String(p.number)} ${p.shape ?? ''}`)).toEqual(['2 A', '3 G', '4 E', '5 D', '1 C']);
        expect(minor.every(p => p.shapeOf === undefined)).toBe(true);
        // Each holds its open minor chord moved up: Em's shape at the 5th fret, Am's open, Dm's at the 7th.
        const chords = { E: '5 | 7 | 7 | 5 | 5 | 5', A: ' | 0 | 2 | 2 | 1 | 0', D: ' |  | 7 | 9 | 10 | 8' };
        for (const [shape, chord] of Object.entries(chords)) {
            const cells = minor
                .find(p => p.shape === shape)
                ?.cells.map(cell => `${String(cell.string)}:${String(cell.fret)}`);
            chord.split('|').forEach((fret, i) => {
                if (fret.trim() !== '') expect(cells, shape).toContain(`${String(6 - i)}:${fret.trim()}`);
            });
        }
    });

    it('SCL-3.5 opens on Pattern 1 and Box 1, and on the lowest CAGED shape (owner, 2026-12-23)', () => {
        const opening = (root: string, id: string, kind: PositionKind, capo = 0) => {
            const found = scalePositions(standard, scale(root, id), 'guitar', capo).find(g => g.kind === kind);
            return found?.positions[found.opensOn];
        };
        for (const id of ['major', 'natural-minor', 'dorian']) {
            for (const root of autoRoots(id)) {
                const lowest = Math.min(...group(standard, root, id, 'caged').map(p => p.from));
                expect(opening(root, id, 'caged')?.from, `${root} ${id}`).toBe(lowest);
                expect(opening(root, id, 'nps')?.number, `${root} ${id}`).toBe(1);
            }
        }
        for (const id of ['minor-pentatonic', 'major-pentatonic', 'minor-blues', 'major-blues']) {
            for (const root of autoRoots(id)) expect(opening(root, id, 'pentatonic')?.number).toBe(1);
        }
        // Always near the nut, never halfway up the neck.
        for (const root of autoRoots('major')) {
            expect(opening(root, 'major', 'caged')?.from, root).toBeLessThanOrEqual(2);
        }
        // A key with an open chord of its own shape opens on it.
        for (const root of ['C', 'A', 'G', 'E', 'D']) expect(opening(root, 'major', 'caged')?.shape).toBe(root);
        for (const root of ['A', 'E', 'D']) expect(opening(root, 'natural-minor', 'caged')?.shape).toBe(root);
        // F's is the E shape at the 1st fret; with a capo, the lowest above it.
        expect(opening('F', 'major', 'caged')?.shape).toBe('E');
        expect(opening('G', 'major', 'caged', 2)?.shape).toBe('E');
        expect(scalePositions(bass, scale('G', 'major'), 'bass').map(g => g.opensOn)).toEqual([0, 0]);
    });

    it('SCL-3.2 gives a seven-note scale seven 3-notes-per-string patterns, one from each degree', () => {
        for (const id of SCALE_TYPES.filter(type => type.intervals.length === 7).map(type => type.id)) {
            const patterns = group(standard, 'C', id, 'nps');
            expect(patterns.map(p => p.number).sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
            const pcs = scale('C', id).notes.map(note => (noteMidi(`${note}4`) ?? 0) % 12);
            for (const pattern of patterns) {
                for (let string = 1; string <= 6; string++) {
                    expect(pattern.cells.filter(cell => cell.string === string)).toHaveLength(3);
                }
                const lowest = pattern.cells.filter(cell => cell.string === 6).sort((a, b) => a.fret - b.fret)[0];
                expect(lowest?.degree, `${id} ${String(pattern.number)}`).toBe(pattern.number);
                expect(climbsTheScale(pattern, pcs)).toBe(true);
            }
            // Up the neck, for previous and next.
            expect(patterns.map(p => p.from)).toEqual([...patterns.map(p => p.from)].sort((a, b) => a - b));
        }
        expect(frets(group(standard, 'G', 'major', 'nps').find(p => p.number === 1))).toBe(
            '3 5 7 | 3 5 7 | 4 5 7 | 4 5 7 | 5 7 8 | 5 7 8'
        );
    });

    it('SCL-3.3 numbers pentatonic boxes from the minor root on the lowest string, each named by its own shape', () => {
        const boxes = group(standard, 'A', 'minor-pentatonic', 'pentatonic');
        expect(boxes.map(p => `${String(p.number)} ${p.shape ?? ''} ${String(p.from)}-${String(p.to)}`)).toEqual([
            '4 A 0-3',
            '5 G 2-5',
            '1 E 5-8',
            '2 D 7-10',
            '3 C 9-13'
        ]);
        expect(frets(boxes.find(p => p.number === 1))).toBe('5 8 | 5 7 | 5 7 | 5 7 | 5 8 | 5 8');
        // The major pentatonic shares its relative minor's numbers, with its own shapes' names.
        const major = group(standard, 'C', 'major-pentatonic', 'pentatonic');
        expect(major.map(p => [p.number, frets(p)])).toEqual(boxes.map(p => [p.number, frets(p)]));
        expect(major.map(p => p.shape)).toEqual(['C', 'A', 'G', 'E', 'D']);
        for (const box of boxes) {
            for (let string = 1; string <= 6; string++) {
                expect(box.cells.filter(cell => cell.string === string)).toHaveLength(2);
            }
        }
    });

    it('SCL-3.3 adds the blue note to the blues scales’ boxes', () => {
        const box = group(standard, 'A', 'minor-blues', 'pentatonic').find(p => p.number === 1);
        expect(frets(box)).toBe('5 8 | 5 6 7 | 5 7 | 5 7 8 | 5 8 | 5 8');
        expect(box?.cells.filter(cell => cell.interval === 'b5').map(cell => cell.note)).toEqual(['Eb4', 'Eb3']);
        const major = group(standard, 'C', 'major-blues', 'pentatonic').find(p => p.number === 1);
        expect(major?.cells.filter(cell => cell.interval === 'b3').map(cell => cell.note)).toEqual(['Eb4', 'Eb3']);
    });

    it('SCL-3.6 hides CAGED positions and pentatonic boxes in other tunings, leaving 3-notes-per-string', () => {
        expect(scalePositions(dropD, scale('G', 'major'), 'guitar').map(g => g.kind)).toEqual(['nps']);
        expect(scalePositions(dropD, scale('A', 'minor-pentatonic'), 'guitar')).toEqual([]);
        // However it's spelled.
        const spelled = ['Fb2', 'A2', 'D3', 'G3', 'Cb4', 'E4'];
        expect(scalePositions(spelled, scale('G', 'major'), 'guitar').map(g => g.kind)).toEqual(['caged', 'nps']);
    });

    it('SCL-3.6 moves positions up with a capo', () => {
        const positions = group(standard, 'G', 'major', 'caged', 'guitar', 2);
        expect(positions.map(p => `${p.shape ?? ''} ${String(p.from)}-${String(p.to)}`)).toEqual([
            'E 2-5',
            'D 4-8',
            'C 7-10',
            'A 9-13',
            'G 11-15'
        ]);
        for (const kind of ['caged', 'nps'] as const) {
            for (const position of group(standard, 'G', 'major', kind, 'guitar', 5)) {
                expect(position.from).toBeGreaterThanOrEqual(5);
            }
        }
    });

    it('SCL-3.7 shows whole tone and the diminished scales on the full neck only', () => {
        for (const id of ['whole-tone', 'half-whole-diminished', 'whole-half-diminished']) {
            expect(scalePositions(standard, scale('C', id), 'guitar')).toEqual([]);
            expect(scalePositions(bass, scale('C', id), 'bass')).toEqual([]);
        }
    });

    it('SCL-4.1 gives bass one- and two-octave boxes from the lowest two strings, and nothing else', () => {
        const groups = scalePositions(bass, scale('G', 'major'), 'bass');
        expect(groups.map(g => g.kind)).toEqual(['octave', 'two-octaves']);
        const [one, two] = groups.map(g => g.positions);
        expect(one?.map(p => `${String(p.number)} ${String(p.rootString)}`)).toEqual(['1 4', '2 3']);
        expect(frets(one?.[0], 4)).toBe('3 5 | 2 3 5 | 2 4 5 | ');
        expect(frets(one?.[1], 4)).toBe(' | 10 12 | 9 10 12 | 9 11 12');
        // Two octaves: the first box, then a shift to the octave on the next string. A four-string bass has one.
        expect(two?.map(p => `${String(p.number)} ${String(p.rootString)}`)).toEqual(['1 4']);
        expect(frets(two?.[0], 4)).toBe('3 5 | 2 3 5 10 12 | 2 4 9 10 12 | 9 11 12');
        expect(two?.[0]?.cells.filter(cell => cell.degree === 1)).toHaveLength(3);
    });

    it('SCL-4.1 numbers each size of bass box up the neck from the lowest (owner, 2026-11-27)', () => {
        for (const strings of [bass, fiveString]) {
            for (const id of ['major', 'dorian', 'minor-pentatonic']) {
                for (const root of autoRoots(id)) {
                    for (const kind of ['octave', 'two-octaves'] as const) {
                        const boxes = group(strings, root, id, kind, 'bass');
                        expect(
                            boxes.map(box => box.number),
                            `${root} ${id} ${kind}`
                        ).toEqual(boxes.map((_, i) => i + 1));
                        const starts = boxes.map(box => box.from);
                        expect(starts, `${root} ${id} ${kind}`).toEqual([...starts].sort((a, b) => a - b));
                    }
                }
            }
        }
        // D's root is lower on the A string (fret 5) than on the E string (fret 10), so that box is Box 1.
        expect(group(bass, 'D', 'dorian', 'octave', 'bass').map(box => box.rootString)).toEqual([3, 4]);
    });

    it('SCL-4.1 keeps a one-octave bass box on three strings, so its two octaves are the same box', () => {
        const boxes = group(bass, 'D', 'dorian', 'octave', 'bass');
        expect(
            frets(
                boxes.find(box => box.rootString === 4),
                4
            )
        ).toBe('10 12 13 | 10 12 | 9 10 12 | ');
        for (const root of autoRoots('dorian')) {
            for (const kind of ['octave', 'two-octaves'] as const) {
                for (const box of group(bass, root, 'dorian', kind, 'bass')) {
                    const strings = new Set(box.cells.map(cell => cell.string));
                    expect(strings.size, `${root} ${kind} ${String(box.number)}`).toBeLessThanOrEqual(
                        kind === 'two-octaves' ? 4 : 3
                    );
                }
            }
        }
    });

    it('SCL-4.1 gives Drop D bass its boxes from the low D string too', () => {
        const dropDBass = ['D1', 'A1', 'D2', 'G2'];
        for (const id of ['major', 'natural-minor', 'dorian', 'minor-pentatonic']) {
            for (const root of autoRoots(id)) {
                expect(group(dropDBass, root, id, 'octave', 'bass').length, `${root} ${id}`).toBe(2);
                expect(group(dropDBass, root, id, 'two-octaves', 'bass').length, `${root} ${id}`).toBe(1);
            }
        }
        expect(frets(group(dropDBass, 'D', 'major', 'octave', 'bass')[0], 4)).toBe('0 2 4 5 | 0 2 4 5 |  | ');
    });

    it('SCL-4.1 offers a two-octave box from the second string where three strings sit above it (owner, 2026-11-25)', () => {
        const boxes = group(fiveString, 'C', 'major', 'two-octaves', 'bass');
        expect(boxes.map(p => p.rootString).sort()).toEqual([4, 5]);
        for (const root of autoRoots('major')) {
            for (const kind of ['octave', 'two-octaves'] as const) {
                for (const box of group(bass, root, 'major', kind, 'bass')) {
                    const pcs = scale(root, 'major').notes.map(note => (noteMidi(`${note}4`) ?? 0) % 12);
                    expect(climbsTheScale(box, pcs), `${root} ${String(box.number)}`).toBe(true);
                    expect(box.cells.filter(cell => cell.degree === 1)).toHaveLength(kind === 'two-octaves' ? 3 : 2);
                }
            }
        }
    });
});
