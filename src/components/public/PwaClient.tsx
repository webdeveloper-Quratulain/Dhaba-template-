"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n/LangProvider";

interface InstallEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "install_dismissed";

export default function PwaClient() {
    const { t } = useLang();
    const [offline, setOffline] = useState(false);
    const [installEvt, setInstallEvt] = useState<InstallEvent | null>(null);


    // Service worker: only in production. In development, remove any old one.
    useEffect(() => {
        if (!("serviceWorker" in navigator)) return;
        if (process.env.NODE_ENV === "production") {
            navigator.serviceWorker.register("/sw.js").catch(() => { });
        } else {
            navigator.serviceWorker
                .getRegistrations()
                .then((list) => list.forEach((r) => r.unregister()))
                .catch(() => { });
            if ("caches" in window) {
                caches
                    .keys()
                    .then((keys) => keys.forEach((k) => caches.delete(k)))
                    .catch(() => { });
            }
        }
    }, []);

    // Online / offline bar
    useEffect(() => {
        const up = () => setOffline(false);
        const down = () => setOffline(true);
        setOffline(!navigator.onLine);
        window.addEventListener("online", up);
        window.addEventListener("offline", down);
        return () => {
            window.removeEventListener("online", up);
            window.removeEventListener("offline", down);
        };
    }, []);

    // Install prompt
    useEffect(() => {
        try {
            if (localStorage.getItem(DISMISS_KEY) === "1") return;
        } catch {
            /* storage blocked: still allow the prompt */
        }
        const onPrompt = (e: Event) => {
            e.preventDefault();
            setInstallEvt(e as InstallEvent);
        };
        const onInstalled = () => setInstallEvt(null);
        window.addEventListener("beforeinstallprompt", onPrompt);
        window.addEventListener("appinstalled", onInstalled);
        return () => {
            window.removeEventListener("beforeinstallprompt", onPrompt);
            window.removeEventListener("appinstalled", onInstalled);
        };
    }, []);

    async function install() {
        if (!installEvt) return;
        try {
            await installEvt.prompt();
            await installEvt.userChoice;
        } catch {
            /* ignore */
        }
        setInstallEvt(null);
    }

    function dismiss() {
        setInstallEvt(null);
        try {
            localStorage.setItem(DISMISS_KEY, "1");
        } catch {
            /* ignore */
        }
    }

    return (
        <>
            {offline && (
                <div role="status" className="bg-stone-900 px-4 py-2 text-center text-sm font-medium text-white">
                    {t("offline_notice")}
                </div>
            )}
            {installEvt && (
                <div className="flex items-center justify-between gap-3 bg-accent/30 px-4 py-2">
                    <span className="text-sm font-semibold">{t("install_app")}</span>
                    <div className="flex items-center gap-2">
                        <button onClick={install} className="btn btn-primary !min-h-[44px] !px-4 text-sm">
                            {t("install")}
                        </button>
                        <button
                            onClick={dismiss}
                            aria-label={t("close")}
                            className="flex h-11 w-11 items-center justify-center rounded-xl text-xl hover:bg-black/5"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}