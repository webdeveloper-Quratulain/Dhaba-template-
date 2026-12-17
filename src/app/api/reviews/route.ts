import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { reviewSchema } from "@/lib/validators";
import { SITE } from "@/config/site";

export const dynamic = "force-dynamic";

// Max 3 reviews per 10 minutes per IP (best effort)
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
    const now = Date.now();
    const arr = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
    arr.push(now);
    hits.set(ip, arr);
    if (hits.size > 5000) hits.clear();
    return arr.length > 3;
}

export async function POST(req: Request) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "invalid" }, { status: 400 });
    }

    // Honeypot filled = bot. Pretend success, save nothing.
    if (typeof body === "object" && body && (body as { website?: unknown }).website) {
        return NextResponse.json({ ok: true });
    }

    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

    try {
        const db = createAdminClient();
        const { data: eatery } = await db.from("eateries").select("id").eq("slug", SITE.slug).maybeSingle();
        if (!eatery) return NextResponse.json({ error: "server" }, { status: 500 });

        const { error } = await db.from("reviews").insert({
            eatery_id: eatery.id,
            name: parsed.data.name,
            rating: parsed.data.rating,
            comment: parsed.data.comment || null,
            is_approved: false,
        });
        if (error) return NextResponse.json({ error: "server" }, { status: 500 });
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ error: "server" }, { status: 500 });
    }
}