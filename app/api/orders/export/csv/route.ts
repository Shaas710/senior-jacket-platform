import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

function csvEscape(value: unknown): string {
  const str = value == null ? "" : String(value);
  return /[,"\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}
function flatten(value: unknown, prefix = "", out: Record<string, string> = {}) {
  if (value == null) { if (prefix) out[prefix] = ""; return out; }
  if (Array.isArray(value)) { value.forEach((v, i) => flatten(v, `${prefix}.${i + 1}`, out)); return out; }
  if (typeof value === "object") { for (const [k, v] of Object.entries(value as Record<string, unknown>)) flatten(v, prefix ? `${prefix}.${k}` : k, out); return out; }
  out[prefix] = String(value); return out;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const orders = await db.order.findMany({
    include: { student: true, design: true, buttonStyle: true, partSelections: { include: { part: true, fabric: true, color: true } }, printElements: { include: { printZone: true } } },
    orderBy: { createdAt: "desc" },
  });
  const records = orders.map((o) => ({
    "رقم الطلب": o.orderNumber, "معرف الطلب": o.id, "تاريخ الطلب": o.createdAt.toLocaleString("ar-JO"), "الحالة": o.status,
    "اسم الطالب": o.student.fullName, "رقم الطالب": o.student.studentNumber || "", "الصف": o.student.grade, "الشعبة": o.student.section, "الهاتف": o.student.phone, "البريد الإلكتروني": o.student.email || "", "الجنس": o.student.gender || "",
    "التصميم": o.design.nameAr || o.design.name, "المقاس": o.size, "نمط الأزرار": o.buttonStyle?.nameAr || "", "السعر الأساسي": o.basePrice, "الإضافات": o.additionalPrice, "السعر النهائي": o.totalPrice,
    "الاسم المطبوع": o.printedName || "", "ترتيب الاسم": o.printedNameLayout || "", "خط الاسم": o.printedNameFont || "", "الجملة": o.printedSentence || "", "خط الجملة": o.printedSentenceFont || "", "اللقب": o.nickname || "", "الرقم المطبوع": o.printedNumber || "", "الملاحظة": o.remark || "",
    "المعاينة": o.finalPreviewUrl || "", "صورة الكم الأيمن": o.rightSleeveImageUrl || "", "صور إضافية": o.wantsExtraImage ? "نعم" : "لا", "مصدر الصورة": o.extraImageSource || "", "كود الصورة": o.extraImageCode || "", "موقع الصورة": o.extraImageLocation || "", "رابط الصورة": o.extraImageUrl || "",
    "الأجزاء": o.partSelections.map((p) => `${p.part.labelAr}: ${p.color?.nameAr || p.color?.hex || "—"} / ${p.fabric?.nameAr || p.fabric?.name || "—"}`).join(" | "),
    "التخصيصات": o.printElements.map((e) => `${e.printZone.labelAr}: ${e.type}; ${e.text || ""}; ${e.imageSource || ""}; ${e.imageCode || ""}; ${e.imageUrl || ""}`).join(" | "),
    ...flatten(o.submissionData, "بيانات الطلب"),
  }));
  const keys = Array.from(new Set(records.flatMap((r) => Object.keys(r))));
  const csv = "\uFEFF" + [keys.map(csvEscape).join(","), ...records.map((r) => keys.map((k) => csvEscape(r[k as keyof typeof r])).join(","))].join("\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="orders-export-${Date.now()}.csv"` } });
}
