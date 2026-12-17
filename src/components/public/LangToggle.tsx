"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n/LangProvider";

export default function LangToggle() {
    const { lang, t } = useLang();
    const router = useRouter();
    const [pending, start] = useTransition();

    function toggle() {
        const next = lang === "en" ? "ur" : "en";
        document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
        start(() => router.refresh());
    }

    return (
        <button
            onClick={toggle}
            disabled={pending}
            aria-label={lang === "en" ? "Switch to Urdu" : "Switch to English"}
            className="inline-flex min-h-[44px] items-center rounded-full border-2 border-accent px-4 text-sm font-bold text-accent transition hover:bg-white/10 active:scale-95 disabled:opacity-50"
        >
            {t("switch_lang")}
        </button>
    );
}