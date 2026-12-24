<!--
    A card's root and, behind Change, its picker (THY-2.2, THY-2.5): 12 buttons with the spellings the scale or chord
    offers, and the root's other spelling a tap away.
-->
<script lang="ts">
    import { noteLabel, notePitchClass, rootChoices, type NoteName, type Rooted } from '@fretdex/fretkit';
    import Choice from '#lib/components/Choice.svelte';
    import { rootButtons } from '#lib/settings/key.ts';
    import { settings } from '#lib/settings/store.svelte.ts';

    interface Props {
        root: NoteName;
        /** The scale or chord quality the root is spelled for. */
        type: Rooted;
        onpick: (root: NoteName) => void;
    }

    let { root, type, onpick }: Props = $props();

    const buttons = $derived(rootButtons(type));
    const options = $derived(buttons.map(button => ({ value: String(button.pitchClass), label: button.label })));
    const pitchClass = $derived(notePitchClass(root));
    // A linked root that isn't offered (A♯ Dorian) leaves every button unchosen, so B♭ is one tap (THY-2.5).
    const chosen = $derived(buttons.some(button => button.spellings.includes(root)) ? String(pitchClass) : '');
    const otherSpelling = $derived(
        buttons.find(button => button.pitchClass === pitchClass)?.spellings.find(spelling => spelling !== root)
    );
</script>

<details>
    <summary>Root: {noteLabel(root)} <span class="change">Change</span></summary>
    <div class="picker">
        <Choice
            legend="Root"
            name="card-root"
            {options}
            value={chosen}
            columns={4}
            hideLegend
            onchange={value => onpick(rootChoices(Number(value), type, settings.current.accidentals).root)}
        />
        {#if otherSpelling}
            <button type="button" onclick={() => onpick(otherSpelling)}>
                Spell as {noteLabel(otherSpelling)}
            </button>
        {/if}
    </div>
</details>

<style>
    summary {
        min-height: var(--tap);
        display: flex;
        align-items: center;
        font-size: var(--text-m);
        cursor: pointer;
    }

    .change {
        margin-left: 12px;
        color: var(--accent);
    }

    details[open] .change {
        display: none;
    }

    .picker {
        display: grid;
        gap: 8px;
        justify-items: start;
        padding-top: 8px;
    }

    button {
        min-height: var(--tap);
        min-width: var(--tap);
        padding: 0 12px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--surface-2);
        color: var(--text);
        font: inherit;
        font-size: var(--text-m);
        cursor: pointer;
    }
</style>
