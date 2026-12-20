<script lang="ts">
    import { onMount, untrack } from "svelte";
    import { SvelteSet } from "svelte/reactivity";
    import { getOptimizedImage } from "$lib/optimized-images";

    interface Props {
        images: Array<{ url: string; title: string }>;
    }
    let { images }: Props = $props();
    const first = untrack(() => images.length - 1);
    let selected = $state(first);
    let target = first;
    const requested = new SvelteSet([first]);
    const loaded = new Set([first]);
    const sizes =
        "(min-width: 50rem) min(calc(50vw - 4.2rem), 60ch), (min-width: 60ch) calc(100vw - 6.8rem), calc(100vw - 2.4rem)";
    let nextImgRequest = 0;
    const DELTA_TIME = 4000;

    function nextImage() {
        target = target === 0 ? images.length - 1 : target - 1;
        if (loaded.has(target)) selected = target;
        else requested.add(target);
    }

    function imageLoaded(index: number) {
        loaded.add(index);
        if (index === target) selected = index;
    }

    function imageFailed(index: number) {
        loaded.delete(index);
        requested.delete(index);
    }

    function forceNextImage() {
        clearInterval(nextImgRequest);
        nextImage();
        nextImgRequest = setInterval(nextImage, DELTA_TIME);
    }

    onMount(() => {
        if (images.length < 2) return;
        nextImgRequest = setInterval(nextImage, DELTA_TIME);
        return () => clearInterval(nextImgRequest);
    });
</script>

{#snippet slide(image: Props["images"][number], idx: number)}
    {@const picture = getOptimizedImage(image.url)}
    {@const attributes = {
        alt: image.title,
        fetchpriority: idx === first ? ("high" as const) : ("auto" as const),
        "aria-hidden": idx !== selected,
        class: idx > selected ? "hidden" : undefined,
        style: `z-index: ${idx}`,
        onload: () => imageLoaded(idx),
        onerror: () => imageFailed(idx),
    }}
    {#if picture}
        <enhanced:img src={picture} sizes={sizes} {...attributes} />
    {:else}
        <img src={image.url} {...attributes} />
    {/if}
{/snippet}

<div>
    {#if images.length > 1}
        <button
            style:z-index={images.length + 1}
            aria-label="Next image"
            onclick={forceNextImage}
        ></button>
    {/if}
    {#each images as image, idx (image.url)}
        {#if requested.has(idx)}
            {@render slide(image, idx)}
        {/if}
    {/each}
</div>

<style>
    div {
        width: 100%;
        height: 100%;
        position: relative;
        user-select: none;
    }
    img,
    button {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
    }
    button {
        background: transparent;
        border: none;
    }
    img {
        object-fit: cover;
        transition: opacity 0.25s ease;
    }
    img.hidden {
        opacity: 0;
    }
</style>
