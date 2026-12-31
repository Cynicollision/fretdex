# Chords (`CHD`)

The chords module: a list of chords by root and quality, and a card per chord with its notes, intervals and formula, its voicings as chord boxes, its inversions, and a triad's small shapes on each set of three strings. Voicings are the one place Fretdex uses hand-curated data (vision, principle 1); computed voicings fill the gaps.

Screens: **Chords** (`/chords`) and the chord card (`/chords/[root]/[quality]`, options `v` voicing, `inv` inversion and, for a triad, `set` string set; a quality is written as its symbol with sharps as `s`: `7s9`, and `major`, `mmaj7` and `6-9` for those whose symbol can't be a path), and **Identify** (`/chords/identify`, CHD-6).

## CHD-1 The user can find a chord

| ID | Requirement | Status |
|---|---|---|
| CHD-1.1 | The list shall offer a root picker (THY-2.2) and 33 chord qualities, grouped as **Triads** (`major m dim aug`), **Sixths and sevenths** (`6 m6 7 maj7 m7 m(maj7) m7b5 dim7 7sus4`), **Extended** (`9 maj9 m9 11 m11 13 maj13 m13`), **Suspended and added** (`sus2 sus4 add9 madd9 6/9`) and **Altered** (`7b9 7#9 7b5 7#5 7#11 7b13 7alt`). | Implemented |
| CHD-1.2 | Pinned chords shall be listed first (PIN-3). | Implemented |
| CHD-1.3 | The list can be filtered to a key's diatonic triads and sevenths (KEY-2), shown with their roman numerals, the key being the URL's and picked on screen (CTX-2.3). A switch over the root grid chooses **On a root** or **In a key**, and In a key adds the mode; the list opens on a root unless its URL has a key (owner, 2026-12-24). | Implemented |
| CHD-1.4 | The list shall show the everyday qualities first (`major m 7 m7 maj7 sus2 sus4 add9`), with the rest of CHD-1.1's groups behind **More chords** (owner, 2026-12-24). Identify still names every chord (CHD-6.2). | Implemented |

## CHD-2 The chord card explains the chord

| ID | Requirement | Status |
|---|---|---|
| CHD-2.1 | The card shall show the chord's name with its common alternative symbols (`Am7b5`, `Aø7`), its notes spelled (THY-1.2), and its formula, the intervals from the root (`1 b3 b5 b7`). The box comes first on the card: only the name, one line of notes and formula, and the voicing's name with Previous and Next are above it (owner, 2026-12-23). | Implemented |
| CHD-2.2 | The card shall show the chord on a small keyboard (DIAG-3). | Implemented |
| CHD-2.3 | Where the card's URL has a key (`key`) and the chord is diatonic to it, the card shall show its roman numeral there (`ii` in G major). | Implemented |
| CHD-2.4 | For a triad, the card shall link to the same triad in Triads (TRI). Retired with that module (owner, 2026-12-26): its shapes are on the card (CHD-7). | Retired |
| CHD-2.5 | The card shall show the chord's tones across the fret range on the current tuning (DIAG-1), with the scale of the URL's key behind them, its other notes dimmed, when it has one (DIAG-1.7). This takes the place of the arpeggio card (ARP, retired). | Implemented |
| CHD-2.6 | Where references disagree on a chord's formula, it shall be: `7alt` with every altered tension, `1 3 b7 b9 #9 #11 b13`, as the altered scale has them (THY-1.1), a voicing playing some of them (owner, 2026-12-23); `11` without its major 3rd, `1 5 b7 9 11`, as it's usually played (owner, 2026-12-23), while `m11` keeps its `b3`; `13`, `maj13` and `m13` without the 11; and `7b13` with its 5th, `1 3 5 b7 b13`, without which it would be the same notes as `7#5`. | Implemented |

## CHD-3 The user can browse a chord's voicings (guitar)

| ID | Requirement | Status |
|---|---|---|
| CHD-3.1 | The card shall show one voicing at a time as a chord box (DIAG-2), with its family (**Open**, **Barre**, **Movable** for a shape moved up the neck without a barre, **Drop 2**, **Drop 3**, **Shell**) and its position on the neck. An open, barre or movable voicing that has a CAGED shape is named by its open chord, as scale positions are: "E shape", "Em shape", "Am7 shape". One that plays only the highest strings of its shape says so beside its family: C/G's `xx5558` is the G shape, "Barre, top 4 strings, 5th fret" (owner, 2026-12-30). Any voicing with an open string is Open, whatever else it is, unless it was found as a drop or a shell. | Implemented |
| CHD-3.2 | The user can move between voicings by swiping the box or with previous and next buttons (APP-5.2), and by a strip of small boxes under it; the chosen voicing is the URL's `v` (APP-3.1). `v` is the voicing's frets, lowest string first, `x` for a muted one, with hyphens between them where any has two digits: `v=x32010`, `v=8-10-10-9-8-8`. They count from the capo, as a shape is written, so a pinned shape is the same whatever the capo; the box numbers its frets from the nut (DIAG-2.2). Previous and Next go round. A `v` that isn't the chord in the inversion chosen is ignored, though root position opens any inversion's (CHD-5.4), and one that is but isn't in the list is shown first. Changing the root keeps the inversion and drops `v`, and drops the key, which the new chord may not be in (owner, 2026-12-24). | Implemented |
| CHD-3.3 | Voicings shall be ordered with the common ones first (CHD-3.13), then the rest open first and by position up the neck within each family. Of two that start at the same fret, the one sounding more strings is first. A major or minor chord's five CAGED shapes go up the neck from the one its card opens on and round again from the nut, so they're always in the order C A G E D, wherever it starts (owner, 2026-12-30). | Implemented |
| CHD-3.4 | In standard tuning, voicings shall come first from the curated dataset, with computed ones where it has none for the chord or the inversion chosen. Every chord that has drop 2, drop 3 or shell voicings (CHD-3.10) shall offer them too, in root position and, for the drops, in each inversion; where a curated voicing has the same frets, it's the one shown (owner, 2026-12-23). | Implemented |
| CHD-3.5 | In any other tuning, voicings shall be computed for that tuning, within the limits of CHD-3.9. One whose strings are standard's distances apart, such as Half-step down, has the curated voicings too, as its shapes are the same. Curated sets for alternate tunings are later (the backlog). A chord with no voicing within those limits (20 rare chords and inversions across DADGAD, Open G and Open D, such as `Ab7b13` in DADGAD) shall say so on its card. | Implemented |
| CHD-3.6 | The user can hide a voicing they'd never play, from the card's ⋯ menu; hidden voicings are remembered on the device, left out of the list, and can be shown again from the same menu, which lists the ones hidden from the row on screen. A voicing is hidden for its chord, however it's spelled, in its tuning, whatever the capo. The card then moves to the next, and with none left says so and offers to show them again. A pin or link to a hidden voicing still opens it (owner, 2026-12-24). | Implemented |
| CHD-3.7 | Every chord quality the list offers shall have at least one voicing in standard tuning. | Implemented |
| CHD-3.8 | Curated voicings shall show finger numbers under the box where the dataset has them; computed voicings show none. | Implemented |
| CHD-3.9 | A computed voicing shall span at most 4 frets, or 5 with an open string where the chord has no other voicing (owner, 2026-12-23); use at most 4 fingers, one of which may lie across its lowest fret and, where that isn't enough, another across neighbouring strings at its highest (Drop D's `333211`); mute only outer strings or one inner string; start no higher than the 12th fret; and have the root lowest unless an inversion is chosen. There shall be at most 8 per family. Of the open, barre and movable ones it finds, the app shall offer the easiest, spread up the neck. | Implemented |
| CHD-3.10 | Drop 2 voicings shall be offered on strings 1–4, 2–5 and 3–6, and drop 3 with the bass on string 6 or 5, for every chord with a 7th or 6th that four notes can play (CHD-3.12); shells (1, 3, 7), with the root on string 6 or 5, for `6 m6 7 maj7 m7 m(maj7) 7sus4`, the 4 or 6 standing in for the 3 or 7. Any other chord's shell would lose the note that names it. | Implemented |
| CHD-3.11 | The curated set shall start from an open-source chord dataset whose licence allows it (chords-db, MIT, credited in CREDITS.md), keep at most 6 voicings per chord and bass note, and record which voicings were changed or added by hand. | Implemented |
| CHD-3.12 | A voicing may leave out the perfect 5th of a chord of four notes or more, and the 9 of `m11`, `13`, `maj13` and `m13`, and nothing else. A note stays where the rest would be a simpler chord on the same root: the 5th of `7#11` and `7b13` (which would be `7b5` and `7#5`) and the 9 of `11` (`7sus4`). `7alt` shall have its root, 3 and b7, with at least one altered 9 (`b9`, `#9`) and one altered 5 (`#11`, `b13`). | Implemented |
| CHD-3.13 | A chord shall open on a shape most players use for it, whatever its place on the neck: Gm on `355333`, not `310033` (owner, 2026-12-24). The common shapes are chosen by hand: the open chords everyone learns, and the barre shapes that move to every root. A major or minor chord in root position shows all five of its CAGED shapes with them (C's G shape is `875558`, Dm's C shape `x5323x`), though it never opens on one shown only for that (owner, 2026-12-30 and 2026-12-31). Where a chord has none marked, as in other tunings, its easiest voicing is first. The card shall show the common voicings, with the others behind **More voicings**; where only one is common, it shows them all, so Previous and Next have somewhere to go (owner, 2026-12-24). | Implemented |

