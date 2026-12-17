import type { DayKey, Hours, Lang } from "@/types/db";
import { DAY_ORDER, formatTime12 } from "@/lib/hours";
import { translate } from "@/lib/i18n/t";

export default function TimingsList({
    hours,
    timezone,
    lang,
}: {
    hours: Hours;
    timezone: string;
    lang: Lang;
}) {
    let today: DayKey = "mon";
    try {
        today = new Intl.DateTimeFormat("en-US", { timeZone: timezone, weekday: "short" })
            .format(new Date())
            .toLowerCase()
            .slice(0, 3) as DayKey;
    } catch {
        /* keep default */
    }

    return (
        <ul className="divide-y divide-stone-200">
            {DAY_ORDER.map((d) => {
                const h = hours?.[d];
                const slots = h && !h.closed ? h.slots : [];
                const closed = slots.length === 0;
                const isToday = d === today;
                return (
                    <li
                        key={d}
                        aria-current={isToday ? "date" : undefined}
                        className={`flex items-center justify-between gap-3 py-2.5 ${isToday ? "font-bold text-primary" : ""
                            }`}
                    >
                        <span>{translate(lang, d)}</span>
                        {closed ? (
                            <span className="text-stone-600">{translate(lang, "day_closed")}</span>
                        ) : (
                            <span dir="ltr">
                                {slots.map((s) => `${formatTime12(s.from)} – ${formatTime12(s.to)}`).join(", ")}
                            </span>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}