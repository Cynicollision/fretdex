import { describe, expect, it } from 'vitest';
import { CHORD_TYPES, chordSymbol, spellChord, type ChordType } from './chord';
import type { NoteName } from './note';
import { PICKER_ROOTS, rootFor } from './root';
import { STRING_SETS, triadShapes, type StringSet } from './triad';
import { TUNINGS } from './tuning';

/**
 * The golden table of triads on string sets (M02 T7), written to `golden/triads.md`: every triad on every picker root,
 * set and inversion, in standard tuning and DADGAD. Any change to an answer fails this test until the file is
 * regenerated (`npx vitest run -u` in this package) and the diff checked.
 */

/** Far enough up the neck that every inversion shows on every set. */
const RANGE = { from: 0, to: 19 };

function row(strings: readonly NoteName[], type: ChordType, root: NoteName, set: StringSet): string {
    const shapes = triadShapes(strings, spellChord(root, type), set, RANGE);
    const cells = ([0, 1, 2] as const).map(number =>
        shapes
            .filter(({ inversion }) => inversion === number)
            .map(shape => shape.cells.map(({ fret }) => String(fret)).join('-'))
            .join(', ')
    );
    return `| ${chordSymbol(root, type)} | ${String(set)}–${String(set + 2)} | ${cells.join(' | ')} |`;
}

describe('golden table of triads', () => {
    it('CHD-7 has every triad’s shapes on every string set as the checked table has them', async () => {
        const parts = [
            '# Golden table: triads on string sets',
            `The shapes a triad's card shows on its neck for each set of three strings (CHD-7), on frets ${String(RANGE.from)} to ${String(RANGE.to)}: each written as its frets, lowest string first, by inversion. Every triad on every picker root as Auto spells it, in standard tuning and DADGAD.`,
            "Written by `src/golden-triads.spec.ts` from `fretkit`'s answers, which fail the test if they change. To change one on purpose, run `npx vitest run -u` in `packages/fretkit` and check the diff by hand."
        ];
        for (const { id, name, strings } of TUNINGS.guitar.filter(({ id }) => id === 'standard' || id === 'dadgad')) {
            for (const type of CHORD_TYPES.filter(({ group }) => group === 'triads')) {
                parts.push(
                    `## ${id === 'dadgad' ? 'DADGAD' : name}: ${type.name}`,
                    [
                        '| Chord | Strings | Root position | 1st inversion | 2nd inversion |',
                        '|---|---|---|---|---|',
                        ...PICKER_ROOTS.flatMap(({ pitchClass }) => {
                            const root = rootFor(pitchClass, type, 'auto');
                            return STRING_SETS.map(set => row(strings, type, root, set));
                        })
                    ].join('\n')
                );
            }
        }
        await expect(parts.join('\n\n') + '\n').toMatchFileSnapshot('../golden/triads.md');
    });
});
