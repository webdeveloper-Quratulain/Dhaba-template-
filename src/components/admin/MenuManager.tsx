"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";
import Toggle from "@/components/ui/Toggle";
import ItemForm from "./ItemForm";
import CategoryManager from "./CategoryManager";
import type { Category, MenuItem } from "@/types/db";

type Tab = "items" | "categories";

export default function MenuManager({
    eateryId,
    currency,
}: {
    eateryId: string;
    currency: string;
}) {
    const supabase = useMemo(() => createClient(), []);
    const [categories, setCategories] = useState<Category[] | null>(null);
    const [items, setItems] = useState<MenuItem[] | null>(null);
    const [error, setError] = useState("");
    const [tab, setTab] = useState<Tab>("items");
    const [catFilter, setCatFilter] = useState("all");
    const [q, setQ] = useState("");
    const [editing, setEditing] = useState<MenuItem | "new" | null>(null);
    const [msg, setMsg] = useState("");
    const [msgIsError, setMsgIsError] = useState(false);
    const [busyId, setBusyId] = useState<string | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const flash = useCallback((text: string, isError = false) => {
        setMsg(text);
        setMsgIsError(isError);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setMsg(""), 3500);
    }, []);

    useEffect(() => {
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    const load = useCallback(async () => {
        const [c, i] = await Promise.all([
            supabase.from("categories").select("*").eq("eatery_id", eateryId).order("sort_order"),
            supabase.from("menu_items").select("*").eq("eatery_id", eateryId).order("sort_order"),
        ]);
        if (c.error || i.error) {
            setError((c.error ?? i.error)?.message ?? "Unknown error");
            return;
        }
        setError("");
        setCategories((c.data as Category[]) ?? []);
        setItems((i.data as MenuItem[]) ?? []);
    }, [supabase, eateryId]);

    useEffect(() => {
        load();
    }, [load]);

    const catName = useMemo(() => {
        const m = new Map<string, string>();
        (categories ?? []).forEach((c) => m.set(c.id, c.name_en));
        return m;
    }, [categories]);

    const counts = useMemo(() => {
        const m: Record<string, number> = {};
        (items ?? []).forEach((i) => {
            if (i.category_id) m[i.category_id] = (m[i.category_id] ?? 0) + 1;
        });
        return m;
    }, [items]);

    const visible = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return (items ?? []).filter((i) => {
            if (catFilter === "none" && i.category_id) return false;
            if (catFilter !== "all" && catFilter !== "none" && i.category_id !== catFilter) return false;
            if (!needle) return true;
            return i.name_en.toLowerCase().includes(needle) || (i.name_ur ?? "").includes(needle);
        });
    }, [items, catFilter, q]);

    const specialCount = (items ?? []).filter((i) => i.is_special_today).length;
    const nextSort = Math.max(0, ...(items ?? []).map((i) => i.sort_order)) + 1;

    async function toggleAvailable(item: MenuItem, value: boolean) {
        setBusyId(item.id);
        setItems((cur) => cur?.map((i) => (i.id === item.id ? { ...i, is_available: value } : i)) ?? cur);
        const { error: err } = await supabase
            .from("menu_items")
            .update({ is_available: value })
            .eq("id", item.id);
        setBusyId(null);
        if (err) {
            setItems((cur) => cur?.map((i) => (i.id === item.id ? { ...i, is_available: !value } : i)) ?? cur);
            flash("Could not update. Check your internet.", true);
            return;
        }
        flash(value ? `${item.name_en} is available.` : `${item.name_en} marked sold out.`);
    }

    async function remove(item: MenuItem) {
        if (!window.confirm(`Delete "${item.name_en}"? This cannot be undone.`)) return;
        setBusyId(item.id);
        const { error: err } = await supabase.from("menu_items").delete().eq("id", item.id);
        setBusyId(null);
        if (err) {
            flash("Could not delete. Try again.", true);
            return;
        }
        flash("Item deleted.");
        load();
    }

    async function clearSpecials() {
        if (!window.confirm("Remove today's special from all items?")) return;
        const { error: err } = await supabase
            .from("menu_items")
            .update({ is_special_today: false, special_price: null })
            .eq("eatery_id", eateryId)
            .eq("is_special_today", true);
        if (err) {
            flash("Could not clear specials. Try again.", true);
            return;
        }
        flash("Today's special cleared.");
        load();
    }

    if (error && !items) {
        return (
            <div role="alert" className="card space-y-3 border-red-300 bg-red-50 p-5 text-red-900">
                <p className="font-bold">Could not load the menu.</p>
                <p className="text-sm">{error}</p>
                <button onClick={load} className="btn btn-primary">
                    Try again
                </button>
            </div>
        );
    }

    if (!items || !categories) {
        return (
            <div className="space-y-3" role="status" aria-busy="true">
                <div className="h-12 animate-pulse rounded-xl bg-stone-200" />
                <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
                <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
                <span className="sr-only">Loading…</span>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">Menu</h1>
                {tab === "items" && (
                    <button onClick={() => setEditing("new")} className="btn btn-primary">
                        + Add item
                    </button>
                )}
            </div>

            <div className="flex gap-2" role="group" aria-label="Menu sections">
                {(["items", "categories"] as Tab[]).map((k) => (
                    <button
                        key={k}
                        onClick={() => setTab(k)}
                        aria-pressed={tab === k}
                        className={`min-h-[48px] flex-1 rounded-xl border-2 px-2 text-sm font-bold ${tab === k
                                ? "border-primary bg-primary text-white"
                                : "border-stone-300 bg-white text-stone-800"
                            }`}
                    >
                        {k === "items" ? `Items (${items.length})` : `Categories (${categories.length})`}
                    </button>
                ))}
            </div>

            {msg && (
                <p
                    role="status"
                    className={`rounded-xl p-3 font-semibold ${msgIsError ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"
                        }`}
                >
                    {msg}
                </p>
            )}

            {tab === "categories" ? (
                <CategoryManager
                    eateryId={eateryId}
                    categories={categories}
                    counts={counts}
                    onChanged={(m) => {
                        flash(m);
                        load();
                    }}
                />
            ) : (
                <>
                    <div>
                        <label htmlFor="m-search" className="sr-only">
                            Search items
                        </label>
                        <input
                            id="m-search"
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search items…"
                            className="input"
                            autoComplete="off"
                        />
                    </div>

                    <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1">
                        {[
                            { id: "all", name: "All" },
                            ...categories.map((c) => ({ id: c.id, name: c.name_en })),
                            { id: "none", name: "No category" },
                        ].map((c) => (
                            <button
                                key={c.id}
                                onClick={() => setCatFilter(c.id)}
                                aria-pressed={catFilter === c.id}
                                className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-semibold ${catFilter === c.id
                                        ? "border-primary bg-primary text-white"
                                        : "border-stone-300 bg-white text-stone-800"
                                    }`}
                            >
                                {c.name}
                            </button>
                        ))}
                    </div>

                    {specialCount > 0 && (
                        <button onClick={clearSpecials} className="min-h-[44px] text-sm font-semibold text-red-700 underline">
                            Clear today&apos;s special ({specialCount})
                        </button>
                    )}

                    {items.length === 0 ? (
                        <div className="card p-10 text-center text-stone-600">
                            <div className="mb-2 text-5xl" aria-hidden>
                                🍽️
                            </div>
                            No items yet. Tap &quot;+ Add item&quot; to start.
                        </div>
                    ) : visible.length === 0 ? (
                        <div className="card p-8 text-center text-stone-600">No items found.</div>
                    ) : (
                        <ul className="space-y-3">
                            {visible.map((i) => {
                                const onSpecial = i.is_special_today && i.special_price != null;
                                return (
                                    <li key={i.id} className="card p-3">
                                        <div className="flex gap-3">
                                            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-100 text-3xl">
                                                {i.image_url ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img
                                                        src={i.image_url}
                                                        alt=""
                                                        loading="lazy"
                                                        className={`h-full w-full object-cover ${i.is_available ? "" : "grayscale"}`}
                                                    />
                                                ) : (
                                                    <span aria-hidden>🍽️</span>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-bold leading-snug">{i.name_en}</p>
                                                {i.name_ur && (
                                                    <p dir="rtl" lang="ur" className="truncate text-sm text-stone-600">
                                                        {i.name_ur}
                                                    </p>
                                                )}
                                                <p className="text-sm text-stone-600">
                                                    {i.category_id ? catName.get(i.category_id) : "No category"}
                                                </p>
                                                <p className="font-bold text-primary">
                                                    {onSpecial ? (
                                                        <>
                                                            {formatPrice(i.special_price as number, currency)}{" "}
                                                            <span className="text-sm font-normal text-stone-500 line-through">
                                                                {formatPrice(i.price, currency)}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        formatPrice(i.price, currency)
                                                    )}
                                                </p>
                                                <div className="mt-1 flex flex-wrap gap-1">
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${i.is_veg ? "bg-green-100 text-green-900" : "bg-red-100 text-red-900"
                                                            }`}
                                                    >
                                                        {i.is_veg ? "Veg" : "Non-veg"}
                                                    </span>
                                                    {i.is_popular && (
                                                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                                                            Popular
                                                        </span>
                                                    )}
                                                    {i.is_special_today && (
                                                        <span className="rounded-full bg-stone-900 px-2 py-0.5 text-xs font-bold text-white">
                                                            Special
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-stone-200 pt-3">
                                            <div className="flex items-center gap-2">
                                                <Toggle
                                                    checked={i.is_available}
                                                    onChange={(v) => toggleAvailable(i, v)}
                                                    label={`${i.name_en} available`}
                                                    disabled={busyId === i.id}
                                                />
                                                <span className="text-sm font-semibold">
                                                    {i.is_available ? "Available" : "Sold out"}
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => setEditing(i)} className="btn btn-outline !min-h-[44px] text-sm">
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => remove(i)}
                                                    disabled={busyId === i.id}
                                                    aria-label={`Delete ${i.name_en}`}
                                                    className="btn !min-h-[44px] border-2 border-red-600 bg-white text-sm text-red-700 hover:bg-red-50"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </>
            )}

            {editing && (
                <ItemForm
                    eateryId={eateryId}
                    categories={categories}
                    item={editing === "new" ? null : editing}
                    defaultCategoryId={catFilter !== "all" && catFilter !== "none" ? catFilter : ""}
                    nextSort={nextSort}
                    onClose={() => setEditing(null)}
                    onSaved={(m) => {
                        setEditing(null);
                        flash(m);
                        load();
                    }}
                />
            )}
        </div>
    );
}