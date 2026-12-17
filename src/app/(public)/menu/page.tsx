import type { Metadata } from "next";
import { getCategories, getEatery, getMenuItems } from "@/lib/data";
import MenuClient from "@/components/public/MenuClient";

export const metadata: Metadata = { title: "Menu" };

export default async function MenuPage({
    searchParams,
}: {
    searchParams: { table?: string | string[] };
}) {
    const eatery = await getEatery();
    if (!eatery) return null;

    const raw = Array.isArray(searchParams.table) ? searchParams.table[0] : searchParams.table;
    const table = String(raw ?? "")
        .replace(/[^\w-]/g, "")
        .slice(0, 10);

    const [categories, items] = await Promise.all([
        getCategories(eatery.id),
        getMenuItems(eatery.id),
    ]);

    return (
        <MenuClient
            categories={categories}
            items={items}
            currency={eatery.currency_symbol}
            table={table}
        />
    );
}