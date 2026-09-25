import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    select: {
      id: true,
      orderNumber: true,
      createdAt: true,
      wantsExtraImage: true,
      extraImageSource: true,
      printElements: {
        where: { type: "IMAGE" },
        select: {
          imageSource: true,
          imageCode: true,
          printZone: { select: { code: true, labelAr: true } },
        },
      },
    },
  });
  if (!order) return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
  return NextResponse.json({ order });
}
