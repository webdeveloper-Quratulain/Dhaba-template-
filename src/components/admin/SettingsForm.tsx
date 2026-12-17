"use client";
import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { DAY_ORDER } from "@/lib/hours";
import { isValidPkMobile } from "@/lib/whatsapp";
import ImageUploader from "./ImageUploader";
import HoursEditor from "./HoursEditor";
import Toggle from "@/components/ui/Toggle";
import type { Eatery, Hours, Lang } from "@/types/db";

interface Form {
    name_en: string;
    name_ur: string;
    tagline_en: string;
    tagline_ur: string;
    about_en: string;
    about_ur: string;
    logo_url: string | null;
    hero_url: string | null;
    primary_color: string;
    accent_color: string;
    brand_color: string;
    phone: string;
    whatsapp: string;
    address_en: string;
    address_ur: string;
    lat: string;
    lng: string;
    map_embed_url: string;
    currency_symbol: string;
    delivery_enabled: boolean;
    delivery_fee: string;
    min_delivery_order: string;
    dine_in_enabled: boolean;
    takeaway_enabled: boolean;
    accepting_orders: boolean;
    default_lang: Lang;
    hours: Hours;
    facebook_url: string;
    instagram_url: string;
}

function initial(e: Eatery): Form {
    return {
        name_en: e.name_en,
        name_ur: e.name_ur ?? "",
        tagline_en: e.tagline_en ?? "",
        tagline_ur: e.tagline_ur ?? "",
        about_en: e.about_en ?? "",
        about_ur: e.about_ur ?? "",
        logo_url: e.logo_url,
        hero_url: e.hero_url,
        primary_color: e.primary_color,
        accent_color: e.accent_color,
        brand_color: e.brand_color ?? "#0F3D2E",
        phone: e.phone ?? "",
        whatsapp: e.whatsapp ?? "",
        address_en: e.address_en ?? "",
        address_ur: e.address_ur ?? "",
        lat: e.lat != null ? String(e.lat) : "",
        lng: e.lng != null ? String(e.lng) : "",
        map_embed_url: e.map_embed_url ?? "",
        currency_symbol: e.currency_symbol,
        delivery_enabled: e.delivery_enabled,
        delivery_fee: String(e.delivery_fee),
        min_delivery_order: String(e.min_delivery_order),
        dine_in_enabled: e.dine_in_enabled,
        takeaway_enabled: e.takeaway_enabled,
        accepting_orders: e.accepting_orders,
        default_lang: e.default_lang,
        hours: e.hours ?? {},
        facebook_url: e.facebook_url ?? "",
        instagram_url: e.instagram_url ?? "",
    };
}

/** Owners often paste the whole <iframe ...> code. We keep only the link. */
function cleanMap(v: string): string {
    const s = v.trim();
    const m = /src\s*=\s*["']([^"']+)["']/i.exec(s);
    return (m ? m[1] : s).replace(/&amp;/g, "&");
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="card space-y-4 p-4">
            <h2 className="text-lg font-bold">{title}</h2>
            {children}
        </section>
    );
}

function Field({
    id,
    label,
    error,
    hint,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    children: ReactNode;
}) {
    return (
        <div>
            <label htmlFor={id} className="label">
                {label}
            </label>
            {children}
            {hint && !error && <p className="mt-1 text-sm text-stone-600">{hint}</p>}
            {error && <p className="mt-1 text-sm font-medium text-red-700">{error}</p>}
        </div>
    );
}

function SwitchRow({
    label,
    hint,
    checked,
    onChange,
}: {
    label: string;
    hint?: string;
    checked: boolean;
    onChange: (v: boolean) => void;
}) {
    return (
        <div className="flex items-center justify-between gap-3 py-1">
            <div>
                <p className="font-semibold">{label}</p>
                {hint && <p className="text-sm text-stone-600">{hint}</p>}
            </div>
            <Toggle checked={checked} onChange={onChange} label={label} />
        </div>
    );
}

