import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function POST(req: NextRequest) {
  try {
    const { dataUrl, kind } = await req.json();

    if (
      !dataUrl ||
      typeof dataUrl !== "string" ||
      !dataUrl.startsWith("data:image")
    ) {
      return NextResponse.json(
        { error: "صورة غير صالحة" },
        { status: 400 }
      );
    }

    const match = dataUrl.match(
      /^data:(image\/[a-zA-Z+]+);base64,(.+)$/
    );

    if (!match) {
      return NextResponse.json(
        { error: "صيغة صورة غير مدعومة" },
        { status: 400 }
      );
    }

    const mimeType = match[1];

    if (!ALLOWED_TYPES.includes(mimeType)) {
      return NextResponse.json(
        { error: "نوع الصورة غير مسموح" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(match[2], "base64");

    if (buffer.length > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "حجم الصورة أكبر من 5 ميجابايت" },
        { status: 400 }
      );
    }

    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.error("Cloudinary environment variables are missing");
      return NextResponse.json({ error: "خدمة الصور غير مهيأة حاليًا. حاول لاحقًا." }, { status: 503 });
    }

    const folder =
      kind === "preview"
        ? "senior-jacket/previews"
        : "senior-jacket/logos";

    const result = await cloudinary.uploader.upload(dataUrl, {
      folder,
      resource_type: "image",
    });

    return NextResponse.json(
      { url: result.secure_url },
      { status: 201 }
    );
  } catch (err) {
    console.error("Cloudinary upload error:", err);

    return NextResponse.json(
      { error: "فشل رفع الصورة" },
      { status: 500 }
    );
  }
}