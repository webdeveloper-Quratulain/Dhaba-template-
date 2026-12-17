import type { OrderType } from "@/types/db";

/** Pakistan numbers: 0300-1234567 / +92 300 1234567 -> 923001234567 */
export function normalizePhone(input: string | null | undefined): string {
    let d = (input ?? "").replace(/\D/g, "");
    if (d.startsWith("0092")) d = d.slice(2);
    if (d.startsWith("92")) return d;
    if (d.startsWith("0")) return "92" + d.slice(1);
    if (d.length === 10 && d.startsWith("3")) return "92" + d;
    return d;
}

export function isValidPkMobile(input: string): boolean {
    const s = input.replace(/[\s-]/g, "");
    return /^(?:\+92|92|0)?3\d{9}$/.test(s);
}

export function whatsappUrl(number: string | null | undefined, text: string): string {
    const n = normalizePhone(number);
    return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

export interface OrderMessageInput {
    eateryName: string;
    currency: string;
    orderNo?: number;
    type: OrderType;
    tableNo?: string;
    customerName?: string;
    phone?: string;
    address?: string;
    notes?: string;
    lines: { name: string; qty: number; price: number; note?: string }[];
    subtotal: number;
    deliveryFee: number;
    total: number;
}

const TYPE_LABEL: Record<OrderType, string> = {
    dine_in: "Dine-in",
    takeaway: "Takeaway",
    delivery: "Delivery",
};

const money = (n: number, c: string) => `${c} ${Math.round(n).toLocaleString("en-US")}`;

/** The message is always English so the owner can read it easily. */
export function buildOrderMessage(o: OrderMessageInput): string {
    const out: string[] = [];
    out.push(`*New Order${o.orderNo ? ` #${o.orderNo}` : ""}* - ${o.eateryName}`);
    out.push(`Type: *${TYPE_LABEL[o.type]}*`);
    if (o.type === "dine_in" && o.tableNo) out.push(`Table: *${o.tableNo}*`);
    if (o.customerName) out.push(`Name: ${o.customerName}`);
    if (o.phone) out.push(`Phone: ${o.phone}`);
    if (o.type === "delivery" && o.address) out.push(`Address: ${o.address}`);
    out.push("");
    out.push("*Items:*");
    for (const l of o.lines) {
        out.push(`${l.qty} x ${l.name} = ${money(l.price * l.qty, o.currency)}`);
        if (l.note) out.push(`   Note: ${l.note}`);
    }
    out.push("");
    out.push(`Subtotal: ${money(o.subtotal, o.currency)}`);
    if (o.deliveryFee > 0) out.push(`Delivery: ${money(o.deliveryFee, o.currency)}`);
    out.push(`*Total: ${money(o.total, o.currency)}*`);
    if (o.notes) {
        out.push("");
        out.push(`Notes: ${o.notes}`);
    }
    out.push("");
    out.push("Payment: Cash");
    return out.join("\n");
}