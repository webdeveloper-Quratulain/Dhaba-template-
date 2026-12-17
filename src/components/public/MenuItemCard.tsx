"use client";
import Image from "next/image";
import { useLang } from "@/lib/i18n/LangProvider";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { IconMinus, IconPlus } from "@/components/ui/Icons";
import type { MenuItem } from "@/types/db";
import PlateArt from "./PlateArt";

export default function MenuItemCard({ item, currency }: { item: MenuItem; currency: string }) {
    const { pick, t } = useLang();
    const cart = useCart();

    const name = pick(item.name_en, item.name_ur);
    const desc = pick(item.description_en, item.description_ur);
    const onSpecial =
        item.is_special_today && item.special_price != null && item.special_price < item.price;
    const price = onSpecial ? (item.special_price as number) : item.price;
    const soldOut = !item.is_available;
    const qty = cart.lines.find((l) => l.id === item.id)?.qty ?? 0;

    function add() {
        cart.add({
            id: item.id,
            name_en: item.name_en,
            name_ur: item.name_ur,
            price,
            image_url: item.image_url,
        });
    }

    return (
        <article
            id={`item-${item.id}`}
            className={`flex gap-3 rounded-3xl border border-amber-900/10 p-3 shadow-sm ${soldOut ? "bg-stone-100" : "bg-white"
                }`}
        >
            <div className="relative h-24 w-24 shrink-0 self-start overflow-hidden rounded-2xl bg-accent/20 sm:h-28 sm:w-28">
                {item.image_url ? (
                    <Image
                        src={item.image_url}
                        alt={name}
                        fill
                        sizes="112px"
                        className={`object-cover ${soldOut ? "grayscale" : ""}`}
                    />
                ) : (
                    <PlateArt className={`h-full w-full ${soldOut ? "grayscale" : ""}`} />
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
                <p
                    className={`flex items-center gap-1.5 text-xs font-semibold ${item.is_veg ? "text-green-800" : "text-red-800"
                        }`}
                >
                    <span
                        aria-hidden
                        className={`h-2.5 w-2.5 rounded-full ${item.is_veg ? "bg-green-600" : "bg-red-600"}`}
                    />
                    {item.is_veg ? t("veg") : t("non_veg")}
                </p>
                <h3
                    className={`text-lg font-bold leading-snug ${soldOut ? "text-stone-500" : "text-ink"}`}
                >
                    {name}
                </h3>
                {desc && <p className="line-clamp-2 text-sm text-stone-600">{desc}</p>}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                    <div className="leading-tight">
                        <div className={`text-lg font-bold ${soldOut ? "text-stone-500" : "text-ink"}`}>
                            {formatPrice(price, currency)}
                        </div>
                        {onSpecial && (
                            <div className="text-sm text-stone-500 line-through">
                                {formatPrice(item.price, currency)}
                            </div>
                        )}
                    </div>

                    {soldOut ? (
                        <span className="rounded-full bg-stone-300 px-4 py-2 text-sm font-semibold text-stone-700">
                            {t("sold_out")}
                        </span>
                    ) : qty === 0 ? (
                        <button
                            onClick={add}
                            aria-label={`${t("add")}: ${name}`}
                            className="min-h-[44px] rounded-full bg-brand px-6 text-base font-bold text-white active:scale-95"
                        >
                            {t("add")}
                        </button>
                    ) : (
                        <div
                            className="flex items-center gap-1 rounded-full bg-cream p-1 ring-1 ring-amber-900/15"
                            role="group"
                            aria-label={name}
                        >
                            <button
                                onClick={() => cart.setQty(item.id, qty - 1)}
                                aria-label={`${t("remove")}: ${name}`}
                                className="flex h-10 w-10 items-center justify-center rounded-full text-brand active:scale-95"
                            >
                                <IconMinus className="h-5 w-5" />
                            </button>
                            <span className="w-7 text-center text-base font-bold" aria-live="polite">
                                {qty}
                            </span>
                            <button
                                onClick={add}
                                aria-label={`${t("add")}: ${name}`}
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white active:scale-95"
                            >
                                <IconPlus className="h-5 w-5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}