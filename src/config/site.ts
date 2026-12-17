function cleanUrl(v: string | undefined): string {
    const fallback = "http://localhost:3000";
    const s = (v ?? "").trim().replace(/^["']|["']$/g, "");
    try {
        return new URL(s).origin;
    } catch {
        return fallback;
    }
}

export const SITE = {
    slug: (process.env.EATERY_SLUG || "dhaba-al-madina").trim(),
    url: cleanUrl(process.env.NEXT_PUBLIC_SITE_URL),
    defaultPrimary: "#CC4A12",
    defaultAccent: "#F2A33A",
    defaultBrand: "#0F3D2E",
};

/** "#C2410C" -> "194 65 12" (for Tailwind CSS variables) */
export function hexToRgbTriplet(hex: string, fallback = "204 74 18"): string {
    const m = /^#?([0-9a-f]{6})$/i.exec((hex || "").trim());
    if (!m) return fallback;
    const n = parseInt(m[1], 16);
    return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}