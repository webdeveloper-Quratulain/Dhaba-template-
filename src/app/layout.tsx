import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Inter, Noto_Naskh_Arabic, Playfair_Display } from "next/font/google";
import "./globals.css";
import { getEatery } from "@/lib/data";
import { getLang } from "@/lib/i18n/getLang";
import { pick } from "@/lib/i18n/t";
import { LangProvider } from "@/lib/i18n/LangProvider";
import { CartProvider } from "@/store/cart";
import { SITE, hexToRgbTriplet } from "@/config/site";
import type { Eatery } from "@/types/db";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
  variable: "--font-urdu",
  display: "swap",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

async function safeEatery(): Promise<{ eatery: Eatery | null; error: string | null }> {
  try {
    return { eatery: await getEatery(), error: null };
  } catch (e) {
    return { eatery: null, error: e instanceof Error ? e.message : "Unknown error" };
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const { eatery } = await safeEatery();
  const lang = getLang(eatery?.default_lang ?? "en");
  const name = eatery ? pick(lang, eatery.name_en, eatery.name_ur) : "Eatery";
  const tagline = eatery ? pick(lang, eatery.tagline_en, eatery.tagline_ur) : "";
  const address = eatery ? pick(lang, eatery.address_en, eatery.address_ur) : "";
  const description = [tagline, address].filter(Boolean).join(" | ") || name;
  const image = eatery?.hero_url || eatery?.logo_url || undefined;

  return {
    metadataBase: new URL(SITE.url),
    title: {
      default: tagline ? `${name} | ${tagline}` : name,
      template: `%s | ${name}`,
    },
    description,
    icons: {
      icon: [{ url: "/pwa-icon/192", sizes: "192x192", type: "image/png" }],
      apple: "/pwa-icon/192",
    },
    applicationName: name,
    appleWebApp: { capable: true, title: name, statusBarStyle: "default" },
    openGraph: {
      type: "website",
      siteName: name,
      title: name,
      description,
      images: image ? [image] : undefined,
      locale: lang === "ur" ? "ur_PK" : "en_PK",
    },
    twitter: {
      card: "summary_large_image",
      title: name,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { eatery } = await safeEatery();
  return {
    width: "device-width",
    initialScale: 1,
    themeColor: eatery?.brand_color ?? SITE.defaultBrand,
  };
}

function SetupNeeded({ error }: { error: string | null }) {
  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="mb-3 text-2xl font-bold">Setup needed</h1>
      {error ? (
        <p className="mb-3 rounded-xl bg-red-50 p-3 text-red-800">Database error: {error}</p>
      ) : (
        <p className="mb-3 rounded-xl bg-amber-50 p-3 text-amber-900">
          No eatery found with slug <b>{SITE.slug}</b>.
        </p>
      )}
      <ol className="list-decimal space-y-1 ps-5 text-stone-700">
        <li>
          Check <code>.env.local</code>: the Supabase URL and keys must be correct.
        </li>
        <li>
          Check <code>EATERY_SLUG</code> matches the slug in the <code>eateries</code> table.
        </li>
        <li>
          Run <code>schema.sql</code> and then <code>seed.sql</code> in the Supabase SQL Editor.
        </li>
        <li>Stop the server (Ctrl+C) and run npm run dev again after changing .env.local.</li>
      </ol>
    </main>
  );
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { eatery, error } = await safeEatery();
  const lang = getLang(eatery?.default_lang ?? "en");

  const style = {
    "--c-primary": hexToRgbTriplet(eatery?.primary_color ?? SITE.defaultPrimary),
    "--c-accent": hexToRgbTriplet(eatery?.accent_color ?? SITE.defaultAccent, "242 163 58"),
    "--c-brand": hexToRgbTriplet(eatery?.brand_color ?? SITE.defaultBrand, "15 61 46"),
  } as CSSProperties;

  return (
    <html
      lang={lang}
      dir={lang === "ur" ? "rtl" : "ltr"}
      className={`${inter.variable} ${naskh.variable} ${playfair.variable}`}
      style={style}
    >
      <body>
        {eatery ? (
          <LangProvider lang={lang}>
            <CartProvider>{children}</CartProvider>
          </LangProvider>
        ) : (
          <SetupNeeded error={error} />
        )}
      </body>
    </html>
  );
}