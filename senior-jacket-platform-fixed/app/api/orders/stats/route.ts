import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const [ordersCount, studentsCount, designsUsedRaw, sizeGroups, colorGroups] = await Promise.all([
    db.order.count(),
    db.student.count(),
    db.order.groupBy({ by: ["designId"], _count: { designId: true } }),
    db.order.groupBy({ by: ["size"], _count: { size: true }, orderBy: { _count: { size: "desc" } } }),
    db.orderPartSelection.groupBy({
      by: ["colorId"],
      _count: { colorId: true },
      where: { colorId: { not: null } },
      orderBy: { _count: { colorId: "desc" } },
      take: 5,
    }),
  ]);

  const colorIds = colorGroups.map((c) => c.colorId).filter(Boolean) as string[];
  const colors = await db.color.findMany({ where: { id: { in: colorIds } } });
  const topColors = colorGroups.map((c) => ({
    color: colors.find((col) => col.id === c.colorId),
    count: c._count.colorId,
  }));

  const statusCounts = await db.order.groupBy({ by: ["status"], _count: { status: true } });

  return NextResponse.json({
    ordersCount,
    studentsCount,
    designsUsedCount: designsUsedRaw.length,
    topSizes: sizeGroups.map((s) => ({ size: s.size, count: s._count.size })),
    topColors,
    statusCounts: statusCounts.map((s) => ({ status: s.status, count: s._count.status })),
  });
}
