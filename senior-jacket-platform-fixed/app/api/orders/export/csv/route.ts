import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

function csvEscape(value: string): string {
  if (value == null) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const orders = await db.order.findMany({
    include: {
      student: true,
      design: true,
      partSelections: { include: { part: true, color: true } },
      printElements: { include: { printZone: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "رقم الطلب",
    "الاسم الثلاثي",
    "الصف",
    "الشعبة",
    "رقم الهاتف",
    "البريد الإلكتروني",
    "رقم الطالب",
    "المقاس",
    "لون الجاكيت",
    "التصميم المختار",
    "الاسم المطبوع",
    "اللقب",
    "الرقم المطبوع",
    "خيارات إضافية",
    "تاريخ الإرسال",
    "الحالة",
    "رابط المعاينة",
  ];

  const rows = orders.map((order) => {
    const colorsText = order.partSelections
      .filter((p) => p.color)
      .map((p) => `${p.part.labelAr}: ${p.color?.nameAr || p.color?.hex}`)
      .join(" | ");
    const extrasText = order.printElements
      .map((e) => `${e.printZone.labelAr}${e.text ? ": " + e.text : ""}`)
      .join(" | ");

    return [
      order.orderNumber,
      order.student.fullName,
      order.student.grade,
      order.student.section,
      order.student.phone,
      order.student.email || "",
      order.student.studentNumber || "",
      order.size,
      colorsText,
      order.design.nameAr,
      order.printedName || "",
      order.nickname || "",
      order.printedNumber || "",
      extrasText,
      order.createdAt.toLocaleString("ar-JO"),
      order.status,
      order.finalPreviewUrl || "",
    ]
      .map(csvEscape)
      .join(",");
  });

  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n"); // BOM لدعم العربية في Excel

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-export-${Date.now()}.csv"`,
    },
  });
}
