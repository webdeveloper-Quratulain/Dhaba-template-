"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LangToggle from "./LangToggle";
import { useLang } from "@/lib/i18n/LangProvider";
import { useCart } from "@/store/cart";
import { IconCart } from "@/components/ui/Icons";
import type { TKey } from "@/lib/i18n/dictionary";

const LINKS: { href: string; key: TKey }[] = [
    { href: "/", key: "home" },
    { href: "/menu", key: "menu" },
    { href: "/about", key: "about" },
    { href: "/gallery", key: "gallery" },
    { href: "/reviews", key: "reviews" },
    { href: "/contact", key: "contact" },
];

export default function Header({
    nameEn,
    nameUr,
    logoUrl,
}: {
    nameEn: string;
    nameUr: string | null;
    logoUrl: string | null;
}) {
    const { t, pick } = useLang();
    const pathname = usePathname();
    const { count, hydrated } = useCart();
    const name = pick(nameEn, nameUr);

    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

    return (
        <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
                <Link href="/" className="flex min-w-0 items-center gap-2" aria-label={name}>
                    {logoUrl ? (
                        <Image
                            src={logoUrl}
                            alt=""
                            width={40}
                            height={40}
                            className="h-10 w-10 shrink-0 rounded-xl object-cover"
                        />
                    ) : (
                        <span
                            aria-hidden
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-bold text-white"
                        >
                            {nameEn.charAt(0)}
                        </span>
                    )}
                    <span className="truncate text-lg font-bold">{name}</span>
                </Link>

                <nav className="ms-auto hidden items-center gap-1 md:flex" aria-label="Main">
                    {LINKS.map((l) => (
                        <Link
                            key={l.href}
                            href={l.href}
                            aria-current={isActive(l.href) ? "page" : undefined}
                            className={`rounded-lg px-3 py-2 text-sm font-semibold ${isActive(l.href) ? "bg-primary/10 text-primary" : "text-stone-700 hover:bg-stone-100"
                                }`}
                        >
                            {t(l.key)}
                        </Link>
                    ))}
                    <Link
                        href="/checkout"
                        className="relative ms-1 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white"
                    >
                        <IconCart className="h-5 w-5" />
                        {t("cart")}
                        {hydrated && count > 0 && (
                            <span className="rounded-full bg-white px-2 text-xs font-bold text-primary">{count}</span>
                        )}
                    </Link>
                </nav>

                <div className="ms-auto md:ms-2">
                    <LangToggle />
                </div>
            </div>
        </header>
    );
}