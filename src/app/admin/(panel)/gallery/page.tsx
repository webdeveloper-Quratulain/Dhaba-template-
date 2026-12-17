import { requireOwnerStrict } from "@/lib/admin";
import GalleryManager from "@/components/admin/GalleryManager";

export default async function AdminGalleryPage() {
    const { eatery } = await requireOwnerStrict();
    return <GalleryManager eateryId={eatery.id} />;
}