import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SITE } from "@/config/site";
import type { Eatery } from "@/types/db";

/** Logged-in user + whether they own this deployment's eatery. */
export const requireOwner = cache(async () => {
    const supabase = createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/admin/login");

    const { data: eatery } = await supabase
        .from("eateries")
        .select("*")
        .eq("slug", SITE.slug)
        .maybeSingle();

    if (!eatery) {
        return { supabase, user, eatery: null as Eatery | null, isOwner: false };
    }

    const { data: member } = await supabase
        .from("eatery_owners")
        .select("eatery_id")
        .eq("eatery_id", eatery.id)
        .eq("user_id", user.id)
        .maybeSingle();

    return { supabase, user, eatery: eatery as Eatery, isOwner: !!member };
});

/** For admin pages: only continues if the user really owns this eatery. */
export async function requireOwnerStrict() {
    const ctx = await requireOwner();
    if (!ctx.eatery || !ctx.isOwner) redirect("/admin/no-access");
    return { supabase: ctx.supabase, user: ctx.user, eatery: ctx.eatery };
}