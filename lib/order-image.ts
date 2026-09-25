import fs from "fs/promises";
import path from "path";

/**
 * يحوّل finalPreviewUrl (سواء كان Data URL base64 أو مسار محلي داخل public/uploads)
 * إلى Buffer صالح للاستخدام في التصدير (Excel/ZIP/PDF).
 * يعيد null إن تعذر الوصول للصورة (الطالب لم يُنهِ التصميم مثلًا).
 */
export async function getOrderPreviewBuffer(finalPreviewUrl: string | null): Promise<Buffer | null> {
  if (!finalPreviewUrl) return null;

  try {
    if (finalPreviewUrl.startsWith("data:image")) {
      const base64 = finalPreviewUrl.split(",")[1];
      return Buffer.from(base64, "base64");
    }

    if (finalPreviewUrl.startsWith("/uploads/")) {
      const filePath = path.join(process.cwd(), "public", finalPreviewUrl);
      return await fs.readFile(filePath);
    }

    if (finalPreviewUrl.startsWith("http")) {
      const res = await fetch(finalPreviewUrl);
      if (!res.ok) return null;
      const arrayBuffer = await res.arrayBuffer();
      return Buffer.from(arrayBuffer);
    }

    return null;
  } catch {
    return null;
  }
}

/** اسم ملف آمن يستخدم اسم الطالب ورقم الطلب: "الاسم الثلاثي - رقم الطلب.png" */
export function safeOrderFileName(fullName: string, orderNumber: string): string {
  const cleanName = fullName.replace(/[\\/:*?"<>|]/g, "").trim();
  return `${cleanName} - ${orderNumber}.png`;
}
