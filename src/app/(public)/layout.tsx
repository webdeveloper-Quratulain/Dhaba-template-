import type { ReactNode } from "react";
import { getEatery } from "@/lib/data";
import { getLang } from "@/lib/i18n/getLang";
import Header from "@/components/public/Header";
import BottomNav from "@/components/public/BottomNav";
import Footer from "@/components/public/Footer";
import PwaClient from "@/components/public/PwaClient";

export default async function PublicLayout({ children }: { children: ReactNode }) {
    const eatery = await getEatery();
    if (!eatery) return null;
    const lang = getLang(eatery.default_lang);

    return (
        <div className="public-site">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
            >
                Skip to content
            </a>
            <PwaClient />
            <Header nameEn={eatery.name_en} nameUr={eatery.name_ur} logoUrl={eatery.logo_url} />
            <main id="main" className="mx-auto min-h-[70vh] w-full max-w-5xl">
                {children}
            </main>
            <Footer eatery={eatery} lang={lang} />
            <BottomNav />
        </div>
    );
}