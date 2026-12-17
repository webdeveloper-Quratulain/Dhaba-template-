"use client";
import Image from "next/image";
import { useLang } from "@/lib/i18n/LangProvider";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { IconPlus } from "@/components/ui/Icons";
import DishArt from "./DishArt";
import type { MenuItem } from "@/types/db";

export default function SpecialBanner({ item, currency }: { item: MenuItem; currency: string }) {
    const { pick, t } = useLang();
    const cart = useCart();

    const name = pick(item.name_en, item.name_ur);
    const hasSpecialPrice = item.special_price != null && item.special_price < item.price;
    const price = hasSpecialPrice ? (item.special_price as number) : item.price;
    const qty = cart.lines.find((l) => l.id === item.id)?.qty ?? 0;

    return (
        <section
            aria-label={t("todays_special")}
            className="flex items-center gap-3 overflow-hidden rounded-3xl bg-accent p-3 text-ink shadow-sm"
        >
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-white/40 sm:h-24 sm:w-32">
                {item.image_url ? (
                    <Image src={item.image_url} alt={name} fill sizes="128px" className="object-cover" />
                ) : (
                    <DishArt className="h-full w-full" />
                )}
            </div>

            <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm font-semibold">
                    <span aria-hidden className="h-px w-5 bg-ink/50" />
                    {t("todays_special")}
                    <span aria-hidden className="h-px w-5 bg-ink/50" />
                </p>
                <h2 className="text-xl font-bold leading-snug">{name}</h2>
                <p className="flex items-baseline gap-2">
                    <span className="text-xl font-extrabold">{formatPrice(price, currency)}</span>
                    {hasSpecialPrice && (
                        <span className="text-sm line-through opacity-70">{formatPrice(item.price, currency)}</span>
                    )}
                </p>
            </div>

            <button
                onClick={() =>
                    cart.add({
                        id: item.id,
                        name_en: item.name_en,
                        name_ur: item.name_ur,
                        price,
                        image_url: item.image_url,
                    })
                }
                aria-label={`${t("add")}: ${name}`}
                className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-white active:scale-95"
            >
                <IconPlus className="h-6 w-6" />
                {qty > 0 && (
                    <span className="absolute -end-1 -top-1 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-white">
                        {qty}
                    </span>
                )}
            </button>
        </section>
    );
}