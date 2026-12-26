import { HIDDEN_VOICINGS_FORMAT, readHiddenVoicings, type HiddenVoicings } from '#lib/chords/hidden.ts';
import { PINS_FORMAT, groupNamed, newId, readPinBoard, type Pin, type PinBoard } from '#lib/pins/pins.ts';
import { SETTINGS_FORMAT, type Settings } from '#lib/settings/settings.ts';
import type { Instrument } from '@fretdex/fretkit';
import {
    CUSTOM_TUNINGS_FORMAT,
    MAX_CUSTOM_TUNINGS,
    cannotSave,
    newTuningId,
    readCustomTunings,
    type CustomTuning,
    type CustomTunings
} from '#lib/settings/tunings.ts';
import { isStored, loadRecord, type KeyValueStore, type RecordFormat } from '#lib/storage/record.ts';

/**
 * Backups (PIN-5): a JSON file holding each record the app keeps as it's stored, its version beside its data, so
 * importing one runs it through the same migrations and checks as loading it from the device does (`loadRecord`).
 *
 * ```json
 * { "kind": "fretdex-backup", "version": 1, "exported": "2026-11-27T10:00:00.000Z",
 *   "records": { "settings": { "version": 1, "data": … }, "customTunings": …, "pins": …,
 *     "hiddenVoicings": … } }
 * ```
 */
export interface Backup {
    readonly settings: Settings;
    readonly customTunings: CustomTunings;
    readonly pins: PinBoard;
    /** Absent from a backup made before voicings could be hidden, which leaves the device's as they are (PIN-5.2). */
    readonly hiddenVoicings?: HiddenVoicings;
}

/**
 * The backup file's own format. Raise it if the file's shape around the records changes. A record the app starts
 * keeping is added to `FORMATS` and `ADDED_LATER` and needs no new version: an older version of the app refuses a file
 * with a record it doesn't keep.
 */
export const BACKUP_VERSION = 1;

const KIND = 'fretdex-backup';

/** A file bigger than this isn't read: a full board of pins and tunings is a few tens of kilobytes. */
export const MAX_BACKUP_BYTES = 1_000_000;

/** The records a backup holds, each read from the file as it would be from the device. */
const FORMATS = {
    settings: SETTINGS_FORMAT,
    customTunings: CUSTOM_TUNINGS_FORMAT,
    pins: PINS_FORMAT,
    hiddenVoicings: HIDDEN_VOICINGS_FORMAT
} as const satisfies Record<keyof Backup, RecordFormat<unknown>>;

/** The records the app hasn't always kept: a backup without one is an older one, not a damaged one. */
const ADDED_LATER: readonly string[] = [HIDDEN_VOICINGS_FORMAT.key];

/** The backup file's text (PIN-5.1). */
export function writeBackup(backup: Required<Backup>, exported: Date): string {
    const records = Object.fromEntries(
        (Object.keys(FORMATS) as (keyof Backup)[]).map(name => [
            FORMATS[name].key,
            { version: FORMATS[name].version, data: backup[name] }
        ])
    );
    return `${JSON.stringify({ kind: KIND, version: BACKUP_VERSION, exported: exported.toISOString(), records }, null, 2)}\n`;
}

/** The name an export is saved under, by the day it's made, in the phone's time: `fretdex-2026-11-27.json`. */
export function backupFileName(exported: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `fretdex-${String(exported.getFullYear())}-${pad(exported.getMonth() + 1)}-${pad(exported.getDate())}.json`;
}

export type ReadBackup =
    { readonly ok: true; readonly backup: Backup } | { readonly ok: false; readonly reason: string };

const NOT_A_BACKUP = "This file isn't a Fretdex backup.";
const DAMAGED = "Part of this backup is missing or damaged, so it can't be restored.";
const TOO_NEW =
    'This backup was made by a newer version of Fretdex. Close and reopen the app to update it, then try again.';

/**
 * Reads a backup file's text (PIN-5.2): each record is migrated and checked as if loaded from the device, keeping
 * what's valid. A file that isn't a backup, has a record missing (but for one `ADDED_LATER`) or damaged, or that a newer version of the app wrote
 * (a newer file or record version, or a record this version doesn't keep), is refused with the reason,
 * since importing what this version doesn't understand would lose it.
 */
