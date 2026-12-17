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
import { IconPhone, IconPin } from "@/components/ui/Icons";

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

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
            />

            {/* HERO */}
            <section className="relative isolate overflow-hidden bg-gradient-to-br from-primary to-primary/80 text-white md:mt-4 md:rounded-3xl">
                {eatery.hero_url && (
                    <>
                        <Image
                            src={eatery.hero_url}
                            alt=""
                            fill
                            priority
                            sizes="(min-width: 1024px) 1024px, 100vw"
                            className="-z-10 object-cover"
                        />
                        <div className="absolute inset-0 -z-10 bg-black/55" />
                    </>
                )}
                <div className="flex flex-col items-start gap-4 px-5 py-10 md:px-10 md:py-16">
                    {eatery.logo_url && (
                        <Image
                            src={eatery.logo_url}
                            alt={name}
                            width={72}
                            height={72}
                            className="h-[72px] w-[72px] rounded-2xl bg-white object-cover"
                        />
                    )}
                    <h1 className="text-3xl font-bold leading-tight md:text-5xl">{name}</h1>
                    {tagline && <p className="text-lg text-white/90 md:text-xl">{tagline}</p>}

                    <OpenBadge hours={eatery.hours} timezone={eatery.timezone} />

                    {!eatery.accepting_orders && (
                        <p className="rounded-xl bg-black/40 px-3 py-2 text-sm">{t("not_accepting")}</p>
                    )}

                    <div className="mt-2 flex w-full flex-wrap gap-3">
                        <Link href="/menu" className="btn bg-white text-primary hover:bg-cream">
                            {t("order_now")}
                        </Link>
                        {call && (
                            <a href={call} className="btn border-2 border-white text-white hover:bg-white/10">
                                <IconPhone className="h-5 w-5" />
                                {t("call_now")}
                            </a>
                        )}
                        {directions && (
                            <a
                                href={directions}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn border-2 border-white text-white hover:bg-white/10"
                            >
                                <IconPin className="h-5 w-5" />
                                {t("directions")}
                            </a>
                        )}
                    </div>
                </div>
            </section>

            <div className="space-y-8 px-4 py-6">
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
                    <nav aria-label={t("menu")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                        {categories.map((c) => (
                            <Link
                                key={c.id}
                                href={`/menu#cat-${c.id}`}
                                className="flex min-h-[44px] shrink-0 items-center rounded-full border border-stone-300 bg-white px-5 text-sm font-semibold hover:border-primary hover:text-primary"
                            >
                                {pick(lang, c.name_en, c.name_ur)}
                            </Link>
                        ))}
                    </nav>
                )}

                {/* POPULAR */}
                <section aria-labelledby="popular-h">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 id="popular-h" className="text-xl font-bold">
                            {t("popular")}
                        </h2>
                        <Link href="/menu" className="py-2 font-semibold text-primary">
                            {t("see_all")}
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