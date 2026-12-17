"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n/LangProvider";
import type { TKey } from "@/lib/i18n/dictionary";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { buildOrderMessage, isValidPkMobile, whatsappUrl } from "@/lib/whatsapp";
import { IconMinus, IconPlus } from "@/components/ui/Icons";
import type { OrderType } from "@/types/db";

interface Props {
    eateryName: string;
    whatsapp: string | null;
    currency: string;
    dineIn: boolean;
    takeaway: boolean;
    deliveryEnabled: boolean;
    deliveryFee: number;
    minDelivery: number;
    accepting: boolean;
}

const TYPE_KEY: Record<OrderType, TKey> = {
    dine_in: "dine_in",
    takeaway: "takeaway",
    delivery: "delivery",
};

interface ApiOk {
    id: string;
    orderNo: number;
    subtotal: number;
    deliveryFee: number;
    total: number;
    lines: { name: string; qty: number; price: number; note?: string }[];
}

export default function CheckoutClient(p: Props) {
    const { t, pick } = useLang();
    const cart = useCart();
    const router = useRouter();

    const types = useMemo(() => {
        const a: OrderType[] = [];
        if (p.dineIn) a.push("dine_in");
        if (p.takeaway) a.push("takeaway");
        if (p.deliveryEnabled) a.push("delivery");
        return a;
    }, [p.dineIn, p.takeaway, p.deliveryEnabled]);

    const [chosen, setChosen] = useState<OrderType | null>(null);
    const type: OrderType | null =
        chosen && types.includes(chosen)
            ? chosen
            : cart.tableNo && types.includes("dine_in")
                ? "dine_in"
                : types.find((x) => x !== "dine_in") ?? types[0] ?? null;

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [notes, setNotes] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [serverError, setServerError] = useState("");
    const [busy, setBusy] = useState(false);

    const fee = type === "delivery" ? p.deliveryFee : 0;
    const total = cart.subtotal + fee;
    const belowMin = type === "delivery" && cart.subtotal < p.minDelivery;
    const canOrder = p.accepting && types.length > 0 && !!type;

    function validate(): Record<string, string> {
        const e: Record<string, string> = {};
        if (type === "dine_in" && !cart.tableNo.trim()) e.table = t("err_required");
        if (type === "takeaway" || type === "delivery") {
            if (!name.trim()) e.name = t("err_required");
            if (!phone.trim()) e.phone = t("err_required");
            else if (!isValidPkMobile(phone)) e.phone = t("err_phone");
        }
        if (type === "delivery" && address.trim().length < 5) e.address = t("err_required");
        return e;
    }

    async function submit(ev: React.FormEvent) {
        ev.preventDefault();
        if (busy || !type || cart.lines.length === 0) return;

        const errs = validate();
        setErrors(errs);
        setServerError("");
        if (Object.keys(errs).length) return;
        if (belowMin) return;

        setBusy(true);

        // Open the WhatsApp tab right now (inside the tap) so phones do not block it
        const win = p.whatsapp ? window.open("", "_blank") : null;

        const payload = {
            type,
            tableNo: type === "dine_in" ? cart.tableNo.trim() : undefined,
            customerName: name.trim() || undefined,
            phone: phone.trim() || undefined,
            address: type === "delivery" ? address.trim() : undefined,
            notes: notes.trim() || undefined,
            items: cart.lines.map((l) => ({ id: l.id, qty: l.qty, note: l.note.trim() || undefined })),
        };

        const base = {
            eateryName: p.eateryName,
            currency: p.currency,
            type,
            tableNo: cart.tableNo.trim(),
            customerName: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            notes: notes.trim(),
        };

        try {
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => null);

            if (res.ok && data?.id) {
                const d = data as ApiOk;
                const msg = buildOrderMessage({
                    ...base,
                    orderNo: d.orderNo,
                    lines: d.lines,
                    subtotal: d.subtotal,
                    deliveryFee: d.deliveryFee,
                    total: d.total,
                });
                if (win && p.whatsapp) win.location.href = whatsappUrl(p.whatsapp, msg);
                cart.clear();
                router.push(`/order/${d.id}`);
                return;
            }

            // Known problems: do not send to WhatsApp, tell the customer
            win?.close();
            const code = data?.error as string | undefined;
            if (code === "unavailable") {
                const names = Array.isArray(data?.items) && data.items.length ? data.items.join(", ") + ": " : "";
                setServerError(names + t("sold_out"));
            } else if (code === "min_delivery") {
                setServerError(t("min_delivery", { amount: formatPrice(data?.min ?? p.minDelivery, p.currency) }));
            } else if (code === "not_accepting") {
                setServerError(t("not_accepting"));
            } else if (res.status >= 500 && p.whatsapp) {
                sendFallback();
            } else {
                setServerError(t("err_generic"));
            }
        } catch {
            // No internet or server down: still let the customer reach the owner on WhatsApp
            if (p.whatsapp) sendFallback();
            else {
                win?.close();
                setServerError(t("err_generic"));
            }
        } finally {
            setBusy(false);
        }

        function sendFallback() {
            const msg = buildOrderMessage({
                ...base,
                lines: cart.lines.map((l) => ({
                    name: l.name_en,
                    qty: l.qty,
                    price: l.price,
                    note: l.note.trim() || undefined,
                })),
                subtotal: cart.subtotal,
                deliveryFee: fee,
                total,
            });
            const url = whatsappUrl(p.whatsapp, msg);
            if (win) win.location.href = url;
            else window.open(url, "_blank");
            setServerError(t("err_generic"));
        }
    }

    if (!cart.hydrated) {
        return (
            <div className="space-y-3 p-4" role="status" aria-busy="true">
                <div className="h-24 animate-pulse rounded-2xl bg-stone-200" />
                <div className="h-24 animate-pulse rounded-2xl bg-stone-200" />
            </div>
        );
    }

    if (cart.lines.length === 0) {
        return (
            <div className="px-4 py-16 text-center">
                <div className="mb-3 text-6xl" aria-hidden>
                    🛒
                </div>
                <h1 className="text-xl font-bold">{t("cart_empty")}</h1>
                <p className="mb-6 mt-1 text-stone-600">{t("cart_empty_hint")}</p>
                <Link href="/menu" className="btn btn-primary">
                    {t("view_menu")}
                </Link>
            </div>
        );
    }

    return (
        <form onSubmit={submit} noValidate className="space-y-6 px-4 pb-32 pt-4 md:pb-10">
            <h1 className="text-2xl font-bold">{t("your_cart")}</h1>

            {!p.accepting && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
                    {t("not_accepting")}
                </p>
            )}

            {/* CART LINES */}
            <ul className="space-y-3">
                {cart.lines.map((l) => {
                    const nm = pick(l.name_en, l.name_ur);
                    return (
                        <li key={l.id} className="card p-3">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-semibold">{nm}</p>
                                    <p className="text-sm text-stone-600">{formatPrice(l.price, p.currency)}</p>
                                </div>
                                <p className="shrink-0 font-bold text-primary">{formatPrice(l.price * l.qty, p.currency)}</p>
                            </div>
                            <div className="mt-2 flex items-center gap-3">
                                <div className="flex items-center gap-1" role="group" aria-label={nm}>
                                    <button
                                        type="button"
                                        onClick={() => cart.setQty(l.id, l.qty - 1)}
                                        aria-label={`${t("remove")}: ${nm}`}
                                        className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-primary text-primary active:scale-95"
                                    >
                                        <IconMinus className="h-5 w-5" />
                                    </button>
                                    <span className="w-8 text-center font-bold" aria-live="polite">
                                        {l.qty}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => cart.setQty(l.id, l.qty + 1)}
                                        aria-label={`${t("add")}: ${nm}`}
                                        className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white active:scale-95"
                                    >
                                        <IconPlus className="h-5 w-5" />
                                    </button>
                                </div>
                                <input
                                    value={l.note}
                                    onChange={(e) => cart.setNote(l.id, e.target.value.slice(0, 120))}
                                    placeholder={t("item_note")}
                                    aria-label={`${t("item_note")} - ${nm}`}
                                    className="input !min-h-[44px] flex-1 text-sm"
                                />
                            </div>
                        </li>
                    );
                })}
            </ul>

            {/* ORDER TYPE */}
            {types.length > 0 && type && (
                <fieldset>
                    <legend className="label">{t("order_type")}</legend>
                    <div className="grid grid-cols-3 gap-2">
                        {types.map((x) => (
                            <button
                                key={x}
                                type="button"
                                onClick={() => setChosen(x)}
                                aria-pressed={type === x}
                                className={`min-h-[52px] rounded-xl border-2 px-2 text-sm font-bold ${type === x
                                        ? "border-primary bg-primary text-white"
                                        : "border-stone-300 bg-white text-stone-800"
                                    }`}
                            >
                                {t(TYPE_KEY[x])}
                            </button>
                        ))}
                    </div>
                </fieldset>
            )}

            {/* DETAILS */}
            {type && (
                <div className="space-y-4">
                    {type === "dine_in" && (
                        <div>
                            <label htmlFor="f-table" className="label">
                                {t("table_no")}
                            </label>
                            <input
                                id="f-table"
                                value={cart.tableNo}
                                onChange={(e) => cart.setTableNo(e.target.value.replace(/[^\w-]/g, ""))}
                                className="input"
                                maxLength={10}
                                aria-invalid={!!errors.table}
                            />
                            {errors.table && <p className="mt-1 text-sm text-red-700">{errors.table}</p>}
                        </div>
                    )}

                    {(type === "takeaway" || type === "delivery") && (
                        <>
                            <div>
                                <label htmlFor="f-name" className="label">
                                    {t("your_name")}
                                </label>
                                <input
                                    id="f-name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="input"
                                    autoComplete="name"
                                    maxLength={80}
                                    aria-invalid={!!errors.name}
                                />
                                {errors.name && <p className="mt-1 text-sm text-red-700">{errors.name}</p>}
                            </div>
                            <div>
                                <label htmlFor="f-phone" className="label">
                                    {t("phone")}
                                </label>
                                <input
                                    id="f-phone"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="input"
                                    type="tel"
                                    inputMode="tel"
                                    autoComplete="tel"
                                    placeholder="0300-1234567"
                                    dir="ltr"
                                    maxLength={20}
                                    aria-invalid={!!errors.phone}
                                />
                                {errors.phone && <p className="mt-1 text-sm text-red-700">{errors.phone}</p>}
                            </div>
                        </>
                    )}

                    {type === "delivery" && (
                        <div>
                            <label htmlFor="f-addr" className="label">
                                {t("address")}
                            </label>
                            <textarea
                                id="f-addr"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                className="input min-h-[96px]"
                                autoComplete="street-address"
                                maxLength={300}
                                aria-invalid={!!errors.address}
                            />
                            {errors.address && <p className="mt-1 text-sm text-red-700">{errors.address}</p>}
                        </div>
                    )}

                    <div>
                        <label htmlFor="f-notes" className="label">
                            {t("notes")}
                        </label>
                        <textarea
                            id="f-notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="input min-h-[72px]"
                            maxLength={300}
                        />
                    </div>
                </div>
            )}

            {/* TOTALS */}
            <div className="card space-y-2 p-4">
                <div className="flex justify-between">
                    <span>{t("subtotal")}</span>
                    <span>{formatPrice(cart.subtotal, p.currency)}</span>
                </div>
                {fee > 0 && (
                    <div className="flex justify-between">
                        <span>{t("delivery_fee")}</span>
                        <span>{formatPrice(fee, p.currency)}</span>
                    </div>
                )}
                <div className="flex justify-between border-t border-stone-200 pt-2 text-lg font-extrabold">
                    <span>{t("total")}</span>
                    <span className="text-primary">{formatPrice(total, p.currency)}</span>
                </div>
            </div>

            {belowMin && (
                <p role="alert" className="rounded-xl bg-amber-50 p-3 font-medium text-amber-900">
                    {t("min_delivery", { amount: formatPrice(p.minDelivery, p.currency) })}
                </p>
            )}
            {serverError && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
                    {serverError}
                </p>
            )}

            <button
                type="submit"
                disabled={busy || !canOrder || belowMin}
                className="btn w-full bg-green-700 !min-h-[56px] text-lg text-white hover:bg-green-800"
            >
                {busy ? t("loading") : t("place_order")}
            </button>
        </form>
    );
}