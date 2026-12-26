<!--
    A view's key picker (CTX-2.6): the 12 roots (THY-2.2), then major and minor with the other modes one tap away, and
    the root's other spelling where there is one.
-->
<script lang="ts">
    import { noteLabel, notePitchClass } from '@fretdex/fretkit';
    import { changeMode, modeScale, otherSpelling, pickKey, rootButtons } from '#lib/settings/key.ts';
    import { KEY_MODES, type KeyMode, type PickedKey } from '#lib/settings/settings.ts';
    import { settings } from '#lib/settings/store.svelte.ts';
    import Choice from './Choice.svelte';

    interface Props {
        /** The key shown, which the view keeps in its URL (CTX-2.3). */
        key: PickedKey;
        onchange: (key: PickedKey) => void;
    }

    let { key, onchange }: Props = $props();

    const buttons = $derived(rootButtons(modeScale(key.mode)));
    const roots = $derived(buttons.map(button => ({ value: String(button.pitchClass), label: button.label })));
    // A linked root the mode doesn't offer leaves every button unchosen, so the usual spelling is one tap (THY-2.5).
    const chosen = $derived(
        buttons.some(button => button.spellings.includes(key.root)) ? String(notePitchClass(key.root)) : ''
    );
    const other = $derived(otherSpelling(key));

    // The other modes show once asked for, or while one of them is chosen.
    let expanded = $state(false);
    const allModes = $derived(expanded || (key.mode !== 'major' && key.mode !== 'minor'));
    const modes = $derived(
        KEY_MODES.filter(({ id }) => allModes || id === 'major' || id === 'minor').map(({ id, name }) => ({
            value: id,
            label: name.charAt(0).toUpperCase() + name.slice(1)
        }))
    );
</script>

<div class="picker">
    <Choice
        legend="Key"
        name="key-root"
        options={roots}
        value={chosen}
        columns={4}
        onchange={value => onchange(pickKey(Number(value), key.mode, settings.current.accidentals))}
    />
    <div class="modes">
        <Choice
            legend="Mode"
            name="key-mode"
            options={modes}
            value={key.mode}
            hideLegend
            onchange={(mode: KeyMode) => onchange(changeMode(key, mode, settings.current.accidentals))}
        />
        {#if !allModes}
            <button type="button" aria-expanded="false" onclick={() => (expanded = true)}>Other modes</button>
        {/if}
    </div>
    {#if other}
        <button type="button" class="respell" onclick={() => onchange({ ...key, root: other })}>
            Spell as {noteLabel(other)}
        </button>
    {/if}
</div>

<style>
    .picker {
        display: grid;
        gap: 12px;
    }

    .modes {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }

    .respell {
        justify-self: start;
    }

    button {
        min-height: var(--tap);
        min-width: var(--tap);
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
