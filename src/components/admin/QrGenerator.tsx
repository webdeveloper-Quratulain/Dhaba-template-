"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface Code {
    label: string;
    url: string;
    img: string;
}

export default function QrGenerator({
    eateryName,
    defaultBase,
}: {
    eateryName: string;
    defaultBase: string;
}) {
    const [base, setBase] = useState(defaultBase);
    const [from, setFrom] = useState("1");
    const [to, setTo] = useState("10");
    const [general, setGeneral] = useState(true);
    const [codes, setCodes] = useState<Code[]>([]);
    const [origin, setOrigin] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function generate() {
        setError("");
        let o: string;
        try {
            const u = new URL(base.trim());
            if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("bad");
            o = u.origin;
        } catch {
            setError("Enter your website address, like https://mydhaba.com");
            return;
        }
        const a = parseInt(from, 10);
        const b = parseInt(to, 10);
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a) {
            setError("Enter a valid table range, for example 1 to 10.");
            return;
        }
        if (b - a + 1 > 60) {
            setError("You can make at most 60 tables at a time.");
            return;
        }

        setBusy(true);
        try {
            const list: { label: string; url: string }[] = [];
            if (general) list.push({ label: "", url: `${o}/menu` });
            for (let n = a; n <= b; n++) list.push({ label: String(n), url: `${o}/menu?table=${n}` });
            const out = await Promise.all(
                list.map(async (c) => ({
                    ...c,
                    img: await QRCode.toDataURL(c.url, { width: 480, margin: 1, errorCorrectionLevel: "M" }),
                }))
            );
            setCodes(out);
            setOrigin(o);
        } catch {
            setError("Could not create the QR codes. Try again.");
        } finally {
            setBusy(false);
        }
    }

    useEffect(() => {
        generate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const isLocal = /localhost|127\.0\.0\.1|192\.168\./.test(origin);

    return (
        <div className="space-y-4">
            <div className="no-print space-y-4">
                <h1 className="text-2xl font-bold">QR codes</h1>
                <p className="text-stone-700">
                    Print one QR code for each table. When a customer scans it, the menu opens with their table
                    number already filled in.
                </p>

                <div className="card space-y-3 p-4">
                    <div>
                        <label htmlFor="q-base" className="label">
                            Website address
                        </label>
                        <input
                            id="q-base"
                            className="input"
                            type="url"
                            dir="ltr"
                            value={base}
                            onChange={(e) => setBase(e.target.value)}
                            placeholder="https://mydhaba.com"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="q-from" className="label">
                                From table
                            </label>
                            <input id="q-from" className="input" inputMode="numeric" value={from} onChange={(e) => setFrom(e.target.value.replace(/\D/g, ""))} maxLength={3} />
                        </div>
                        <div>
                            <label htmlFor="q-to" className="label">
                                To table
                            </label>
                            <input id="q-to" className="input" inputMode="numeric" value={to} onChange={(e) => setTo(e.target.value.replace(/\D/g, ""))} maxLength={3} />
                        </div>
                    </div>
                    <label className="flex min-h-[48px] items-center gap-3 font-semibold">
                        <input type="checkbox" checked={general} onChange={(e) => setGeneral(e.target.checked)} className="h-6 w-6" />
                        Also make one general menu QR (no table)
                    </label>
                    {error && (
                        <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
                            {error}
                        </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                        <button onClick={generate} disabled={busy} className="btn btn-primary flex-1">
                            {busy ? "Creating…" : "Create QR codes"}
                        </button>
                        <button onClick={() => window.print()} disabled={busy || codes.length === 0} className="btn btn-outline flex-1">
                            🖨️ Print
                        </button>
                    </div>
                </div>

                {isLocal && (
                    <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900">
                        This address only works on your own computer. Customers&apos; phones cannot open it. After you put
                        the website online, enter the real address above and create the codes again before printing.
                    </p>
                )}
            </div>

            {busy && codes.length === 0 ? (
                <div className="no-print h-40 animate-pulse rounded-2xl bg-stone-200" role="status" aria-busy="true" />
            ) : codes.length === 0 ? null : (
                <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 print:grid-cols-2 print:gap-4">
                    {codes.map((c) => (
                        <li key={c.url} className="break-inside-avoid rounded-2xl border border-stone-400 bg-white p-4 text-center">
                            <p className="text-lg font-extrabold">{eateryName}</p>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={c.img} alt={`QR code for ${c.label ? "table " + c.label : "the menu"}`} className="mx-auto my-2 w-full max-w-[220px]" />
                            <p className="font-semibold">Scan to see the menu and order</p>
                            <p dir="rtl" lang="ur" className="font-urdu text-sm">
                                مینو دیکھنے اور آرڈر کرنے کے لیے اسکین کریں
                            </p>
                            <p className="mt-2 text-3xl font-extrabold">{c.label ? `Table ${c.label}` : "Menu"}</p>
                            <a href={c.img} download={`qr-${c.label ? "table-" + c.label : "menu"}.png`} className="no-print mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-primary">
                                Download image
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}