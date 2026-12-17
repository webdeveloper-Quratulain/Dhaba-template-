"use client";
import { useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/imageCompress";

export default function ImageUploader({
    eateryId,
    folder,
    value,
    onChange,
    label,
    maxSide = 800,
}: {
    eateryId: string;
    folder: string;
    value: string | null;
    onChange: (url: string | null) => void;
    label: string;
    maxSide?: number;
}) {
    const supabase = useMemo(() => createClient(), []);
    const inputRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function pick(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        setError("");
        if (!file.type.startsWith("image/")) {
            setError("Please choose a photo.");
            return;
        }
        if (file.size > 20 * 1024 * 1024) {
            setError("This photo is too big. Choose a smaller one.");
            return;
        }

        setBusy(true);
        try {
            const { blob, ext } = await compressImage(file, maxSide);
            const path = `${eateryId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
            const { error: upErr } = await supabase.storage
                .from("eatery-media")
                .upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
            if (upErr) throw upErr;
            const { data } = supabase.storage.from("eatery-media").getPublicUrl(path);
            onChange(data.publicUrl);
        } catch {
            setError("Could not upload the photo. Check your internet and try again.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div>
            <span className="label">{label}</span>
            <div className="flex items-center gap-3">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-300 bg-stone-100 text-3xl">
                    {value ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={value} alt="" className="h-full w-full object-cover" />
                    ) : (
                        <span aria-hidden>📷</span>
                    )}
                </div>
                <div className="flex flex-1 flex-col gap-2">
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        disabled={busy}
                        className="btn btn-outline !min-h-[48px] text-sm"
                    >
                        {busy ? "Uploading…" : value ? "Change photo" : "Choose photo"}
                    </button>
                    {value && !busy && (
                        <button
                            type="button"
                            onClick={() => onChange(null)}
                            className="min-h-[44px] text-sm font-semibold text-red-700"
                        >
                            Remove photo
                        </button>
                    )}
                </div>
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    onChange={pick}
                    className="hidden"
                    aria-label={label}
                />
            </div>
            {error && (
                <p role="alert" className="mt-2 text-sm font-medium text-red-700">
                    {error}
                </p>
            )}
        </div>
    );
}