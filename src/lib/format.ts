export function formatPrice(amount: number, symbol = "Rs"): string {
    return `${symbol} ${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatDateTime(iso: string, timezone = "Asia/Karachi"): string {
    try {
        return new Intl.DateTimeFormat("en-GB", {
            timeZone: timezone,
            day: "2-digit",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        }).format(new Date(iso));
    } catch {
        return iso;
    }
}

/** Start of "today" in the eatery timezone, as an ISO string (for dashboard queries). */
export function startOfTodayISO(timezone = "Asia/Karachi"): string {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(now); // "2026-12-15"
    // Pakistan has no DST, so a fixed +05:00 offset is correct for Asia/Karachi.
    const offset = timezone === "Asia/Karachi" ? "+05:00" : "Z";
    return new Date(`${parts}T00:00:00${offset}`).toISOString();
}