import type { OrderStatus, OrderType } from "@/types/db";

const STYLE: Record<OrderStatus, string> = {
    new: "bg-blue-100 text-blue-900",
    preparing: "bg-amber-100 text-amber-900",
    ready: "bg-green-100 text-green-900",
    completed: "bg-stone-200 text-stone-800",
    cancelled: "bg-red-100 text-red-900",
};

const LABEL: Record<OrderStatus, string> = {
    new: "New",
    preparing: "Preparing",
    ready: "Ready",
    completed: "Completed",
    cancelled: "Cancelled",
};

export const TYPE_LABEL: Record<OrderType, string> = {
    dine_in: "Dine-in",
    takeaway: "Takeaway",
    delivery: "Delivery",
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
    return (
        <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${STYLE[status]}`}>
            {LABEL[status]}
        </span>
    );
}