# M02 — Chords and triads

Status: in progress. Release: v0.2.0.

# Plan

## Question

Can Fretdex be the owner's chord reference while they learn and play: any chord they want, found in a voicing the owner would play, in the tuning and capo they're in, heard, and a shape they're holding named?

"Yes" means: the owner has used it on their own phone for chords, voicings and inversions (M01 decision 16); every chord they opened was spelled right, and every voicing played what its name says; every chord they needed had a voicing they'd play in standard tuning, and a playable one in the alternate tunings they use; Identify named the shapes they tried; and it all worked in airplane mode. Anything they still had to look up elsewhere, within this milestone's scope, is listed in the Outcome.

## Scope

In:

- Decision 1's change to the context: the key leaves the context bar, and the views that use a key pick it on screen.
- Requirements: CHD; DIAG-2 and DIAG-5.1's compact chord box; AUD-2; TRI, or its string sets on the chord card (decision 9); CTX-2.2, CTX-3.1's chord boxes, CTX-3.2, CTX-3.6 and CTX-3.3 for the Chords list; THY-1.2 for chord qualities; SCL-5.3's links to chord cards; APP-3.1 and APP-6.4 for the new screens; pins and tiles for the new screens, and hidden voicings in PIN-5.1 and PIN-6.1.
- From the backlog: the lost tap before a prerendered list hydrates (PR 20), and one bottom sheet (T12a), both in T1.
- The trial (the Question), and the fixes it leads to.

Out (and where it goes instead):

- Keys and the circle, progressions, and search with recents: M03. So CHD-5.3's search half and SRCH-1.3's chord symbols wait for search; until then, a slash chord that isn't an inversion has no way in. T1 rewords M03's requirements that name the current key, so they're ready when M03 is planned.
- The click and count-in (AUD-1.5): M03. The tuner and metronome: M04.
- Curated voicings for alternate tunings: the backlog's Parked, until this milestone's dataset exists. Spread and sus triads: Ideas.
- Everything in the vision's non-goals, and everything else in the backlog's Parked and Ideas.

## Decisions taken in this plan

From the planning session of 2026-11-28; each is cheap to change before its task starts.