## CHD-4 Bass shows the chord as an arpeggio shape

| ID | Requirement | Status |
|---|---|---|
| CHD-4.1 | On bass, the card shall show the chord's root-position arpeggio shape on the fretboard in place of chord boxes, at the lowest position that starts on the root on the 4th or 3rd string. A 9, 11 or 13 is played above the octave, where the chord has it: C9 climbs C E G B♭ D. A shape no single position holds, as a 13th's, starts where it shifts least (owner, 2026-12-24). The chord's other notes on the neck are dimmed, ▶ runs the shape as a scale (AUD-3), and there are no inversions. | Implemented |

## CHD-5 The user can see a chord's inversions

| ID | Requirement | Status |
|---|---|---|
| CHD-5.1 | The card shall offer **Root position**, **1st inversion**, **2nd inversion** and, for chords of four or more notes, **3rd inversion**, the choice being the URL's `inv`. An inversion goes by its bass note: the 3rd, or a suspended chord's 2 or 4, is the 1st; the 5th the 2nd; and the 7th or 6th, or `add9`'s 9, the 3rd. The 9, 11 or 13 of a chord with a 7th or 6th is never its bass, and an inversion whose note the chord lacks isn't offered (`11` has no 1st, `7alt` no 2nd). | Implemented |
| CHD-5.2 | Choosing an inversion shall show its slash-chord name (`C/E`) and narrow the voicings to those with that chord tone in the bass. A voicing goes by its lowest note, so one with the 5th lowest is a 2nd inversion, listed in root position only as CHD-5.4 says. | Implemented |
| CHD-5.3 | Slash chords that aren't inversions (`C/D`) shall not have cards; search opens the chord above the slash with a note naming the bass (SRCH-1.3). | Planned |
| CHD-5.4 | Root position's row shall end with the chord's common inversions, at most one for each, the voicing that inversion opens on, named by its slash chord (`C/G`) with its shape beside its fret. They're chosen by hand, for major and minor chords in standard's intervals: C's are `032010` and `332010`, C#m's `xx2120` and `xx6999`. Choosing one stays on root position's row, its frets in `v` without an `inv`; its pin is the inversion's own. With one hidden, the inversion's next common voicing takes its place (owner, 2026-12-31). | Implemented |

