import Link from "next/link";
import { requireOwnerStrict } from "@/lib/admin";
import { formatDateTime, formatPrice, startOfTodayISO } from "@/lib/format";
import StatCard from "@/components/admin/StatCard";
import StatusBadge, { TYPE_LABEL } from "@/components/admin/StatusBadge";
import type { OrderStatus, OrderType } from "@/types/db";

interface TodayRow {
    id: string;
    total: number;
    status: OrderStatus;
}
interface SoldRow {
    name_snapshot: string;
    qty: number;
}
interface RecentRow {
    id: string;
    order_no: number;
    total: number;
    status: OrderStatus;
    type: OrderType;
    created_at: string;
    customer_name: string | null;
    table_no: string | null;
}

export default async function DashboardPage() {
    const { supabase, eatery } = await requireOwnerStrict();
    const todayStart = startOfTodayISO(eatery.timezone);
    const since30 = new Date(Date.now() - 30 * 86400000).toISOString();

    const [todayRes, totalRes, soldRes, recentRes] = await Promise.all([
        supabase
            .from("orders")
            .select("id, total, status")
            .eq("eatery_id", eatery.id)
            .gte("created_at", todayStart),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("eatery_id", eatery.id),
        supabase
            .from("order_items")
            .select("name_snapshot, qty, orders!inner(created_at, status)")
            .eq("eatery_id", eatery.id)
            .gte("orders.created_at", since30)
            .neq("orders.status", "cancelled")
            .limit(2000),
        supabase
            .from("orders")
            .select("id, order_no, total, status, type, created_at, customer_name, table_no")
            .eq("eatery_id", eatery.id)
            .order("created_at", { ascending: false })
            .limit(5),
    ]);

    const failed = todayRes.error || totalRes.error || soldRes.error || recentRes.error;
    if (failed) {
        return (
            <div role="alert" className="card space-y-2 border-red-300 bg-red-50 p-5 text-red-900">
                <p className="font-bold">Could not load the dashboard.</p>
                <p className="text-sm">{failed.message}</p>
                <Link href="/admin" className="btn btn-primary">
                    Try again
                </Link>
            </div>
        );
    }

    const today = (todayRes.data ?? []) as unknown as TodayRow[];
    const todayCount = today.length;
    const todaySales = today
        .filter((o) => o.status !== "cancelled")
        .reduce((s, o) => s + o.total, 0);
    const waiting = today.filter((o) => o.status === "new").length;
    const totalOrders = totalRes.count ?? 0;

    const sold = (soldRes.data ?? []) as unknown as SoldRow[];
    const tally = new Map<string, number>();
    for (const r of sold) tally.set(r.name_snapshot, (tally.get(r.name_snapshot) ?? 0) + r.qty);
    const popular = Array.from(tally.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    const maxQty = popular[0]?.[1] ?? 1;

    const recent = (recentRes.data ?? []) as unknown as RecentRow[];
    const cur = eatery.currency_symbol;

    return (
        <div className="space-y-5">
            <h1 className="text-2xl font-bold">Dashboard</h1>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <StatCard label="Orders today" value={todayCount} />
                <StatCard label="Sales today" value={formatPrice(todaySales, cur)} />
                <StatCard label="Waiting (new)" value={waiting} tone={waiting > 0 ? "alert" : "default"} />
                <StatCard label="All orders" value={totalOrders.toLocaleString("en-US")} />
            </div>

            <section className="card p-4" aria-labelledby="pop-h">
                <h2 id="pop-h" className="mb-3 text-lg font-bold">
                    Popular items (last 30 days)
                </h2>
                {popular.length === 0 ? (
                    <p className="py-4 text-center text-stone-600">No orders yet. Popular items will show here.</p>
                ) : (
                    <ol className="space-y-3">
                        {popular.map(([name, qty], i) => (
                            <li key={name}>
                                <div className="flex justify-between gap-3 text-sm font-semibold">
                                    <span>
                                        {i + 1}. {name}
                                    </span>
                                    <span>{qty} sold</span>
                                </div>
                                <div className="mt-1 h-3 overflow-hidden rounded-full bg-stone-200">
                                    <div
                                        className="h-full rounded-full bg-primary"
                                        style={{ width: `${Math.max(6, Math.round((qty / maxQty) * 100))}%` }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ol>
                )}
            </section>

            <section className="card p-4" aria-labelledby="rec-h">
                <div className="mb-3 flex items-center justify-between">
                    <h2 id="rec-h" className="text-lg font-bold">
                        Latest orders
                    </h2>
                    <Link href="/admin/orders" className="py-2 font-semibold text-primary">
                        See all
                    </Link>
                </div>
                {recent.length === 0 ? (
                    <p className="py-4 text-center text-stone-600">No orders yet.</p>
                ) : (
                    <ul className="divide-y divide-stone-200">
                        {recent.map((o) => (
                            <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                                <div className="min-w-0">
                                    <p className="font-bold">
                                        #{o.order_no} · {TYPE_LABEL[o.type]}
                                        {o.type === "dine_in" && o.table_no ? ` (Table ${o.table_no})` : ""}
                                    </p>
                                    <p className="truncate text-sm text-stone-600">
                                        {formatDateTime(o.created_at, eatery.timezone)}
                                        {o.customer_name ? ` · ${o.customer_name}` : ""}
                                    </p>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1">
                                    <span className="font-bold">{formatPrice(o.total, cur)}</span>
                                    <StatusBadge status={o.status} />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}