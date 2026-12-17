"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MenuItemCard from "./MenuItemCard";
import { useLang } from "@/lib/i18n/LangProvider";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { IconCart } from "@/components/ui/Icons";
import type { Category, MenuItem } from "@/types/db";

type Diet = "all" | "veg" | "nonveg";

export default function MenuClient({
    categories,
    items,
    currency,
    table,
}: {
    categories: Category[];
    items: MenuItem[];
    currency: string;
    table: string;
}) {
    const { t, pick } = useLang();
    const cart = useCart();
    const { setTableNo } = cart;
    const [q, setQ] = useState("");
    const [diet, setDiet] = useState<Diet>("all");
    const [activeCat, setActiveCat] = useState("");

    // QR code link /menu?table=5 remembers the table for checkout
    useEffect(() => {
        if (table) setTableNo(table);
    }, [table, setTableNo]);

    const needle = q.trim().toLowerCase();
    const filtered = items.filter((i) => {
        if (diet === "veg" && !i.is_veg) return false;
        if (diet === "nonveg" && i.is_veg) return false;
        if (!needle) return true;
        return [i.name_en, i.name_ur, i.description_en, i.description_ur].some((s) =>
            s?.toLowerCase().includes(needle)
        );
    });

    const groups = categories
        .map((c) => ({ c, list: filtered.filter((i) => i.category_id === c.id) }))
        .filter((g) => g.list.length > 0);
    const loose = filtered.filter((i) => !i.category_id);

    // Highlight the category tab that is on screen
    const groupKey = useMemo(() => groups.map((g) => g.c.id).join(","), [groups]);
    useEffect(() => {
        const ids = groupKey ? groupKey.split(",") : [];
        if (ids.length === 0 || typeof IntersectionObserver === "undefined") return;
        setActiveCat((cur) => (ids.includes(cur) ? cur : ids[0]));
        const obs = new IntersectionObserver(
            (entries) => {
                for (const e of entries) {
                    if (e.isIntersecting) setActiveCat(e.target.id.replace("cat-", ""));
                }
            },
            { rootMargin: "-130px 0px -65% 0px" }
        );
        ids.forEach((id) => {
            const el = document.getElementById(`cat-${id}`);
            if (el) obs.observe(el);
        });
        return () => obs.disconnect();
    }, [groupKey]);

    const shownTable = table || cart.tableNo;
    const diets: { key: Diet; label: string }[] = [
        { key: "all", label: t("all") },
        { key: "veg", label: t("veg") },
        { key: "nonveg", label: t("non_veg") },
    ];

    return (
        <div className="pb-44">
            {/* GREEN TOP BLOCK */}
            <div className="bg-brand px-4 pb-4 pt-4 text-cream md:mt-4 md:rounded-3xl">
                <div className="flex items-center justify-between gap-3">
                    <h1 className="text-3xl font-bold">{t("menu")}</h1>
                    {shownTable && (
                        <span className="rounded-full bg-accent px-4 py-1.5 text-sm font-bold text-ink">
                            🪑 {t("table_label", { n: shownTable })}
                        </span>
                    )}
                </div>

                <div className="mt-3">
                    <label htmlFor="menu-search" className="sr-only">
                        {t("search")}
                    </label>
                    <input
                        id="menu-search"
                        type="search"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder={t("search")}
                        className="input !rounded-full !border-0 px-5 text-ink"
                        autoComplete="off"
                    />
                </div>

                <div className="mt-3 flex gap-2" role="group" aria-label={t("veg")}>
                    {diets.map((d) => (
                        <button
                            key={d.key}
                            onClick={() => setDiet(d.key)}
                            aria-pressed={diet === d.key}
                            className={`min-h-[44px] rounded-full px-5 text-sm font-bold ${diet === d.key
                                ? "bg-accent text-ink"
                                : "border border-white/30 bg-white/10 text-cream"
                                }`}
                        >
                            {d.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="px-4">
                {/* CATEGORY TABS */}
                {groups.length > 0 && (
                    <nav
                        aria-label={t("menu")}
                        className="no-scrollbar sticky top-[61px] z-20 -mx-4 flex gap-1 overflow-x-auto border-b border-amber-900/10 bg-cream px-4"
                    >
                        {groups.map(({ c }) => {
                            const active = activeCat === c.id;
                            return (
                                <a
                                    key={c.id}
                                    href={`#cat-${c.id}`}
                                    onClick={() => setActiveCat(c.id)}
                                    aria-current={active ? "true" : undefined}
                                    className={`flex min-h-[50px] shrink-0 items-center border-b-4 px-4 text-base font-semibold ${active ? "border-primary text-primary" : "border-transparent text-stone-700"
                                        }`}
                                >
                                    {pick(c.name_en, c.name_ur)}
                                </a>
                            );
                        })}
                    </nav>
                )}

                {/* ITEMS */}
                {items.length === 0 ? (
                    <div className="card mt-6 p-8 text-center text-stone-600">
                        <div className="mb-2 text-4xl" aria-hidden>
                            🍽️
                        </div>
                        {t("no_items")}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="card mt-6 p-8 text-center text-stone-600">
                        <div className="mb-2 text-4xl" aria-hidden>
                            🔍
                        </div>
                        {t("no_results")}
                    </div>
                ) : (
                    <div className="mt-4 space-y-8">
                        {groups.map(({ c, list }) => (
                            <section
                                key={c.id}
                                id={`cat-${c.id}`}
                                className="scroll-mt-32"
                                aria-labelledby={`h-${c.id}`}
                            >
                                <h2 id={`h-${c.id}`} className="mb-3 text-2xl font-bold">
                                    {pick(c.name_en, c.name_ur)}
                                </h2>
                                <div className="grid gap-3 md:grid-cols-2">
                                    {list.map((i) => (
                                        <MenuItemCard key={i.id} item={i} currency={currency} />
                                    ))}
                                </div>
                            </section>
                        ))}
                        {loose.length > 0 && (
                            <div className="grid gap-3 md:grid-cols-2">
                                {loose.map((i) => (
                                    <MenuItemCard key={i.id} item={i} currency={currency} />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* CART PILL */}
            {cart.hydrated && cart.count > 0 && (
                <Link
                    href="/checkout"
                    className="fixed inset-x-4 bottom-[78px] z-30 mx-auto flex min-h-[58px] max-w-xl items-center justify-between rounded-2xl bg-primary px-5 text-white shadow-lg active:scale-[0.98] md:bottom-6"
                >
                    <span className="flex items-center gap-2 font-bold">
                        <IconCart className="h-6 w-6" />
                        {t("view_cart")} · {t("items_count", { n: cart.count })}
                    </span>
                    <span className="flex items-center gap-2 font-extrabold">
                        {formatPrice(cart.subtotal, currency)}
                        <span aria-hidden className="rtl:rotate-180">
                            ›
                        </span>
                    </span>
                </Link>
            )}
        </div>
    );
}