## CHD-6 The user can name a chord from its frets

**Identify** (`/chords/identify`, option `f` for the frets) works the other way round: play a shape, find out what it's called.

| ID | Requirement | Status |
|---|---|---|
| CHD-6.1 | On guitar, Identify shall offer a blank chord box, five frets high and moved a fret at a time by **Lower** and **Higher**, where a tap sets a string's fret, or mutes it if it was there already, and a tap above a string turns it open, or mutes it; a string set on a fret out of view shows the fret's number above it, and **Clear** mutes every string. On bass, a fretboard where the user taps notes, one a string. Its dots shall show note names whatever the label mode, spelled as the first name spells them, as there's no root until the shape has a name; its root is then the square. A note plays as it's set (AUD-4.1). | Implemented |
| CHD-6.2 | As notes are set, it shall list the chord names they fit, simplest first, each linking to its chord card: inversions and slash chords included (`C/E`, `Am7/G`), and every name where the notes fit more than one (`Am7` and `C6/A`). A chord's notes may leave out what a voicing may (CHD-3.12). Simple is few notes, with none left out and the root lowest: `x32210` is `Am/C` before `C6`. A lowest note the chord hasn't, or a tension, makes a slash chord too (`C/Ab`, `C9/D`), the least simple; its card is the chord's own (CHD-5.3). On guitar any other name's card opens on the shape. Two notes shall be named as an interval from the lower (`b3`, minor third), a 5th or 4th as a power chord too (`E5`, `E5/B`). Where nothing fits, it says so and lists the notes. | Implemented |
| CHD-6.3 | It shall work in the current tuning and with a capo, naming the shape and what it sounds (CTX-3.2), its dots showing the notes that sound (CTX-3.6). | Implemented |
| CHD-6.4 | The frets set shall be in the URL (`f=x32010`, written as `v` is, CHD-3.2), so a shape can be pinned, each shape a pin of its own labeled by its first name; and **Strum** and **Block** shall play it (AUD-2), as a tap on the box sets a fret. | Implemented |

