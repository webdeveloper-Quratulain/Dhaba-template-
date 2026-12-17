import type { Metadata } from "next";
import { getEatery, getReviews } from "@/lib/data";
import { getLang } from "@/lib/i18n/getLang";
import { translate } from "@/lib/i18n/t";
import ReviewForm from "@/components/public/ReviewForm";
import Stars from "@/components/ui/Stars";

export const metadata: Metadata = { title: "Reviews" };

export default async function ReviewsPage() {
    const eatery = await getEatery();
    if (!eatery) return null;
    const lang = getLang(eatery.default_lang);
    const reviews = await getReviews(eatery.id);

    const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    const dateLocale = lang === "ur" ? "ur-PK" : "en-GB";

    return (
        <div className="space-y-6 px-4 pb-28 pt-6 md:pb-10">
            <h1 className="text-2xl font-bold md:text-3xl">{translate(lang, "reviews")}</h1>

            {reviews.length > 0 && (
                <div className="card flex items-center gap-4 p-4">
                    <span className="text-4xl font-extrabold text-primary" dir="ltr">
                        {avg.toFixed(1)}
                    </span>
                    <div>
                        <Stars value={avg} label={translate(lang, "stars_label", { n: avg.toFixed(1) })} />
                        <p className="text-sm text-stone-600">{translate(lang, "reviews_count", { n: reviews.length })}</p>
                    </div>
                </div>
            )}

            {reviews.length === 0 ? (
                <div className="card p-8 text-center text-stone-600">
                    <div className="mb-2 text-4xl" aria-hidden>
                        💬
                    </div>
                    {translate(lang, "no_reviews")}
                </div>
            ) : (
                <ul className="space-y-3">
                    {reviews.map((r) => (
                        <li key={r.id} className="card p-4">
                            <div className="flex items-center justify-between gap-3">
                                <p className="font-bold">{r.name}</p>
                                <time dateTime={r.created_at} className="text-sm text-stone-600">
                                    {new Date(r.created_at).toLocaleDateString(dateLocale, {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                    })}
                                </time>
                            </div>
                            <Stars value={r.rating} label={translate(lang, "stars_label", { n: r.rating })} />
                            {r.comment && <p className="mt-1 text-stone-800">{r.comment}</p>}
                        </li>
                    ))}
                </ul>
            )}

            <ReviewForm />
        </div>
    );
}