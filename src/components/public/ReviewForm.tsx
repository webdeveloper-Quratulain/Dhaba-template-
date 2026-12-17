"use client";
import { useState } from "react";
import { useLang } from "@/lib/i18n/LangProvider";

export default function ReviewForm() {
    const { t } = useLang();
    const [rating, setRating] = useState(0);
    const [name, setName] = useState("");
    const [comment, setComment] = useState("");
    const [website, setWebsite] = useState(""); // honeypot: real people never fill this
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [serverError, setServerError] = useState("");
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (busy) return;

        const errs: Record<string, string> = {};
        if (name.trim().length < 2) errs.name = t("err_required");
        if (rating < 1) errs.rating = t("err_required");
        setErrors(errs);
        setServerError("");
        if (Object.keys(errs).length) return;

        setBusy(true);
        try {
            const res = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: name.trim(),
                    rating,
                    comment: comment.trim() || undefined,
                    website,
                }),
            });
            if (res.ok) setDone(true);
            else setServerError(t("err_generic"));
        } catch {
            setServerError(t("err_generic"));
        } finally {
            setBusy(false);
        }
    }

    if (done) {
        return (
            <p role="status" className="card bg-green-50 p-5 font-semibold text-green-900">
                ✅ {t("review_thanks")}
            </p>
        );
    }

    return (
        <form onSubmit={submit} noValidate className="card relative space-y-4 p-5">
            <h2 className="text-lg font-bold">{t("write_review")}</h2>

            <div>
                <span id="rate-label" className="label">
                    {t("your_rating")}
                </span>
                <div role="radiogroup" aria-labelledby="rate-label" className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <button
                            key={n}
                            type="button"
                            role="radio"
                            aria-checked={rating === n}
                            aria-label={String(n)}
                            onClick={() => setRating(n)}
                            className={`flex h-12 w-12 items-center justify-center rounded-xl text-3xl active:scale-95 ${n <= rating ? "text-amber-600" : "text-stone-400"
                                }`}
                        >
                            {n <= rating ? "★" : "☆"}
                        </button>
                    ))}
                </div>
                {errors.rating && <p className="mt-1 text-sm text-red-700">{errors.rating}</p>}
            </div>

            <div>
                <label htmlFor="r-name" className="label">
                    {t("your_name")}
                </label>
                <input
                    id="r-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input"
                    maxLength={60}
                    autoComplete="name"
                    aria-invalid={!!errors.name}
                />
                {errors.name && <p className="mt-1 text-sm text-red-700">{errors.name}</p>}
            </div>

            <div>
                <label htmlFor="r-comment" className="label">
                    {t("your_review")}
                </label>
                <textarea
                    id="r-comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="input min-h-[96px]"
                    maxLength={500}
                />
            </div>

            {/* Honeypot, hidden from people */}
            <div aria-hidden className="absolute -start-[9999px] top-0 h-0 w-0 overflow-hidden">
                <label>
                    Website
                    <input
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                    />
                </label>
            </div>

            {serverError && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
                    {serverError}
                </p>
            )}

            <button type="submit" disabled={busy} className="btn btn-primary w-full">
                {busy ? t("loading") : t("submit")}
            </button>
        </form>
    );
}