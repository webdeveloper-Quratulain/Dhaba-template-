import { ImageResponse } from "next/og";
import { getEatery } from "@/lib/data";
export const runtime = "edge";
import { SITE } from "@/config/site";

export async function GET(_req: Request, { params }: { params: { size: string } }) {
    const size = params.size === "512" ? 512 : 192;
    let letter = "D";
    let color: string = SITE.defaultPrimary;
    try {
        const e = await getEatery();
        if (e) {
            letter = (e.name_en.trim().charAt(0) || "D").toUpperCase();
            color = e.primary_color;
        }
    } catch {
        /* use defaults */
    }

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: color,
                    color: "#ffffff",
                    fontSize: size * 0.55,
                    fontWeight: 700,
                }}
            >
                {letter}
            </div>
        ),
        {
            width: size,
            height: size,
            headers: { "Cache-Control": "public, max-age=86400" },
        }
    );
}