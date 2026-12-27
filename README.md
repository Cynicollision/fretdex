# Fretdex

A personal, ad-free, offline reference for guitar and bass: chords, scales and positions, triads, modes, keys and the circle of fifths, and progressions, in every key and tuning, with pins for what you reach for most. It's a lookup tool for a working player, not a course.

> **Status:** early development. So far there are scales, modes and chords, with pins on the home board. Version 1 is built in three milestones, starting with [M01](docs/planning/milestones/M01-foundation-and-scales.md); what the app does is in [docs/requirements/](docs/requirements/README.md). It lives at `fretdex.seannormoyle.net`.

## What it will do

- **Look anything up in a few taps** on a phone on a music stand: a chord's voicings, a scale's positions on the neck, a key's diatonic chords, a progression in your key.
- **Re-center on the song you're playing.** Set the instrument, tuning and capo once and every view follows; a key picker opens on the last key you picked.
- **Name what you're playing**: set frets on a chord box and see every chord name they fit.
- **Play with a capo**: shapes named as you play them, with what they sound.
- **Pin anything** to a home board, with live mini diagrams and groups.
- **Hear what's on screen**: strummed chords, scales played up and down, and progressions looped at a tempo.
- **Work offline and stay private**: an installable web app with no accounts, no analytics and no network after the first load.

Guitar (6 strings) and bass (4 strings), in standard and alternate tunings, right- or left-handed. A tuner and a metronome follow version 1.

## Docs

Numbered in reading order:

1. [Vision](docs/01-vision.md): goals, non-goals and design principles
2. [Architecture](docs/02-architecture.md): packages, layers, tech stack, routes
3. [Conventions](docs/03-conventions.md): how the code is written
4. [Development](docs/04-development.md): setting up, running and checking it locally
5. [Testing](docs/05-testing.md): how the tests are set up
6. [Deployment](docs/06-deployment.md): how a merge reaches the site and the phone

Then, as needed:

- [Requirements](docs/requirements/README.md): what the app does, by domain, with stable IDs
- [Roadmap](docs/planning/roadmap.md): version 1's plan, one line per milestone
- [Backlog](docs/planning/backlog.md): everything outside the current milestone

Built with SvelteKit (static), TypeScript, Tonal.js and the Web Audio API. MIT licence (see [LICENSE](LICENSE)); third-party credits are in [CREDITS.md](CREDITS.md).
