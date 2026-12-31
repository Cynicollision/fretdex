# M03 — Version one

Status: planned. Release: v1.0.0.

# Plan

## Question

Is Fretdex finished enough to be the owner's reference: the one place they look things up, in the key they're playing in, with something to play over?

"Yes" means: the owner has used it on their own phone in their own playing; for a song in any key, they found its chords, the ones commonly borrowed into it, and its scales without looking elsewhere; they looped a progression and played over it in time; typing what they'd say ("Am7b5", "F# dorian", "ii V I in Bb") opened the right card first; and it all worked in airplane mode. The app is judged as a whole here (M01 decision 16), so anything they still reach for a book or a site for is listed in the Outcome.

## Scope

In:

- Requirements: KEY; DIAG-4 but the staff; PROG; AUD-5 and AUD-1.5; SRCH; PIN-4; CHD-5.3's search half.
- What earlier milestones left `Partial` for these screens: APP-1.1, APP-1.4, APP-1.5, APP-3.1 and APP-6.4; CTX-2.3, CTX-2.6 and CTX-3.3; THY-1.5's typed notes; DIAG-5.1; PIN-6.1.
- The trial of the whole app (the Question), and the fixes it leads to.

Out (and where it goes instead):

- The tuner and metronome, and with them AUD-1.6 and APP-4.6: M04.
- Your own progressions, checks on an iPhone and desktop browsers (AUD-1.4, APP-8.1, APP-8.2), and the rest of the backlog's Parked.
- 3/4, rhythm patterns and borrowing beyond the parallel key: the backlog's Ideas.
- The key signature on a staff (DIAG-4.3), retired (decision 2).
- Everything in the vision's non-goals.

## Decisions taken in this plan

From the planning session of 2026-12-30; each is cheap to change before its task starts.

1. **Keys is one screen** (owner, 2026-12-30): the circle on top, and everything about the key chosen under it. Two screens would have shown a key's chords and relative key twice, as Triads would have repeated the chord card (M02 decision 9). It works as Modes does: `/keys` opens on the last key picked and `/keys/[key]` is a key's own URL, so each key can be linked and pinned. `/circle` is dropped before it's built.
2. **No staff** (owner, 2026-12-30). A key's signature is a count and its notes ("2 flats: B♭ E♭"); nothing else in the app uses notation.
3. **A progression opens on common shapes, close together** (owner, 2026-12-30): each chord's voicing is one of the common ones its card shows first (CHD-3.13), chosen for the least movement from chord to chord, rather than the smoothest of every voicing, which would often be a partial or unfamiliar shape.
4. **The click and count-in are for progressions only** (owner, 2026-12-30). A scale run plays once, and is a minor feature that shouldn't take a row of its card (AUD-3.1).
5. **Order: keys, progressions, search.** Progressions need the key's chords and numerals, and search needs every card it opens. Each is useful on its own once merged, so the owner can use it while the next is built.
6. **A design pass first**, as in M01 and M02: static mockups checked on the phone at arm's length before they're built.
7. **Theory is tested first**, with golden tables for what a key holds and for every progression in every key, each checked once by a script that uses none of `fretkit`'s code, as M02's were.
8. **Open questions have defaults**, built unless the owner decides otherwise at the latest when the task that needs them starts (M01 decision 11). This plan's own:
   - **A key that isn't major or minor.** Keys and Progressions open on the last key picked. Where that's another mode, they open on the major or minor key with the same notes: D Dorian opens Keys on C major.
   - **A progression keeps its own mode.** Its picker offers major keys for a major progression and minor for a minor one, and a last key of the other kind opens on its relative: A minor opens a major progression in C.
   - **Recents aren't in a backup**, as PIN-5.1 doesn't list them: they're where this phone has been, not something made.
   - **A tuning found by search** is offered as a switch, not switched at once (SRCH-1.7), as it changes every screen.
9. **Design over pin compatibility ends with this release.** M01's decision 15 holds until v1.0.0. After it, a change that would alter what a pin opens is decided with the owner.

## How to work on a task

1. Read `CLAUDE.md`, this file, `02-architecture.md` and the task's requirements.
2. Branch `claude/<short-kebab-summary>` from an up-to-date `main`. One PR per task; split a task here (T4a, T4b) before its first PR if it's more than one session.
3. Name tests after their requirement IDs.
4. Try anything the screen shows on a phone-sized viewport, and on the owner's phone once it's deployed.
5. In the PR: tick the task, add a *Changed while doing it* note under it, update requirement statuses, credit anything third-party in `CREDITS.md`, and correct `02-architecture.md` where the code proved it wrong.
6. Let the owner review and merge before starting the next task.

## Tasks

