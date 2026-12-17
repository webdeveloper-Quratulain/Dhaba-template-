import { cookies } from "next/headers";
import type { Lang } from "@/types/db";

export function getLang(fallback: Lang = "en"): Lang {
    const v = cookies().get("lang")?.value;
    return v === "ur" || v === "en" ? v : fallback;
}