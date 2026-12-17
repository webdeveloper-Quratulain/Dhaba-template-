import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getEatery } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildOrderMessage, whatsappUrl } from "@/lib/whatsapp";
import OrderTracker from "@/components/public/OrderTracker";
import type { Order } from "@/types/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order", robots: { index: false } };

export default async function OrderPage({ params }: { params: { id: string } }) {
    if (!z.string().uuid().safeParse(params.id).success) notFound();

    const eatery = await getEatery();
    if (!eatery) return null;

    const db = createAdminClient();
    const { data } = await db
        .from("orders")
        .select("*, order_items(*)")
        .eq("id", params.id)
        .eq("eatery_id", eatery.id)
        .maybeSingle();
    if (!data) notFound();

    const order = data as Order;
    const items = order.order_items ?? [];

    const message = buildOrderMessage({
        eateryName: eatery.name_en,
        currency: eatery.currency_symbol,
        orderNo: order.order_no,
        type: order.type,
        tableNo: order.table_no ?? undefined,
        customerName: order.customer_name ?? undefined,
        phone: order.phone ?? undefined,
        address: order.address ?? undefined,
        notes: order.notes ?? undefined,
        lines: items.map((i) => ({
            name: i.name_snapshot,
            qty: i.qty,
            price: i.price_snapshot,
            note: i.item_note ?? undefined,
        })),
        subtotal: order.subtotal,
        deliveryFee: order.delivery_fee,
        total: order.total,
    });

    return (
        <OrderTracker
            id={order.id}
            orderNo={order.order_no}
            initialStatus={order.status}
            waUrl={eatery.whatsapp ? whatsappUrl(eatery.whatsapp, message) : ""}
            currency={eatery.currency_symbol}
            lines={items.map((i) => ({
                name: i.name_snapshot,
                qty: i.qty,
                price: i.price_snapshot,
                note: i.item_note,
            }))}
            subtotal={order.subtotal}
            deliveryFee={order.delivery_fee}
            total={order.total}
        />
    );
}