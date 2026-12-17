"use client";
import Image from "next/image";
import { useLang } from "@/lib/i18n/LangProvider";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { IconMinus, IconPlus } from "@/components/ui/Icons";
import type { MenuItem } from "@/types/db";

function VegMark({ veg, label }: { veg: boolean; label: string }) {
    return (
        <span
            role="img"
            aria-label={label}
            title={label}
            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border-2 ${veg ? "border-green-600" : "border-red-600"
                }`}
        >
            <span className={`h-2 w-2 rounded-full ${veg ? "bg-green-600" : "bg-red-600"}`} />
        </span>
    );
}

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
        <article id={`item-${item.id}`} className="card flex gap-3 p-3">
            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start gap-2">
                    <span className="mt-1.5">
                        <VegMark veg={item.is_veg} label={item.is_veg ? t("veg") : t("non_veg")} />
                    </span>
                    <h3 className={`text-base font-semibold leading-snug ${soldOut ? "text-stone-500" : ""}`}>
                        {name}
                    </h3>
                </div>
                {desc && <p className="mt-1 line-clamp-2 text-sm text-stone-600">{desc}</p>}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                    <div className="leading-tight">
                        <div className="text-base font-bold text-primary">{formatPrice(price, currency)}</div>
                        {onSpecial && (
                            <div className="text-sm text-stone-500 line-through">{formatPrice(item.price, currency)}</div>
                        )}
                    </div>

                    {soldOut ? (
                        <span className="rounded-lg bg-stone-200 px-3 py-2 text-sm font-semibold text-stone-700">
                            {t("sold_out")}
                        </span>
                    ) : qty === 0 ? (
                        <button onClick={add} className="btn btn-outline !min-h-[44px] !px-5" aria-label={`${t("add")}: ${name}`}>
                            <IconPlus className="h-5 w-5" />
                            {t("add")}
                        </button>
                    ) : (
                        <div className="flex items-center gap-1" role="group" aria-label={name}>
                            <button
                                onClick={() => cart.setQty(item.id, qty - 1)}
                                aria-label={`${t("remove")}: ${name}`}
                                className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-primary text-primary active:scale-95"
                            >
                                <IconMinus className="h-5 w-5" />
                            </button>
                            <span className="w-8 text-center text-base font-bold" aria-live="polite">
                                {qty}
                            </span>
                            <button
                                onClick={add}
                                aria-label={`${t("add")}: ${name}`}
                                className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white active:scale-95"
                            >
                                <IconPlus className="h-5 w-5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100 sm:h-28 sm:w-28">
                {item.image_url ? (
                    <Image
                        src={item.image_url}
                        alt={name}
                        fill
                        sizes="112px"
                        className={`object-cover ${soldOut ? "grayscale" : ""}`}
                    />
                ) : (
                    <div
                        aria-hidden
                        className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent/30 to-primary/20 text-4xl"
                    >
                        🍽️
                    </div>
                )}
            </div>
        </article>
    );
}