export default function SettingsForm({ eatery }: { eatery: Eatery }) {
    const router = useRouter();
    const supabase = useMemo(() => createClient(), []);
    const [f, setF] = useState<Form>(() => initial(eatery));
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [serverError, setServerError] = useState("");
    const [saved, setSaved] = useState(false);
    const [busy, setBusy] = useState(false);

    function set<K extends keyof Form>(key: K, value: Form[K]) {
        setSaved(false);
        setF((p) => ({ ...p, [key]: value }));
    }

    function validate(): Record<string, string> {
        const e: Record<string, string> = {};
        if (!f.name_en.trim()) e.name_en = "Enter the eatery name.";
        if (f.phone.trim() && f.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid phone number.";
        if (f.whatsapp.trim() && !isValidPkMobile(f.whatsapp)) {
            e.whatsapp = "Enter a mobile number like 0300-1234567.";
        }
        if (!f.currency_symbol.trim()) e.currency_symbol = "Enter a currency, for example Rs.";

        const hasLat = f.lat.trim() !== "";
        const hasLng = f.lng.trim() !== "";
        if (hasLat !== hasLng) {
            e.lat = "Enter both latitude and longitude, or leave both empty.";
        } else if (hasLat && hasLng) {
            const la = Number(f.lat);
            const lo = Number(f.lng);
            if (!Number.isFinite(la) || la < -90 || la > 90) e.lat = "Latitude must be a number between -90 and 90.";
            if (!Number.isFinite(lo) || lo < -180 || lo > 180) e.lng = "Longitude must be a number between -180 and 180.";
        }

        const map = cleanMap(f.map_embed_url);
        if (map && !/^https:\/\/(www\.google\.com|maps\.google\.com)\/maps/i.test(map)) {
            e.map_embed_url = "Paste the Google Maps embed link (see the steps below).";
        }

        for (const k of ["delivery_fee", "min_delivery_order"] as const) {
            const v = f[k].trim();
            if (v === "" || !/^\d{1,6}$/.test(v)) e[k] = "Enter a whole number (0 or more).";
        }

        for (const k of ["facebook_url", "instagram_url"] as const) {
            const v = f[k].trim();
            if (v && !/^https?:\/\//i.test(v)) e[k] = "The link must start with https://";
        }

        for (const d of DAY_ORDER) {
            const h = f.hours[d];
            if (!h || h.closed) continue;
            if (h.slots.length === 0) {
                e.hours = "Add a timing for each open day, or switch the day to Closed.";
                break;
            }
            if (h.slots.some((s) => !s.from || !s.to || s.from === s.to)) {
                e.hours = "Check the timings: opening and closing time must be different.";
                break;
            }
        }
        return e;
    }

    async function save(ev: React.FormEvent) {
        ev.preventDefault();
        if (busy) return;
        const errs = validate();
        setErrors(errs);
        setServerError("");
        setSaved(false);
        if (Object.keys(errs).length) {
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        const map = cleanMap(f.map_embed_url);
        const row = {
            name_en: f.name_en.trim(),
            name_ur: f.name_ur.trim() || null,
            tagline_en: f.tagline_en.trim() || null,
            tagline_ur: f.tagline_ur.trim() || null,
            about_en: f.about_en.trim() || null,
            about_ur: f.about_ur.trim() || null,
            logo_url: f.logo_url,
            hero_url: f.hero_url,
            primary_color: f.primary_color,
            accent_color: f.accent_color,
            brand_color: f.brand_color,
            phone: f.phone.trim() || null,
            whatsapp: f.whatsapp.trim() || null,
            address_en: f.address_en.trim() || null,
            address_ur: f.address_ur.trim() || null,
            lat: f.lat.trim() === "" ? null : Number(f.lat),
            lng: f.lng.trim() === "" ? null : Number(f.lng),
            map_embed_url: map || null,
            currency_symbol: f.currency_symbol.trim(),
            delivery_enabled: f.delivery_enabled,
            delivery_fee: Number(f.delivery_fee),
            min_delivery_order: Number(f.min_delivery_order),
            dine_in_enabled: f.dine_in_enabled,
            takeaway_enabled: f.takeaway_enabled,
            accepting_orders: f.accepting_orders,
            default_lang: f.default_lang,
            hours: f.hours,
            facebook_url: f.facebook_url.trim() || null,
            instagram_url: f.instagram_url.trim() || null,
        };

        setBusy(true);
        const { data, error } = await supabase.from("eateries").update(row).eq("id", eatery.id).select("id");
        setBusy(false);

        if (error || !data || data.length === 0) {
            setServerError("Could not save. Check your internet and make sure you are signed in as the owner.");
            return;
        }
        setF((p) => ({ ...p, map_embed_url: map }));
        setSaved(true);
        router.refresh();
    }

    const hasErrors = Object.keys(errors).length > 0;

    return (
        <form onSubmit={save} noValidate className="space-y-4 pb-32">
            <h1 className="text-2xl font-bold">Settings</h1>

            {hasErrors && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 font-semibold text-red-800">
                    Please fix the highlighted problems below.
                </p>
            )}

            <Section title="Eatery">
                <Field id="s-name" label="Name (English) *" error={errors.name_en}>
                    <input id="s-name" className="input" value={f.name_en} maxLength={80} onChange={(e) => set("name_en", e.target.value)} aria-invalid={!!errors.name_en} />
                </Field>
                <Field id="s-name-ur" label="Name (Urdu)">
                    <input id="s-name-ur" className="input" dir="rtl" lang="ur" value={f.name_ur} maxLength={80} onChange={(e) => set("name_ur", e.target.value)} />
                </Field>
                <Field id="s-tag" label="Tagline (English)">
                    <input id="s-tag" className="input" value={f.tagline_en} maxLength={120} onChange={(e) => set("tagline_en", e.target.value)} />
                </Field>
                <Field id="s-tag-ur" label="Tagline (Urdu)">
                    <input id="s-tag-ur" className="input" dir="rtl" lang="ur" value={f.tagline_ur} maxLength={120} onChange={(e) => set("tagline_ur", e.target.value)} />
                </Field>
                <Field id="s-about" label="About us (English)">
                    <textarea id="s-about" className="input min-h-[120px]" value={f.about_en} maxLength={1000} onChange={(e) => set("about_en", e.target.value)} />
                </Field>
                <Field id="s-about-ur" label="About us (Urdu)">
                    <textarea id="s-about-ur" className="input min-h-[120px]" dir="rtl" lang="ur" value={f.about_ur} maxLength={1000} onChange={(e) => set("about_ur", e.target.value)} />
                </Field>
            </Section>

            <Section title="Logo, photo and colors">
                <ImageUploader eateryId={eatery.id} folder="branding" value={f.logo_url} onChange={(u) => set("logo_url", u)} label="Logo (square works best)" maxSide={400} />
                <ImageUploader eateryId={eatery.id} folder="branding" value={f.hero_url} onChange={(u) => set("hero_url", u)} label="Main photo for the home page" maxSide={1280} />

                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <label htmlFor="s-c0" className="label">Header color</label>
                        <input id="s-c0" type="color" value={f.brand_color} onChange={(e) => set("brand_color", e.target.value)} className="h-14 w-full cursor-pointer rounded-xl border border-stone-300 bg-white p-1" />
                    </div>
                    <div>
                        <label htmlFor="s-c1" className="label">Button color</label>
                        <input id="s-c1" type="color" value={f.primary_color} onChange={(e) => set("primary_color", e.target.value)} className="h-14 w-full cursor-pointer rounded-xl border border-stone-300 bg-white p-1" />
                    </div>
                    <div>
                        <label htmlFor="s-c2" className="label">Highlight color</label>
                        <input id="s-c2" type="color" value={f.accent_color} onChange={(e) => set("accent_color", e.target.value)} className="h-14 w-full cursor-pointer rounded-xl border border-stone-300 bg-white p-1" />
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-xl px-5 py-3 font-bold text-white" style={{ background: f.primary_color }}>
                        Button preview
                    </span>
                    <span className="rounded-xl px-5 py-3 font-bold text-stone-900" style={{ background: f.accent_color }}>
                        Highlight preview
                    </span>
                </div>
                <p className="text-sm text-stone-600">
                    Choose a main color that is dark enough for white text to be easy to read.
                </p>
            </Section>

            <Section title="Contact">
                <Field id="s-phone" label="Phone number" error={errors.phone} hint="Used for the Call button.">
                    <input id="s-phone" className="input" type="tel" inputMode="tel" dir="ltr" placeholder="0300-1234567" value={f.phone} maxLength={20} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone} />
                </Field>
                <Field id="s-wa" label="WhatsApp number for orders" error={errors.whatsapp} hint="New orders are sent to this number.">
                    <input id="s-wa" className="input" type="tel" inputMode="tel" dir="ltr" placeholder="0300-1234567" value={f.whatsapp} maxLength={20} onChange={(e) => set("whatsapp", e.target.value)} aria-invalid={!!errors.whatsapp} />
                </Field>
                <Field id="s-fb" label="Facebook link" error={errors.facebook_url}>
                    <input id="s-fb" className="input" type="url" dir="ltr" placeholder="https://facebook.com/…" value={f.facebook_url} onChange={(e) => set("facebook_url", e.target.value)} />
                </Field>
                <Field id="s-ig" label="Instagram link" error={errors.instagram_url}>
                    <input id="s-ig" className="input" type="url" dir="ltr" placeholder="https://instagram.com/…" value={f.instagram_url} onChange={(e) => set("instagram_url", e.target.value)} />
                </Field>
            </Section>

            <Section title="Address and map">
                <Field id="s-addr" label="Address (English)">
                    <textarea id="s-addr" className="input min-h-[72px]" value={f.address_en} maxLength={200} onChange={(e) => set("address_en", e.target.value)} />
                </Field>
                <Field id="s-addr-ur" label="Address (Urdu)">
                    <textarea id="s-addr-ur" className="input min-h-[72px]" dir="rtl" lang="ur" value={f.address_ur} maxLength={200} onChange={(e) => set("address_ur", e.target.value)} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                    <Field id="s-lat" label="Latitude" error={errors.lat}>
                        <input id="s-lat" className="input" inputMode="decimal" dir="ltr" placeholder="32.5839" value={f.lat} onChange={(e) => set("lat", e.target.value)} />
                    </Field>
                    <Field id="s-lng" label="Longitude" error={errors.lng}>
                        <input id="s-lng" className="input" inputMode="decimal" dir="ltr" placeholder="71.5370" value={f.lng} onChange={(e) => set("lng", e.target.value)} />
                    </Field>
                </div>
                <p className="rounded-xl bg-stone-50 p-3 text-sm text-stone-700">
                    <b>How to get these:</b> open Google Maps on your phone, press and hold on your eatery, and
                    the numbers appear (for example 32.5839, 71.5370). Tap them to copy. The first number is
                    latitude and the second is longitude. They power the Directions button and the map.
                </p>
                <Field id="s-map" label="Google Maps embed link (optional)" error={errors.map_embed_url} hint="If you leave this empty, the map is made from latitude and longitude.">
                    <textarea id="s-map" className="input min-h-[72px]" dir="ltr" placeholder="Paste the embed code or link here" value={f.map_embed_url} onChange={(e) => set("map_embed_url", e.target.value)} aria-invalid={!!errors.map_embed_url} />
                </Field>
            </Section>

            <Section title="Timings">
                <HoursEditor value={f.hours} onChange={(h) => set("hours", h)} />
                {errors.hours && <p className="text-sm font-medium text-red-700">{errors.hours}</p>}
            </Section>

            <Section title="Orders and delivery">
                <div className="divide-y divide-stone-200">
                    <SwitchRow label="Accepting online orders" hint="Switch off when the kitchen is closed or too busy." checked={f.accepting_orders} onChange={(v) => set("accepting_orders", v)} />
                    <SwitchRow label="Dine-in" checked={f.dine_in_enabled} onChange={(v) => set("dine_in_enabled", v)} />
                    <SwitchRow label="Takeaway" checked={f.takeaway_enabled} onChange={(v) => set("takeaway_enabled", v)} />
                    <SwitchRow label="Delivery" checked={f.delivery_enabled} onChange={(v) => set("delivery_enabled", v)} />
                </div>
                {f.delivery_enabled && (
                    <div className="grid grid-cols-2 gap-3">
                        <Field id="s-fee" label="Delivery fee" error={errors.delivery_fee}>
                            <input id="s-fee" className="input" inputMode="numeric" value={f.delivery_fee} onChange={(e) => set("delivery_fee", e.target.value.replace(/\D/g, ""))} maxLength={6} />
                        </Field>
                        <Field id="s-min" label="Minimum order for delivery" error={errors.min_delivery_order}>
                            <input id="s-min" className="input" inputMode="numeric" value={f.min_delivery_order} onChange={(e) => set("min_delivery_order", e.target.value.replace(/\D/g, ""))} maxLength={6} />
                        </Field>
                    </div>
                )}
                <Field id="s-cur" label="Currency symbol" error={errors.currency_symbol}>
                    <input id="s-cur" className="input" value={f.currency_symbol} maxLength={6} onChange={(e) => set("currency_symbol", e.target.value)} />
                </Field>
            </Section>

            <Section title="Language">
                <Field id="s-lang" label="Website language for new visitors" hint="Visitors can still switch language with the button on the website.">
                    <select id="s-lang" className="input" value={f.default_lang} onChange={(e) => set("default_lang", e.target.value as Lang)}>
                        <option value="en">English</option>
                        <option value="ur">اردو (Urdu)</option>
                    </select>
                </Field>
            </Section>

            {serverError && (
                <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
                    {serverError}
                </p>
            )}
            {saved && (
                <p role="status" className="rounded-xl bg-green-50 p-3 font-semibold text-green-900">
                    ✅ Saved. The website shows the changes within about 30 seconds.
                </p>
            )}

            <div className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
                <div className="mx-auto max-w-5xl">
                    <button type="submit" disabled={busy} className="btn btn-primary w-full !min-h-[52px] text-lg">
                        {busy ? "Saving…" : "Save settings"}
                    </button>
                </div>
            </div>
        </form>
    );
}