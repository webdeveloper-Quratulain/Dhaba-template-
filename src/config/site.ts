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
    defaultPrimary: "#C2410C",
    defaultAccent: "#F59E0B",
    cream: "255 247 237",
    ink: "41 37 36",
};

/** "#C2410C" -> "194 65 12" (for Tailwind CSS variables) */
export function hexToRgbTriplet(hex: string, fallback = "194 65 12"): string {
    const m = /^#?([0-9a-f]{6})$/i.exec((hex || "").trim());
    if (!m) return fallback;
    const n = parseInt(m[1], 16);
    return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}