export async function readBackup(text: string): Promise<ReadBackup> {
    if (text.length > MAX_BACKUP_BYTES) return { ok: false, reason: 'This file is too big to be a Fretdex backup.' };
    let file: unknown;
    try {
        file = JSON.parse(text);
    } catch {
        return { ok: false, reason: NOT_A_BACKUP };
    }
    if (typeof file !== 'object' || file === null) return { ok: false, reason: NOT_A_BACKUP };
    const { kind, version, records } = file as { kind?: unknown; version?: unknown; records?: unknown };
    if (kind !== KIND || !Number.isInteger(version) || (version as number) < 1)
        return { ok: false, reason: NOT_A_BACKUP };
    if ((version as number) > BACKUP_VERSION) return { ok: false, reason: TOO_NEW };
    if (typeof records !== 'object' || records === null || Array.isArray(records)) {
        return { ok: false, reason: NOT_A_BACKUP };
    }

    const stored = records as Record<string, unknown>;
    const keys: readonly string[] = Object.values(FORMATS).map(format => format.key);
    // A record this version doesn't keep was written by a newer one, and importing without it would lose it.
    if (Object.keys(stored).some(key => !keys.includes(key))) return { ok: false, reason: TOO_NEW };
    // A record missing or damaged would be read as the defaults, which Replace everything would then save.
    const has = (key: string) => Object.hasOwn(stored, key);
    if (keys.some(key => (has(key) ? !isRecordEntry(stored[key]) : !ADDED_LATER.includes(key)))) {
        return { ok: false, reason: DAMAGED };
    }
    const store: KeyValueStore = {
        get: key => Promise.resolve(has(key) ? stored[key] : undefined),
        set: () => Promise.resolve()
    };

    const settings = await loadRecord(store, SETTINGS_FORMAT);
    const customTunings = await loadRecord(store, CUSTOM_TUNINGS_FORMAT);
    const pins = await loadRecord(store, PINS_FORMAT);
    const hidden = has(HIDDEN_VOICINGS_FORMAT.key) ? await loadRecord(store, HIDDEN_VOICINGS_FORMAT) : undefined;
    if (settings.newer || customTunings.newer || pins.newer || hidden?.newer) return { ok: false, reason: TOO_NEW };
    return {
        ok: true,
        backup: {
            settings: settings.data,
            customTunings: customTunings.data,
            pins: pins.data,
            ...(hidden && { hiddenVoicings: hidden.data })
        }
    };
}

/** A record in a backup: stored as on the device, its data an object, as every record's is. */
function isRecordEntry(value: unknown): boolean {
    if (!isStored(value)) return false;
    const { data } = value;
    return typeof data === 'object' && data !== null && !Array.isArray(data);
}

/** What a backup holds, for the confirmation before importing it. */
export function describeBackup(backup: Backup): string {
    const pins = backup.pins.pins.length;
    const groups = backup.pins.groups.length;
    const tunings = backup.customTunings.guitar.length + backup.customTunings.bass.length;
    const hidden = backup.hiddenVoicings?.voicings.length ?? 0;
    const parts = [
        count(pins, 'pin'),
        ...(groups > 0 ? [count(groups, 'group')] : []),
        count(tunings, 'saved tuning'),
        ...(hidden > 0 ? [count(hidden, 'hidden voicing')] : []),
        'settings'
    ];
    return `${parts.slice(0, -1).join(', ')} and ${parts.at(-1) ?? ''}`;
}

/** A number of things: "1 pin", "3 pins", "no pins". */
export function count(n: number, thing: string): string {
    return `${n === 0 ? 'no' : String(n)} ${thing}${n === 1 ? '' : 's'}`;
}

export interface Added<T> {
    readonly merged: T;
    readonly added: number;
    readonly skipped: number;
}

/**
 * Adds a backup's pins to a board (PIN-5.2's **Add to what's here**): a pin whose URL is already pinned is skipped,
 * and the rest go last in their group, matched by name (`groupNamed`), or ungrouped. A group with no match is added
 * after the board's own. What's added gets new ids, so nothing clashes with what's here.
 */
export function addPins(here: PinBoard, from: PinBoard): Added<PinBoard> & { readonly groups: number } {
    const groups = [...here.groups];
    const into = new Map<string, string>();
    for (const group of from.groups) {
        const match = groupNamed({ pins: [], groups }, group.name);
        if (match) {
            into.set(group.id, match.id);
        } else {
            const id = newId(groups);
            groups.push({ id, name: group.name });
            into.set(group.id, id);
        }
    }
    const pins: Pin[] = [...here.pins];
    let skipped = 0;
    for (const pin of from.pins) {
        if (pins.some(other => other.url === pin.url)) {
            skipped++;
            continue;
        }
        const group = pin.group === undefined ? undefined : into.get(pin.group);
        const { url, label } = pin;
        const id = newId(pins);
        pins.push(group === undefined ? { id, url, label } : { id, url, label, group });
    }
    return {
        merged: readPinBoard({ pins, groups }),
        added: pins.length - here.pins.length,
        skipped,
        groups: groups.length - here.groups.length
    };
}

/**
 * Adds a backup's saved tunings to this device's (PIN-5.2): one that couldn't be saved here as it is (`cannotSave`),
 * as its name or pitches are a built-in tuning's or already saved, ignoring case, is skipped, as are any past
 * `MAX_CUSTOM_TUNINGS`.
 */
export function addTunings(here: CustomTunings, from: CustomTunings): Added<CustomTunings> {
    let added = 0;
    let skipped = 0;
    const merge = (instrument: Instrument): CustomTuning[] => {
        const list = [...here[instrument]];
        for (const tuning of from[instrument]) {
            const saved = { ...here, [instrument]: list };
            if (list.length >= MAX_CUSTOM_TUNINGS || cannotSave(instrument, tuning.name, tuning.strings, saved)) {
                skipped++;
                continue;
            }
            list.push({ ...tuning, id: newTuningId(list) });
            added++;
        }
        return list;
    };
    const merged = readCustomTunings({ guitar: merge('guitar'), bass: merge('bass') });
    return { merged, added, skipped };
}

/** Adds a backup's hidden voicings to this device's (PIN-5.2), so what's hidden on either is hidden here. */
export function addHiddenVoicings(here: HiddenVoicings, from: HiddenVoicings): Added<HiddenVoicings> {
    const merged = readHiddenVoicings({ voicings: [...here.voicings, ...from.voicings] });
    const added = merged.voicings.length - here.voicings.length;
    return { merged, added, skipped: from.voicings.length - added };
}
