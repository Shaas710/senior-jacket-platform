import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getOrderPreviewBuffer } from "@/lib/order-image";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const orders = await db.order.findMany({
    include: {
      student: true,
      design: true,
      buttonStyle: true,
      partSelections: { include: { part: true, fabric: true, color: true } },
      printElements: { include: { printZone: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Senior Jacket Platform";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("الطلبات", { views: [{ rightToLeft: true }] });

  sheet.columns = [
    { header: "رقم الطلب", key: "orderNumber", width: 16 },
    { header: "الاسم الثلاثي", key: "fullName", width: 24 },
    { header: "الصف", key: "grade", width: 10 },
    { header: "الشعبة", key: "section", width: 10 },
    { header: "رقم الهاتف", key: "phone", width: 15 },
    { header: "البريد الإلكتروني", key: "email", width: 22 },
    { header: "رقم الطالب", key: "studentNumber", width: 14 },
    { header: "المقاس", key: "size", width: 8 },
    { header: "لون الجاكيت", key: "colors", width: 24 },
    { header: "التصميم المختار", key: "design", width: 20 },
    { header: "الاسم المطبوع", key: "printedName", width: 20 },
    { header: "اللقب", key: "nickname", width: 14 },
    { header: "الرقم المطبوع", key: "printedNumber", width: 12 },
    { header: "خيارات إضافية", key: "extras", width: 30 },
    { header: "تاريخ الإرسال", key: "createdAt", width: 18 },
    { header: "الحالة", key: "status", width: 14 },
    { header: "معاينة التصميم", key: "preview", width: 16 },
  ];
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).alignment = { horizontal: "center" };

  const statusAr: Record<string, string> = {
    PENDING: "قيد الانتظار",
    CONFIRMED: "مؤكد",
    IN_PRODUCTION: "قيد التصنيع",
    READY: "جاهز",
    DELIVERED: "تم التسليم",
    CANCELLED: "ملغى",
  };

  let rowIndex = 2;
  for (const order of orders) {
    sheet.getRow(rowIndex).height = 70;

    const colorsText = order.partSelections
      .filter((p) => p.color)
      .map((p) => `${p.part.labelAr}: ${p.color?.nameAr || p.color?.hex}`)
      .join(" | ");

    const extrasText = order.printElements
      .map((e) => `${e.printZone.labelAr} (${e.type === "TEXT" ? "نص" : e.type === "LETTER" ? "حرف" : "صورة"})${e.text ? ": " + e.text : ""}`)
      .join(" | ");

    sheet.addRow({
      orderNumber: order.orderNumber,
      fullName: order.student.fullName,
      grade: order.student.grade,
      section: order.student.section,
      phone: order.student.phone,
      email: order.student.email || "-",
      studentNumber: order.student.studentNumber || "-",
      size: order.size,
      colors: colorsText || "-",
      design: order.design.nameAr,
      printedName: order.printedName || "-",
      nickname: order.nickname || "-",
      printedNumber: order.printedNumber || "-",
      extras: extrasText || "-",
      createdAt: order.createdAt.toLocaleString("ar-JO"),
      status: statusAr[order.status] || order.status,
      preview: "",
    });

    const imgBuffer = await getOrderPreviewBuffer(order.finalPreviewUrl);
    if (imgBuffer) {
      const imageId = workbook.addImage({ buffer: imgBuffer as any, extension: "png" });
      sheet.addImage(imageId, {
        tl: { col: 16, row: rowIndex - 1 },
        ext: { width: 80, height: 90 },
      });
      // رابط قابل للنقر لفتح الصورة بالحجم الكامل (يعمل إن كان الملف مستضافًا محليًا وقابل للوصول)
      if (order.finalPreviewUrl?.startsWith("/uploads")) {
        sheet.getCell(rowIndex, 17).value = { text: "فتح الصورة كاملة", hyperlink: order.finalPreviewUrl };
      }
    }

    rowIndex++;
  }

  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer as any, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="orders-export-${Date.now()}.xlsx"`,
    },
  });
}
