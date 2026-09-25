"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Printer, Download, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

const STATUS_AR: Record<string, string> = {
  PENDING: "قيد الانتظار",
  CONFIRMED: "مؤكد",
  IN_PRODUCTION: "قيد التصنيع",
  READY: "جاهز",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغى",
};

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${id}`, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error || "تعذر تحميل الطلب");
        if (!cancelled) setOrder(data.order);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "تعذر تحميل الطلب");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadOrder();
    return () => { cancelled = true; };
  }, [id]);

  function downloadImage() {
    if (!order?.finalPreviewUrl) return;
    const a = document.createElement("a");
    a.href = order.finalPreviewUrl;
    a.download = `${order.student.fullName} - ${order.orderNumber}.png`;
    a.click();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-forest)]" />
      </div>
    );
  }

  if (error) {
    return <div className="p-10 text-center"><p className="text-[var(--color-burgundy)] font-semibold mb-4">{error}</p><Button onClick={() => window.location.reload()}>إعادة المحاولة</Button></div>;
  }

  if (!order) {
    return <div className="p-10 text-center text-black/40">الطلب غير موجود</div>;
  }

  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6 no-print">
        <button onClick={() => router.push("/admin/orders")} className="flex items-center gap-2 text-black/50 hover:text-[var(--color-forest)] text-sm font-semibold">
          <ArrowRight className="w-4 h-4" /> العودة لقائمة الطلبات
        </button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="w-4 h-4" /> طباعة / حفظ PDF
          </Button>
          <Button variant="secondary" size="sm" onClick={downloadImage} disabled={!order.finalPreviewUrl}>
            <Download className="w-4 h-4" /> تحميل كصورة
          </Button>
        </div>
      </div>

      <div className="patch-card bg-white p-8 print:shadow-none print:border-none">
        <div className="flex items-start justify-between mb-8 pb-6 border-b border-black/5">
          <div>
            <h1 className="font-display font-black text-2xl text-[var(--color-forest-deep)]">{order.student.fullName}</h1>
            <p className="text-black/50 text-sm mt-1">
              {order.student.grade} — شعبة {order.student.section}
            </p>
          </div>
          <div className="text-left">
            <p className="font-data text-xl font-bold text-[var(--color-burgundy)]">{order.orderNumber}</p>
            <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--color-forest)]/10 text-[var(--color-forest)] font-semibold">
              {STATUS_AR[order.status]}
            </span>
          </div>
        </div>

        {order.finalPreviewUrl && (
          <div className="flex justify-center mb-8">
            <img src={order.finalPreviewUrl} alt="معاينة التصميم" className="max-w-xs rounded-xl border border-black/5" />
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-6 text-sm">
          <Info label="رقم الهاتف" value={order.student.phone} />
          <Info label="البريد الإلكتروني" value={order.student.email || "—"} />
          <Info label="المقاس" value={order.size} />
          <Info label="التصميم" value={order.design.nameAr} />
          <Info label="الاسم المطبوع" value={order.printedName || "—"} />
          <Info label="اللقب" value={order.nickname || "—"} />
          <Info label="الرقم المطبوع" value={order.printedNumber || "—"} />
          <Info label="تاريخ الطلب" value={new Date(order.createdAt).toLocaleString("ar-JO")} />
        </div>

        {order.partSelections?.length > 0 && (
          <div className="mt-8 pt-6 border-t border-black/5">
            <h3 className="font-bold mb-3">الألوان والأقمشة المختارة</h3>
            <div className="flex flex-wrap gap-3">
              {order.partSelections.map((p: any) => (
                <div key={p.id} className="flex items-center gap-2 bg-black/[0.03] rounded-full px-3 py-1.5 text-xs">
                  {p.color && <span className="w-4 h-4 rounded-full border" style={{ backgroundColor: p.color.hex }} />}
                  <span className="font-semibold">{p.part.labelAr}</span>
                  {p.fabric && <span className="text-black/50">({p.fabric.nameAr})</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {order.printElements?.length > 0 && (
          <div className="mt-6 pt-6 border-t border-black/5">
            <h3 className="font-bold mb-3">الكتابة والشعارات</h3>
            <div className="space-y-2">
              {order.printElements.map((e: any) => (
                <div key={e.id} className="rounded-xl bg-black/[0.025] p-3 text-sm text-black/70">
                  <p><span className="font-semibold">الموقع:</span> {e.printZone.labelAr}</p>
                  <p><span className="font-semibold">النوع:</span> {e.type}</p>
                  {e.type !== "IMAGE" && <p><span className="font-semibold">النص:</span> {e.text || "—"}</p>}
                  {e.type !== "IMAGE" && <p><span className="font-semibold">نمط الحرف:</span> {e.letterStyle || "—"} <span className="font-semibold">الخط:</span> {e.fontFamily || "—"} <span className="font-semibold">الحجم:</span> {e.fontSize ?? "—"}</p>}
                  {e.type !== "IMAGE" && <p><span className="font-semibold">المحاذاة:</span> {e.align || "—"} <span className="font-semibold">لون النص:</span> {e.fillColor || "—"} <span className="font-semibold">لون الحد:</span> {e.strokeColor || "—"}</p>}
                  {e.type === "IMAGE" && <p><span className="font-semibold">المصدر:</span> {e.imageSource || "—"} <span className="font-semibold">الكود:</span> {e.imageCode || "—"}</p>}
                  {e.type === "IMAGE" && <p><span className="font-semibold">رابط الصورة:</span> {e.imageUrl || "—"}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {order.remark && (
          <div className="mt-6 pt-6 border-t border-black/5">
            <h3 className="font-bold mb-2">ملاحظة الطالب</h3>
            <p className="text-black/60 text-sm">{order.remark}</p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-black/5">
          <h3 className="font-bold mb-4">تفاصيل الطلب الكاملة</h3>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <Info label="معرف الطلب" value={order.id} />
            <Info label="معرف الطالب" value={order.student.studentNumber || "—"} />
            <Info label="الجنس" value={order.student.gender === "MALE" ? "ذكر" : order.student.gender === "FEMALE" ? "أنثى" : "—"} />
            <Info label="معرف التصميم" value={order.design.id} />
            <Info label="نمط الأزرار" value={order.buttonStyle?.nameAr || order.buttonStyle?.name || "—"} />
            <Info label="ترتيب الاسم" value={order.printedNameLayout || "—"} />
            <Info label="خط الاسم" value={order.printedNameFont || "—"} />
            <Info label="خط الجملة" value={order.printedSentenceFont || "—"} />
            <Info label="السعر الأساسي" value={`${order.basePrice} د.أ`} />
            <Info label="الإضافات على السعر" value={`${order.additionalPrice} د.أ`} />
            <Info label="السعر النهائي" value={`${order.totalPrice} د.أ`} />
            <Info label="مصدر الصورة الإضافية" value={order.extraImageSource || "—"} />
            <Info label="كود الصورة الإضافية" value={order.extraImageCode || "—"} />
            <Info label="موقع الصورة الإضافية" value={order.extraImageLocation || "—"} />
            <Info label="رابط الصورة الإضافية" value={order.extraImageUrl || "—"} />
            <Info label="صورة الكم الأيمن" value={order.rightSleeveImageUrl || "—"} />
          </div>
        </div>

        {order.submissionData && (
          <details className="mt-8 pt-6 border-t border-black/5">
            <summary className="font-bold cursor-pointer">سجل البيانات المرسل كاملًا</summary>
            <pre className="mt-4 p-4 rounded-xl bg-black/[0.03] overflow-auto text-xs leading-6 whitespace-pre-wrap break-words" dir="ltr">{JSON.stringify(order.submissionData, null, 2)}</pre>
          </details>
        )}
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-black/40 text-xs mb-1">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
