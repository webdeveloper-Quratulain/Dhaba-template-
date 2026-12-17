export default function DishArt({ className = "" }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 200 170"
            preserveAspectRatio="xMidYMax meet"
            aria-hidden="true"
            className={className}
        >
            <path d="M70 52 Q62 38 72 26 Q80 16 72 6" fill="none" stroke="#FFF6E6" strokeWidth="3" strokeLinecap="round" />
            <path d="M100 48 Q92 32 102 20 Q110 10 102 0" fill="none" stroke="#FFF6E6" strokeWidth="3" strokeLinecap="round" />
            <path d="M130 52 Q122 38 132 26 Q140 16 132 6" fill="none" stroke="#FFF6E6" strokeWidth="3" strokeLinecap="round" />
            <path d="M28 104 Q28 164 100 164 Q172 164 172 104 Z" fill="#B33A1E" />
            <path d="M44 112 Q46 150 70 158" fill="none" stroke="#D9593A" strokeWidth="5" strokeLinecap="round" />
            <circle cx="26" cy="112" r="6" fill="#5C1B0A" />
            <circle cx="174" cy="112" r="6" fill="#5C1B0A" />
            <ellipse cx="100" cy="104" rx="72" ry="13" fill="#5C1B0A" />
            <path d="M38 104 Q60 62 100 60 Q140 62 162 104 Q100 118 38 104Z" fill="#F7E4A6" />
            <circle cx="76" cy="86" r="3" fill="#F2A33A" />
            <circle cx="118" cy="78" r="3" fill="#F2A33A" />
            <circle cx="96" cy="96" r="3" fill="#F2A33A" />
            <circle cx="136" cy="94" r="3" fill="#F2A33A" />
            <circle cx="62" cy="98" r="3" fill="#F2A33A" />
            <rect x="84" y="70" width="16" height="11" rx="4" fill="#8A4B24" transform="rotate(-18 92 75)" />
            <rect x="116" y="88" width="16" height="11" rx="4" fill="#8A4B24" transform="rotate(14 124 93)" />
            <rect x="58" y="86" width="14" height="10" rx="4" fill="#8A4B24" transform="rotate(10 65 91)" />
            <ellipse cx="102" cy="64" rx="8" ry="4" fill="#3B6D11" transform="rotate(-25 102 64)" />
            <ellipse cx="112" cy="68" rx="7" ry="3.5" fill="#639922" transform="rotate(20 112 68)" />
            <circle cx="86" cy="62" r="6" fill="#E24B4A" />
        </svg>
    );
}