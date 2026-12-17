import { requireOwnerStrict } from "@/lib/admin";
import SettingsForm from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
    const { eatery } = await requireOwnerStrict();
    return <SettingsForm eatery={eatery} />;
}