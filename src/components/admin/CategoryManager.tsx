"use client";
import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Toggle from "@/components/ui/Toggle";
import type { Category } from "@/types/db";

function Row({
    cat,
    index,
    total,
    count,
    busy,
    onMove,
    onToggle,
    onSave,
    onDelete,
}: {
    cat: Category;
    index: number;
    total: number;
    count: number;
    busy: boolean;
    onMove: (dir: -1 | 1) => void;
    onToggle: (v: boolean) => void;
    onSave: (en: string, ur: string) => Promise<boolean>;
    onDelete: () => void;
}) {
    const [editing, setEditing] = useState(false);
    const [en, setEn] = useState(cat.name_en);
    const [ur, setUr] = useState(cat.name_ur ?? "");
    const [err, setErr] = useState("");

    async function save() {
        if (!en.trim()) {
            setErr("Enter the category name.");
            return;
        }
        setErr("");
        if (await onSave(en, ur)) setEditing(false);
    }

    return (
        <li className="card p-3">
            {editing ? (
                <div className="space-y-2">
                    <input
                        value={en}
                        onChange={(e) => setEn(e.target.value)}
                        className="input"
                        aria-label="Category name (English)"
                        maxLength={40}
                    />
                    <input
                        value={ur}
                        onChange={(e) => setUr(e.target.value)}
                        className="input"
                        dir="rtl"
                        lang="ur"
                        aria-label="Category name (Urdu)"
                        placeholder="اردو نام"
                        maxLength={40}
                    />
                    {err && <p className="text-sm text-red-700">{err}</p>}
                    <div className="flex gap-2">
                        <button onClick={() => setEditing(false)} className="btn btn-outline flex-1 !min-h-[48px]">
                            Cancel
                        </button>
                        <button onClick={save} disabled={busy} className="btn btn-primary flex-1 !min-h-[48px]">
                            Save
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="truncate font-bold">{cat.name_en}</p>
                            {cat.name_ur && (
                                <p dir="rtl" lang="ur" className="truncate text-sm text-stone-600">
                                    {cat.name_ur}
                                </p>
                            )}
                            <p className="text-sm text-stone-600">
                                {count} {count === 1 ? "item" : "items"}
                                {!cat.is_active && " · Hidden on website"}
                            </p>
                        </div>
                        <Toggle checked={cat.is_active} onChange={onToggle} label={`Show ${cat.name_en} on website`} disabled={busy} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => onMove(-1)}
                            disabled={busy || index === 0}
                            aria-label={`Move ${cat.name_en} up`}
                            className="btn btn-outline !min-h-[44px] !px-4"
                        >
                            ↑
                        </button>
                        <button
                            onClick={() => onMove(1)}
                            disabled={busy || index === total - 1}
                            aria-label={`Move ${cat.name_en} down`}
                            className="btn btn-outline !min-h-[44px] !px-4"
                        >
                            ↓
                        </button>
                        <button onClick={() => setEditing(true)} className="btn btn-outline !min-h-[44px] text-sm">
                            Rename
                        </button>
                        <button
                            onClick={onDelete}
                            disabled={busy}
                            className="btn !min-h-[44px] border-2 border-red-600 bg-white text-sm text-red-700 hover:bg-red-50"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            )}
        </li>
    );
}

