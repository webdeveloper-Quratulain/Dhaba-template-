export default function Loading() {
    return (
        <div className="space-y-4 p-4" role="status" aria-busy="true">
            <div className="h-56 animate-pulse rounded-3xl bg-stone-200" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-stone-200" />
            <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
            <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
            <span className="sr-only">Loading…</span>
        </div>
    );
}