"use client";
import Toggle from "@/components/ui/Toggle";
import { DAY_ORDER } from "@/lib/hours";
import type { DayHours, DayKey, Hours } from "@/types/db";

const NAMES: Record<DayKey, string> = {
    mon: "Monday",
    tue: "Tuesday",
    wed: "Wednesday",
    thu: "Thursday",
    fri: "Friday",
    sat: "Saturday",
    sun: "Sunday",
};

export default function HoursEditor({
    value,
    onChange,
}: {
    value: Hours;
    onChange: (h: Hours) => void;
}) {
    const get = (d: DayKey): DayHours => value[d] ?? { closed: true, slots: [] };
    const setDay = (d: DayKey, next: DayHours) => onChange({ ...value, [d]: next });

    function setClosed(d: DayKey, closed: boolean) {
        const cur = get(d);
        if (closed) setDay(d, { ...cur, closed: true });
        else
            setDay(d, {
                closed: false,
                slots: cur.slots.length ? cur.slots : [{ from: "09:00", to: "23:00" }],
            });
    }

    function setSlot(d: DayKey, i: number, key: "from" | "to", v: string) {
        const cur = get(d);
        setDay(d, { ...cur, slots: cur.slots.map((s, idx) => (idx === i ? { ...s, [key]: v } : s)) });
    }

    function addSlot(d: DayKey) {
        const cur = get(d);
        if (cur.slots.length >= 3) return;
        setDay(d, { ...cur, slots: [...cur.slots, { from: "18:00", to: "23:00" }] });
    }

    function removeSlot(d: DayKey, i: number) {
        const cur = get(d);
        setDay(d, { ...cur, slots: cur.slots.filter((_, idx) => idx !== i) });
    }

    function copyToAll(d: DayKey) {
        if (!window.confirm(`Copy ${NAMES[d]}'s timings to all days?`)) return;
        const src = get(d);
        const next: Hours = {};
        DAY_ORDER.forEach((k) => {
            next[k] = { closed: src.closed, slots: src.slots.map((s) => ({ ...s })) };
        });
        onChange(next);
    }

    return (
        <div className="space-y-3">
            <p className="text-sm text-stone-600">
                If the closing time is earlier than the opening time, it means after midnight (for example
                6:00 PM to 2:00 AM).
            </p>
            <ul className="space-y-3">
                {DAY_ORDER.map((d) => {
                    const h = get(d);
                    return (
                        <li key={d} className="rounded-xl border border-stone-200 bg-white p-3">
                            <div className="flex items-center justify-between gap-3">
                                <span className="font-bold">{NAMES[d]}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold">{h.closed ? "Closed" : "Open"}</span>
                                    <Toggle
                                        checked={!h.closed}
                                        onChange={(open) => setClosed(d, !open)}
                                        label={`${NAMES[d]} open`}
                                    />
                                </div>
                            </div>

                            {!h.closed && (
                                <div className="mt-3 space-y-2">
                                    {h.slots.map((s, i) => (
                                        <div key={i} className="flex items-end gap-2">
                                            <div className="min-w-0 flex-1">
                                                <label className="text-xs font-semibold text-stone-600" htmlFor={`${d}-f-${i}`}>
                                                    Opens
                                                </label>
                                                <input
                                                    id={`${d}-f-${i}`}
                                                    type="time"
                                                    value={s.from}
                                                    onChange={(e) => setSlot(d, i, "from", e.target.value)}
                                                    className="input"
                                                />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <label className="text-xs font-semibold text-stone-600" htmlFor={`${d}-t-${i}`}>
                                                    Closes
                                                </label>
                                                <input
                                                    id={`${d}-t-${i}`}
                                                    type="time"
                                                    value={s.to}
                                                    onChange={(e) => setSlot(d, i, "to", e.target.value)}
                                                    className="input"
                                                />
                                            </div>
                                            {h.slots.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeSlot(d, i)}
                                                    aria-label={`Remove timing ${i + 1} on ${NAMES[d]}`}
                                                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-300 text-red-700"
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {h.slots.length < 3 && (
                                            <button
                                                type="button"
                                                onClick={() => addSlot(d)}
                                                className="min-h-[44px] rounded-xl border border-stone-300 px-4 text-sm font-semibold"
                                            >
                                                + Add another timing
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => copyToAll(d)}
                                            className="min-h-[44px] rounded-xl px-2 text-sm font-semibold text-primary"
                                        >
                                            Copy to all days
                                        </button>
                                    </div>
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}