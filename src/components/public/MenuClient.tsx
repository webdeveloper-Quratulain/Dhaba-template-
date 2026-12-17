"use client";
import { useEffect, useState } from "react";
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

    const shownTable = table || cart.tableNo;
    const diets: { key: Diet; label: string }[] = [
        { key: "all", label: t("all") },
        { key: "veg", label: t("veg") },
        { key: "nonveg", label: t("non_veg") },
    ];

    return (
        <div className="px-4 pb-40 pt-4">
            {shownTable && (
                <p className="mb-3 inline-block rounded-full bg-accent/30 px-4 py-1.5 text-sm font-bold">
                    🪑 {t("table_label", { n: shownTable })}
                </p>
            )}

            <div className="space-y-3">
                <div>
                    <label htmlFor="menu-search" className="sr-only">
                        {t("search")}
                    </label>
                    <input
                        id="menu-search"
                        type="search"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder={t("search")}
                        className="input"
                        autoComplete="off"
                    />
                </div>
                <div className="flex gap-2" role="group" aria-label={t("veg")}>
                    {diets.map((d) => (
                        <button
                            key={d.key}
                            onClick={() => setDiet(d.key)}
                            aria-pressed={diet === d.key}
                            className={`min-h-[44px] rounded-full border px-5 text-sm font-semibold ${diet === d.key
                                    ? "border-primary bg-primary text-white"
                                    : "border-stone-300 bg-white text-stone-800"
                                }`}
                        >
                            {d.label}
                        </button>
                    ))}
                </div>
            </div>

            {groups.length > 0 && (
                <nav
                    aria-label={t("menu")}
                    className="sticky top-[61px] z-20 -mx-4 mt-3 flex gap-2 overflow-x-auto bg-cream/95 px-4 py-2 backdrop-blur"
                >
                    {groups.map(({ c }) => (
                        <a
                            key={c.id}
                            href={`#cat-${c.id}`}
                            className="flex min-h-[44px] shrink-0 items-center rounded-full border border-stone-300 bg-white px-5 text-sm font-semibold hover:border-primary hover:text-primary"
                        >
                            {pick(c.name_en, c.name_ur)}
                        </a>
                    ))}
                </nav>
            )}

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
                        <section key={c.id} id={`cat-${c.id}`} className="scroll-mt-32" aria-labelledby={`h-${c.id}`}>
                            <h2 id={`h-${c.id}`} className="mb-3 text-xl font-bold">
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

            {cart.hydrated && cart.count > 0 && (
                <Link
                    href="/checkout"
                    className="fixed inset-x-4 bottom-[72px] z-30 mx-auto flex min-h-[56px] max-w-xl items-center justify-between rounded-2xl bg-primary px-5 text-white shadow-lg md:bottom-6"
                >
                    <span className="flex items-center gap-2 font-bold">
                        <IconCart className="h-6 w-6" />
                        {t("view_cart")} · {t("items_count", { n: cart.count })}
                    </span>
                    <span className="font-extrabold">{formatPrice(cart.subtotal, currency)}</span>
                </Link>
            )}
        </div>
    );
}