"use client";
import { useEffect } from "react";
import { useLang } from "@/lib/i18n/LangProvider";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    const { t } = useLang();

    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="text-5xl" aria-hidden>
                ⚠️
            </div>
            <p className="text-lg font-semibold">{t("err_generic")}</p>
            <button onClick={reset} className="btn btn-primary">
                {t("err_retry")}
            </button>
        </main>
    );
}