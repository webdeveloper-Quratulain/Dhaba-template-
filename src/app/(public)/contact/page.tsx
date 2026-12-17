import type { Metadata } from "next";
import { getEatery } from "@/lib/data";
import { getLang } from "@/lib/i18n/getLang";
import { pick, translate } from "@/lib/i18n/t";
import { directionsUrl, mapEmbedUrl, telUrl } from "@/lib/links";
import { whatsappUrl } from "@/lib/whatsapp";
import TimingsList from "@/components/public/TimingsList";
import { IconPhone, IconPin } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
    const eatery = await getEatery();
    if (!eatery) return null;
    const lang = getLang(eatery.default_lang);

    const name = pick(lang, eatery.name_en, eatery.name_ur);
    const address = pick(lang, eatery.address_en, eatery.address_ur);
    const call = telUrl(eatery.phone);
    const directions = directionsUrl(eatery);
    const map = mapEmbedUrl(eatery);
    const wa = eatery.whatsapp ? whatsappUrl(eatery.whatsapp, "Assalam o Alaikum") : null;

    return (
        <div className="space-y-6 px-4 pb-28 pt-6 md:pb-10">
            <h1 className="text-2xl font-bold md:text-3xl">{translate(lang, "contact")}</h1>

            <section className="card space-y-3 p-5">
                <h2 className="text-lg font-bold">{name}</h2>
                {address && <p className="text-stone-800">{address}</p>}
                {eatery.phone && (
                    <p className="text-lg font-semibold" dir="ltr">
                        {eatery.phone}
                    </p>
                )}
                <div className="flex flex-wrap gap-3">
                    {call && (
                        <a href={call} className="btn btn-primary">
                            <IconPhone className="h-5 w-5" />
                            {translate(lang, "call_now")}
                        </a>
                    )}
                    {wa && (
                        <a
                            href={wa}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn bg-green-700 text-white hover:bg-green-800"
                        >
                            {translate(lang, "whatsapp_chat")}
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

            {map && (
                <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-200">
                    <iframe
                        src={map}
                        title={`${name} - ${translate(lang, "directions")}`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-72 w-full border-0 md:h-96"
                        allowFullScreen
                    />
                </div>
            )}

            <section className="card p-5" aria-labelledby="c-time">
                <h2 id="c-time" className="mb-2 text-lg font-bold">
                    {translate(lang, "our_timings")}
                </h2>
                <TimingsList hours={eatery.hours} timezone={eatery.timezone} lang={lang} />
            </section>
        </div>
    );
}