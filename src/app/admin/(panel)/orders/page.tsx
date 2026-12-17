import { requireOwnerStrict } from "@/lib/admin";
import OrdersBoard from "@/components/admin/OrdersBoard";

export default async function AdminOrdersPage() {
    const { eatery } = await requireOwnerStrict();
    return (
        <OrdersBoard
            eateryId={eatery.id}
            eateryName={eatery.name_en}
            currency={eatery.currency_symbol}
            timezone={eatery.timezone}
        />
    );
}