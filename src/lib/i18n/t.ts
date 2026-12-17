import type { Lang } from "@/types/db";
import { dictionaries, type TKey } from "./dictionary";

export function translate(
    lang: Lang,
    key: TKey,
    vars?: Record<string, string | number>
): string {
    let text = dictionaries[lang][key] ?? dictionaries.en[key] ?? key;
    if (vars) {
        for (const [k, v] of Object.entries(vars)) {
            text = text.replaceAll(`{${k}}`, String(v));
        }
    }
    return text;
}

/** Pick the Urdu text when language is Urdu and it exists, else English. */
export function pick(lang: Lang, en: string | null | undefined, ur: string | null | undefined): string {
    if (lang === "ur" && ur && ur.trim()) return ur;
    return en ?? "";
}