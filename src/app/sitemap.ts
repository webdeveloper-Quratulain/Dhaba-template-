import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
    const paths = ["", "/menu", "/about", "/gallery", "/reviews", "/contact"];
    return paths.map((p) => ({
        url: `${SITE.url}${p}`,
        lastModified: new Date(),
        changeFrequency: p === "/menu" ? "daily" : "weekly",
        priority: p === "" ? 1 : 0.7,
    }));
}