<!--
    A pair of buttons that step through something, with where they are between them: Previous and Next, or Lower and
    Higher. Where the system text is too large for the three to share a line, the buttons go under the words, and then
    one under the other, rather than break inside a word (APP-6.5).
-->
<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        /** What the buttons step through, for screen readers. */
        label: string;
        /** The button at the start, which goes back or toward that side of the neck. */
        before: Snippet;
        after: Snippet;
        children: Snippet;
    }

    let { label, before, after, children }: Props = $props();
</script>

<div class="room">
    <div class="row" role="group" aria-label={label}>
        {@render before()}
        <div class="where">{@render children()}</div>
        {@render after()}
    </div>
</div>

<style>
    .room {
        container-type: inline-size;
    }

    .row {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        gap: 6px;
    }

    .row :global(button) {
        white-space: nowrap;
    }

    .where {
        text-align: center;
    }

    /* In rem, so both the phone's width and its text size count. */
    @container (max-width: 17rem) {
        .row {
            grid-template-columns: auto auto;
            justify-content: space-between;
        }

        .where {
            grid-area: 1 / 1 / 2 / -1;
        }
    }

    @container (max-width: 11rem) {
        .row {
            grid-template-columns: minmax(0, 1fr);
            justify-content: stretch;
        }
    }
</style>
