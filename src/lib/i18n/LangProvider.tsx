"use client";
import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import type { Lang } from "@/types/db";
import type { TKey } from "./dictionary";
import { translate, pick } from "./t";

interface LangCtx {
    lang: Lang;
    dir: "ltr" | "rtl";
    t: (key: TKey, vars?: Record<string, string | number>) => string;
    pick: (en: string | null | undefined, ur: string | null | undefined) => string;
}

const Ctx = createContext<LangCtx | null>(null);

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
    const t = useCallback(
        (key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
        [lang]
    );
    const p = useCallback(
        (en: string | null | undefined, ur: string | null | undefined) => pick(lang, en, ur),
        [lang]
    );
    const value = useMemo<LangCtx>(
        () => ({ lang, dir: lang === "ur" ? "rtl" : "ltr", t, pick: p }),
        [lang, t, p]
    );
    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLang(): LangCtx {
    const v = useContext(Ctx);
    if (!v) throw new Error("useLang must be used inside <LangProvider>");
    return v;
}