import { describe, expect, it } from 'vitest';
import { CHORD_TYPES, chordSymbol, inversions, spellChord, type ChordType } from './chord';
import { intervalName } from './interval';
import { PICKER_ROOTS, rootChoices } from './root';
import { scaleType } from './scale';

/**
 * The golden table of chords (M02 decision 3): every chord quality on every picker root, as Auto spells it and in the
 * other spelling, written to `golden/chords.md`. The file was checked once (M02 T3); any change to an answer fails
 * this test until the file is regenerated (`npx vitest run -u` in this package) and the diff checked.
 */

const INVERSION_NAMES = ['root', '1st', '2nd', '3rd'] as const;

/** A symbol's text as Markdown's tables and headings need it: nothing here has a pipe, but an empty one needs a word. */
function symbolText(symbol: string): string {
    return symbol === '' ? '(none)' : `\`${symbol}\``;
}

function chordCells(root: string, type: ChordType, note = ''): string[] {
    const slashes = inversions(type)
        .slice(1)
        .map(({ number }) => chordSymbol(root, type, number));
    return [chordSymbol(root, type) + note, spellChord(root, type).notes.join(' '), slashes.join(' ')];
}

function table(type: ChordType): string {
    const inverted = inversions(type)
        .slice(1)
        .map(({ number, bass }) => `${INVERSION_NAMES[number]} on the ${intervalName(bass)}`);
    const lines = [
        `## ${type.name}`,
        '',
        `Formula: ${type.intervals.map(intervalName).join(' ')}. Symbol: ${symbolText(type.symbol)}. Also: ${type.alternatives.map(symbolText).join(', ') || 'none'}. URL: \`${type.id}\`. Read in: ${scaleType(type.signatureFrom)?.name ?? type.signatureFrom}. Inversions: ${inverted.join(', ')}.`,
        '',
        '| Root | Auto | Notes | Inversions | Other | Notes | Inversions |',
        '|---|---|---|---|---|---|---|'
    ];
    for (const button of PICKER_ROOTS) {
        const { root, alternative } = rootChoices(button.pitchClass, type, 'auto');
        const other = button.spellings.find(spelling => spelling !== root);
        const cells = [
            button.spellings.join('/'),
            ...chordCells(root, type),
            ...(other === undefined
                ? ['', '', '']
                : chordCells(other, type, alternative === other ? '' : ' (not offered)'))
        ];
        lines.push(`| ${cells.join(' | ')} |`);
    }
    return lines.join('\n');
}

describe('golden table of chords', () => {
    it('CHD-1.1, THY-1.2 and THY-2.6 spell every chord on all 12 roots as the checked table has them', async () => {
        const intro = [
            '# Golden table: every chord on every root',
            '',
            "Every quality in the Chords list (CHD-1.1) on each of the root picker's 12 buttons (THY-2.2): the chord **Auto** opens, its notes and its inversions' slash names (CHD-5.2), and the same for the button's other spelling, marked *not offered* where its key would need a double sharp or flat and Auto's wouldn't (THY-2.5). A chord's root is spelled by the key of its family: major, natural minor, Mixolydian for dominants, Locrian for diminished chords (THY-2.6).",
            '',
            "Written by `src/golden-chords.spec.ts` from `fretkit`'s answers, which fail the test if they change. To change one on purpose, run `npx vitest run -u` in `packages/fretkit` and check the diff by hand."
        ].join('\n');
        const markdown = [intro, ...CHORD_TYPES.map(table)].join('\n\n') + '\n';
        await expect(markdown).toMatchFileSnapshot('../golden/chords.md');
    });
});
