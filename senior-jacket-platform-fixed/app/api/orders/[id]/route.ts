import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Size } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { updateOrderSchema } from "@/lib/validations";

async function getFullOrder(id: string) {
  return db.order.findUnique({
    where: { id },
    include: {
      student: true,
      design: { include: { parts: true, printZones: true } },
      buttonStyle: true,
      partSelections: { include: { part: true, fabric: true, color: true } },
      printElements: { include: { printZone: true } },
    },
  });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  const order = await getFullOrder(id);
  if (!order) return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات غير صحيحة", details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const data = parsed.data;

  await db.order.update({
    where: { id },
    data: {
     size: data.size
  ? {
      "S": Size.S,
      "M": Size.M,
      "L": Size.L,
      "XL": Size.XL,
      "XXL": Size.XXL,
      "3XL": Size.XL3,
      "4XL": Size.XL4,
      "5XL": Size.XL5,
    }[data.size]
  : undefined,
      buttonStyleId: data.buttonStyleId,
      printedName: data.printedName,
      nickname: data.nickname,
      printedNumber: data.printedNumber,
      remark: data.remark,
      status: data.status,
    },
  });

  // تحديث اختيارات الأجزاء إن أُرسلت
  if (data.partSelections && data.partSelections.length > 0) {
    for (const p of data.partSelections) {
      await db.orderPartSelection.upsert({
        where: { orderId_partId: { orderId: id, partId: p.partId } },
        update: { fabricId: p.fabricId || null, colorId: p.colorId || null },
        create: { orderId: id, partId: p.partId, fabricId: p.fabricId || null, colorId: p.colorId || null },
      });
    }
  }

  const order = await getFullOrder(id);
  return NextResponse.json({ order });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  await db.order.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
