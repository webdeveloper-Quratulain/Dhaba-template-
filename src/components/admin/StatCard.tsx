export default function StatCard({
    label,
    value,
    tone = "default",
}: {
    label: string;
    value: string | number;
    tone?: "default" | "alert";
}) {
    return (
        <div
            className={`card p-4 ${tone === "alert" ? "border-blue-500 bg-blue-50" : ""}`}
        >
            <p className="text-sm font-medium text-stone-600">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-ink md:text-3xl">{value}</p>
        </div>
    );
}