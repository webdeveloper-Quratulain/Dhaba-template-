"use client";
import { useEffect, useState } from "react";
import { formatTime12, getOpenStatus, type OpenStatus } from "@/lib/hours";
import { useLang } from "@/lib/i18n/LangProvider";
import type { Hours } from "@/types/db";

export default function OpenBadge({
    hours,
    timezone,
    className = "",
}: {
    hours: Hours;
    timezone: string;
    className?: string;
}) {
    const { t } = useLang();
    const [status, setStatus] = useState<OpenStatus | null>(null);

    // Computed in the browser so it is always correct and updates every minute
    useEffect(() => {
        const update = () => setStatus(getOpenStatus(hours, timezone));
        update();
        const id = setInterval(update, 60_000);
        return () => clearInterval(id);
    }, [hours, timezone]);

    if (!status) {
        return <span className={`inline-block h-8 w-40 animate-pulse rounded-full bg-white/30 ${className}`} />;
    }

    let detail = "";
    if (status.isOpen && status.closesAt) {
        detail = t("closes_at", { time: formatTime12(status.closesAt) });
    } else if (status.next) {
        detail = status.next.isToday
            ? t("opens_at", { time: formatTime12(status.next.time) })
            : t("opens_day_at", { day: t(status.next.day), time: formatTime12(status.next.time) });
    }

    const tone = status.isOpen ? "bg-green-100 text-green-900" : "bg-red-100 text-red-900";
    const dot = status.isOpen ? "bg-green-600" : "bg-red-600";

    return (
        <span
            role="status"
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${tone} ${className}`}
        >
            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${dot}`} />
            <span>{status.isOpen ? t("open_now") : t("closed_now")}</span>
            {detail && <span className="font-normal opacity-90">· {detail}</span>}
        </span>
    );
}