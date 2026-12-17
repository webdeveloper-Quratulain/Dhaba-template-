"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [show, setShow] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (busy) return;
        setError("");
        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }
        setBusy(true);
        try {
            const { error: err } = await createClient().auth.signInWithPassword({
                email: email.trim(),
                password,
            });
            if (err) {
                setError(
                    /invalid/i.test(err.message)
                        ? "Wrong email or password."
                        : "Could not sign in. Check your internet and try again."
                );
                return;
            }
            router.replace("/admin");
            router.refresh();
        } catch {
            setError("Could not sign in. Check your internet and try again.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-5">
            <form onSubmit={submit} noValidate className="card space-y-4 p-6">
                <div className="text-center">
                    <div className="mb-1 text-4xl" aria-hidden>
                        🍽️
                    </div>
                    <h1 className="text-2xl font-bold">Owner login</h1>
                </div>

                <div>
                    <label htmlFor="a-email" className="label">
                        Email
                    </label>
                    <input
                        id="a-email"
                        type="email"
                        inputMode="email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input"
                    />
                </div>

                <div>
                    <label htmlFor="a-pass" className="label">
                        Password
                    </label>
                    <div className="flex gap-2">
                        <input
                            id="a-pass"
                            type={show ? "text" : "password"}
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input"
                        />
                        <button
                            type="button"
                            onClick={() => setShow((s) => !s)}
                            className="btn btn-outline !px-4 text-sm"
                            aria-pressed={show}
                        >
                            {show ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>

                {error && (
                    <p role="alert" className="rounded-xl bg-red-50 p-3 font-medium text-red-800">
                        {error}
                    </p>
                )}

                <button type="submit" disabled={busy} className="btn btn-primary w-full">
                    {busy ? "Signing in…" : "Sign in"}
                </button>
                <Link href="/" className="block py-2 text-center font-medium text-primary">
                    ← Back to website
                </Link>
            </form>
        </main>
    );
}