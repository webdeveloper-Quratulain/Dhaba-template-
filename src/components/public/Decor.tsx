export function Skyline({ className = "" }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 400 140"
            preserveAspectRatio="xMidYMax meet"
            fill="currentColor"
            aria-hidden="true"
            className={className}
        >
            {/* left minaret */}
            <rect x="11" y="50" width="14" height="90" />
            <path d="M9 50 L18 30 L27 50Z" />
            <circle cx="18" cy="24" r="4" />
            {/* left dome */}
            <rect x="40" y="100" width="70" height="40" />
            <path d="M48 100 a27 27 0 0 1 54 0Z" />
            <rect x="74" y="68" width="2" height="6" />
            <circle cx="75" cy="66" r="3" />
            {/* left small minaret */}
            <rect x="113" y="80" width="10" height="60" />
            <path d="M111 80 L118 64 L125 80Z" />
            {/* right small minaret */}
            <rect x="277" y="80" width="10" height="60" />
            <path d="M275 80 L282 64 L289 80Z" />
            {/* right dome */}
            <rect x="290" y="100" width="70" height="40" />
            <path d="M298 100 a27 27 0 0 1 54 0Z" />
            <rect x="324" y="68" width="2" height="6" />
            <circle cx="325" cy="66" r="3" />
            {/* right minaret */}
            <rect x="375" y="50" width="14" height="90" />
            <path d="M373 50 L382 30 L391 50Z" />
            <circle cx="382" cy="24" r="4" />
        </svg>
    );
}

export function DiamondStrip({ className = "" }: { className?: string }) {
    return (
        <svg height="14" aria-hidden="true" className={`block w-full ${className}`}>
            <defs>
                <pattern id="diamond-strip" width="28" height="14" patternUnits="userSpaceOnUse">
                    <path d="M14 1 L22 7 L14 13 L6 7Z" fill="currentColor" />
                </pattern>
            </defs>
            <rect width="100%" height="14" fill="url(#diamond-strip)" />
        </svg>
    );
}