1. **No global current key** (owner, 2026-11-28, from the backlog's question raised in PR 18). The context bar and its sheet keep the instrument, tuning, capo and sound. A view that depends on a key keeps it in its URL (`key`), with a key picker on screen; with no key in the URL, the picker opens on the last key picked in any of them, remembered on the device (the settings' `key`, which CTX-1.1 stores today). A card never changes with it (CTX-2.8). The chord card takes an optional `key` for its numeral (CHD-2.3) and the key's scale behind its tones (CHD-2.5), and the links from a key's chords (the Chords list filtered to a key, a scale card's diatonic chords) carry it. PIN-1.5 (Follow current key) and CTX-2.9 (Show in E minor) are retired, and vision principle 2 says so. T1 builds it, and rewrites the requirements that name the current key.
2. **A design pass first**, as M01's T3: the chord box and its compact form, the chord card upright, and Identify's blank box, as static mockups checked on the phone at arm's length before they're built.
3. **Theory is tested first.** Chord qualities, spelling, inversions and diatonic chords have unit tests named after their requirement IDs before a screen draws them, and a golden table covers every chord quality on every picker root, as `golden/scales.md` covers scales (THY's Housekeeping).
4. **The curated set** comes from chords-db (MIT), converted by a committed script into JSON inside `fretkit` and trimmed to at most 6 voicings per chord, with every voicing changed by hand marked so in the data (CHD-3.11). It's precached with the build, within APP-7.2's 2 MB. The owner checks a sample the voicings task proposes rather than every voicing; hiding (CHD-3.6) covers the rest.
5. **A voicing's URL is its frets.** `v` names a voicing by its frets, lowest string first, written as Identify's `f` is (`v=x32010`), not by its place in the list, so a pin keeps its voicing when the list changes (a voicing hidden, the dataset trimmed, the search's limits changed). The voicings task writes the format for frets above 9.
6. **Hidden voicings are a record of their own**, versioned like pins (`loadRecord`, `saveRecord`), keyed by tuning, chord and frets, and in the backup file (PIN-5.1). It stores the user's data, so its PR gets the second review.
7. **Strum or block** (AUD-2): tapping a chord box plays the last choice, remembered in the settings.
8. **Chords are named by the shape played with a capo** (CTX-3.2): the card's URL names the shape, and the card says what it sounds ("G · sounds A"). Its notes are the ones that sound (CTX-3.6, T2).
9. **Triads are decided at the start of their task** (owner, 2026-11-28, from the backlog's question of 2026-11-25): once the owner has used the chord card, they decide whether Triads stays a module (TRI) or becomes a view on the chord card for the four triad qualities, next to inversions, with TRI retired.
10. **Open questions have defaults**, built unless the owner decides otherwise at the latest when the task that needs them starts (M01 decision 11). Design over pin compatibility holds as in M01's decision 15.

## How to work on a task

1. Read `CLAUDE.md`, this file, `02-architecture.md` and the task's requirements.
2. Branch `claude/<short-kebab-summary>` from an up-to-date `main`. One PR per task; split a task here (T4a, T4b) before its first PR if it's more than one session.
3. Name tests after their requirement IDs.
4. Try anything the screen shows on a phone-sized viewport, and on the owner's phone once it's deployed.
5. In the PR: tick the task, add a *Changed while doing it* note under it, update requirement statuses, credit anything third-party in `CREDITS.md`, and correct `02-architecture.md` where the code proved it wrong.
6. Let the owner review and merge before starting the next task.

## Tasks

- [x] **T1 — The key leaves the context bar.** Decision 1. CTX-1.1, CTX-2.3, CTX-2.6, CTX-2.8, CTX-3.3, APP-2.1, SCL-1.2 and MODE-1.10 rewritten and built, and the M03 rows that name the current key reworded to match (KEY-1.1, KEY-1.3, KEY-2.6, KEY-2.8, DIAG-4.1, PROG-1.2, PROG-2.1). The context sheet loses its key and is built on `Sheet.svelte`, so there's one bottom sheet (backlog, T12a). What each list remembers and opens on is settled with the owner at the start; the default is that the Scales list's root picker and the Modes overview's key picker open on the last key picked, and picking there remembers it. A tap on a list's picker before the page hydrates is no longer lost (backlog, PR 20). *Done when:* the context bar shows no key, a key picked on one screen is where the other's picker opens after a relaunch, and the lists' smoke tests pass 30 runs in a row on both phone projects.
  - *Changed while doing it:* The owner took the default (2026-12-23): the Scales list and the Modes overview each open on the last key picked in either, stored as the settings' `key`, always a major key for now, as neither picker offers modes. A link's root or key isn't a pick, and nor is a scale card's root, as a card is one scale rather than a view of a key. The Scales list writes every root picked to its URL, drops its **Current key** group, and offers Pin on the remembered root too, where it was only on one in the URL. The sheet is titled **Instrument and tuning**, and its Done looks like every other sheet's. The lost tap was already fixed by M01's hiding each screen until what's stored has loaded (PR 29); a smoke test now holds it. **T5 must bring back a picker with modes (CTX-2.6) for the Chords list's key: `KeyPicker.svelte` and its helpers in `settings/key.ts` as they were at v0.1.0, taking the view's key and an `onchange` rather than the settings.**
- [x] **T2 — Design pass.** Decision 2, DIAG-2 and DIAG-5.1's chord box: the box's sizes, labels and finger numbers, barres, the capo as its nut, left-handed; the chord card upright (the box with previous, next and the strip of small boxes, the family and position, inversions, the tones on the neck, the numeral), Identify's blank box, and a chord pin tile. *Done when:* the owner has checked the mockups on their phone at arm's length.
  - *Changed while doing it:* The mockups were a claude.ai artifact, and [M02-design.md](M02-design.md) records what they settled; T5 and T6 build from it. The owner checked them at arm's length and chose (2026-12-23): the large box, intervals in the dots with fingers underneath, a solid barre, the box before the facts on the card, fret numbers counted from the nut with a capo on, and the pin tile's box above its name. The first round proposed the shape's note names under a capo (G B D); the owner saw that this called an A at the 5th fret a G, so chords are named by shape and notes by what sounds (CTX-3.6, new). A shape moved without a barre, like the D shape, is a family of its own, **Movable** (CHD-3.1). Scale degrees show as intervals on a chord. **T4 must name each voicing's CAGED shape by its open chord, "Am7 shape" included, and tell Movable from Barre. T4 must also settle whether `v` and `f` count frets from the capo, as a shape is written, or from the nut, as the box numbers them, so a pin means the same thing either way. T5 must edge the nut in the Light theme, where `--nut` is too close to the page.**
- [x] **T3 — Chord theory.** CHD-1.1's qualities in `fretkit` with their symbols, alternative names and formulas, spelled from every root (CHD-2.1, THY-1.2); inversions and their slash names (CHD-5.1, CHD-5.2); a key's diatonic triads and sevenths with numerals, in a mode too (CHD-1.3, CHD-2.3, building on `diatonicChords`); and naming a shape under a capo (CTX-3.2). Check architecture's **To confirm** item on Tonal.js's chord dictionary. *Done when:* the golden table of every quality on every picker root, in both spellings, passes and has been checked once, by the owner or by an independent script as in M01's T4.
  - *Changed while doing it:* `fretkit` keeps its own list of 33 qualities (`CHORD_TYPES`), as it does scales: Tonal.js's dictionary has them all but differs on `7b13` and `7alt`. The owner settled two formulas (2026-12-23), now CHD-2.6: `7alt` has all four altered tensions, and `11` leaves out its major 3rd. Defaults taken where the specs were silent, agreed with the plan: `7b13` keeps its 5th, the 13ths leave out the 11, a chord's root is spelled by its family's key (THY-2.6, new), and an inversion goes by its bass note, so `11` has no 1st and `7alt` no 2nd (CHD-5.1). Any chord whose notes are all in a key has a numeral there (G9 is `V9` in C), not only triads and sevenths. The minor major 7th's suffix is `m(maj7)` everywhere, as CHD-1.1 writes it. A throwaway script using neither Tonal.js nor `fretkit` recomputed the table's 33 formulas, 561 spelled chords, their inversions, Auto's choices and the marks from formulas typed by hand and the written rules, and found no differences; the formulas match Tonal.js's on all but the two above. **T4 must decide which notes a voicing may leave out (a 13th has six, `7alt` seven) and what it must keep. T5 must read and write a quality by its `id`, open roots with `rootChoices` as scale cards do, offer only what `inversions` gives, and check that △, ø and ° in the alternative symbols show in the app's font. T5 must also use `chordNumeral` with the root that sounds, not the shape's, when there's a capo.**
- [x] **T4 — Voicings.** CHD-3.3 to CHD-3.5, CHD-3.7, CHD-3.9 to CHD-3.11 and CHD-5.2's narrowing in `fretkit`: the chords-db import (decision 4; architecture's **To confirm** on its coverage, fingerings and licence; a `CREDITS.md` row), the voicing model (frets, fingers, barre, family, position), the voicing search for drop 2, drop 3 and shells and for any tuning within CHD-3.9's limits, their order, and `v`'s format (decision 5). *Done when:* every quality has a voicing on every root in standard tuning (CHD-3.7), golden tests cover the computed voicings, every voicing sounds the chord's notes and nothing else, the dataset fits APP-7.2, and the owner has checked the sample.
  - *Changed while doing it:* The owner chose (2026-12-23) that every chord with drop 2, drop 3 or shell voicings offers them in standard tuning, not only the qualities the dataset lacks (CHD-3.4): chords-db has about four voicings a chord, nearly all with the root or 5th lowest, so most inversions would have had none. It has no `m13`, `7#11` or `7b13`, its `11` has a major 3rd and its `alt` no 7th, so those five are computed; half its `13` and `maj13` voicings have an 11, and are left out. The script also mutes a low 5th where that gives the usual shape (Bm's `x24432`), takes the triads' inversions from chords-db's slash chords, corrects some fingerings, and marks what it changes. Defaults agreed with the plan: which notes a voicing may leave out (CHD-3.12, new; `11` keeps its 9, or it would be `7sus4`), which chords have shells (CHD-3.10), `v` and `f` counting frets from the capo with hyphens for two digits (CHD-3.2), an inversion by its lowest note, and Half-step down using the curated shapes (CHD-3.5). CHD-3.9 now allows a second barre, without which Drop D had no `333211`, and a stretch of 5 frets only where a chord has no other voicing (owner, 2026-12-23), as in a few chords in DADGAD, Open G and Open D. The owner checked the sample's shapes and fingerings (2026-12-24), comparing the everyday chords with a printed chart, found none wrong or unplayable, and asked for common shapes first, as few options as possible and nothing dropped: the common shapes are marked by hand in the data and come first (CHD-3.13, new), since how common a shape is can't be computed, and the 7 of 22 everyday chords that differed from the chart were the same chords played another way. In DADGAD, Open G and Open D, 20 rare chords and inversions have no voicing within the limits. The data is 44 KB before compression, and isn't in the build until a screen uses it. A throwaway script using none of `fretkit`'s code, with formulas typed by hand, recomputed the golden table's 1,776 rows (17,679 voicings): notes, bass, what's left out, reach, shape names, order, and every drop and shell; it found no differences. **T5 must take a card's voicings from `chordVoicings`, with the shape's chord, and label them with `voicingNotes` and the chord that sounds (CTX-3.6); it must draw more than one barre (`barres` is a list), and show a `v` that isn't in the list, as an old pin's may not be. It must show the common voicings (`common`) with the rest behind **More voicings**, the everyday qualities with the rest behind **More chords** (CHD-1.4), and say so where a chord has no voicing in the tuning. It must also check that the data loads with the chord screens only, not with every screen. T6 must read and write `f` with `parseVoicing` and `voicingSlug`.**
- [ ] **T5 — Chord box and the chord card.** DIAG-2, DIAG-5.1 and APP-6.4 for the chord box; the Chords list (CHD-1, its key filter as decision 1 says, pinned chords first); the card (CHD-2, CHD-3.1, CHD-3.2, CHD-3.6, CHD-3.8, CHD-3.13, CHD-4, CHD-5.1, CHD-5.2); strum and block (AUD-2, decision 7); the capo (CTX-3.1, CTX-3.2, CTX-3.6, DIAG-2.6, decision 8); bass (CTX-2.2); hidden voicings stored and backed up (decision 6, PIN-5.1, PIN-6.1); chord pins and their tiles; and the scale card's diatonic chords becoming links (SCL-5.3). Likely split in two before its first PR, the box and card first, then the list, hiding and pins. *Done when:* every quality opens on every root with voicings that play what they show, on guitar and bass, in standard tuning and Drop D, with and without a capo, checked on the phone.
- [ ] **T6 — Identify.** CHD-6: the blank box on guitar and the fretboard on bass, the names the notes fit simplest first with inversions and slash chords, two notes as an interval, the tuning and capo, `f` in the URL, playing and pinning. Check architecture's **To confirm** item on Tonal.js's chord detection. *Done when:* every voicing in the curated set and the search, in standard tuning, is named back as its own chord among Identify's first names, in a golden test, and the owner has named shapes on the phone.
- [ ] **T7 — Triads.** Decision 9 first. TRI as written, or its string sets on the chord card with TRI retired: each triad's shapes on each set of three adjacent strings across the fret range, labeled by inversion, filtered to one inversion, computed for any tuning, playing as a block chord, guitar only. *Done when:* every triad quality on every root, set and inversion shows in standard tuning and DADGAD, checked against `fretkit` in tests and on the phone.
- [ ] **T8 — Polish, trial and release.** APP-5, APP-6.2 to APP-6.5 and APP-7 checked on the new screens; every in-scope requirement's status up to date; the trial (the Question); the fixes it leads to; the release. *Done when:* the definition of done holds.

## Definition of done

- [ ] Every sub-requirement in scope is `Implemented`, or `Retired` or moved to a later milestone or the backlog, with the reason in its row and in Changes to the plan.
- [ ] `fretkit`'s golden tests cover every chord quality on every root and the computed voicings, checked once (T3, T4).
- [ ] Every chord quality has a voicing on every root in standard tuning (CHD-3.7).
- [ ] The context bar has no key, and every view that uses a key has it in its URL (decision 1).
- [ ] Every new screen loads and plays with the phone in airplane mode after install, and every view's URL reopens it as it was (APP-3.1).
- [ ] Playwright smoke tests pass on a phone viewport for a chord card, Identify, triads and pinning a chord.
- [ ] The owner has tried it on their phone (the Question), and what they found is in the Outcome.
- [ ] The owner's spot checks against a chord book or site, for what's commonly taught:
  - The first voicings offered for the everyday chords (C, A, G, E, D, Am, Em, Dm, F, Bm, B7): the shapes most books show first, with their usual fingering.
  - The spelling and symbols of a diminished 7th, a half-diminished, an augmented and an altered dominant chord.
  - One drop 2, one drop 3 and one shell voicing, played on a guitar.
  - The inversions of one triad and one seventh chord, and their slash names.
  - The chords of F major and D minor, with their numerals.
  - Identify, on shapes the owner knows and on one with two names (C6 and Am7).
  - G with the capo at 2, which sounds A.
- [ ] `02-architecture.md` describes the app as built, its **To confirm** items on chords settled.
- [ ] v0.2.0 is tagged and deployed; the Outcome is filled in; the roadmap says released, and M03's file is written.

# Outcome

*(Filled in when the milestone closes.)*

## Answer

## What was built

## What we learned

## Changes to the plan

## Follow-ups
