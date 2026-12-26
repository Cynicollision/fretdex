# Global Context and Settings (`CTX`)

One context drives every view: the instrument and tuning, and how diagrams are drawn. The key isn't part of it: a view that depends on a key picks it on screen and keeps it in its URL (M02 decision 1). Settings live in the context bar (APP-2) and on **Settings** (`/settings`), and are stored on the device (PIN-6). A capo (CTX-3) is part of the context too.

## CTX-1 The user sets the context once

| ID | Setting | Options | Default | Status |
|---|---|---|---|---|
| CTX-1.1 | Last key picked | None, or any of 12 roots in any of the seven modes of the major scale (CTX-2.6). It isn't set on its own: picking a key on any screen with a key or root picker for the whole screen (the Scales list, the Chords list, the Modes overview, and later the circle and progressions) remembers it, and the others open on it when their URL has no key | None | Implemented |
| CTX-1.2 | Instrument | 6-string guitar, 4-string bass | Guitar | Implemented |
| CTX-1.3 | Tuning | Guitar: Standard, Drop D, DADGAD, Open G, Open D, Half-step down. Bass: Standard (E A D G), Drop D, Half-step down. Custom (THY-3.3), up to 10 saved by name (CTX-2.7) | Standard | Implemented |
| CTX-1.4 | Handedness | Right, Left (mirrors fretboards and chord boxes, DIAG-1.5) | Right | Implemented |
| CTX-1.5 | Labels | Note names, Intervals (1, b3, 5), Scale degrees (the scale's notes counted from the root, so the minor pentatonic is 1 2 3 4 5 and the minor blues 1 2 3 4 5 6; decided 2026-11-25), None | Intervals | Implemented |
| CTX-1.6 | Accidentals | Auto by key, Prefer sharps, Prefer flats (THY-2) | Auto | Implemented |
| CTX-1.7 | Fret range | First and last fret of the full-neck view, from 0 to 24 | 0–15 | Implemented |
| CTX-1.8 | Theme | Dark, Light, High contrast | Dark | Implemented |
| CTX-1.9 | Capo | None, or frets 1 to 11 (CTX-3) | None | Implemented |
| CTX-1.10 | Keep screen awake | On, Off (APP-5.5) | On | Implemented |
| CTX-1.11 | Tempo | 30 to 250 bpm, for scale runs and the metronome (AUD-1.6) | 100 | Implemented |

## CTX-2 Every view follows the context

| ID | Requirement | Status |
|---|---|---|
| CTX-2.1 | Switching instrument shall switch the tuning list with it, keeping the tuning's name where both instruments have it (Drop D, Half-step down) and otherwise falling back to Standard. | Implemented |
| CTX-2.2 | On bass, chord cards shall show root-position arpeggio shapes instead of chord boxes (CHD-4), and Triads shall say it's a guitar module (TRI-1.4). | Partial |
| CTX-2.3 | A view that depends on a key shall keep it in its URL, with a key picker on screen; with no key in the URL, it opens on the last key picked in any of them (CTX-1.1). The Scales list, the Modes overview, the Chords list, which opens on the last key's root and in a key once asked (CHD-1.3), and, as they're built, the circle and progressions do. | Partial |
| CTX-2.4 | Label mode, handedness, accidentals and fret range shall apply to every diagram, unless the card's URL sets them (`labels`). | Implemented |
| CTX-2.5 | Settings shall be remembered on the device across launches. | Implemented |
| CTX-2.6 | With a mode as a view's key (D Dorian), it shall use that mode's diatonic chords and numerals (SCL-5.3), and where a key card would open, the mode's scale card shall (KEY-2.8). A key picker that offers modes shall show major and minor first, with the other modes one tap away. | Partial |
| CTX-2.7 | The user can save up to 10 custom tunings per instrument by name; they're listed with the built-in tunings, and renamed, edited and deleted on Settings. | Implemented |
| CTX-2.8 | A card's URL shall always decide what the card shows: the last key picked never changes an open card, so pins and links show the same thing whatever it is. Opening a link or a card isn't picking a key. | Implemented |
| CTX-2.9 | When a card's root differs from the current key's, the card shall offer a one-tap **Show in E minor** that opens the same card on the key's root. Retired 2026-11-28: there is no global current key for a card to differ from (M02 decision 1). | Retired |

## CTX-3 The user can play with a capo

With a capo, the app treats it as the nut: chords are named and drawn as the shapes the hands play, with what they sound beside them.

| ID | Requirement | Status |
|---|---|---|
| CTX-3.1 | With a capo set, fretboards and chord boxes shall draw it (DIAG-1.9, DIAG-2.6), and the context bar shall show it ("Capo 2"). | Implemented |
| CTX-3.2 | Chords shall be named by the shape played, with what it sounds beside it: "G · sounds A" with the capo at 2. An inversion's bass follows: "G/B · sounds A/C♯". A chord card's URL names the shape. | Implemented |
| CTX-3.3 | A view's key is the key that sounds. With a capo, key-relative views (diatonic chords, progressions, a list filtered to the key) shall list the shapes that sound it: "Key of A, capo 2: G C D". | Partial |
| CTX-3.4 | Scales and modes shall show the notes that sound, on the frets above the capo. | Implemented |
| CTX-3.5 | Audio shall play the pitch that sounds (THY-4.1). | Implemented |
| CTX-3.6 | Chords are named by shape, but notes by what sounds: with the capo at 2, the G shape's card shall give its notes as A C♯ E, in its text, on its box, neck and keyboard. Intervals are the same either way (owner, 2026-12-23). | Implemented |

## Known gaps

- **CTX-2.2:** chord cards show the arpeggio shape; Triads comes later in M02, if it stays a module (T7).
- **CTX-2.3:** the Scales list, the Chords list and the Modes overview remember and open on the last key picked; progressions and the circle join them with their modules (M03).
- **CTX-2.6:** the Chords list's key picker offers the modes (`KeyPicker.svelte`); key cards come in M03 (KEY-2.8).
- **CTX-3.3:** a scale card's chords and the Chords list in a key are the shapes that sound them; keys and progressions come later (M03).
