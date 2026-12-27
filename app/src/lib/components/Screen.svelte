<!--
    A screen's frame: its title in the browser tab and installed app (APP-3.6), a back control where it has one
    (APP-1.3), its heading with any buttons beside it, and its content.
-->
<script lang="ts">
    import type { Snippet } from 'svelte';
    import BackLink from '#lib/components/BackLink.svelte';
    import { pageTitle, type ScreenPath } from '#lib/url/routes.ts';

    interface Props {
        /** The screen's heading, and its title before " · Fretdex". */
        title: string;
        /** Words after the heading, smaller, that the title leaves out, such as a chord's quality in words. */
        aside?: string;
        /** Where the back control goes when there's no history to go back through; no back control without it. */
        back?: ScreenPath;
        /** Lets a screen with a fretboard use a wide window, so it shows the whole neck in landscape (DIAG-1.10). */
        wide?: boolean;
        /** Buttons beside the heading, such as Pin (PIN-1.1). */
        actions?: Snippet;
        children: Snippet;
    }

    let { title, aside, back, wide = false, actions, children }: Props = $props();
</script>

<svelte:head>
    <title>{pageTitle(title)}</title>
</svelte:head>

<main class:wide>
    {#if back !== undefined}
        <BackLink href={back} />
    {/if}
    {#if actions || aside !== undefined}
        <div class="heading">
            <div class="name">
                <h1>{title}</h1>
                {#if aside !== undefined}<p>{aside}</p>{/if}
            </div>
            {#if actions}
                <div class="actions">{@render actions()}</div>
            {/if}
        </div>
    {:else}
        <h1>{title}</h1>
    {/if}
    {@render children()}
</main>

<style>
    main {
        display: grid;
        /* One column, never wider than the screen, however large the system text (APP-5.6, APP-6.5). */
        grid-template-columns: minmax(0, 1fr);
        align-content: start;
        gap: 16px;
        max-width: 40rem;
        margin: 0 auto;
        padding-block: 16px 32px;
        padding-left: max(16px, env(safe-area-inset-left, 0px));
        padding-right: max(16px, env(safe-area-inset-right, 0px));
    }

    .heading {
        display: flex;
        /* With large text the buttons go under the name, rather than leave it too little room to stay whole (APP-6.5). */
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }

    .name {
        /* The room the buttons leave, so they sit together at the end, and at least the name's longest word. */
        flex: 1 1 min-content;
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: 10px;
        min-width: 0;
    }

    .actions {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .name h1 {
        min-width: 0;
    }

    .name p {
        margin: 0;
        color: var(--muted);
        font-size: var(--text-m);
    }

    main.wide {
        max-width: 72rem;
    }
</style>
