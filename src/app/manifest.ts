import type { MetadataRoute } from "next";
import { getEatery } from "@/lib/data";
import { SITE } from "@/config/site";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
    let name = "Eatery";
    let color: string = SITE.defaultPrimary;
    let lang = "en";
    try {
        const e = await getEatery();
        if (e) {
            name = e.name_en;
            color = e.primary_color;
            lang = e.default_lang;
        }
    } catch {
        /* use defaults */
    }

    return {
        name,
        short_name: name.slice(0, 12),
        description: `${name} - menu and online ordering`,
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#FFF7ED",
        theme_color: color,
        lang,
        categories: ["food"],
        icons: [
            { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "maskable" },
            { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
    };
}