- [ ] **T1 — Design pass.** Decision 6: the Keys screen (the circle at a phone's width with tap targets of 44, the key chosen and its neighbours, and what's under it in order), the circle's pin tile, the Progressions list, the progression card (the strip of chord boxes, the chord playing, the tempo, the click and count-in, and bass's root line), and search (its button in the context bar, the box with the keyboard up, results and recents). *Done when:* the owner has checked the mockups on their phone at arm's length, and a design doc beside this file records what they settled.
- [ ] **T2 — Key theory.** In `fretkit`: a key's signature, relative, parallel and neighbouring keys (KEY-2.1, KEY-2.2); a minor key's harmonic V and V7 (KEY-2.4); borrowed chords and secondary dominants with where they're from (KEY-2.5); reading a numeral into a chord in a key, and the progressions library written in numerals (PROG-1.3, PROG-1.4). Check architecture's **To confirm** item on Tonal.js's roman numerals. *Done when:* golden tables of every key's contents and of every progression in every key it's offered in pass and have been checked once (decision 7).
- [ ] **T3 — Keys and the circle.** KEY and DIAG-4 as decision 1 has them: the circle, the key under it with its links to chords and scales (KEY-2.7's link to progressions comes with them, in T4), `sevenths`, the keyboard, a capo's shapes (CTX-3.3), opening on the last key (CTX-2.3), a mode's link to its scale card (KEY-2.8), the pin and its tile (DIAG-5.1), and the text alternative (APP-6.4). *Done when:* every major and minor key opens from the circle and from its URL, and a pinned one reopens after a relaunch, checked on the phone.
- [ ] **T4 — Progressions.** PROG-1 and PROG-2: the list by style with a key picker and pinned ones first; the card with its strip of chord boxes (decision 3), swapping a chord's voicing, bars, bass's root line and the capo's shapes; pins with their key and tempo; and the link from a key to its progressions (KEY-2.7). *Done when:* every progression opens in every key it's offered in, on guitar and bass, in standard tuning and Drop D, with and without a capo, and every chord box plays the chord its numeral names.
- [ ] **T5 — The loop.** PROG-3, PROG-2.6, AUD-5 and AUD-1.5: the chords strummed with the bass under them, looped by the scheduler, the chord playing lit in the strip and on the keyboard, the tempo changed while it plays, and the click and count-in. The click's sound is the metronome's too (MET-Q1's default). *Done when:* a test of 10 minutes of looping finds every beat on time (AUD-5.2), and the owner has played over a blues on the phone.
- [ ] **T6 — Search.** SRCH-1 but recents, APP-1.4 and CHD-5.3: reading chords, scales, modes, progressions, keys, tunings, the capo and screen names; ranking; misspellings; and the box itself from every screen. *Done when:* a table of what players type, with the card each should open first, passes in tests, every keystroke answers within 50 ms with the phone's CPU speed imitated, and it works offline.
- [ ] **T7 — Recents.** PIN-4, SRCH-1.9 and PIN-6.1: the last 20 cards, in a versioned record of their own, shown in search while nothing is typed, and cleared from there. It stores the user's data, so its PR gets the second review. *Done when:* recents survive a relaunch, and a backup made before or after them imports as before.
- [ ] **T8 — Polish, trial and release.** Split in two, as M02's was:
  - [ ] **T8a — Audit and polish.** APP-5, APP-6 and APP-7 checked on the new screens, large text and the three themes included; every in-scope requirement's status up to date; the README, About and the vision's "version 1" true of what was built.
  - [ ] **T8b — Trial and release.** The trial of the whole app and the owner's spot checks, the fixes they lead to, M04's planning session and file, and the release.

## Definition of done

- [ ] Every sub-requirement in scope is `Implemented`, or `Retired` or moved to a later milestone or the backlog, with the reason in its row and in Changes to the plan.
- [ ] `fretkit`'s golden tests cover every major and minor key and every progression, checked once (T2).
- [ ] Search opens the right card first for everything in its table (T6).
- [ ] A progression loops for 10 minutes without drifting (AUD-5.2).
- [ ] Every new screen loads and plays with the phone in airplane mode after install, and every view's URL reopens it as it was (APP-3.1).
- [ ] Playwright smoke tests pass on a phone viewport for Keys, a progression and its loop, and search with recents.
- [ ] The owner has used the app in their own playing (the Question), and what they found is in the Outcome.
- [ ] The owner's spot checks, for what's commonly taught:
  - The circle's order, and the signature, relative and neighbours of three keys, one with sharps, one with flats and one minor.
  - The borrowed chords and secondary dominants of C major and A minor.
  - The 12-bar and quick-change blues in A, bar by bar.
  - The numerals of the Andalusian cadence and of the minor ii–V–I.
  - The first shapes of a pop progression in G and in E♭: ones they'd play.
- [ ] `02-architecture.md` describes the app as built, its **To confirm** item on numerals settled.
- [ ] v1.0.0 is tagged and deployed; the Outcome is filled in; the roadmap says released, and M04's file is written.

# Outcome

*(Filled in when the milestone closes.)*

## Answer

## What was built

## What we learned

## Changes to the plan

## Follow-ups
