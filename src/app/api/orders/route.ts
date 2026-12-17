import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { orderSchema } from "@/lib/validators";
import { SITE } from "@/config/site";

export const dynamic = "force-dynamic";

// Simple spam guard: max 6 orders per minute per IP (best effort on serverless)
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
    const now = Date.now();
    const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
    arr.push(now);
    hits.set(ip, arr);
    if (hits.size > 5000) hits.clear();
    return arr.length > 6;
}

const fail = (error: string, status: number, extra: object = {}) =>
    NextResponse.json({ error, ...extra }, { status });

export async function POST(req: Request) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (limited(ip)) return fail("rate_limited", 429);

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return fail("invalid", 400);
    }
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
        return fail("invalid", 400, { fields: parsed.error.issues.map((i) => i.path.join(".")) });
    }
    const input = parsed.data;

    try {
        const db = createAdminClient();

        const { data: eatery, error: eErr } = await db
            .from("eateries")
            .select(
                "id, accepting_orders, dine_in_enabled, takeaway_enabled, delivery_enabled, delivery_fee, min_delivery_order"
            )
            .eq("slug", SITE.slug)
            .maybeSingle();
        if (eErr || !eatery) return fail("server", 500);

        if (!eatery.accepting_orders) return fail("not_accepting", 409);
        if (
            (input.type === "dine_in" && !eatery.dine_in_enabled) ||
            (input.type === "takeaway" && !eatery.takeaway_enabled) ||
            (input.type === "delivery" && !eatery.delivery_enabled)
        ) {
            return fail("type_disabled", 409);
        }

        // Merge duplicate lines
        const wanted = new Map<string, { qty: number; note?: string }>();
        for (const it of input.items) {
            const cur = wanted.get(it.id);
            if (cur) cur.qty = Math.min(50, cur.qty + it.qty);
            else wanted.set(it.id, { qty: it.qty, note: it.note || undefined });
        }

        // Real prices come from the database, never from the browser
        const { data: dbItems, error: iErr } = await db
            .from("menu_items")
            .select("id, name_en, price, is_available, is_special_today, special_price")
            .eq("eatery_id", eatery.id)
            .in("id", Array.from(wanted.keys()));
        if (iErr) return fail("server", 500);

        if (!dbItems || dbItems.length !== wanted.size) return fail("unavailable", 409, { items: [] });

        const soldOut = dbItems.filter((i) => !i.is_available).map((i) => i.name_en);
        if (soldOut.length) return fail("unavailable", 409, { items: soldOut });

        const lines = dbItems.map((i) => {
            const w = wanted.get(i.id)!;
            const onSpecial =
                i.is_special_today && i.special_price != null && i.special_price < i.price;
            return {
                menu_item_id: i.id as string,
                name: i.name_en as string,
                price: (onSpecial ? i.special_price : i.price) as number,
                qty: w.qty,
                note: w.note,
            };
        });

        const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
        const deliveryFee = input.type === "delivery" ? eatery.delivery_fee : 0;
        if (input.type === "delivery" && subtotal < eatery.min_delivery_order) {
            return fail("min_delivery", 400, { min: eatery.min_delivery_order });
        }
        const total = subtotal + deliveryFee;

        const { data: order, error: oErr } = await db
            .from("orders")
            .insert({
                eatery_id: eatery.id,
                type: input.type,
                table_no: input.type === "dine_in" ? input.tableNo || null : null,
                customer_name: input.customerName || null,
                phone: input.phone || null,
                address: input.type === "delivery" ? input.address || null : null,
                notes: input.notes || null,
                subtotal,
                delivery_fee: deliveryFee,
                total,
            })
            .select("id, order_no")
            .single();
        if (oErr || !order) return fail("server", 500);

        const { error: liErr } = await db.from("order_items").insert(
            lines.map((l) => ({
                order_id: order.id,
                eatery_id: eatery.id,
                menu_item_id: l.menu_item_id,
                name_snapshot: l.name,
                price_snapshot: l.price,
                qty: l.qty,
                item_note: l.note ?? null,
            }))
        );
        if (liErr) {
            await db.from("orders").delete().eq("id", order.id); // no half-saved orders
            return fail("server", 500);
        }

        return NextResponse.json({
            id: order.id,
            orderNo: order.order_no,
            subtotal,
            deliveryFee,
            total,
            lines: lines.map((l) => ({ name: l.name, qty: l.qty, price: l.price, note: l.note })),
        });
    } catch {
        return fail("server", 500);
    }
}