# App Shell (`APP`)

Behavior that applies across the whole app: how the user moves around, the context bar, URLs as state, installing and working offline, themes, and the qualities that make it usable on a phone on a music stand. Cross-cutting quality requirements live here too.

## APP-1 The user can reach any module quickly

| ID | Requirement | Status |
|---|---|---|
| APP-1.1 | The context bar (APP-2) shall start with **☰ Fretdex**, the app's name on every screen and the button that opens the menu: **Home**, the pin board at `/` (PIN-2); the six modules (**Chords**, **Scales**, **Triads**, **Modes**, **Keys** and **Progressions**); the tools (**Identify**, CHD-6, and later **Tuner**, TUN, and **Metronome**, MET); **Settings**; and **About** (APP-1.6). It shall end with **Search** (SRCH). Home lists the modules and tools only while nothing is pinned (PIN-2.5). There's no bottom bar, so the rest of the screen is the card's (owner, 2026-11-25; the menu, 2026-11-27). | Partial |
| APP-1.2 | Getting to any card should take a few taps and no thought: a pin on the home board opens its card in one, and the menu, a module's list and one of its items open any other. Simple, obvious navigation is the aim, not a number of taps (owner, 2026-11-27). | Implemented |
| APP-1.3 | Every card shall have a back control that returns to where the user came from (the browser's history), and the browser's and phone's own back shall do the same. A card opened with nothing in the app to go back to (from a link or a shortcut) goes back to its module's list. | Implemented |
| APP-1.4 | The context bar (APP-2) shall be at the top of every screen, and search one tap away on every screen (SRCH-1.1). | Partial |
| APP-1.5 | A cross-link between modules (a chord in a key, a mode's parent scale) shall open that card with the same instrument and tuning. | Implemented |
| APP-1.6 | **About** shall say in a few lines, for a visitor who arrives with no other context, what Fretdex is, and that it's open source under the MIT licence, with a link to its repository on GitHub for the rest; it names no one (owner, 2026-11-27, shortened 2026-11-28). It shall link to **Credits and licences** (`/licences/`), which lists every library and font that ships, from `CREDITS.md`, with the full licence text of each that asks for its notice to travel with the code, so the installed app carries them (owner, 2026-11-28). | Implemented |

## APP-2 The context bar sets the key and instrument once

| ID | Requirement | Status |
|---|---|---|
| APP-2.1 | A context bar on every screen shall show the current key (or "No key"), the instrument, the tuning and the capo when one is set, and open a sheet to change them (CTX-1). On a card it leaves the key out: a card's URL decides what it shows (CTX-2.8), and a key beside a card in another root read as the card's name (owner, 2026-11-25). | Implemented |
| APP-2.2 | Changing the context shall update the screen in place, without leaving it. | Implemented |
| APP-2.3 | When the current card's URL overrides the instrument or tuning (APP-3.3), the context bar shall show the override and offer to clear it. Changing the instrument, tuning or capo in the sheet changes the setting and clears the override, so the card follows the choice (owner, 2026-11-25). | Implemented |

## APP-3 Every view is a URL

| ID | Requirement | Status |
|---|---|---|
| APP-3.1 | Every card and filtered list shall have a URL that holds its full state: what it shows (path) and how (query: position, voicing, inversion, labels, string set, tempo). Opening that URL in a fresh install shall show the same view. | Partial |
| APP-3.2 | Changing a view option (swiping to another voicing, choosing a position) shall replace the current history entry rather than add one, so back leaves the card rather than stepping through options. | Implemented |
| APP-3.3 | Any URL may carry `inst`, `tuning` and `capo`, which override the global setting for that view only. | Implemented |
| APP-3.4 | Sharps in paths shall be written `s` (`/scales/Fs/major`), and `%23` shall be accepted and rewritten to `s`. | Implemented |
| APP-3.5 | A URL the app can't read (an unknown chord quality, a bad root) shall show a "Not found" card with a link to the module's list, not a blank screen. | Implemented |
| APP-3.6 | The browser tab and installed-app title shall name the card: "A m7b5 · Fretdex". | Implemented |

## APP-4 It installs and works offline

| ID | Requirement | Status |
|---|---|---|
| APP-4.1 | The app shall be installable as a progressive web app, named "Fretdex" with its own icon and theme colors, opening full screen at the home board. | Implemented |
| APP-4.2 | After the first load, every screen, diagram, sound and the voicing data shall work with no network. | Implemented |
| APP-4.3 | An installed app shall pick up a new version at the latest on its next launch, without the user clearing anything. | Implemented |
| APP-4.4 | Retired 2026-11-27: shortcuts to the first three pins can't follow the board, as a web app's shortcuts are fixed in its manifest and Android only picks up a change when Chrome rebuilds the installed app; iOS has none, and the owner doesn't use them. | Retired |
| APP-4.5 | The app shall make no network request after it's installed other than checking for its own update, and shall have no analytics, tracking, ads or accounts. | Implemented |
| APP-4.6 | The microphone shall be used only by the tuner (TUN), only while its screen is open, and nothing it hears shall be recorded, stored or sent. | Planned |

## APP-5 It's usable on a phone on a music stand

| ID | Requirement | Status |
|---|---|---|
| APP-5.1 | Every tap target shall be at least 44 by 44 CSS pixels. | Implemented |
| APP-5.2 | No action shall need hover, a right-click or a keyboard; every gesture (swipe between voicings) shall also have a visible button. | Implemented |
| APP-5.3 | Text and note labels on diagrams shall be readable at arm's length: body text at least 16px and diagram labels at least 14px at the default size. | Implemented |
| APP-5.4 | Every screen and feature shall be usable with the phone held upright. Turning the phone may show more, never less: in landscape the fretboard shows the whole fret range across the full width (DIAG-1.10). Decided 2026-11-25 (APP-Q2). | Implemented |
| APP-5.5 | While **Keep screen awake** is on (CTX-1.10, on by default), the screen shall not dim or lock while the app is open, where the browser supports a wake lock. | Implemented |
| APP-5.6 | No screen shall scroll sideways at any width from 320px. | Implemented |

## APP-6 It's themeable and accessible

| ID | Requirement | Status |
|---|---|---|
| APP-6.1 | The app shall offer **Dark** (default), **Light** and **High contrast** themes (CTX-1.8). | Implemented |
| APP-6.2 | Text shall meet WCAG AA contrast in Dark and Light, and AAA in High contrast. | Implemented |
| APP-6.3 | Meaning shall never rest on color alone: a root or highlighted degree also differs in shape or label. | Implemented |
| APP-6.4 | Every diagram shall have a text alternative listing what it shows ("A minor seven flat five: A, C, Eb, G; frets x 0 1 0 1 x"). | Partial |
| APP-6.5 | The app shall work with the system's text size and reduced-motion settings. | Implemented |

## APP-7 It's fast

| ID | Requirement | Status |
|---|---|---|
| APP-7.1 | A card shall render within 100 ms of a tap on a mid-range phone, once the app is loaded. | Implemented |
| APP-7.2 | The first load, everything precached included, shall be at most 2 MB transferred. | Implemented |

## APP-8 It runs where the owner plays

| ID | Requirement | Status |
|---|---|---|
| APP-8.1 | The app shall be supported on current Safari on iOS, installed and in the browser, and current Chrome on Android. | Partial |
| APP-8.2 | Current desktop Chrome, Firefox and Safari shall work as a convenience: fixed when found broken, not tested for each release. | Planned |

## Known gaps

- **APP-1.1:** the context bar has ☰ Fretdex and the menu; Search joins it in M03. The modules and tools later milestones build are in the menu and Home's grid in their places, marked as coming later.
- **APP-1.4:** the context bar is at the top of every screen; search comes in M03.
- **APP-1.5:** every cross-link of M01 keeps the view's override (`cardLink`); chords, keys and progressions add theirs with their modules.
- **APP-3.1:** every route of M01 opens from its URL with its options and override, and the Scales list takes its root (`root`); the chord, triad and progression options come with their modules (M02, M03).
- **APP-6.4:** the fretboard, its compact form, the Modes overview's necks and the keyboard have text alternatives; the chord box (M02), circle and staff (M03) will need theirs.
- **APP-8.1:** used on Chrome on Android (a Pixel 10); on iOS only the smoke tests have run, in WebKit on an iPhone viewport, as the owner has no iPhone (the backlog's Parked).
