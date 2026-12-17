import { z } from "zod";
import { isValidPkMobile } from "./whatsapp";

export const orderSchema = z
    .object({
        type: z.enum(["dine_in", "takeaway", "delivery"]),
        tableNo: z.string().trim().max(10).optional(),
        customerName: z.string().trim().max(80).optional(),
        phone: z.string().trim().max(20).optional(),
        address: z.string().trim().max(300).optional(),
        notes: z.string().trim().max(300).optional(),
        items: z
            .array(
                z.object({
                    id: z.string().uuid(),
                    qty: z.number().int().min(1).max(50),
                    note: z.string().trim().max(120).optional(),
                })
            )
            .min(1)
            .max(50),
    })
    .superRefine((v, ctx) => {
        const need = (path: string, ok: boolean, message = "required") => {
            if (!ok) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });
        };
        if (v.type === "dine_in") {
            need("tableNo", !!v.tableNo);
        }
        if (v.type === "takeaway") {
            need("customerName", !!v.customerName);
            need("phone", !!v.phone && isValidPkMobile(v.phone), "invalid_phone");
        }
        if (v.type === "delivery") {
            need("customerName", !!v.customerName);
            need("phone", !!v.phone && isValidPkMobile(v.phone), "invalid_phone");
            need("address", !!v.address && v.address.length >= 5);
        }
    });

export type OrderInput = z.infer<typeof orderSchema>;

export const reviewSchema = z.object({
    name: z.string().trim().min(2).max(60),
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().max(500).optional(),
});

export type ReviewInput = z.infer<typeof reviewSchema>;