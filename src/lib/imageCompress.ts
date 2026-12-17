export interface Compressed {
    blob: Blob;
    ext: "webp" | "jpg";
}

function loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Could not read the image"));
        img.src = url;
    });
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function compressImage(file: File, maxSide = 800, quality = 0.8): Promise<Compressed> {
    const url = URL.createObjectURL(file);
    try {
        const img = await loadImage(url);
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas not supported");
        ctx.drawImage(img, 0, 0, w, h);

        const webp = await toBlob(canvas, "image/webp", quality);
        if (webp && webp.type === "image/webp") return { blob: webp, ext: "webp" };

        const jpg = await toBlob(canvas, "image/jpeg", quality);
        if (!jpg) throw new Error("Could not compress the image");
        return { blob: jpg, ext: "jpg" };
    } finally {
        URL.revokeObjectURL(url);
    }
}