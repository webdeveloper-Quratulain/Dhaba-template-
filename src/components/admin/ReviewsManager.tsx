"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/format";
import Stars from "@/components/ui/Stars";
import type { Review } from "@/types/db";

type Filter = "pending" | "approved" | "all";

export default function ReviewsManager({
    eateryId,
    timezone,
}: {
    eateryId: string;
    timezone: string;
}) {
    const supabase = useMemo(() => createClient(), []);
    const [reviews, setReviews] = useState<Review[] | null>(null);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState<Filter>("pending");
    const [busyId, setBusyId] = useState<string | null>(null);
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
            .from("reviews")
            .select("*")
            .eq("eatery_id", eateryId)
            .order("created_at", { ascending: false })
            .limit(200);
        if (err) {
            setError(err.message);
            return;
        }
        setError("");
        setReviews((data as Review[]) ?? []);
    }, [supabase, eateryId]);

    useEffect(() => {
        load();
    }, [load]);

    async function setApproved(r: Review, value: boolean) {
        setBusyId(r.id);
        const { error: err } = await supabase.from("reviews").update({ is_approved: value }).eq("id", r.id);
        setBusyId(null);
        if (err) {
            flash("Could not update. Check your internet.", true);
            return;
        }
        setReviews((cur) => cur?.map((x) => (x.id === r.id ? { ...x, is_approved: value } : x)) ?? cur);
        flash(value ? "Review is now shown on the website." : "Review hidden from the website.");
    }

    async function remove(r: Review) {
        if (!window.confirm(`Delete the review by ${r.name}? This cannot be undone.`)) return;
        setBusyId(r.id);
        const { error: err } = await supabase.from("reviews").delete().eq("id", r.id);
        setBusyId(null);
        if (err) {
            flash("Could not delete. Try again.", true);
            return;
        }
        setReviews((cur) => cur?.filter((x) => x.id !== r.id) ?? cur);
        flash("Review deleted.");
    }

    if (error && !reviews) {
        return (
            <div role="alert" className="card space-y-3 border-red-300 bg-red-50 p-5 text-red-900">
                <p className="font-bold">Could not load reviews.</p>
                <p className="text-sm">{error}</p>
                <button onClick={load} className="btn btn-primary">
                    Try again
                </button>
            </div>
        );
    }

    if (!reviews) {
        return (
            <div className="space-y-3" role="status" aria-busy="true">
                <div className="h-12 animate-pulse rounded-xl bg-stone-200" />
                <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
                <span className="sr-only">Loading…</span>
            </div>
        );
    }

    const pending = reviews.filter((r) => !r.is_approved);
    const approved = reviews.filter((r) => r.is_approved);
    const visible = filter === "pending" ? pending : filter === "approved" ? approved : reviews;

    const tabs: { key: Filter; label: string }[] = [
        { key: "pending", label: `Waiting (${pending.length})` },
        { key: "approved", label: `Shown (${approved.length})` },
        { key: "all", label: `All (${reviews.length})` },
    ];

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Reviews</h1>
            <p className="text-stone-700">New reviews stay hidden until you approve them.</p>

            <div className="flex gap-2" role="group" aria-label="Filter reviews">
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        onClick={() => setFilter(t.key)}
                        aria-pressed={filter === t.key}
                        className={`min-h-[48px] flex-1 rounded-xl border-2 px-2 text-sm font-bold ${filter === t.key ? "border-primary bg-primary text-white" : "border-stone-300 bg-white text-stone-800"
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {msg && (
                <p role="status" className={`rounded-xl p-3 font-semibold ${msgIsError ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"}`}>
                    {msg}
                </p>
            )}

            {visible.length === 0 ? (
                <div className="card p-10 text-center text-stone-600">
                    <div className="mb-2 text-5xl" aria-hidden>
                        💬
                    </div>
                    {filter === "pending" ? "No reviews are waiting for approval." : "No reviews to show."}
                </div>
            ) : (
                <ul className="space-y-3">
                    {visible.map((r) => (
                        <li key={r.id} className={`card space-y-2 border-2 p-4 ${r.is_approved ? "border-transparent" : "border-amber-400"}`}>
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="font-bold">{r.name}</p>
                                    <p className="text-sm text-stone-600">{formatDateTime(r.created_at, timezone)}</p>
                                </div>
                                <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${r.is_approved ? "bg-green-100 text-green-900" : "bg-amber-100 text-amber-900"}`}>
                                    {r.is_approved ? "Shown" : "Waiting"}
                                </span>
                            </div>
                            <Stars value={r.rating} label={`${r.rating} out of 5 stars`} />
                            {r.comment ? <p className="whitespace-pre-line text-stone-800">{r.comment}</p> : <p className="text-sm text-stone-500">(No comment)</p>}
                            <div className="flex gap-2 pt-1">
                                {r.is_approved ? (
                                    <button disabled={busyId === r.id} onClick={() => setApproved(r, false)} className="btn btn-outline flex-1 !min-h-[48px] text-sm">
                                        Hide
                                    </button>
                                ) : (
                                    <button disabled={busyId === r.id} onClick={() => setApproved(r, true)} className="btn flex-1 !min-h-[48px] bg-green-700 text-sm text-white hover:bg-green-800">
                                        ✓ Approve
                                    </button>
                                )}
                                <button
                                    disabled={busyId === r.id}
                                    onClick={() => remove(r)}
                                    className="btn !min-h-[48px] border-2 border-red-600 bg-white px-4 text-sm text-red-700 hover:bg-red-50"
                                >
                                    Delete
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}