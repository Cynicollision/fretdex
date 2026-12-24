# Backlog

Work outside the milestone being built. The milestones in order are in the [roadmap](roadmap.md); the one being built has its own file in [milestones/](milestones/), and work for it goes there, not here.

Each section says what happens to its items next:

- **Inbox**: found but not sorted yet. Follow-up work noticed during other work, and anything a review turns up, lands here. Only the owner moves an item out.
- **A milestone not planned yet** (M03 ...): what's known so far about it, until a planning session writes its file.
- **Anytime**: self-contained work with a clear end that needs no decision first, small enough for a PR of its own between milestone tasks.
- **Parked**: waiting on something. Each item says what, as **Revisit when**.
- **Ideas**: not committed to.

An item is one bullet: a bold title, what's wrong or wanted, and where (file and symbol, or requirement IDs). Items added from now on end with where they came from, such as `(PR 12)` or `(noticed in T4)`. Delete an item once it's done; git history is the changelog.

---

## Inbox

- **Offline support isn't installed when a card is opened first.** The service worker is registered as `./sw.js`, relative to the page, so on a card's own address (`/scales/G/dorian`, from a link) the browser gets the fallback page instead and registers nothing, and the app works offline only once a list or Home has been opened afresh. The manifest's link had the same problem and is made absolute in `app/src/routes/+layout.svelte`; the registration needs the same, with a smoke test that starts on a card (APP-4.2) (noticed in T5a)

---

## M03 Version one

- **Recents with search.** PIN-4 moved here from M01's T12c: recents show in search while nothing is typed (PIN-4.2, SRCH-1.9), not on Home, so they're built with search and stored as a record of their own. (owner's feedback, 2026-11-27, M01 decision 15)

---

## Anytime

Nothing yet.

---

## Parked

- **Curated voicings for alternate tunings**, starting with the tunings the owner plays most (CHD-3.5). **Revisit when** M02's voicing dataset exists.
- **More instruments.** 5-string bass (B E A D G) and 7-string guitar: tunings with more strings (THY-3.2), and positions and voicings that use them. **Revisit when** planning the milestones after version 1.
- **Your own progressions**, saved like pins. **Revisit when** planning the milestones after version 1.
- **Reuse `fretkit` and the audio package in the synth-toy projects**: decide whether to publish them or copy them. **Revisit when** a synth-toy project needs them.
- **Collapsible groups on Home.** A long board pushes everything under it down; groups that fold, each remembering whether it's open, would shorten it without hiding the newest pins as a cap with a See all would (`PinBoard.svelte`, PIN-2). **Revisit when** the owner's board gets long. (owner's feedback, 2026-11-27, M01 decision 15)
- **Checks on an iPhone and desktop browsers.** Installing, offline and touch in Safari on iOS (APP-8.1), sound with the silent switch on (AUD-1.4), and desktop Firefox and Safari (APP-8.2). WebKit's smoke tests on an iPhone viewport cover part of it. **Revisit when** someone with an iPhone can try it. (M01 T13d)

---

## Ideas

- **Spread triads and sus triads** on string sets.
- **Modes of harmonic and melodic minor** with an overview like the major scale's (MODE-1).
- **Modal interchange beyond the parallel key** in borrowed chords (KEY-2.5).
- **Rhythm patterns and 3/4** for progression playback.
- **Identify for scales**: which scales contain these notes.
- **An adjustable reference pitch** (A4 other than 440 Hz) for the tuner and audio.
- **A setlist mode**: a pin group that steps through its pins in order, one tap each, for a gig.
- **Starter packs**: curated groups of pins shipped with the app, kept out of the way, that the user adds to their board whole to start exploring, built on PIN-5.2's **Add to what's here**. To weigh against the vision's "a lookup tool for a working player, not a course" and principle 1's limit on hand-curated data; worth more once chords and progressions exist, after M03. (owner's feedback, 2026-11-27)
