"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton({ className = "" }: { className?: string }) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);

    async function out() {
        setBusy(true);
        try {
            await createClient().auth.signOut();
        } finally {
            router.replace("/admin/login");
            router.refresh();
        }
    }

    return (
        <button onClick={out} disabled={busy} className={className}>
            {busy ? "…" : "Sign out"}
        </button>
    );
}