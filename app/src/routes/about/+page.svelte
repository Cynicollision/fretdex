<!--
    About (APP-1.6): what Fretdex is, in a few lines, with the rest on GitHub, and the credits.
-->
<script lang="ts">
    import Screen from '#lib/components/Screen.svelte';
    import { resolve } from '$app/paths';

    const SOURCE = 'https://github.com/Cynicollision/fretdex';
</script>

<Screen title="About" back="/">
    <p>
        Fretdex is a reference for guitar and bass that works offline: scales, modes and chords in any key and tuning,
        with keys and progressions on the way.
    </p>
    <p>
        It's free and open source, under the MIT licence. More about it is on GitHub:
        <a href={SOURCE} rel="external">github.com/Cynicollision/fretdex</a>.
    </p>
    <p>The libraries and fonts it uses are in <a href={resolve('/licences')}>Credits and licences</a>.</p>
</Screen>

<style>
    p {
        margin: 0;
        max-width: 34rem;
    }

    a {
        /* Tall enough to tap, without moving the lines apart (APP-5.1). */
        padding-block: 12px;
        color: var(--accent);
    }
</style>
