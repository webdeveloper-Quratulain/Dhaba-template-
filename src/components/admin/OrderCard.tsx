"use client";
import StatusBadge, { TYPE_LABEL } from "./StatusBadge";
import { formatDateTime, formatPrice } from "@/lib/format";
import { normalizePhone, whatsappUrl } from "@/lib/whatsapp";
import type { Order, OrderStatus } from "@/types/db";

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
    new: { to: "preparing", label: "Start preparing" },
    preparing: { to: "ready", label: "Mark ready" },
    ready: { to: "completed", label: "Mark completed" },
};

export default function OrderCard({
    order,
    currency,
    timezone,
    eateryName,
    busy,
    onStatus,
}: {
    order: Order;
    currency: string;
    timezone: string;
    eateryName: string;
    busy: boolean;
    onStatus: (id: string, status: OrderStatus) => void;
}) {
    const items = order.order_items ?? [];
    const next = NEXT[order.status];
    const canCancel = order.status === "new" || order.status === "preparing" || order.status === "ready";
    const phoneDigits = normalizePhone(order.phone);

    const waText = `Assalam o Alaikum${order.customer_name ? " " + order.customer_name : ""}, your order #${order.order_no} from ${eateryName} is ${order.status === "ready" ? "ready" : "being prepared"
        }. Thank you!`;

    function cancel() {
        if (window.confirm(`Cancel order #${order.order_no}?`)) onStatus(order.id, "cancelled");
    }

    return (
        <article
            className={`card space-y-3 border-2 p-4 ${order.status === "new" ? "border-blue-500" : "border-transparent"
                }`}
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-xl font-extrabold">
                        #{order.order_no} · {TYPE_LABEL[order.type]}
                    </h3>
                    {order.type === "dine_in" && order.table_no && (
                        <p className="text-lg font-bold text-primary">Table {order.table_no}</p>
                    )}
                    <p className="text-sm text-stone-600">{formatDateTime(order.created_at, timezone)}</p>
                </div>
                <StatusBadge status={order.status} />
            </div>

            {(order.customer_name || order.phone || order.address) && (
                <div className="space-y-1 rounded-xl bg-stone-50 p-3 text-sm">
                    {order.customer_name && <p className="font-semibold">{order.customer_name}</p>}
                    {order.phone && (
                        <p dir="ltr" className="text-start">
                            {order.phone}
                        </p>
                    )}
                    {order.address && <p>{order.address}</p>}
                </div>
            )}

            <ul className="space-y-1">
                {items.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3">
                        <span>
                            <b>{i.qty} ×</b> {i.name_snapshot}
                            {i.item_note && <span className="block text-sm text-amber-800">Note: {i.item_note}</span>}
                        </span>
                        <span className="shrink-0">{formatPrice(i.price_snapshot * i.qty, currency)}</span>
                    </li>
                ))}
            </ul>

            {order.notes && (
                <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                    <b>Order note:</b> {order.notes}
                </p>
            )}

            <div className="flex items-center justify-between border-t border-stone-200 pt-2 text-lg font-extrabold">
                <span>
                    Total
                    {order.delivery_fee > 0 && (
                        <span className="ms-2 text-sm font-normal text-stone-600">
                            (incl. delivery {formatPrice(order.delivery_fee, currency)})
                        </span>
                    )}
                </span>
                <span className="text-primary">{formatPrice(order.total, currency)}</span>
            </div>

            {phoneDigits && (order.status === "preparing" || order.status === "ready") && (
                <div className="grid grid-cols-2 gap-2">
                    <a href={`tel:+${phoneDigits}`} className="btn btn-outline !min-h-[48px] text-sm">
                        📞 Call
                    </a>
                    <a
                        href={whatsappUrl(order.phone, waText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn !min-h-[48px] bg-green-700 text-sm text-white hover:bg-green-800"
                    >
                        WhatsApp
                    </a>
                </div>
            )}

            {(next || canCancel) && (
                <div className="flex gap-2">
                    {next && (
                        <button
                            disabled={busy}
                            onClick={() => onStatus(order.id, next.to)}
                            className="btn btn-primary flex-1 !min-h-[52px] text-base"
                        >
                            {busy ? "…" : next.label}
                        </button>
                    )}
                    {canCancel && (
                        <button
                            disabled={busy}
                            onClick={cancel}
                            className="btn !min-h-[52px] border-2 border-red-600 bg-white px-4 text-red-700 hover:bg-red-50"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            )}
        </article>
    );
}