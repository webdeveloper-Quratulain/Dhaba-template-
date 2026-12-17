import type { DayHours, DayKey, Hours } from "@/types/db";

export const DAY_ORDER: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const JS_DAYS: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const toMin = (s: string): number => {
    const [h, m] = s.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
};

function nowInZone(tz: string, date: Date): { day: DayKey; minutes: number } {
    try {
        const parts = new Intl.DateTimeFormat("en-US", {
            timeZone: tz,
            weekday: "short",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
        }).formatToParts(date);
        const wd = parts.find((p) => p.type === "weekday")?.value.toLowerCase().slice(0, 3) as DayKey;
        const h = parseInt(parts.find((p) => p.type === "hour")?.value ?? "0", 10) % 24;
        const m = parseInt(parts.find((p) => p.type === "minute")?.value ?? "0", 10);
        return { day: wd, minutes: h * 60 + m };
    } catch {
        return { day: JS_DAYS[date.getDay()], minutes: date.getHours() * 60 + date.getMinutes() };
    }
}

export interface OpenStatus {
    isOpen: boolean;
    /** When open: closing time "23:30" */
    closesAt: string | null;
    /** When closed: next opening */
    next: { day: DayKey; time: string; isToday: boolean } | null;
}

export function getOpenStatus(
    hours: Hours | null | undefined,
    timezone = "Asia/Karachi",
    date: Date = new Date()
): OpenStatus {
    const h = hours ?? {};
    const { day, minutes } = nowInZone(timezone, date);
    const todayIdx = JS_DAYS.indexOf(day);
    const prevDay = JS_DAYS[(todayIdx + 6) % 7];

    // 1) Overnight slot from yesterday still running (e.g. 18:00 -> 02:00)
    const prev: DayHours | undefined = h[prevDay];
    if (prev && !prev.closed) {
        for (const s of prev.slots) {
            if (toMin(s.to) <= toMin(s.from) && minutes < toMin(s.to)) {
                return { isOpen: true, closesAt: s.to, next: null };
            }
        }
    }

    // 2) Today's slots
    const today: DayHours | undefined = h[day];
    if (today && !today.closed) {
        for (const s of today.slots) {
            const from = toMin(s.from);
            const to = toMin(s.to);
            const overnight = to <= from;
            if (minutes >= from && (overnight || minutes < to)) {
                return { isOpen: true, closesAt: s.to, next: null };
            }
        }
    }

    // 3) Closed: find the next opening within 7 days
    for (let offset = 0; offset < 8; offset++) {
        const d = JS_DAYS[(todayIdx + offset) % 7];
        const dh = h[d];
        if (!dh || dh.closed || dh.slots.length === 0) continue;
        const slots = [...dh.slots].sort((a, b) => toMin(a.from) - toMin(b.from));
        for (const s of slots) {
            if (offset === 0 && toMin(s.from) <= minutes) continue;
            return { isOpen: false, closesAt: null, next: { day: d, time: s.from, isToday: offset === 0 } };
        }
    }
    return { isOpen: false, closesAt: null, next: null };
}

/** "18:30" -> "6:30 PM" */
export function formatTime12(time: string): string {
    const [h, m] = time.split(":").map(Number);
    const suffix = h >= 12 ? "PM" : "AM";
    const hh = h % 12 === 0 ? 12 : h % 12;
    return `${hh}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}