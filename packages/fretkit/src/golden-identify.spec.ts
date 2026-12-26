import { describe, expect, it } from 'vitest';
import { CHORD_TYPES, chordSymbol, inversions, spellChord } from './chord';
import { chordVoicings } from './chord-voicings';
import { readShape, type ChordName } from './identify';
import { TUNINGS } from './tuning';
import { voicingSlug } from './voicing';

/**
 * The golden table of Identify's names (M02 T6), written to `golden/identify.md`: every name for each voicing a card
 * shows first, for every quality on C in every inversion. Any change to an answer fails this test until the file is
 * regenerated (`npx vitest run -u` in this package) and the diff checked.
 */

const symbol = ({ root, bass, type }: ChordName) => root + type.symbol + (bass === undefined ? '' : `/${bass}`);

describe('golden table of names', () => {
    it('CHD-6.2 names each chord’s common voicings as the checked table has them', async () => {
        const strings = TUNINGS.guitar[0]?.strings ?? [];
        const lines = CHORD_TYPES.flatMap(type =>
            inversions(type).flatMap(({ number }) => {
                const own = chordSymbol('C', type, number);
                return chordVoicings(strings, spellChord('C', type), number)
                    .filter(({ common }) => common)
                    .map(({ frets }) => {
                        const names = readShape(strings, frets, 0, 'auto')
                            .names.map(symbol)
                            .map(name => (name === own ? `**${name}**` : name));
                        return `| ${own} | ${voicingSlug(frets)} | ${names.join(', ')} |`;
                    });
            })
        );
        const text = [
            '# Golden table: Identify',
            '',
            "The names Identify gives (CHD-6.2), simplest first, for the common voicings (CHD-3.13) of every chord quality on C in every inversion, in standard tuning, the chord's own in bold. That every voicing on every root is named as its own chord is tested in `src/identify.spec.ts`.",
            '',
            "Written by `src/golden-identify.spec.ts` from `fretkit`'s answers, which fail the test if they change. To change one on purpose, run `npx vitest run -u` in `packages/fretkit` and check the diff by hand.",
            '',
            '| Chord | Voicing | Names |',
            '|---|---|---|',
            ...lines
        ].join('\n');
        await expect(text + '\n').toMatchFileSnapshot('../golden/identify.md');
    });
});
