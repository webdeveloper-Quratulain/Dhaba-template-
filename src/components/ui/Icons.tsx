type P = { className?: string };

const base = {
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
};

export const IconHome = ({ className }: P) => (
    <svg {...base} className={className}>
        <path d="M3 11l9-8 9 8" />
        <path d="M5 10v10h14V10" />
    </svg>
);

export const IconMenu = ({ className }: P) => (
    <svg {...base} className={className}>
        <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
);

export const IconCart = ({ className }: P) => (
    <svg {...base} className={className}>
        <circle cx="9" cy="20" r="1.5" />
        <circle cx="18" cy="20" r="1.5" />
        <path d="M2 3h3l3 12h11l2-8H6" />
    </svg>
);

export const IconPhone = ({ className }: P) => (
    <svg {...base} className={className}>
        <path d="M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />
    </svg>
);

export const IconPin = ({ className }: P) => (
    <svg {...base} className={className}>
        <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.5" />
    </svg>
);

export const IconPlus = ({ className }: P) => (
    <svg {...base} className={className}>
        <path d="M12 5v14M5 12h14" />
    </svg>
);

export const IconMinus = ({ className }: P) => (
    <svg {...base} className={className}>
        <path d="M5 12h14" />
    </svg>
);