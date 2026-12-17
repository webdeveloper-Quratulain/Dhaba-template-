"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import OrderCard from "./OrderCard";
import type { Order, OrderStatus } from "@/types/db";

type Filter = "active" | "done" | "all";
const ACTIVE: OrderStatus[] = ["new", "preparing", "ready"];

export default function OrdersBoard({
    eateryId,
    eateryName,
    currency,
    timezone,
}: {
    eateryId: string;
    eateryName: string;
    currency: string;
    timezone: string;
}) {
    const supabase = useMemo(() => createClient(), []);
    const [orders, setOrders] = useState<Order[] | null>(null);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState<Filter>("active");
    const [busyId, setBusyId] = useState<string | null>(null);
    const [actionError, setActionError] = useState("");

    const load = useCallback(async () => {
        const since = new Date(Date.now() - 3 * 86400000).toISOString();
        const { data, error: err } = await supabase
            .from("orders")
            .select("*, order_items(*)")
            .eq("eatery_id", eateryId)
            .gte("created_at", since)
            .order("created_at", { ascending: false })
            .limit(100);
        if (err) {
            setError(err.message);
            return;
        }
        setError("");
        setOrders((data as unknown as Order[]) ?? []);
    }, [supabase, eateryId]);

    useEffect(() => {
        load();
        const onChange = () => load();
        window.addEventListener("orders-changed", onChange);
        return () => window.removeEventListener("orders-changed", onChange);
    }, [load]);

    async function setStatus(id: string, status: OrderStatus) {
        setBusyId(id);
        setActionError("");
        const before = orders;
        setOrders((cur) => cur?.map((o) => (o.id === id ? { ...o, status } : o)) ?? cur);
        const { error: err } = await supabase.from("orders").update({ status }).eq("id", id);
        setBusyId(null);
        if (err) {
            setOrders(before);
            setActionError("Could not update the order. Check your internet and try again.");
            return;
        }
        window.dispatchEvent(new Event("orders-updated"));
    }

    const counts = useMemo(() => {
        const list = orders ?? [];
        return {
            active: list.filter((o) => ACTIVE.includes(o.status)).length,
            done: list.filter((o) => !ACTIVE.includes(o.status)).length,
            all: list.length,
        };
    }, [orders]);

    const visible = useMemo(() => {
        const list = orders ?? [];
        if (filter === "active") {
            // Oldest first, so the kitchen works in order
            return list
                .filter((o) => ACTIVE.includes(o.status))
                .sort((a, b) => a.created_at.localeCompare(b.created_at));
        }
        if (filter === "done") return list.filter((o) => !ACTIVE.includes(o.status));
        return list;
    }, [orders, filter]);

    const tabs: { key: Filter; label: string }[] = [
        { key: "active", label: `Active (${counts.active})` },
        { key: "done", label: `Done (${counts.done})` },
        { key: "all", label: `All (${counts.all})` },
    ];

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Orders</h1>

            <div className="flex gap-2" role="group" aria-label="Filter orders">
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        onClick={() => setFilter(t.key)}
                        aria-pressed={filter === t.key}
                        className={`min-h-[48px] flex-1 rounded-xl border-2 px-2 text-sm font-bold ${filter === t.key
                                ? "border-primary bg-primary text-white"
                                : "border-stone-300 bg-white text-stone-800"
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {actionError && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
                    {actionError}
                </p>
            )}

            {orders === null && !error && (
                <div className="space-y-3" role="status" aria-busy="true">
                    <div className="h-44 animate-pulse rounded-2xl bg-stone-200" />
                    <div className="h-44 animate-pulse rounded-2xl bg-stone-200" />
                    <span className="sr-only">Loading…</span>
                </div>
            )}

            {orders === null && error && (
                <div role="alert" className="card space-y-3 border-red-300 bg-red-50 p-5 text-red-900">
                    <p className="font-bold">Could not load orders.</p>
                    <p className="text-sm">{error}</p>
                    <button onClick={load} className="btn btn-primary">
                        Try again
                    </button>
                </div>
            )}

            {orders !== null && visible.length === 0 && (
                <div className="card p-10 text-center text-stone-600">
                    <div className="mb-2 text-5xl" aria-hidden>
                        {filter === "active" ? "☕" : "🧾"}
                    </div>
                    {filter === "active" ? "No active orders right now." : "No orders to show."}
                </div>
            )}

            {orders !== null && visible.length > 0 && (
                <div className="grid gap-3 md:grid-cols-2">
                    {visible.map((o) => (
                        <OrderCard
                            key={o.id}
                            order={o}
                            currency={currency}
                            timezone={timezone}
                            eateryName={eateryName}
                            busy={busyId === o.id}
                            onStatus={setStatus}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}