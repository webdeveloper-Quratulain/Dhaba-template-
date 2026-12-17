"use client";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

export interface CartLine {
    id: string;
    name_en: string;
    name_ur: string | null;
    price: number; // effective price (special price if any)
    image_url: string | null;
    qty: number;
    note: string;
}
export type NewCartLine = Omit<CartLine, "qty" | "note">;

interface CartCtx {
    lines: CartLine[];
    tableNo: string;
    hydrated: boolean;
    count: number;
    subtotal: number;
    add: (item: NewCartLine, qty?: number) => void;
    setQty: (id: string, qty: number) => void;
    setNote: (id: string, note: string) => void;
    remove: (id: string) => void;
    clear: () => void;
    setTableNo: (v: string) => void;
}

const KEY = "cart_v1";
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
    const [lines, setLines] = useState<CartLine[]>([]);
    const [tableNo, setTableNoState] = useState("");
    const [hydrated, setHydrated] = useState(false);

    // Load once from the phone's storage
    useEffect(() => {
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as { lines?: CartLine[]; tableNo?: string };
                if (Array.isArray(parsed.lines)) setLines(parsed.lines);
                if (typeof parsed.tableNo === "string") setTableNoState(parsed.tableNo);
            }
        } catch {
            /* ignore corrupted storage */
        }
        setHydrated(true);
    }, []);

    // Save on every change
    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(KEY, JSON.stringify({ lines, tableNo }));
        } catch {
            /* storage full or blocked */
        }
    }, [lines, tableNo, hydrated]);

    const add = useCallback((item: NewCartLine, qty = 1) => {
        setLines((prev) => {
            const found = prev.find((l) => l.id === item.id);
            if (found) {
                return prev.map((l) =>
                    l.id === item.id ? { ...l, qty: Math.min(50, l.qty + qty), price: item.price } : l
                );
            }
            return [...prev, { ...item, qty, note: "" }];
        });
    }, []);

    const setQty = useCallback((id: string, qty: number) => {
        setLines((prev) =>
            qty <= 0
                ? prev.filter((l) => l.id !== id)
                : prev.map((l) => (l.id === id ? { ...l, qty: Math.min(50, qty) } : l))
        );
    }, []);

    const setNote = useCallback((id: string, note: string) => {
        setLines((prev) => prev.map((l) => (l.id === id ? { ...l, note } : l)));
    }, []);

    const remove = useCallback((id: string) => {
        setLines((prev) => prev.filter((l) => l.id !== id));
    }, []);

    const clear = useCallback(() => setLines([]), []);
    const setTableNo = useCallback((v: string) => setTableNoState(v.slice(0, 10)), []);

    const value = useMemo<CartCtx>(
        () => ({
            lines,
            tableNo,
            hydrated,
            count: lines.reduce((s, l) => s + l.qty, 0),
            subtotal: lines.reduce((s, l) => s + l.qty * l.price, 0),
            add,
            setQty,
            setNote,
            remove,
            clear,
            setTableNo,
        }),
        [lines, tableNo, hydrated, add, setQty, setNote, remove, clear, setTableNo]
    );

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartCtx {
    const v = useContext(Ctx);
    if (!v) throw new Error("useCart must be used inside <CartProvider>");
    return v;
}