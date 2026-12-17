"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n/LangProvider";
import type { TKey } from "@/lib/i18n/dictionary";
import { formatPrice } from "@/lib/format";
import type { OrderStatus } from "@/types/db";

interface Props {
    id: string;
    orderNo: number;
    initialStatus: OrderStatus;
    waUrl: string;
    currency: string;
    lines: { name: string; qty: number; price: number; note: string | null }[];
    subtotal: number;
    deliveryFee: number;
    total: number;
}

const STEPS: { key: OrderStatus; label: TKey }[] = [
    { key: "new", label: "status_new" },
    { key: "preparing", label: "status_preparing" },
    { key: "ready", label: "status_ready" },
    { key: "completed", label: "status_completed" },
];

export default function OrderTracker(p: Props) {
    const { t } = useLang();
    const [status, setStatus] = useState<OrderStatus>(p.initialStatus);

    useEffect(() => {
        if (status === "completed" || status === "cancelled") return;
        let stop = false;
        const tick = async () => {
            try {
                const r = await fetch(`/api/orders/${p.id}`, { cache: "no-store" });
                if (!r.ok) return;
                const d = await r.json();
                if (!stop && d.status) setStatus(d.status as OrderStatus);
            } catch {
                /* offline: try again next time */
            }
        };
        const iv = setInterval(tick, 10_000);
        return () => {
            stop = true;
            clearInterval(iv);
        };
    }, [p.id, status]);

    const idx = STEPS.findIndex((s) => s.key === status);

    return (
        <div className="space-y-6 px-4 pb-32 pt-6 md:pb-10">
            <div className="text-center">
                <div className="mb-2 text-5xl" aria-hidden>
                    {status === "cancelled" ? "❌" : "✅"}
                </div>
                <h1 className="text-2xl font-bold">{t("order_placed")}</h1>
                <p className="mt-1 text-lg font-semibold text-primary">{t("order_no", { n: p.orderNo })}</p>
            </div>

            <section aria-labelledby="st-h" className="card p-4">
                <h2 id="st-h" className="mb-3 font-bold">
                    {t("order_status")}
                </h2>
                {status === "cancelled" ? (
                    <p className="rounded-xl bg-red-50 p-3 font-semibold text-red-800" role="status">
                        {t("status_cancelled")}
                    </p>
                ) : (
                    <ol className="space-y-3" role="status" aria-live="polite">
                        {STEPS.map((s, i) => {
                            const done = i <= idx;
                            return (
                                <li
                                    key={s.key}
                                    aria-current={i === idx ? "step" : undefined}
                                    className={`flex items-center gap-3 ${done ? "font-semibold text-ink" : "text-stone-500"}`}
                                >
                                    <span
                                        aria-hidden
                                        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-primary text-white" : "bg-stone-200 text-stone-600"
                                            }`}
                                    >
                                        {done ? "✓" : i + 1}
                                    </span>
                                    {t(s.label)}
                                </li>
                            );
                        })}
                    </ol>
                )}
            </section>

            <section className="card space-y-2 p-4">
                <ul className="space-y-1">
                    {p.lines.map((l, i) => (
                        <li key={i} className="flex justify-between gap-3">
                            <span>
                                {l.qty} × {l.name}
                                {l.note && <span className="block text-sm text-stone-600">{l.note}</span>}
                            </span>
                            <span className="shrink-0">{formatPrice(l.price * l.qty, p.currency)}</span>
                        </li>
                    ))}
                </ul>
                {p.deliveryFee > 0 && (
                    <div className="flex justify-between border-t border-stone-200 pt-2">
                        <span>{t("delivery_fee")}</span>
                        <span>{formatPrice(p.deliveryFee, p.currency)}</span>
                    </div>
                )}
                <div className="flex justify-between border-t border-stone-200 pt-2 text-lg font-extrabold">
                    <span>{t("total")}</span>
                    <span className="text-primary">{formatPrice(p.total, p.currency)}</span>
                </div>
            </section>

            <div className="flex flex-col gap-3">
                {p.waUrl && (
                    <a
                        href={p.waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn bg-green-700 text-white hover:bg-green-800"
                    >
                        {t("place_order")}
                    </a>
                )}
                <Link href="/menu" className="btn btn-outline">
                    {t("view_menu")}
                </Link>
            </div>
        </div>
    );
}