export default function CategoryManager({
    eateryId,
    categories,
    counts,
    onChanged,
}: {
    eateryId: string;
    categories: Category[];
    counts: Record<string, number>;
    onChanged: (message: string) => void;
}) {
    const supabase = useMemo(() => createClient(), []);
    const [newEn, setNewEn] = useState("");
    const [newUr, setNewUr] = useState("");
    const [addError, setAddError] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function add(e: React.FormEvent) {
        e.preventDefault();
        if (busy) return;
        if (!newEn.trim()) {
            setAddError("Enter the category name.");
            return;
        }
        setAddError("");
        setBusy(true);
        const { error: err } = await supabase.from("categories").insert({
            eatery_id: eateryId,
            name_en: newEn.trim(),
            name_ur: newUr.trim() || null,
            sort_order: categories.length + 1,
        });
        setBusy(false);
        if (err) {
            setAddError("Could not add the category. Try again.");
            return;
        }
        setNewEn("");
        setNewUr("");
        onChanged("Category added.");
    }

    async function update(id: string, patch: Partial<Category>, message: string): Promise<boolean> {
        setBusy(true);
        setError("");
        const { error: err } = await supabase.from("categories").update(patch).eq("id", id);
        setBusy(false);
        if (err) {
            setError("Could not save. Check your internet and try again.");
            return false;
        }
        onChanged(message);
        return true;
    }

    async function move(index: number, dir: -1 | 1) {
        const target = index + dir;
        if (target < 0 || target >= categories.length) return;
        const order = [...categories];
        [order[index], order[target]] = [order[target], order[index]];

        setBusy(true);
        setError("");
        const results = await Promise.all(
            order.map((c, i) =>
                c.sort_order === i + 1
                    ? Promise.resolve({ error: null })
                    : supabase.from("categories").update({ sort_order: i + 1 }).eq("id", c.id)
            )
        );
        setBusy(false);
        if (results.some((r) => r.error)) {
            setError("Could not change the order. Try again.");
            return;
        }
        onChanged("Order changed.");
    }

    async function remove(c: Category) {
        const n = counts[c.id] ?? 0;
        const warn = n
            ? `Delete "${c.name_en}"? Its ${n} items will stay but have no category.`
            : `Delete "${c.name_en}"?`;
        if (!window.confirm(warn)) return;
        setBusy(true);
        setError("");
        const { error: err } = await supabase.from("categories").delete().eq("id", c.id);
        setBusy(false);
        if (err) {
            setError("Could not delete the category. Try again.");
            return;
        }
        onChanged("Category deleted.");
    }

    return (
        <div className="space-y-4">
            <form onSubmit={add} noValidate className="card space-y-3 p-4">
                <h2 className="text-lg font-bold">Add category</h2>
                <div>
                    <label htmlFor="c-en" className="label">
                        Name (English)
                    </label>
                    <input
                        id="c-en"
                        value={newEn}
                        onChange={(e) => setNewEn(e.target.value)}
                        className="input"
                        maxLength={40}
                        placeholder="e.g. Desserts"
                    />
                </div>
                <div>
                    <label htmlFor="c-ur" className="label">
                        Name (Urdu)
                    </label>
                    <input
                        id="c-ur"
                        value={newUr}
                        onChange={(e) => setNewUr(e.target.value)}
                        className="input"
                        dir="rtl"
                        lang="ur"
                        maxLength={40}
                    />
                </div>
                {addError && <p className="text-sm font-medium text-red-700">{addError}</p>}
                <button type="submit" disabled={busy} className="btn btn-primary w-full">
                    Add category
                </button>
            </form>

            {error && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
                    {error}
                </p>
            )}

            {categories.length === 0 ? (
                <div className="card p-8 text-center text-stone-600">No categories yet.</div>
            ) : (
                <>
                    <p className="text-sm text-stone-600">
                        Hidden categories (switch off) and their items do not show on the website.
                    </p>
                    <ul className="space-y-3">
                        {categories.map((c, i) => (
                            <Row
                                key={c.id}
                                cat={c}
                                index={i}
                                total={categories.length}
                                count={counts[c.id] ?? 0}
                                busy={busy}
                                onMove={(d) => move(i, d)}
                                onToggle={(v) => update(c.id, { is_active: v }, v ? "Category shown." : "Category hidden.")}
                                onSave={(en, ur) =>
                                    update(c.id, { name_en: en.trim(), name_ur: ur.trim() || null }, "Category saved.")
                                }
                                onDelete={() => remove(c)}
                            />
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
}