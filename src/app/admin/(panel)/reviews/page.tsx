import { requireOwnerStrict } from "@/lib/admin";
import ReviewsManager from "@/components/admin/ReviewsManager";

export default async function AdminReviewsPage() {
    const { eatery } = await requireOwnerStrict();
    return <ReviewsManager eateryId={eatery.id} timezone={eatery.timezone} />;
}