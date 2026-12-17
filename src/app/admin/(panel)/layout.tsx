import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/admin";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: ReactNode }) {
    const { eatery, isOwner } = await requireOwner();
    if (!eatery || !isOwner) redirect("/admin/no-access");

    return (
        <AdminShell eateryId={eatery.id} eateryName={eatery.name_en}>
            {children}
        </AdminShell>
    );
}