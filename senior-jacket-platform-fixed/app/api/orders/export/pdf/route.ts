import { NextResponse } from "next/server";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import fs from "fs/promises";
import path from "path";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

// ملاحظة هندسية: pdf-lib لا يقوم بتشكيل الحروف العربية (ribbon shaping) تلقائيًا،
// لذلك نعكس ترتيب النص لعرض اتجاه صحيح تقريبي. للحصول على PDF عربي مثالي 100%
// استخدم صفحة "طباعة التقرير" (admin/reports/print) التي تعتمد على محرك المتصفح.
const ARABIC_RE = /[\u0600-\u06FF]/;
function rtl(text: string): string {
  if (!ARABIC_RE.test(text)) return text; // أرقام/رموز إنجليزية تبقى كما هي
  return text.split("").reverse().join("");
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const orders = await db.order.findMany({
    include: { student: true, design: true },
    orderBy: { createdAt: "desc" },
  });

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit as any);

  const fontBytes = await fs.readFile(
    path.join(process.cwd(), "assets", "fonts", "NotoKufiArabic.ttf")
  );
  const font = await pdfDoc.embedFont(fontBytes, { subset: true });

  const pageWidth = 842; // A4 landscape
  const pageHeight = 595;
  const margin = 30;
  const rowHeight = 22;
  const headers = ["رقم الطلب", "الاسم", "الصف/الشعبة", "الهاتف", "المقاس", "التصميم", "التاريخ"];
  const colWidths = [100, 170, 90, 100, 60, 150, 120];

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  function drawHeaderRow() {
    let x = pageWidth - margin;
    page.drawText(rtl("تقرير جميع طلبات جاكيت التوجيهي"), {
      x: margin,
      y: y,
      size: 14,
      font,
      color: rgb(0.1, 0.1, 0.1),
    });
    y -= 26;
    x = pageWidth - margin;
    for (let i = 0; i < headers.length; i++) {
      x -= colWidths[i];
      page.drawText(rtl(headers[i]), { x, y, size: 9, font, color: rgb(1, 1, 1) });
    }
    page.drawRectangle({
      x: margin,
      y: y - 4,
      width: pageWidth - margin * 2,
      height: rowHeight,
      color: rgb(0.11, 0.16, 0.13),
    });
    x = pageWidth - margin;
    for (let i = 0; i < headers.length; i++) {
      x -= colWidths[i];
      page.drawText(rtl(headers[i]), { x, y, size: 9, font, color: rgb(1, 1, 1) });
    }
    y -= rowHeight;
  }

  drawHeaderRow();

  for (const order of orders) {
    if (y < margin + rowHeight) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
      drawHeaderRow();
    }

    const cells = [
      order.orderNumber,
      order.student.fullName,
      `${order.student.grade} / ${order.student.section}`,
      order.student.phone,
      order.size,
      order.design.nameAr,
      order.createdAt.toLocaleDateString("ar-JO"),
    ];

    let x = pageWidth - margin;
    for (let i = 0; i < cells.length; i++) {
      x -= colWidths[i];
      page.drawText(rtl(cells[i]), { x, y, size: 8.5, font, color: rgb(0.15, 0.15, 0.15) });
    }
    y -= rowHeight;
  }

  const pdfBytes = await pdfDoc.save();

  return new NextResponse(pdfBytes as any, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="orders-report-${Date.now()}.pdf"`,
    },
  });
}
