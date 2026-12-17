import Image from "next/image";
import Link from "next/link";
import { getCategories, getEatery, getMenuItems } from "@/lib/data";
import { getLang } from "@/lib/i18n/getLang";
import { pick, translate } from "@/lib/i18n/t";
import { directionsUrl, telUrl } from "@/lib/links";
import { SITE } from "@/config/site";
import OpenBadge from "@/components/public/OpenBadge";
import SpecialBanner from "@/components/public/SpecialBanner";
import MenuItemCard from "@/components/public/MenuItemCard";
import DishArt from "@/components/public/DishArt";
import { DiamondStrip, Skyline } from "@/components/public/Decor";
import { IconCart, IconPhone, IconPin } from "@/components/ui/Icons";

export default async function HomePage() {
    const eatery = await getEatery();
    if (!eatery) return null;

    const lang = getLang(eatery.default_lang);
    const t = (k: Parameters<typeof translate>[1]) => translate(lang, k);

    const [categories, items] = await Promise.all([
        getCategories(eatery.id),
        getMenuItems(eatery.id),
    ]);

    const name = pick(lang, eatery.name_en, eatery.name_ur);
    const tagline = pick(lang, eatery.tagline_en, eatery.tagline_ur);
    const call = telUrl(eatery.phone);
    const directions = directionsUrl(eatery);

    const specials = items.filter((i) => i.is_special_today && i.is_available).slice(0, 3);
    const popular = items.filter((i) => i.is_popular).slice(0, 6);

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Restaurant",
        name: eatery.name_en,
        url: SITE.url,
        image: eatery.hero_url || eatery.logo_url || undefined,
        telephone: eatery.phone || undefined,
        servesCuisine: "Pakistani",
        address: eatery.address_en
            ? { "@type": "PostalAddress", streetAddress: eatery.address_en, addressCountry: "PK" }
            : undefined,
        geo:
            eatery.lat != null && eatery.lng != null
                ? { "@type": "GeoCoordinates", latitude: eatery.lat, longitude: eatery.lng }
                : undefined,
    };

    const roundBtn =
        "flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-amber-900/15 bg-white text-brand shadow-sm active:scale-95";

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
            />

            {/* HERO */}
            <section className="overflow-hidden bg-brand text-cream md:mt-4 md:rounded-3xl">
                <div className="px-5 pt-8 text-center md:pt-12">
                    <h1 className="text-4xl font-bold leading-tight md:text-6xl">{name}</h1>

                    {tagline && (
                        <p className="mt-2 flex items-center justify-center gap-3 text-base text-cream/90 md:text-xl">
                            <span aria-hidden className="h-px w-8 bg-accent md:w-16" />
                            <span>{tagline}</span>
                            <span aria-hidden className="h-px w-8 bg-accent md:w-16" />
                        </p>
                    )}

                    <div className="mt-4 flex flex-col items-center gap-2">
                        <OpenBadge hours={eatery.hours} timezone={eatery.timezone} />
                        {!eatery.accepting_orders && (
                            <p className="rounded-xl bg-black/30 px-3 py-2 text-sm">{t("not_accepting")}</p>
                        )}
                    </div>
                </div>

                <div className="relative mx-auto mt-8 flex max-w-[640px] justify-center">
                    <Skyline className="absolute inset-x-0 bottom-0 h-auto w-full text-black/25" />
                    <div className="relative h-[210px] w-[280px] overflow-hidden rounded-t-full bg-accent md:h-[280px] md:w-[380px]">
                        {eatery.hero_url ? (
                            <Image
                                src={eatery.hero_url}
                                alt={name}
                                fill
                                priority
                                sizes="(min-width: 768px) 380px, 280px"
                                className="object-cover"
                            />
                        ) : (
                            <DishArt className="h-full w-full" />
                        )}
                    </div>
                </div>
                <DiamondStrip className="text-accent" />
            </section>

            <div className="space-y-6 px-4 py-5">
                {/* ACTIONS */}
                <div className="flex items-center gap-3">
                    <Link href="/menu" className="btn btn-primary !min-h-[52px] flex-1 text-lg">
                        <IconCart className="h-6 w-6" />
                        {t("order_now")}
                    </Link>
                    {directions && (
                        <a
                            href={directions}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t("directions")}
                            className={roundBtn}
                        >
                            <IconPin className="h-6 w-6" />
                        </a>
                    )}
                    {call && (
                        <a href={call} aria-label={t("call_now")} className={roundBtn}>
                            <IconPhone className="h-6 w-6" />
                        </a>
                    )}
                </div>

                {/* TODAY'S SPECIAL */}
                {specials.length > 0 && (
                    <div className="space-y-3">
                        {specials.map((s) => (
                            <SpecialBanner key={s.id} item={s} currency={eatery.currency_symbol} />
                        ))}
                    </div>
                )}

                {/* CATEGORIES */}
                {categories.length > 0 && (
                    <nav aria-label={t("menu")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                        {categories.map((c) => (
                            <Link
                                key={c.id}
                                href={`/menu#cat-${c.id}`}
                                className="flex min-h-[46px] shrink-0 items-center rounded-full border border-amber-900/10 bg-white px-6 text-base font-semibold text-ink shadow-sm"
                            >
                                {pick(lang, c.name_en, c.name_ur)}
                            </Link>
                        ))}
                    </nav>
                )}

                {/* POPULAR */}
                <section aria-labelledby="popular-h">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 id="popular-h" className="text-2xl font-bold">
                            {t("popular")}
                        </h2>
                        <Link href="/menu" className="py-2 font-semibold text-primary">
                            {t("see_all")} →
                        </Link>
                    </div>

                    {items.length === 0 ? (
                        <div className="card p-8 text-center text-stone-600">
                            <div className="mb-2 text-4xl" aria-hidden>
                                🍽️
                            </div>
                            {t("no_items")}
                        </div>
                    ) : popular.length === 0 ? (
                        <Link href="/menu" className="btn btn-outline w-full">
                            {t("view_menu")}
                        </Link>
                    ) : (
                        <div className="grid gap-3 md:grid-cols-2">
                            {popular.map((i) => (
                                <MenuItemCard key={i.id} item={i} currency={eatery.currency_symbol} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}