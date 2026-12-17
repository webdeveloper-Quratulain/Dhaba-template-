import { requireOwnerStrict } from "@/lib/admin";
import { SITE } from "@/config/site";
import QrGenerator from "@/components/admin/QrGenerator";

export default async function AdminQrPage() {
    const { eatery } = await requireOwnerStrict();
    return <QrGenerator eateryName={eatery.name_en} defaultBase={SITE.url} />;
}