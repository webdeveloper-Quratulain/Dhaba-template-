export default function PlateArt({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
            <path d="M38 30 Q33 22 38 15" fill="none" stroke="#CC4A12" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
            <path d="M52 28 Q47 19 52 11" fill="none" stroke="#CC4A12" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
            <path d="M66 30 Q61 22 66 15" fill="none" stroke="#CC4A12" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
            <ellipse cx="50" cy="78" rx="36" ry="8" fill="#E9D3A8" />
            <path d="M16 54 Q16 80 50 80 Q84 80 84 54 Z" fill="#CC4A12" />
            <ellipse cx="50" cy="54" rx="34" ry="8" fill="#8F2D12" />
            <path d="M20 54 Q32 34 50 33 Q68 34 80 54 Q50 63 20 54Z" fill="#F7E4A6" />
            <circle cx="38" cy="47" r="2.2" fill="#F2A33A" />
            <circle cx="58" cy="43" r="2.2" fill="#F2A33A" />
            <circle cx="48" cy="52" r="2.2" fill="#F2A33A" />
            <rect x="47" y="38" width="9" height="6" rx="2.5" fill="#8A4B24" transform="rotate(-15 51 41)" />
            <rect x="62" y="49" width="9" height="6" rx="2.5" fill="#8A4B24" transform="rotate(12 66 52)" />
        </svg>
    );
}