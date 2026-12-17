"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import ImageUploader from "./ImageUploader";
import type { GalleryImage } from "@/types/db";

function Tile({
    img,
    index,
    total,
    busy,
    onMove,
    onDelete,
    onSaveCaption,
}: {
    img: GalleryImage;
    index: number;
    total: number;
    busy: boolean;
    onMove: (dir: -1 | 1) => void;
    onDelete: () => void;
    onSaveCaption: (en: string, ur: string) => Promise<boolean>;
}) {
    const [editing, setEditing] = useState(false);
    const [en, setEn] = useState(img.caption_en ?? "");
    const [ur, setUr] = useState(img.caption_ur ?? "");

    async function save() {
        if (await onSaveCaption(en, ur)) setEditing(false);
    }

    return (
        <li className="card overflow-hidden">
            <div className="aspect-square bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.caption_en ?? ""} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="space-y-2 p-3">
                {editing ? (
                    <div className="space-y-2">
                        <input value={en} onChange={(e) => setEn(e.target.value)} className="input" placeholder="Caption (English)" aria-label="Caption (English)" maxLength={80} />
                        <input value={ur} onChange={(e) => setUr(e.target.value)} className="input" dir="rtl" lang="ur" placeholder="کیپشن (اردو)" aria-label="Caption (Urdu)" maxLength={80} />
                        <div className="flex gap-2">
                            <button onClick={() => setEditing(false)} className="btn btn-outline flex-1 !min-h-[44px] text-sm">
                                Cancel
                            </button>
                            <button onClick={save} disabled={busy} className="btn btn-primary flex-1 !min-h-[44px] text-sm">
                                Save
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <p className="min-h-[24px] truncate text-sm text-stone-700">{img.caption_en || "No caption"}</p>
                        <div className="flex flex-wrap gap-2">
                            <button onClick={() => onMove(-1)} disabled={busy || index === 0} aria-label="Move earlier" className="btn btn-outline !min-h-[44px] !px-4">
                                ←
                            </button>
                            <button onClick={() => onMove(1)} disabled={busy || index === total - 1} aria-label="Move later" className="btn btn-outline !min-h-[44px] !px-4">
                                →
                            </button>
                            <button onClick={() => setEditing(true)} className="btn btn-outline !min-h-[44px] text-sm">
                                Caption
                            </button>
                            <button onClick={onDelete} disabled={busy} className="btn !min-h-[44px] border-2 border-red-600 bg-white text-sm text-red-700 hover:bg-red-50">
                                Delete
                            </button>
                        </div>
                    </>
                )}
            </div>
        </li>
    );
}

export default function GalleryManager({ eateryId }: { eateryId: string }) {
    const supabase = useMemo(() => createClient(), []);
    const [images, setImages] = useState<GalleryImage[] | null>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState("");
    const [msgIsError, setMsgIsError] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const flash = useCallback((text: string, isError = false) => {
        setMsg(text);
        setMsgIsError(isError);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setMsg(""), 3500);
    }, []);

    useEffect(
        () => () => {
            if (timer.current) clearTimeout(timer.current);
        },
        []
    );

    const load = useCallback(async () => {
        const { data, error: err } = await supabase
            .from("gallery_images")
            .select("*")
            .eq("eatery_id", eateryId)
            .order("sort_order")
            .order("created_at");
        if (err) {
            setError(err.message);
            return;
        }
        setError("");
        setImages((data as GalleryImage[]) ?? []);
    }, [supabase, eateryId]);

    useEffect(() => {
        load();
    }, [load]);

    async function added(url: string | null) {
        if (!url) return;
        const next = Math.max(0, ...(images ?? []).map((i) => i.sort_order)) + 1;
        const { error: err } = await supabase
            .from("gallery_images")
            .insert({ eatery_id: eateryId, url, sort_order: next });
        if (err) {
            flash("The photo uploaded but could not be added. Try again.", true);
            return;
        }
        flash("Photo added.");
        load();
    }

    async function move(index: number, dir: -1 | 1) {
        if (!images) return;
        const target = index + dir;
        if (target < 0 || target >= images.length) return;
        const order = [...images];
        [order[index], order[target]] = [order[target], order[index]];
        setBusy(true);
        const results = await Promise.all(
            order.map((img, i) => supabase.from("gallery_images").update({ sort_order: i + 1 }).eq("id", img.id))
        );
        setBusy(false);
        if (results.some((r) => r.error)) {
            flash("Could not change the order. Try again.", true);
            return;
        }
        load();
    }

    async function saveCaption(img: GalleryImage, en: string, ur: string): Promise<boolean> {
        setBusy(true);
        const { error: err } = await supabase
            .from("gallery_images")
            .update({ caption_en: en.trim() || null, caption_ur: ur.trim() || null })
            .eq("id", img.id);
        setBusy(false);
        if (err) {
            flash("Could not save the caption. Try again.", true);
            return false;
        }
        flash("Caption saved.");
        load();
        return true;
    }

    async function remove(img: GalleryImage) {
        if (!window.confirm("Delete this photo? This cannot be undone.")) return;
        setBusy(true);
        const { error: err } = await supabase.from("gallery_images").delete().eq("id", img.id);
        if (!err) {
            // Also remove the file from storage (best effort)
            const marker = "/eatery-media/";
            const idx = img.url.indexOf(marker);
            if (idx >= 0) {
                const path = decodeURIComponent(img.url.slice(idx + marker.length));
                await supabase.storage.from("eatery-media").remove([path]).catch(() => { });
            }
        }
        setBusy(false);
        if (err) {
            flash("Could not delete. Try again.", true);
            return;
        }
        flash("Photo deleted.");
        load();
    }

    if (error && !images) {
        return (
            <div role="alert" className="card space-y-3 border-red-300 bg-red-50 p-5 text-red-900">
                <p className="font-bold">Could not load the gallery.</p>
                <p className="text-sm">{error}</p>
                <button onClick={load} className="btn btn-primary">
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Gallery</h1>

            <div className="card p-4">
                <ImageUploader eateryId={eateryId} folder="gallery" value={null} onChange={added} label="Add a photo" maxSide={1200} />
            </div>

            {msg && (
                <p role="status" className={`rounded-xl p-3 font-semibold ${msgIsError ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"}`}>
                    {msg}
                </p>
            )}

            {!images ? (
                <div className="grid grid-cols-2 gap-3" role="status" aria-busy="true">
                    <div className="aspect-square animate-pulse rounded-2xl bg-stone-200" />
                    <div className="aspect-square animate-pulse rounded-2xl bg-stone-200" />
                    <span className="sr-only">Loading…</span>
                </div>
            ) : images.length === 0 ? (
                <div className="card p-10 text-center text-stone-600">
                    <div className="mb-2 text-5xl" aria-hidden>
                        📷
                    </div>
                    No photos yet. Add your first photo above.
                </div>
            ) : (
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {images.map((img, i) => (
                        <Tile
                            key={img.id}
                            img={img}
                            index={i}
                            total={images.length}
                            busy={busy}
                            onMove={(d) => move(i, d)}
                            onDelete={() => remove(img)}
                            onSaveCaption={(en, ur) => saveCaption(img, en, ur)}
                        />
                    ))}
                </ul>
            )}
        </div>
    );
}