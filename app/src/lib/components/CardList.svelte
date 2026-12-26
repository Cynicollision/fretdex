<!--
    A list of cards, each a link to its card with an optional note beside its name: the module lists until their own.
    The links keep the list's instrument, tuning and capo override (APP-1.5).
-->
<script lang="ts">
    import type { ContextOverride } from '#lib/url/context.ts';
    import { cardLink } from '#lib/url/href.ts';
    import { cardPath, cardTitle, type Card, type ViewOptions } from '#lib/url/routes.ts';

    interface Item {
        readonly card: Card;
        readonly aside?: string;
    }

    interface Props {
        items: readonly Item[];
        override?: ContextOverride;
        /** Options every card opens on, such as a chord's key (CHD-2.3). */
        options?: ViewOptions;
    }

    let { items, override = {}, options = {} }: Props = $props();
</script>

<ul>
    {#each items as { card, aside } (cardPath(card))}
        <li>
            <a href={cardLink(card, override, options)}>
                {cardTitle(card)}
                {#if aside}<span class="aside">{aside}</span>{/if}
            </a>
        </li>
    {/each}
</ul>

<style>
    ul {
        display: grid;
        margin: 0;
        padding: 0;
        list-style: none;
        border-top: 1px solid var(--line);
    }

    a {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        min-height: var(--tap);
        padding-block: 6px;
        border-bottom: 1px solid var(--line);
        color: var(--text);
        font-size: var(--text-m);
        text-decoration: none;
    }

    .aside {
        color: var(--muted);
        font-size: var(--text-s);
        text-align: right;
    }
</style>
