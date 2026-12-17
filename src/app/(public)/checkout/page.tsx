import type { Metadata } from "next";
import { getEatery } from "@/lib/data";
import { getLang } from "@/lib/i18n/getLang";
import { pick } from "@/lib/i18n/t";
import CheckoutClient from "@/components/public/CheckoutClient";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default async function CheckoutPage() {
    const eatery = await getEatery();
    if (!eatery) return null;
    const lang = getLang(eatery.default_lang);

    return (
        <CheckoutClient
            eateryName={pick(lang, eatery.name_en, eatery.name_en)}
            whatsapp={eatery.whatsapp}
            currency={eatery.currency_symbol}
            dineIn={eatery.dine_in_enabled}
            takeaway={eatery.takeaway_enabled}
            deliveryEnabled={eatery.delivery_enabled}
            deliveryFee={eatery.delivery_fee}
            minDelivery={eatery.min_delivery_order}
            accepting={eatery.accepting_orders}
        />
    );
}