import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const design = await db.jacketDesign.update({
    where: { id },
    data: {
      name: body.name,
      nameAr: body.nameAr,
      description: body.description,
      basePrice: body.basePrice,
      thumbnailUrl: body.thumbnailUrl,
      isActive: body.isActive,
      sortOrder: body.sortOrder,
    },
  });

  return NextResponse.json({ design });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const { id } = await params;

  const ordersCount = await db.order.count({ where: { designId: id } });
  if (ordersCount > 0) {
    return NextResponse.json(
      { error: "لا يمكن حذف هذا التصميم لوجود طلبات مرتبطة به، يمكنك إخفاؤه بدلًا من ذلك" },
      { status: 409 }
    );
  }

  await db.jacketDesign.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
