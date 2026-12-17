"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import SignOutButton from "./SignOutButton";

const TABS = [
    { href: "/admin", label: "Dashboard", icon: "📊" },
    { href: "/admin/orders", label: "Orders", icon: "🧾" },
    { href: "/admin/menu", label: "Menu", icon: "🍽️" },
    { href: "/admin/reviews", label: "Reviews", icon: "⭐" },
    { href: "/admin/gallery", label: "Gallery", icon: "📷" },
    { href: "/admin/qr", label: "QR codes", icon: "🔳" },
    { href: "/admin/settings", label: "Settings", icon: "⚙️" },
];

function beep(ctx: AudioContext) {
    const t0 = ctx.currentTime;
    [880, 1175, 880, 1175].forEach((freq, i) => {
        const start = t0 + i * 0.22;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.5, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.22);
    });
}

export default function AdminShell({
    eateryId,
    eateryName,
    children,
}: {
    eateryId: string;
    eateryName: string;
    children: ReactNode;
}) {
    const pathname = usePathname();
    const supabase = useMemo(() => createClient(), []);
    const [newCount, setNewCount] = useState(0);
    const [soundOn, setSoundOn] = useState(false);
    const ctxRef = useRef<AudioContext | null>(null);
    const prevCount = useRef(0);

    const refreshCount = useCallback(async () => {
        const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
        const { count, error } = await supabase
            .from("orders")
            .select("id", { count: "exact", head: true })
            .eq("eatery_id", eateryId)
            .eq("status", "new")
            .gte("created_at", since);
        if (!error) setNewCount(count ?? 0);
    }, [supabase, eateryId]);

    // Live updates + backup polling
    useEffect(() => {
        refreshCount();

        const onChange = () => {
            refreshCount();
            window.dispatchEvent(new Event("orders-changed"));
        };

        const channel = supabase
            .channel(`orders-${eateryId}`)
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "orders", filter: `eatery_id=eq.${eateryId}` },
                onChange
            )
            .subscribe();

        const poll = setInterval(onChange, 30_000);
        const onLocal = () => refreshCount();
        window.addEventListener("orders-updated", onLocal);

        return () => {
            clearInterval(poll);
            window.removeEventListener("orders-updated", onLocal);
            supabase.removeChannel(channel);
        };
    }, [supabase, eateryId, refreshCount]);

    const ring = useCallback(() => {
        const ctx = ctxRef.current;
        if (!ctx) return;
        if (ctx.state === "suspended") ctx.resume().catch(() => { });
        try {
            beep(ctx);
            navigator.vibrate?.([300, 150, 300]);
        } catch {
            /* ignore */
        }
    }, []);

    // Beep when a new order arrives, then repeat every 6 seconds until handled
    useEffect(() => {
        if (!soundOn || newCount === 0) {
            prevCount.current = newCount;
            return;
        }
        if (newCount > prevCount.current) ring();
        prevCount.current = newCount;
        const id = setInterval(ring, 6000);
        return () => clearInterval(id);
    }, [newCount, soundOn, ring]);

    // Show the number of new orders in the browser tab title
    useEffect(() => {
        const base = document.title.replace(/^\(\d+\)\s/, "");
        document.title = newCount > 0 ? `(${newCount}) ${base}` : base;
    }, [newCount]);

    function toggleSound() {
        if (soundOn) {
            setSoundOn(false);
            return;
        }
        try {
            const Ctor =
                window.AudioContext ||
                (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (!ctxRef.current) ctxRef.current = new Ctor();
            ctxRef.current.resume().catch(() => { });
            beep(ctxRef.current);
            setSoundOn(true);
        } catch {
            /* sound not supported on this device */
        }
    }

    const isActive = (href: string) =>
        href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");

    return (
        <div className="min-h-screen pb-10">
            <header className="no-print sticky top-0 z-30 border-b border-stone-200 bg-white">
                <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2">
                    <p className="min-w-0 flex-1 truncate text-lg font-bold">{eateryName}</p>
                    <Link
                        href="/"
                        target="_blank"
                        className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-semibold text-primary"
                    >
                        View site
                    </Link>
                    <SignOutButton className="min-h-[44px] rounded-xl border border-stone-300 px-3 text-sm font-semibold" />
                </div>

                <nav aria-label="Admin" className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-2 pb-2">
                    {TABS.map((tab) => {
                        const active = isActive(tab.href);
                        const badge = tab.href === "/admin/orders" && newCount > 0;
                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                aria-current={active ? "page" : undefined}
                                className={`relative flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-sm font-bold ${active ? "bg-primary text-white" : "bg-stone-100 text-stone-800"
                                    }`}
                            >
                                <span aria-hidden>{tab.icon}</span>
                                {tab.label}
                                {badge && (
                                    <span className="ms-1 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-red-600 px-1.5 text-xs text-white">
                                        {newCount}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </header>

            <div className="mx-auto max-w-5xl space-y-3 px-3 pt-3">
                <button
                    onClick={toggleSound}
                    aria-pressed={soundOn}
                    className={`no-print flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm font-bold ${soundOn
                        ? "border-green-600 bg-green-50 text-green-900"
                        : "border-amber-500 bg-amber-50 text-amber-900"
                        }`}
                >
                    {soundOn ? "🔔 Sound alerts ON (tap to turn off)" : "🔕 Tap here to turn ON sound alerts"}
                </button>

                {newCount > 0 && (
                    <Link
                        href="/admin/orders"
                        role="alert"
                        className="no-print flex min-h-[56px] animate-pulse items-center justify-between rounded-2xl bg-blue-600 px-5 text-lg font-extrabold text-white shadow-lg"
                    >
                        <span>
                            🔔 {newCount} new {newCount === 1 ? "order" : "orders"}!
                        </span>
                        <span className="text-base">Open →</span>
                    </Link>
                )}

                <main>{children}</main>
            </div>
        </div>
    );
}