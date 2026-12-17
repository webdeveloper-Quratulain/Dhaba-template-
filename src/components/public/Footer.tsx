import Link from "next/link";
import type { Eatery, Lang } from "@/types/db";
import { pick, translate } from "@/lib/i18n/t";

export default function Footer({ eatery, lang }: { eatery: Eatery; lang: Lang }) {
    const name = pick(lang, eatery.name_en, eatery.name_ur);
    const links = [
        { href: "/about", label: translate(lang, "about") },
        { href: "/gallery", label: translate(lang, "gallery") },
        { href: "/reviews", label: translate(lang, "reviews") },
        { href: "/contact", label: translate(lang, "contact") },
    ];

    return (
        <footer className="mt-10 border-t border-stone-200 bg-white pb-24 pt-8 md:pb-8">
            <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4">
                <p className="text-lg font-bold">{name}</p>
                <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
                    {links.map((l) => (
                        <Link key={l.href} href={l.href} className="py-1 font-medium text-primary underline-offset-4 hover:underline">
                            {l.label}
                        </Link>
                    ))}
                </nav>
                {(eatery.facebook_url || eatery.instagram_url) && (
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        <span className="text-stone-600">{translate(lang, "follow_us")}:</span>
                        {eatery.facebook_url && (
                            <a href={eatery.facebook_url} target="_blank" rel="noopener noreferrer" className="py-1 font-medium text-primary">
                                Facebook
                            </a>
                        )}
                        {eatery.instagram_url && (
                            <a href={eatery.instagram_url} target="_blank" rel="noopener noreferrer" className="py-1 font-medium text-primary">
                                Instagram
                            </a>
                        )}
                    </div>
                )}
                <p className="text-sm text-stone-600">
                    © {new Date().getFullYear()} {name}
                </p>
            </div>
        </footer>
    );
}