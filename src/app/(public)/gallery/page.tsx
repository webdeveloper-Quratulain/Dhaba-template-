import type { Metadata } from "next";
import Image from "next/image";
import { getEatery, getGallery } from "@/lib/data";
import { getLang } from "@/lib/i18n/getLang";
import { pick, translate } from "@/lib/i18n/t";


export const metadata: Metadata = { title: "Gallery" };

export default async function GalleryPage() {
    const eatery = await getEatery();
    if (!eatery) return null;
    const lang = getLang(eatery.default_lang);
    const images = await getGallery(eatery.id);
    const name = pick(lang, eatery.name_en, eatery.name_ur);

    return (
        <div className="px-4 pb-28 pt-6 md:pb-10">
            <h1 className="mb-4 text-2xl font-bold md:text-3xl">{translate(lang, "gallery")}</h1>

            {images.length === 0 ? (
                <div className="card p-10 text-center text-stone-600">
                    <div className="mb-2 text-5xl" aria-hidden>
                        📷
                    </div>
                    {translate(lang, "no_gallery")}
                </div>
            ) : (
                <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
                    {images.map((img) => {
                        const caption = pick(lang, img.caption_en, img.caption_ur);
                        return (
                            <li key={img.id} className="relative aspect-square overflow-hidden rounded-2xl bg-stone-200">
                                <Image
                                    src={img.url}
                                    alt={caption || name}
                                    fill
                                    sizes="(min-width: 768px) 33vw, 50vw"
                                    className="object-cover"
                                />
                                {caption && (
                                    <span className="absolute inset-x-0 bottom-0 bg-black/60 px-3 py-2 text-sm text-white">
                                        {caption}
                                    </span>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}