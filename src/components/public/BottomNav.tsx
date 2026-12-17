"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/i18n/LangProvider";
import { useCart } from "@/store/cart";
import { IconCart, IconHome, IconMenu, IconPhone } from "@/components/ui/Icons";
import type { TKey } from "@/lib/i18n/dictionary";

const TABS: { href: string; key: TKey; icon: typeof IconHome }[] = [
    { href: "/", key: "home", icon: IconHome },
    { href: "/menu", key: "menu", icon: IconMenu },
    { href: "/checkout", key: "cart", icon: IconCart },
    { href: "/contact", key: "contact", icon: IconPhone },
];

export default function BottomNav() {
    const { t } = useLang();
    const pathname = usePathname();
    const { count, hydrated } = useCart();

    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

    return (
        <nav
            aria-label="Main"
            className="no-print fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-brand pb-[env(safe-area-inset-bottom)] md:hidden"
        >
            {TABS.map(({ href, key, icon: Icon }) => {
                const active = isActive(href);
                const showBadge = href === "/checkout" && hydrated && count > 0;
                return (
                    <Link
                        key={href}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={`relative flex min-h-[62px] flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${active ? "text-accent" : "text-cream/80"
                            }`}
                    >
                        {active && (
                            <span aria-hidden className="absolute top-0 h-1 w-10 rounded-b-full bg-accent" />
                        )}
                        <span className="relative">
                            <Icon className="h-6 w-6" />
                            {showBadge && (
                                <span className="absolute -end-2 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">
                                    {count}
                                </span>
                            )}
                        </span>
                        {t(key)}
                    </Link>
                );
            })}
        </nav>
    );
}