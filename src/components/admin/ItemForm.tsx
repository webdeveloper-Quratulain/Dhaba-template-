"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import ImageUploader from "./ImageUploader";
import Toggle from "@/components/ui/Toggle";
import type { Category, MenuItem } from "@/types/db";

export default function ItemForm({
    eateryId,
    categories,
    item,
    defaultCategoryId,
    nextSort,
    onClose,
    onSaved,
}: {
    eateryId: string;
    categories: Category[];
    item: MenuItem | null;
    defaultCategoryId: string;
    nextSort: number;
    onClose: () => void;
    onSaved: (message: string) => void;
}) {
    const supabase = useMemo(() => createClient(), []);
    const [nameEn, setNameEn] = useState(item?.name_en ?? "");
    const [nameUr, setNameUr] = useState(item?.name_ur ?? "");
    const [descEn, setDescEn] = useState(item?.description_en ?? "");
    const [descUr, setDescUr] = useState(item?.description_ur ?? "");
    const [price, setPrice] = useState(item ? String(item.price) : "");
    const [categoryId, setCategoryId] = useState(item?.category_id ?? defaultCategoryId);
    const [imageUrl, setImageUrl] = useState<string | null>(item?.image_url ?? null);
    const [isVeg, setIsVeg] = useState(item?.is_veg ?? false);
    const [available, setAvailable] = useState(item?.is_available ?? true);
    const [popular, setPopular] = useState(item?.is_popular ?? false);
    const [special, setSpecial] = useState(item?.is_special_today ?? false);
    const [specialPrice, setSpecialPrice] = useState(
        item?.special_price != null ? String(item.special_price) : ""
    );
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [serverError, setServerError] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener("keydown", onKey);
        };
    }, [onClose]);

    async function save(e: React.FormEvent) {
        e.preventDefault();
        if (busy) return;

        const errs: Record<string, string> = {};
        const p = Number(price);
        if (!nameEn.trim()) errs.name = "Enter the item name.";
        if (price.trim() === "" || !Number.isInteger(p) || p < 0) errs.price = "Enter the price as a whole number.";
        if (special) {
            const sp = Number(specialPrice);
            if (specialPrice.trim() === "" || !Number.isInteger(sp) || sp < 0) {
                errs.special = "Enter the special price.";
            } else if (Number.isInteger(p) && sp >= p) {
                errs.special = "The special price must be lower than the normal price.";
            }
        }
        setErrors(errs);
        setServerError("");
        if (Object.keys(errs).length) return;

        const row = {
            eatery_id: eateryId,
            category_id: categoryId || null,
            name_en: nameEn.trim(),
            name_ur: nameUr.trim() || null,
            description_en: descEn.trim() || null,
            description_ur: descUr.trim() || null,
            price: p,
            image_url: imageUrl,
            is_veg: isVeg,
            is_available: available,
            is_popular: popular,
            is_special_today: special,
            special_price: special ? Number(specialPrice) : null,
        };

        setBusy(true);
        const res = item
            ? await supabase.from("menu_items").update(row).eq("id", item.id)
            : await supabase.from("menu_items").insert({ ...row, sort_order: nextSort });
        setBusy(false);

        if (res.error) {
            setServerError("Could not save. Check your internet and try again.");
            return;
        }
        onSaved(item ? "Item saved." : "Item added.");
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={item ? "Edit item" : "Add item"}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/50"
        >
            <div className="mx-auto min-h-full max-w-xl bg-stone-100 sm:my-6 sm:min-h-0 sm:rounded-2xl">
                <form onSubmit={save} noValidate className="space-y-4 p-4 pb-32">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">{item ? "Edit item" : "Add item"}</h2>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="flex h-11 w-11 items-center justify-center rounded-xl text-xl hover:bg-black/5"
                        >
                            ✕
                        </button>
                    </div>

                    <ImageUploader
                        eateryId={eateryId}
                        folder="items"
                        value={imageUrl}
                        onChange={setImageUrl}
                        label="Photo"
                    />

                    <div>
                        <label htmlFor="i-name" className="label">
                            Name (English) *
                        </label>
                        <input
                            id="i-name"
                            value={nameEn}
                            onChange={(e) => setNameEn(e.target.value)}
                            className="input"
                            maxLength={80}
                            aria-invalid={!!errors.name}
                        />
                        {errors.name && <p className="mt-1 text-sm text-red-700">{errors.name}</p>}
                    </div>

                    <div>
                        <label htmlFor="i-name-ur" className="label">
                            Name (Urdu)
                        </label>
                        <input
                            id="i-name-ur"
                            value={nameUr}
                            onChange={(e) => setNameUr(e.target.value)}
                            className="input"
                            dir="rtl"
                            lang="ur"
                            maxLength={80}
                        />
                    </div>

                    <div>
                        <label htmlFor="i-price" className="label">
                            Price *
                        </label>
                        <input
                            id="i-price"
                            value={price}
                            onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
                            className="input"
                            inputMode="numeric"
                            maxLength={7}
                            aria-invalid={!!errors.price}
                        />
                        {errors.price && <p className="mt-1 text-sm text-red-700">{errors.price}</p>}
                    </div>

                    <div>
                        <label htmlFor="i-cat" className="label">
                            Category
                        </label>
                        <select
                            id="i-cat"
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="input"
                        >
                            <option value="">No category</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name_en}
                                    {!c.is_active ? " (hidden)" : ""}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="i-desc" className="label">
                            Description (English)
                        </label>
                        <textarea
                            id="i-desc"
                            value={descEn}
                            onChange={(e) => setDescEn(e.target.value)}
                            className="input min-h-[72px]"
                            maxLength={200}
                        />
                    </div>

                    <div>
                        <label htmlFor="i-desc-ur" className="label">
                            Description (Urdu)
                        </label>
                        <textarea
                            id="i-desc-ur"
                            value={descUr}
                            onChange={(e) => setDescUr(e.target.value)}
                            className="input min-h-[72px]"
                            dir="rtl"
                            lang="ur"
                            maxLength={200}
                        />
                    </div>

                    <div className="card divide-y divide-stone-200">
                        <div className="flex items-center justify-between gap-3 p-4">
                            <span className="font-semibold">Vegetarian</span>
                            <Toggle checked={isVeg} onChange={setIsVeg} label="Vegetarian" />
                        </div>
                        <div className="flex items-center justify-between gap-3 p-4">
                            <span className="font-semibold">Available (off = Sold out)</span>
                            <Toggle checked={available} onChange={setAvailable} label="Available" />
                        </div>
                        <div className="flex items-center justify-between gap-3 p-4">
                            <span className="font-semibold">Show in Popular items</span>
                            <Toggle checked={popular} onChange={setPopular} label="Popular" />
                        </div>
                        <div className="space-y-3 p-4">
                            <div className="flex items-center justify-between gap-3">
                                <span className="font-semibold">Today&apos;s special</span>
                                <Toggle checked={special} onChange={setSpecial} label="Today's special" />
                            </div>
                            {special && (
                                <div>
                                    <label htmlFor="i-sp" className="label">
                                        Special price
                                    </label>
                                    <input
                                        id="i-sp"
                                        value={specialPrice}
                                        onChange={(e) => setSpecialPrice(e.target.value.replace(/\D/g, ""))}
                                        className="input"
                                        inputMode="numeric"
                                        maxLength={7}
                                        aria-invalid={!!errors.special}
                                    />
                                    {errors.special && <p className="mt-1 text-sm text-red-700">{errors.special}</p>}
                                </div>
                            )}
                        </div>
                    </div>

                    {serverError && (
                        <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
                            {serverError}
                        </p>
                    )}

                    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
                        <div className="mx-auto flex max-w-xl gap-2">
                            <button type="button" onClick={onClose} className="btn btn-outline">
                                Cancel
                            </button>
                            <button type="submit" disabled={busy} className="btn btn-primary flex-1">
                                {busy ? "Saving…" : "Save"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}