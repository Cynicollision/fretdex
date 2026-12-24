import { describe, expect, it } from 'vitest';
import { CHORD_TYPES, chordSymbol, chordType, inversions, spellChord, type ChordType } from './chord';
import { chordVoicings } from './chord-voicings';
import { PICKER_ROOTS, rootFor } from './root';
import { TUNINGS } from './tuning';
import { voicingSlug, type VoicingFamily } from './voicing';

/**
 * The golden table of voicings (M02 T4), written to `golden/voicings.md`: what a chord card lists for every quality on
 * every picker root in every inversion in standard tuning, and for the everyday qualities in the other tunings. Any
 * change to an answer fails this test until the file is regenerated (`npx vitest run -u` in this package) and the diff
 * checked.
 */

const FAMILIES: readonly (readonly [VoicingFamily, string])[] = [
    ['open', 'Open'],
    ['barre', 'Barre'],
    ['movable', 'Movable'],
    ['drop-2', 'Drop 2'],
    ['drop-3', 'Drop 3'],
    ['shell', 'Shell']
];

/** The qualities listed in tunings other than standard. */
const EVERYDAY = ['major', 'm', '7', 'maj7', 'm7', 'sus4'];

function table(strings: readonly string[], type: ChordType, everyInversion: boolean): string {
    const lines = [
        `| Chord | Common | ${FAMILIES.map(([, name]) => name).join(' | ')} |`,
        `|---|---|${FAMILIES.map(() => '---').join('|')}|`
    ];
    for (const { number } of inversions(type).slice(0, everyInversion ? undefined : 1)) {
        for (const { pitchClass } of PICKER_ROOTS) {
            const root = rootFor(pitchClass, type, 'auto');
            const list = chordVoicings(strings, spellChord(root, type), number);
            const columns = [
                list.filter(({ common }) => common),
                ...FAMILIES.map(([family]) => list.filter(voicing => voicing.family === family && !voicing.common))
            ];
            const cells = columns.map(voicings =>
                voicings
                    // A curated voicing, which has fingers, is in bold.
                    .map(({ frets, fingers, shape }) => {
                        const slug = fingers === undefined ? voicingSlug(frets) : `**${voicingSlug(frets)}**`;
                        return shape === undefined ? slug : `${slug} (${shape})`;
                    })
                    .join(', ')
            );
            lines.push(`| ${chordSymbol(root, type, number)} | ${cells.join(' | ')} |`);
        }
    }
    return lines.join('\n');
}

describe('golden table of voicings', () => {
    it('CHD-3 and CHD-5.2 list every chord’s voicings as the checked table has them', async () => {
        const intro = [
            '# Golden table: voicings',
            '',
            "What a chord card lists (CHD-3), the common voicings first (CHD-3.13) and then the others family by family and up the neck (CHD-3.3), each voicing as its URL writes it, lowest string first, with the open chord whose shape it is in parentheses (CHD-3.1). Curated voicings are in bold; the rest are computed. In standard tuning, every quality on every picker root as Auto spells it, in every inversion (CHD-5.2); in the other tunings, the everyday qualities in root position. Half-step down isn't listed, as it has standard's shapes (CHD-3.5).",
            '',
            "Written by `src/golden-voicings.spec.ts` from `fretkit`'s answers, which fail the test if they change. To change one on purpose, run `npx vitest run -u` in `packages/fretkit` and check the diff by hand."
        ].join('\n');
        const sections = TUNINGS.guitar
            .filter(({ id }) => id !== 'half-step-down')
            .flatMap(({ id, name, strings }) => {
                const standard = id === 'standard';
                const types = standard ? CHORD_TYPES : EVERYDAY.map(quality => chordType(quality)).filter(t => !!t);
                return types.map(type => `## ${name}: ${type.name}\n\n${table(strings, type, standard)}`);
            });
        await expect([intro, ...sections].join('\n\n') + '\n').toMatchFileSnapshot('../golden/voicings.md');
    }, 30_000);
});
