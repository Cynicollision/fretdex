import { describe, expect, it } from 'vitest';
import { idbStore } from '#lib/storage/idb.ts';
import { HiddenVoicingsStore } from './hidden.svelte';

// Each test has its own database in this real browser's IndexedDB.
let databases = 0;
const freshDatabase = () => idbStore(`fretdex-hidden-test-${String(Date.now())}-${String(databases++)}`);

const F_BARRE = { tuning: '40-45-50-55-59-64', root: 5, chord: 'major', frets: '133211' };
const G_BARRE = { ...F_BARRE, root: 7, frets: '355433' };

describe('the hidden voicings store', () => {
    it('CHD-3.6 and PIN-6.1 remember hidden voicings across launches', async () => {
        const database = freshDatabase();
        const first = new HiddenVoicingsStore(database);
        await first.hide(F_BARRE);
        await first.hide(G_BARRE);
        await first.hide(F_BARRE);
        await first.show(G_BARRE);

        const relaunched = new HiddenVoicingsStore(database);
        expect(relaunched.loaded).toBe(false);
        await relaunched.ready();
        expect(relaunched.current.voicings).toEqual([F_BARRE]);
    });

    it('waits for what is stored before a change', async () => {
        const database = freshDatabase();
        await new HiddenVoicingsStore(database).hide(F_BARRE);

        const relaunched = new HiddenVoicingsStore(database);
        await relaunched.hide(G_BARRE);
        expect(relaunched.current.voicings).toEqual([F_BARRE, G_BARRE]);
    });

    it('keeps a change when saving it fails', async () => {
        const store = new HiddenVoicingsStore({
            get: () => Promise.resolve(undefined),
            set: () => Promise.reject(new Error('quota exceeded'))
        });
        await store.hide(F_BARRE);
        expect(store.current.voicings).toEqual([F_BARRE]);
    });

    it('does not save over those written by a newer version', async () => {
        const database = freshDatabase();
        const newer = { version: 99, data: { voicings: [F_BARRE], future: true } };
        await database.set('hiddenVoicings', newer);

        const store = new HiddenVoicingsStore(database);
        await store.hide(G_BARRE);
        expect(store.current.voicings).toHaveLength(2);
        expect(await database.get('hiddenVoicings')).toEqual(newer);
    });
});
