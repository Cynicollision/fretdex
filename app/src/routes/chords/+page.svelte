<!--
    Chords (CHD-1): a root picker, then the everyday qualities on that root, with the rest in their groups behind More
    chords (CHD-1.4). The root is the query's (`?root=Eb`), else the last key picked's, else C, and picking one here
    remembers it (CTX-1.1). With a capo the chords are shapes, and each says what it sounds (CTX-3.2).
-->
<script lang="ts">
    import { PICKER_ROOTS, noteLabel, soundingRoot, spellPitchClass } from '@fretdex/fretkit';
    import { chordList } from '#lib/chords/list.ts';
    import { chordName } from '#lib/chords/names.ts';
    import CardList from '#lib/components/CardList.svelte';
    import Choice from '#lib/components/Choice.svelte';
    import Screen from '#lib/components/Screen.svelte';
    import { listRoot } from '#lib/scales/list.ts';
    import { pickKey } from '#lib/settings/key.ts';
    import { settings } from '#lib/settings/store.svelte.ts';
    import { readOverride, viewContext } from '#lib/url/context.ts';
    import { replaceQuery } from '#lib/url/navigate.ts';
    import { readListRoot, writeListQuery, type ChordCardRef } from '#lib/url/routes.ts';
    import { snapshot } from '$app/navigation';
    import { page } from '$app/state';
    import { onMount } from 'svelte';

    // The query is read once the page has hydrated: the list is prerendered, with no query (architecture's Routes).
    let mounted = $state(false);
    onMount(() => {
        mounted = true;
    });
    const root = $derived(mounted ? readListRoot(page.url.searchParams) : undefined);
    // The list's override, kept on its links (APP-1.5).
    const override = $derived(mounted ? readOverride(page.url.searchParams, settings.current) : {});
    const capo = $derived(viewContext(settings.current, override).capo);
    const list = $derived(chordList(listRoot(root, settings.current.key), settings.current.accidentals));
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

    function setRoot(value: string) {
        const pitchClass = Number(value);
        const { accidentals } = settings.current;
        void settings.update(s => ({ ...s, key: pickKey(pitchClass, 'major', s.accidentals) }));
        void replaceQuery(page.url, writeListQuery('/chords', spellPitchClass(pitchClass, accidentals), override));
    }

    function item(card: ChordCardRef) {
        const sounds = chordName(soundingRoot(card.root, card.chord, capo, settings.current.accidentals), card.chord);
        return { card, aside: capo > 0 ? `${card.chord.name} · sounds ${sounds}` : card.chord.name };
    }
</script>

<Screen title="Chords" back="/">
    <Choice
        legend="Root"
        name="chords-root"
        options={rootOptions}
        value={String(list.pitchClass)}
        columns={4}
        onchange={setRoot}
    />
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
