import type { Metadata } from "next";
import Image from "next/image";
import { getEatery } from "@/lib/data";
import { getLang } from "@/lib/i18n/getLang";
import { pick, translate } from "@/lib/i18n/t";
import { directionsUrl, telUrl } from "@/lib/links";
import TimingsList from "@/components/public/TimingsList";
import { IconPhone, IconPin } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
    const eatery = await getEatery();
    if (!eatery) return null;
    const lang = getLang(eatery.default_lang);

    const name = pick(lang, eatery.name_en, eatery.name_ur);
    const about = pick(lang, eatery.about_en, eatery.about_ur) || pick(lang, eatery.tagline_en, eatery.tagline_ur);
    const address = pick(lang, eatery.address_en, eatery.address_ur);
    const call = telUrl(eatery.phone);
    const directions = directionsUrl(eatery);

    return (
        <div className="space-y-6 px-4 pb-28 pt-6 md:pb-10">
            <h1 className="text-2xl font-bold md:text-3xl">{translate(lang, "about_us")}</h1>

            {eatery.hero_url && (
                <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-stone-200">
                    <Image
                        src={eatery.hero_url}
                        alt={name}
                        fill
                        sizes="(min-width: 1024px) 1024px, 100vw"
                        className="object-cover"
                    />
                </div>
            )}

            <section className="card p-5">
                <h2 className="mb-2 text-xl font-bold">{name}</h2>
                {about ? (
                    <p className="whitespace-pre-line leading-relaxed text-stone-800">{about}</p>
                ) : null}
            </section>

            <div className="grid gap-4 md:grid-cols-2">
                <section className="card p-5" aria-labelledby="time-h">
                    <h2 id="time-h" className="mb-2 text-lg font-bold">
                        {translate(lang, "our_timings")}
                    </h2>
                    <TimingsList hours={eatery.hours} timezone={eatery.timezone} lang={lang} />
                </section>

                <section className="card space-y-3 p-5" aria-labelledby="addr-h">
                    <h2 id="addr-h" className="text-lg font-bold">
                        {translate(lang, "address_label")}
                    </h2>
                    {address && <p className="text-stone-800">{address}</p>}
                    <div className="flex flex-wrap gap-3">
                        {call && (
                            <a href={call} className="btn btn-primary">
                                <IconPhone className="h-5 w-5" />
                                {translate(lang, "call_now")}
                            </a>
                        )}
                        {directions && (
                            <a href={directions} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                                <IconPin className="h-5 w-5" />
                                {translate(lang, "directions")}
                            </a>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}