import { createStore, get, promisifyRequest, type UseStore } from 'idb-keyval';
import type { KeyValueStore } from './record';

/**
 * Records in IndexedDB, through idb-keyval: one object store, `records`, in a database of the given name. The
 * database opens on first use, so importing this during prerendering touches nothing.
 */
export function idbStore(database = 'fretdex'): KeyValueStore {
    let store: UseStore | undefined;
    const open = () => (store ??= createStore(database, 'records'));
    return {
        get: key => get(key, open()),
        // Commits at once rather than when the write reports back, as idb-keyval's `set` does: a page left in between
        // would abort the write, losing a change the screen already shows.
        set: (key, value) =>
            open()('readwrite', records => {
                records.put(value, key);
                const saved = promisifyRequest(records.transaction);
                records.transaction.commit();
                return saved;
            })
    };
}
