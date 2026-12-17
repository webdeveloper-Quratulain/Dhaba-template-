export default function Stars({ value, label }: { value: number; label: string }) {
    const full = Math.round(value);
    return (
        <span role="img" aria-label={label} className="inline-flex text-xl leading-none text-amber-600">
            {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} aria-hidden>
                    {n <= full ? "★" : "☆"}
                </span>
            ))}
        </span>
    );
}