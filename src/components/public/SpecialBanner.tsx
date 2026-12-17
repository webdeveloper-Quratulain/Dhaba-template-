"use client";
import Image from "next/image";
import { useLang } from "@/lib/i18n/LangProvider";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { IconPlus } from "@/components/ui/Icons";
import type { MenuItem } from "@/types/db";

export default function SpecialBanner({ item, currency }: { item: MenuItem; currency: string }) {
    const { pick, t } = useLang();
    const cart = useCart();

    const name = pick(item.name_en, item.name_ur);
    const desc = pick(item.description_en, item.description_ur);
    const hasSpecialPrice = item.special_price != null && item.special_price < item.price;
    const price = hasSpecialPrice ? (item.special_price as number) : item.price;
    const qty = cart.lines.find((l) => l.id === item.id)?.qty ?? 0;

    return (
        <section
            aria-label={t("todays_special")}
            className="flex gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-accent to-amber-200 p-4 text-stone-900 shadow"
        >
            {item.image_url && (
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl sm:h-32 sm:w-32">
                    <Image src={item.image_url} alt={name} fill sizes="128px" className="object-cover" />
                </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                <span className="rounded-full bg-stone-900 px-3 py-1 text-xs font-bold text-white">
                    ★ {t("todays_special")}
                </span>
                <h2 className="text-xl font-bold leading-snug">{name}</h2>
                {desc && <p className="line-clamp-2 text-sm">{desc}</p>}
                <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-xl font-extrabold">{formatPrice(price, currency)}</span>
                    {hasSpecialPrice && (
                        <span className="text-sm line-through opacity-70">{formatPrice(item.price, currency)}</span>
                    )}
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
                    className="btn mt-2 bg-stone-900 text-white hover:bg-stone-800"
                >
                    <IconPlus className="h-5 w-5" />
                    {t("add")}
                    {qty > 0 && <span className="rounded-full bg-white px-2 text-sm text-stone-900">{qty}</span>}
                </button>
            </div>
        </section>
    );
}