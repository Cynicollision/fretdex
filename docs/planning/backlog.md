# Backlog

Work outside the milestone being built. The milestones in order are in the [roadmap](roadmap.md); the one being built has its own file in [milestones/](milestones/), and work for it goes there, not here.

Each section says what happens to its items next:

- **Inbox**: found but not sorted yet. Follow-up work noticed during other work, and anything a review turns up, lands here. Only the owner moves an item out.
- **A milestone not planned yet** (M04 ...): what's known so far about it, until a planning session writes its file.
- **Anytime**: self-contained work with a clear end that needs no decision first, small enough for a PR of its own between milestone tasks.
- **Parked**: waiting on something. Each item says what, as **Revisit when**.
- **Ideas**: not committed to.

An item is one bullet: a bold title, what's wrong or wanted, and where (file and symbol, or requirement IDs). Items added from now on end with where they came from, such as `(PR 12)` or `(noticed in T4)`. Delete an item once it's done; git history is the changelog.

---

## Inbox

- **Movable C and D shapes of seventh chords.** A chord site's popular lists have the C7 shape (`x5453x`) and the D shapes of 7, m7 and maj7 (`xx4656`, `xx4655`, `xx4666`) on nearly every root, and the C shape of maj7 (`x54222`) on most. Ours are behind **More voicings**, and the C7 shape is missing on some roots, such as F and G (`CAGED_SHAPES` in `app/scripts/common-voicings.ts`, CHD-3.13). (noticed in M02 T8b)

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

- **Inversions as sections.** The chord card's inversions listed one under another, in place of the buttons that show one at a time (CHD-5.1, CHD-5.4, `ChordCard.svelte`). It may mean rethinking how triads' string sets are shown too (CHD-7). (owner, 2026-12-31, PR 49)
- **Spread triads and sus triads** on string sets.
- **Modes of harmonic and melodic minor** with an overview like the major scale's (MODE-1).
- **Modal interchange beyond the parallel key** in borrowed chords (KEY-2.5).
- **Rhythm patterns and 3/4** for progression playback.
- **Identify for scales**: which scales contain these notes.
- **An adjustable reference pitch** (A4 other than 440 Hz) for the tuner and audio.
- **A setlist mode**: a pin group that steps through its pins in order, one tap each, for a gig.
- **Starter packs**: curated groups of pins shipped with the app, kept out of the way, that the user adds to their board whole to start exploring, built on PIN-5.2's **Add to what's here**. To weigh against the vision's "a lookup tool for a working player, not a course" and principle 1's limit on hand-curated data; worth more once chords and progressions exist, after M03. (owner's feedback, 2026-11-27)
