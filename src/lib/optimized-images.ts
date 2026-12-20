import type {} from "@sveltejs/enhanced-img";
import type { SvelteHTMLElements } from "svelte/elements";

type Picture = Exclude<SvelteHTMLElements["enhanced:img"]["src"], string>;

// Generate display variants from the same files that back the public links.
const pictures = import.meta.glob<Picture>(
    ["/static/img/**/*.{avif,jpeg,jpg,png,webp}", "/static/docs/**/*.{avif,jpeg,jpg,png,webp}"],
    {
        eager: true,
        import: "default",
        query: { enhanced: true, w: "320;480;640;800;1080;1280" },
    },
);

export function getOptimizedImage(url: string): Picture | undefined {
    return pictures[`/static${url}`];
}
