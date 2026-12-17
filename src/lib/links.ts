import { normalizePhone } from "./whatsapp";
import type { Eatery } from "@/types/db";

export function telUrl(phone: string | null | undefined): string | null {
    const n = normalizePhone(phone);
    return n ? `tel:+${n}` : null;
}

export function directionsUrl(
    e: Pick<Eatery, "lat" | "lng" | "address_en">
): string | null {
    if (e.lat != null && e.lng != null) {
        return `https://www.google.com/maps/dir/?api=1&destination=${e.lat},${e.lng}`;
    }
    if (e.address_en) {
        return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(e.address_en)}`;
    }
    return null;
}
/** Only allow Google Maps embeds in the iframe. Falls back to lat/lng. */
export function mapEmbedUrl(
    e: Pick<Eatery, "map_embed_url" | "lat" | "lng">
): string | null {
    const u = e.map_embed_url?.trim();
    if (u && /^https:\/\/(www\.google\.com|maps\.google\.com)\/maps/i.test(u)) return u;
    if (e.lat != null && e.lng != null) {
        return `https://maps.google.com/maps?q=${e.lat},${e.lng}&z=15&output=embed`;
    }
    return null;
}