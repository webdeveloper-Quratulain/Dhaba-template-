import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
    title: "Admin",
    robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
    return (
        <div dir="ltr" lang="en" className="min-h-screen bg-stone-100 font-sans leading-normal">
            {children}
        </div>
    );
}