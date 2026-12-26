import type { NoteName } from '@fretdex/fretkit';
import { idbStore } from '#lib/storage/idb.ts';
import { loadRecord, saveRecord, type KeyValueStore } from '#lib/storage/record.ts';
import type { ChordCardRef } from '#lib/url/routes.ts';
import {
    HIDDEN_VOICINGS_FORMAT,
    NO_HIDDEN_VOICINGS,
    hiddenFrets,
    readHiddenVoicings,
    withoutHidden,
    type HiddenVoicing,
    type HiddenVoicings
} from './hidden';

/**
 * The voicings the user has hidden (CHD-3.6), loaded from the device once the app has started (`ready`) and saved on
 * every change, as `CustomTuningsStore` does with saved tunings. Until they've loaded, `current` holds none.
 */
export class HiddenVoicingsStore {
    /** Replaced whole on each change, never changed in place. */
    current: HiddenVoicings = $state.raw(NO_HIDDEN_VOICINGS);
    loaded = $state(false);

    readonly #store: KeyValueStore | undefined;
    #loading: Promise<void> | undefined;
    #writable = true;

    /** With no store (prerendering, or a browser without IndexedDB), none are saved and changes last until it closes. */
    constructor(store: KeyValueStore | undefined) {
        this.#store = store;
        if (!store) {
            this.loaded = true;
            this.#loading = Promise.resolve();
        }
    }

    /**
     * Loads the hidden voicings the first time it's called, and resolves once they have. The root layout calls it once
     * the page has hydrated, as `CustomTuningsStore.ready` explains. Changing them calls it too.
     */
    ready(): Promise<void> {
        this.#loading ??= this.#store ? this.#load(this.#store) : Promise.resolve();
        return this.#loading;
    }

    /** The frets hidden for a card's chord in a tuning, in every inversion (`hiddenFrets`). */
    of(tuning: readonly NoteName[], card: Pick<ChordCardRef, 'root' | 'chord'>): string[] {
        return hiddenFrets(this.current, tuning, card);
    }

    async hide(voicing: HiddenVoicing): Promise<void> {
        await this.update(({ voicings }) => ({ voicings: [...voicings, voicing] }));
    }

    /** Shows hidden voicings again. */
    async show(...voicings: HiddenVoicing[]): Promise<void> {
        await this.update(hidden => withoutHidden(hidden, voicings));
    }

    /**
     * Changes the hidden voicings and saves them. A change made before they've loaded waits for them, and is given
     * them as loaded. If saving fails (IndexedDB full or unavailable), the change still applies until the app closes.
     */
    async update(change: (hidden: HiddenVoicings) => HiddenVoicings): Promise<void> {
        await this.ready();
        this.current = readHiddenVoicings(change(this.current));
        if (!this.#store || !this.#writable) return;
        try {
            await saveRecord(this.#store, HIDDEN_VOICINGS_FORMAT, this.current);
        } catch (error) {
            console.warn('Hidden voicings could not be saved', error);
        }
    }

    async #load(store: KeyValueStore): Promise<void> {
        const { data, newer } = await loadRecord(store, HIDDEN_VOICINGS_FORMAT);
        this.current = data;
        // Those saved by a newer version of the app stay as they are until this one updates (record.ts).
        this.#writable = !newer;
        this.loaded = true;
    }
}

/** The app's hidden voicings, in IndexedDB beside the settings. */
export const hiddenVoicings = new HiddenVoicingsStore(typeof indexedDB === 'undefined' ? undefined : idbStore());
