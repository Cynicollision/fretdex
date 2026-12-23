# M02 design: chords

How M02's chord screens are drawn, settled in T2 from mockups checked on the owner's phone at arm's length (the [design pass artifact](https://claude.ai/artifact/Pgk9AcdcXzfpt5eaCKf5MY), 2026-12-23). T5 and T6 build them from this; when they ship, what stays true moves to [02-architecture.md](../../02-architecture.md#styling) and this file is deleted. What each part must do is in the requirements. Colours are the tokens in `app/src/lib/styles/tokens.css`; sizes are CSS pixels at the default text size.

## Chord box

- **Sizes.** Every string and fret of the full box is at least the 44px tap target, so Identify uses the same box.

| | Full | Pin tile | Strip |
|---|---|---|---|
| Between strings | 44 | 17 | 10 |
| Fret height | 52 | 20 | 13 |
| Dots | 36 | 14 | 9 |
| Labels in dots | 18, or 15 for three characters | none | none |
| Starting fret number | 18, as `8fr` | 14, as `8` | 14, as `8` |

- **The box.** A `--neck` board with frets in `--fret`, 2.5 wide (1 in the small sizes), and strings in `--string` thinning from the lowest to the highest as on the fretboard. Frets are even and there are no inlays. It shows 4 frets, or more for a voicing that spans more.
- **Gutters.** 72 either side of the full box, so it stays centred. The one by the lowest string holds the starting fret, "Capo 2", and "Fingers" (14, `--muted`) beside the row of numbers. On a phone too narrow for the whole box, it scales down.
- **Dots.** As on the fretboard: the root a `--root` square with corners of 5, other notes `--note` circles.
- **Open and muted strings.** Above the nut: an open string is a ring in `--text` with its label inside, an open root a square outline in `--accent`, and a muted string a `--muted` cross. The small sizes have the marks without labels.
- **Nut.** 8 high in `--nut`. In the Light theme it needs a 1-wide `--fret` edge, as `--nut` hardly shows against the page.
- **Capo.** Drawn as the nut, 14 high with rounded ends that reach 6 past the board either side.
- **Barre.** A bar in `--note` as thick as a dot, with rounded ends, from the lowest string the finger holds to the highest. Each string that sounds at the barre has its label on it, and roots are drawn over it as squares.
- **Fingers.** 18 and bold in `--text`, under each fretted string. A computed voicing has none (CHD-3.8).
- **Left-handed.** Every x is mirrored, the gutters included; labels stay upright.

## Chord card, upright

From the top:

1. The symbol (28, bold) with the quality in words beside it (18, `--muted`), or "· sounds A" there with a capo, and Pin.
2. One line: the notes, the formula and, from a key, the numeral ("D F A C · 1 ♭3 5 ♭7 · ii7 in C major"). With a capo, the notes that sound.
3. Previous and Next, as the scale card has, round the voicing's name ("E shape", "Drop 2") over its family or strings and its fret ("Barre, 8th fret"; "Strings 4–1, 5th fret").
4. The box.
5. "Tap the box to hear it." with **Strum** and **Block** joined at the end of the line, the last choice in `--accent`.
6. The strip: a row of 88-wide tiles that scrolls sideways, each a small box over its name (14), the chosen one outlined in `--accent` and scrolled into view.
7. Inversions, one button each in a single row: the slash name over "Root", "1st", "2nd" or "3rd".
8. The root picker, behind Change as on the scale card.
9. The notes on the neck, on `Fretboard.svelte`, with a key's other notes outlined and dimmed; then the keyboard, the other ways to write the symbol, and the card's labels (intervals, note names or none).

## Identify

- The full box, 5 frets high, under Lower and Higher, which move it a fret at a time. A string set on a fret out of view shows that fret's number above it.
- Tapping a fret sets it, and tapping it again mutes the string. Tapping above a string switches it between open and muted. It starts with every string muted, and **Clear** goes back to that.
- The names are rows at least 52 high under Strum and Block, simplest first: the symbol (22, bold), its formula in `--muted`, and `›`. The first name's root is the square in the box.

## Pin tile

- The box above the label, as the scale tile has its neck, so names line up. The label is the symbol; the line under it is the shape or family and its position ("E shape, 1st fret"; "C shape, open").
