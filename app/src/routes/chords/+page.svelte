<!--
    Chords (CHD-1): on a root, the everyday qualities, with the rest in their groups behind More chords (CHD-1.4); or in
    a key, its triads and 7th chords by numeral (CHD-1.3). Pinned chords come first (PIN-3.1). The query has the root or
    the key (`?root=Eb`, `?key=A-minor`); with neither, the list is on the last key picked's root, else C, and picking
    either here remembers it (CTX-1.1). With a capo the chords are shapes (CTX-3.2, CTX-3.3).
-->
<script lang="ts">
    import { PICKER_ROOTS, noteLabel, notePitchClass, spellPitchClass } from '@fretdex/fretkit';
    import { chordSounds } from '#lib/chords/card.ts';
    import { keyChords } from '#lib/chords/key-chords.ts';
    import { chordList } from '#lib/chords/list.ts';
    import { chordName } from '#lib/chords/names.ts';
    import CardList from '#lib/components/CardList.svelte';
    import Choice from '#lib/components/Choice.svelte';
    import KeyChords from '#lib/components/KeyChords.svelte';
    import KeyPicker from '#lib/components/KeyPicker.svelte';
    import PinButton from '#lib/components/PinButton.svelte';
    import Screen from '#lib/components/Screen.svelte';
    import { pinPath } from '#lib/pins/pins.ts';
    import { pins } from '#lib/pins/store.svelte.ts';
    import { listRoot, pinnedCards, pinnedRoot } from '#lib/scales/list.ts';
    import { keyLabel, pickKey } from '#lib/settings/key.ts';
    import type { PickedKey } from '#lib/settings/settings.ts';
    import { settings } from '#lib/settings/store.svelte.ts';
    import { readOverride, viewContext } from '#lib/url/context.ts';
    import { replaceQuery } from '#lib/url/navigate.ts';
    import { readListFilter, writeKey, writeListQuery, type ChordCardRef, type ListFilter } from '#lib/url/routes.ts';
    import { snapshot } from '$app/navigation';
    import { page } from '$app/state';
    import { onMount } from 'svelte';

    // The query is read once the page has hydrated: the list is prerendered, with no query (architecture's Routes).
    let mounted = $state(false);
    onMount(() => {
        mounted = true;
    });
    const filter: ListFilter = $derived(mounted ? readListFilter('/chords', page.url.searchParams) : {});
    const key = $derived(filter.key);
    // The list's override, kept on its links (APP-1.5).
    const override = $derived(mounted ? readOverride(page.url.searchParams, settings.current) : {});
    const capo = $derived(viewContext(settings.current, override).capo);
    const list = $derived(chordList(listRoot(filter.root, settings.current.key), settings.current.accidentals));
    const cards = $derived(
        key
            ? keyChords(key, capo, settings.current.accidentals).flatMap(({ triad, seventh }) => [
                  triad.card,
                  seventh.card
              ])
            : [...list.everyday, ...list.groups.flatMap(group => group.cards)]
    );
    const pinned = $derived(pinnedCards(cards, new Set(pins.current.pins.map(pin => pinPath(pin.url)))));
    // What a pin saves (PIN-1.1).
    const pinRoot = $derived(pinnedRoot(filter.root, settings.current.key, settings.current.accidentals));
    const pinFilter: ListFilter | undefined = $derived(
        key ? { key } : pinRoot === undefined ? undefined : { root: pinRoot }
    );
    const rootOptions = PICKER_ROOTS.map(root => ({
        value: String(root.pitchClass),
        label: root.spellings.map(noteLabel).join('/')
    }));

    // Back from a chord finds the list as it was left.
    let more = $state(false);
    snapshot({
        id: 'chords-more',
        capture: () => more,
        restore: value => (more = value)
    });

    function show(next: ListFilter) {
        void replaceQuery(page.url, writeListQuery('/chords', next, override));
    }

    function setRoot(value: string) {
        const pitchClass = Number(value);
        const { accidentals } = settings.current;
        void settings.update(s => ({ ...s, key: pickKey(pitchClass, 'major', s.accidentals) }));
        show({ root: spellPitchClass(pitchClass, accidentals) });
    }

    function setKey(next: PickedKey) {
        void settings.update(s => ({ ...s, key: next }));
        show({ key: next });
    }

    /** Switches between a root's chords and a key's, staying on the root: in the last key picked if it's on it, else major. */
    function setView(view: 'root' | 'key') {
        const { key: picked, accidentals } = settings.current;
        if (view === 'root') {
            if (key) show({ root: spellPitchClass(notePitchClass(key.root), accidentals) });
        } else if (picked && notePitchClass(picked.root) === list.pitchClass) show({ key: picked });
        else show({ key: pickKey(list.pitchClass, 'major', accidentals) });
    }

    function item(card: ChordCardRef) {
        // Spelled as the key spells it, as its card does.
        const sounds = chordName(chordSounds(card, capo, settings.current.accidentals, key), card.chord);
        return { card, aside: capo > 0 ? `${card.chord.name} · sounds ${sounds}` : card.chord.name };
    }
</script>

<Screen title="Chords" back="/">
    {#snippet actions()}
        <!-- Until a root has been picked, the list on C is only the menu's Chords. -->
        {#if pinFilter}
            <PinButton view={{ kind: 'list', list: '/chords', filter: pinFilter }} />
        {/if}
    {/snippet}
    <Choice
        legend="Show chords"
        name="chords-view"
        options={[
            { value: 'root', label: 'On a root' },
            { value: 'key', label: 'In a key' }
        ]}
        value={key ? 'key' : 'root'}
        columns={2}
        hideLegend
        onchange={setView}
    />
    {#if key}
        <KeyPicker {key} onchange={setKey} />
    {:else}
        <Choice
            legend="Root"
            name="chords-root"
            options={rootOptions}
            value={String(list.pitchClass)}
            columns={4}
            onchange={setRoot}
        />
    {/if}
    {#if pinned.length > 0}
        <section aria-labelledby="group-pinned">
            <h2 id="group-pinned">Pinned</h2>
            <CardList items={pinned.map(item)} {override} {...key ? { options: { key: writeKey(key) } } : {}} />
        </section>
    {/if}
    {#if key}
        <section aria-labelledby="group-key">
            <h2 id="group-key">Chords in {keyLabel(key)}</h2>
            <KeyChords {key} {override} />
        </section>
    {:else}
        <CardList items={list.everyday.map(item)} {override} />
        {#if more}
            {#each list.groups as group (group.id)}
                <section aria-labelledby="group-{group.id}">
                    <h2 id="group-{group.id}">{group.name}</h2>
                    <CardList items={group.cards.map(item)} {override} />
                </section>
            {/each}
        {/if}
        <button type="button" aria-expanded={more} onclick={() => (more = !more)}>
            {more ? 'Fewer chords' : 'More chords'}
        </button>
    {/if}
</Screen>

<style>
    section {
        display: grid;
        gap: 8px;
    }

    button {
        justify-self: start;
        min-height: var(--tap);
        padding: 0 14px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--surface-2);
        color: var(--text);
        font: inherit;
        font-size: var(--text-m);
        cursor: pointer;
    }
</style>
