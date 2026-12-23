# Credits

Every third-party library, dataset, font, sound and image that ships in Fretdex, with its source and licence. Add a row in the same PR that brings it in, and keep any notice its licence asks for where the licence says (MIT asks for its copyright notice to travel with the code or data). The app's **Credits and licences** screen (`app/src/routes/licences/`) is built from these tables when the site is built: each row, and the full text of the licence file its Licence column names in parentheses, such as Tonal.js's `node_modules/tonal/LICENSE`. A library's row must name its file, or a test fails (`app/src/lib/about/credits.spec.ts`).

Development-only tools (test runners, linters, build plugins) that don't ship in the built app aren't listed; `package-lock.json` has them.

## Libraries

| What | Version | Source | Licence | Where |
|---|---|---|---|---|
| Svelte | 5.59.1 | https://github.com/sveltejs/svelte | MIT (`node_modules/svelte/LICENSE.md`) | Compiled into the app's JavaScript in `_app/` |
| SvelteKit | 3.4.0 | https://github.com/sveltejs/kit | MIT (`node_modules/@sveltejs/kit/LICENSE`) | Its client runtime, in the app's JavaScript in `_app/` |
| Workbox (Vite PWA's fork: `@vite-pwa/workbox-swkit`, `@vite-pwa/workbox-window`) | 8.0.15 | https://github.com/vite-pwa/workbox | MIT, © Google LLC and Anthony Fu (`node_modules/@vite-pwa/workbox-swkit/LICENSE`) | The service worker's runtime, `workbox-*.js`, and its registration code in `_app/` |
| Tonal.js (`tonal` and its `@tonaljs/*` packages) | 6.5.1 | https://github.com/tonaljs/tonal | MIT, © danigb (`node_modules/tonal/LICENSE`) | Note spelling and intervals in `fretkit`, in the app's JavaScript in `_app/` |
| idb-keyval | 6.3.0 | https://github.com/jakearchibald/idb-keyval | Apache 2.0, © 2016 Jake Archibald (`node_modules/idb-keyval/LICENCE`) | Storing settings in IndexedDB, in the app's JavaScript in `_app/` |
| `@unplugin-pwa/core` | 0.0.8 | https://github.com/vite-pwa/unplugin-pwa | MIT (`node_modules/@unplugin-pwa/core/LICENSE`) | The service worker registration in `_app/`, made by `@vite-pwa/sveltekit` |

## Data, fonts and images

| What | Author | Source | Licence | Where |
|---|---|---|---|---|
| Atkinson Hyperlegible Next, variable weight, Latin and Latin Extended (`@fontsource-variable/atkinson-hyperlegible-next` 5.3.0) | The Atkinson Hyperlegible Next Project Authors, for the Braille Institute | https://github.com/googlefonts/atkinson-hyperlegible-next | SIL Open Font License 1.1 (`node_modules/@fontsource-variable/atkinson-hyperlegible-next/LICENSE`); the copyright and licence URL are in the font files' metadata | The app's text font, `_app/immutable/assets/atkinson-hyperlegible-next-*.woff2` |
| Fretdex Accidentals: ♭ ♮ ♯ 𝄪 𝄫 cut from Noto Music 2.003, resized, moved and renamed by `app/scripts/make-accidentals-font.py` | The Noto Project Authors | https://github.com/notofonts/music | SIL Open Font License 1.1; the copyright, licence and licence URL are in the font file's metadata | Inlined into the app's CSS in `_app/` (it's under 4 KB), from `app/src/lib/styles/fonts/fretdex-accidentals.woff2` |
| chords-db's guitar chords (`lib/guitar.json` at df06fa7), trimmed and corrected by `app/scripts/import-chords-db.ts` | David Rubert | https://github.com/tombatossals/chords-db | MIT, © 2016 David Rubert (`packages/fretkit/src/data/chords-db-LICENSE`) | The curated guitar voicings, `packages/fretkit/src/data/voicings.json`, in the app's JavaScript in `_app/` once chord cards use it |
