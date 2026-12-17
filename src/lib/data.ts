import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { SITE } from "@/config/site";
import type { Category, Eatery, GalleryImage, MenuItem, Review } from "@/types/db";

function publicClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            auth: { persistSession: false, autoRefreshToken: false },
            global: {
                // Refresh cached data every 30 seconds so owner edits appear quickly
                fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 30 } }),
            },
        }
    );
}

export const getEatery = cache(async (): Promise<Eatery | null> => {
    const { data, error } = await publicClient()
        .from("eateries")
        .select("*")
        .eq("slug", SITE.slug)
        .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Eatery | null) ?? null;
});

export const getCategories = cache(async (eateryId: string): Promise<Category[]> => {
    const { data, error } = await publicClient()
        .from("categories")
        .select("*")
        .eq("eatery_id", eateryId)
        .eq("is_active", true)
        .order("sort_order");
    if (error) throw new Error(error.message);
    return (data as Category[]) ?? [];
});

export const getMenuItems = cache(async (eateryId: string): Promise<MenuItem[]> => {
    const { data, error } = await publicClient()
        .from("menu_items")
        .select("*")
        .eq("eatery_id", eateryId)
        .order("sort_order");
    if (error) throw new Error(error.message);
    return (data as MenuItem[]) ?? [];
});
export const getReviews = cache(async (eateryId: string): Promise<Review[]> => {
    const { data, error } = await publicClient()
        .from("reviews")
        .select("*")
        .eq("eatery_id", eateryId)
        .eq("is_approved", true)
        .order("created_at", { ascending: false })
        .limit(50);
    if (error) throw new Error(error.message);
    return (data as Review[]) ?? [];
});

export const getGallery = cache(async (eateryId: string): Promise<GalleryImage[]> => {
    const { data, error } = await publicClient()
        .from("gallery_images")
        .select("*")
        .eq("eatery_id", eateryId)
        .order("sort_order");
    if (error) throw new Error(error.message);
    return (data as GalleryImage[]) ?? [];
});