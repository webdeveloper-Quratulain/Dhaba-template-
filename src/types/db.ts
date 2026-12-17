export type Lang = "en" | "ur";
export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type OrderType = "dine_in" | "takeaway" | "delivery";
export type OrderStatus = "new" | "preparing" | "ready" | "completed" | "cancelled";

export interface HourSlot {
    from: string; // "06:00"
    to: string; // "23:30" (if earlier than "from", it means after midnight)
}
export interface DayHours {
    closed: boolean;
    slots: HourSlot[];
}
export type Hours = Partial<Record<DayKey, DayHours>>;

export interface Eatery {
    id: string;
    slug: string;
    name_en: string;
    name_ur: string | null;
    tagline_en: string | null;
    tagline_ur: string | null;
    about_en: string | null;
    about_ur: string | null;
    logo_url: string | null;
    hero_url: string | null;
    primary_color: string;
    accent_color: string;
    brand_color: string;
    phone: string | null;
    whatsapp: string | null;
    address_en: string | null;
    address_ur: string | null;
    lat: number | null;
    lng: number | null;
    map_embed_url: string | null;
    currency_symbol: string;
    delivery_enabled: boolean;
    delivery_fee: number;
    min_delivery_order: number;
    dine_in_enabled: boolean;
    takeaway_enabled: boolean;
    accepting_orders: boolean;
    default_lang: Lang;
    timezone: string;
    hours: Hours;
    facebook_url: string | null;
    instagram_url: string | null;
    order_counter: number;
}

export interface Category {
    id: string;
    eatery_id: string;
    name_en: string;
    name_ur: string | null;
    sort_order: number;
    is_active: boolean;
}

export interface MenuItem {
    id: string;
    eatery_id: string;
    category_id: string | null;
    name_en: string;
    name_ur: string | null;
    description_en: string | null;
    description_ur: string | null;
    price: number;
    image_url: string | null;
    is_veg: boolean;
    is_available: boolean;
    is_popular: boolean;
    is_special_today: boolean;
    special_price: number | null;
    sort_order: number;
}

export interface Order {
    id: string;
    eatery_id: string;
    order_no: number;
    type: OrderType;
    table_no: string | null;
    customer_name: string | null;
    phone: string | null;
    address: string | null;
    notes: string | null;
    subtotal: number;
    delivery_fee: number;
    total: number;
    status: OrderStatus;
    created_at: string;
    order_items?: OrderItem[];
}

export interface OrderItem {
    id: string;
    order_id: string;
    menu_item_id: string | null;
    name_snapshot: string;
    price_snapshot: number;
    qty: number;
    item_note: string | null;
}

export interface Review {
    id: string;
    eatery_id: string;
    name: string;
    rating: number;
    comment: string | null;
    is_approved: boolean;
    created_at: string;
}

export interface GalleryImage {
    id: string;
    eatery_id: string;
    url: string;
    caption_en: string | null;
    caption_ur: string | null;
    sort_order: number;
}