## CHD-7 The user can find a triad on any three strings (guitar)

The small shapes used for comping and for finding a chord anywhere on the neck: close-voiced, one note on each of three neighbouring strings. They take the place of a Triads module (TRI, retired; owner, 2026-12-26). Sus and spread triads are later (the backlog).

| ID | Requirement | Status |
|---|---|---|
| CHD-7.1 | On guitar, the card of a major, minor, diminished or augmented triad shall offer **Strings** over its neck: **All**, the neck as every chord has it (CHD-2.5), and the sets **1–3**, **2–4**, **3–5** and **4–6**. The choice is the URL's `set` (1 is strings 1–3, 4 is strings 4–6), All when it has none. Changing the root keeps it. Other chords, and bass, have no such choice and ignore `set`. | Implemented |
| CHD-7.2 | With a set chosen, the neck shall show every shape of the triad on those strings that is whole within the fret range, in every inversion, however far it stretches, and no other notes: not the scale of the URL's key either, whose notes would be among the shapes'. Where none is whole within it, as with a high capo, the card says so. | Implemented |
| CHD-7.3 | A line shall join each shape's notes, with its inversion beside it (**Root**, **1st**, **2nd**); one the stretch of neck on screen cuts off runs on past the edge. Tapping a shape plays it the last way chosen, Strum or Block (AUD-2.2), and names it under the neck, with what it sounds. A fret outside the shapes plays and is named by itself, as on All, by its interval where it's in the chord. | Implemented |
| CHD-7.4 | Shapes shall be computed for the current tuning and capo, so they work in any. A pin of the card keeps its set, which its tile names. | Implemented |

## Notes

- **The golden table** `packages/fretkit/golden/chords.md` has every quality on every picker root, in both spellings, with its inversions (THY's Notes).
- **The voicings' golden table** `packages/fretkit/golden/voicings.md` has what a card lists for every quality on every root in every inversion in standard tuning, and for the everyday qualities in the other tunings.
- **Identify's golden table** `packages/fretkit/golden/identify.md` has the names it gives the common voicings of every quality on C. A test names every voicing a card lists in standard tuning, on every root, as its own chord among the first four names, and none has more than six.
- **The triads' golden table** `packages/fretkit/golden/triads.md` has every triad's shapes on every string set, on every picker root, in standard tuning and DADGAD.
- **The curated set** is `packages/fretkit/src/data/voicings.json`, written from chords-db by `app/scripts/import-chords-db.ts`, which says what it leaves out and changes, and `common-voicings.ts` beside it, which has the common shapes. chords-db has no usable `11`, `m13`, `7#11`, `7b13` or `7alt`, so those are all computed.
