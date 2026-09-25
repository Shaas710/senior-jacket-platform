import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getOrderPreviewBuffer } from "@/lib/order-image";

function flatten(value: unknown, prefix = "", out: Record<string, string> = {}) {
  if (value === null || value === undefined) {
    if (prefix) out[prefix] = "";
    return out;
  }
  if (value instanceof Date) { out[prefix] = value.toISOString(); return out; }
  if (Array.isArray(value)) {
    if (value.length === 0 && prefix) out[prefix] = "";
    value.forEach((item, index) => flatten(item, prefix ? `${prefix}.${index + 1}` : String(index + 1), out));
    return out;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (!entries.length && prefix) out[prefix] = "";
    for (const [key, item] of entries) flatten(item, prefix ? `${prefix}.${key}` : key, out);
    return out;
  }
  out[prefix] = String(value);
  return out;
}

function labelize(key: string) {
  return key.replace(/submittedPayload\./g, "إدخال المستخدم / ")
    .replace(/validatedPayload\./g, "البيانات المعتمدة / ")
    .replace(/serverDerived\./g, "بيانات النظام / ")
    .replace(/resolved\./g, "بيانات مرتبطة / ")
    .replace(/\./g, " / ");
}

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

  const statusAr: Record<string, string> = {
    PENDING: "قيد الانتظار", CONFIRMED: "مؤكد", IN_PRODUCTION: "قيد التصنيع",
    READY: "جاهز", DELIVERED: "تم التسليم", CANCELLED: "ملغى",
  };

  const rows = orders.map((order) => {
    const snapshot = (order.submissionData && typeof order.submissionData === "object") ? order.submissionData : {};
    const flat = flatten(snapshot);

    const explicit: Record<string, string> = {
      "رقم الطلب": order.orderNumber,
      "معرف الطلب": order.id,
      "تاريخ الطلب": order.createdAt.toLocaleString("ar-JO"),
      "آخر تحديث": order.updatedAt.toLocaleString("ar-JO"),
      "الحالة": statusAr[order.status] || order.status,
      "اسم الطالب": order.student.fullName,
      "رقم الطالب": order.student.studentNumber || "",
      "الصف": order.student.grade,
      "الشعبة": order.student.section,
      "الهاتف": order.student.phone,
      "البريد الإلكتروني": order.student.email || "",
      "الجنس": order.student.gender || "",
      "التصميم": order.design.nameAr || order.design.name,
      "معرف التصميم": order.design.id,
      "المقاس": order.size,
      "نمط الأزرار": order.buttonStyle?.nameAr || order.buttonStyle?.name || "",
      "السعر الأساسي": String(order.basePrice),
      "الإضافات على السعر": String(order.additionalPrice),
      "السعر النهائي": String(order.totalPrice),
      "الاسم المطبوع": order.printedName || "",
      "ترتيب الاسم": order.printedNameLayout || "",
      "خط الاسم": order.printedNameFont || "",
      "جملة أسفل الظهر": order.printedSentence || "",
      "خط الجملة": order.printedSentenceFont || "",
      "اللقب": order.nickname || "",
      "الرقم المطبوع": order.printedNumber || "",
      "ملاحظة": order.remark || "",
      "معاينة التصميم": order.finalPreviewUrl || "",
      "صورة الكم الأيمن": order.rightSleeveImageUrl || "",
      "يريد صورًا إضافية": order.wantsExtraImage ? "نعم" : "لا",
      "مصدر الصورة الإضافية": order.extraImageSource || "",
      "كود الصورة الإضافية": order.extraImageCode || "",
      "موقع الصورة الإضافية": order.extraImageLocation || "",
      "رابط الصورة الإضافية": order.extraImageUrl || "",
      "الأجزاء المختارة": order.partSelections.map((p) => `${p.part.labelAr}: لون=${p.color?.nameAr || p.color?.hex || "—"}; قماش=${p.fabric?.nameAr || p.fabric?.name || "—"}`).join(" | "),
      "عناصر التخصيص": order.printElements.map((e) => `${e.printZone.labelAr}: ${e.type}; نص=${e.text || ""}; مصدر=${e.imageSource || ""}; كود=${e.imageCode || ""}; رابط=${e.imageUrl || ""}; خط=${e.fontFamily || ""}; حجم=${e.fontSize ?? ""}; محاذاة=${e.align || ""}; لون=${e.fillColor || ""}; حد=${e.strokeColor || ""}`).join(" | "),
    };

    return { order, values: { ...explicit, ...Object.fromEntries(Object.entries(flat).map(([k, v]) => [`بيانات الطلب / ${labelize(k)}`, v])) } };
  });

  const allHeaders = new Set<string>();
  rows.forEach((r) => Object.keys(r.values).forEach((k) => allHeaders.add(k)));
  const headers = Array.from(allHeaders);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Senior Jacket Platform";
  workbook.created = new Date();
  const sheet = workbook.addWorksheet("الطلبات", { views: [{ rightToLeft: true }] });
  sheet.columns = headers.map((header) => ({ header, key: header, width: Math.min(Math.max(header.length + 4, 14), 42) }));
  sheet.getRow(1).font = { bold: true };
  sheet.getRow(1).alignment = { horizontal: "center", vertical: "middle", wrapText: true };
  const lastColumn = (() => {
    let n = Math.max(headers.length, 1);
    let result = "";
    while (n > 0) {
      const remainder = (n - 1) % 26;
      result = String.fromCharCode(65 + remainder) + result;
      n = Math.floor((n - 1) / 26);
    }
    return result;
  })();
  sheet.autoFilter = { from: `A1`, to: `${lastColumn}${Math.max(rows.length + 1, 1)}` };
  sheet.views = [{ rightToLeft: true, state: "frozen", ySplit: 1 }];

  for (const [index, row] of rows.entries()) {
    const excelRow = sheet.addRow(row.values);
    excelRow.alignment = { vertical: "top", wrapText: true };
    excelRow.height = 42;
    const previewCol = headers.indexOf("معاينة التصميم") + 1;
    const imgBuffer = await getOrderPreviewBuffer(row.order.finalPreviewUrl);
    if (imgBuffer && previewCol > 0) {
      const imageId = workbook.addImage({ buffer: imgBuffer as any, extension: "png" });
      sheet.addImage(imageId, { tl: { col: previewCol - 1, row: index + 1 }, ext: { width: 80, height: 90 } });
      excelRow.height = 95;
    }
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new NextResponse(buffer as any, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="orders-export-${Date.now()}.xlsx"`,
    },
  });
}
