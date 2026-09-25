import { NextResponse } from "next/server";
import { ZipArchive } from "archiver";
import { PassThrough } from "stream";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getOrderPreviewBuffer, safeOrderFileName } from "@/lib/order-image";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const orders = await db.order.findMany({
    include: { student: true },
    orderBy: { createdAt: "desc" },
  });

  const archive = new ZipArchive({ zlib: { level: 9 } });
  const stream = new PassThrough();
  archive.pipe(stream);

  let addedCount = 0;
  for (const order of orders) {
    const buffer = await getOrderPreviewBuffer(order.finalPreviewUrl);
    if (!buffer) continue;
    const fileName = safeOrderFileName(order.student.fullName, order.orderNumber);
    archive.append(buffer, { name: fileName });
    addedCount++;
  }

  if (addedCount === 0) {
    archive.append(
      "لا توجد صور تصاميم محفوظة بعد لأي طلب.\nتأكد أن الطلاب يكملون خطوة المعاينة النهائية قبل الإرسال.",
      { name: "تنبيه.txt" }
    );
  }

  await archive.finalize();

  // تحويل الـ stream إلى Buffer كامل لأن NextResponse يحتاج جسمًا كاملًا أو ReadableStream ويب-متوافق
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(chunk as Buffer);
  }
  const zipBuffer = Buffer.concat(chunks);

  return new NextResponse(zipBuffer as any, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="jacket-designs-${Date.now()}.zip"`,
    },
  });
}
