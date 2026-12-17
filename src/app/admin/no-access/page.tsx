import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/admin";
import NoAccess from "@/components/admin/NoAccess";

export const dynamic = "force-dynamic";

export default async function NoAccessPage() {
    const { eatery, isOwner, user } = await requireOwner();
    if (eatery && isOwner) redirect("/admin");
    return <NoAccess email={user.email ?? ""} noEatery={!eatery} />;
}