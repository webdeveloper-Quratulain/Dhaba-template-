import { requireOwnerStrict } from "@/lib/admin";
import MenuManager from "@/components/admin/MenuManager";

export default async function AdminMenuPage() {
    const { eatery } = await requireOwnerStrict();
    return <MenuManager eateryId={eatery.id} currency={eatery.currency_symbol} />;
}