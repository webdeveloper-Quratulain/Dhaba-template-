import Link from "next/link";

export default function NotFound() {
    return (
        <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="text-5xl" aria-hidden>
                🍽️
            </div>
            <h1 className="text-2xl font-bold">Page not found / صفحہ نہیں ملا</h1>
            <Link href="/" className="btn btn-primary">
                Home / ہوم
            </Link>
        </main>
    );
}