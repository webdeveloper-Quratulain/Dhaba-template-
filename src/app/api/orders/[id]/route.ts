import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { SITE } from "@/config/site";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
    if (!z.string().uuid().safeParse(params.id).success) {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    try {
        const db = createAdminClient();
        const { data: eatery } = await db.from("eateries").select("id").eq("slug", SITE.slug).maybeSingle();
        if (!eatery) return NextResponse.json({ error: "server" }, { status: 500 });

        const { data } = await db
            .from("orders")
            .select("status, order_no")
            .eq("id", params.id)
            .eq("eatery_id", eatery.id)
            .maybeSingle();
        if (!data) return NextResponse.json({ error: "not_found" }, { status: 404 });
        return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
    } catch {
        return NextResponse.json({ error: "server" }, { status: 500 });
    }
}