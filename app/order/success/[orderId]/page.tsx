"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, Home, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EXTERNAL_IMAGE_PHONE } from "@/lib/image-config";

export default function OrderSuccessPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // ملاحظة: هذا الطلب العام يعتمد على كون المستخدم أنشأ الطلب للتو (لا يحتاج صلاحية أدمن)
    fetch(`/api/orders/${orderId}/public`)
      .then((r) => r.json())
      .then((d) => setOrder(d.order))
      .finally(() => setLoading(false));
  }, [orderId]);

  return (
    <main className="min-h-screen bg-[var(--color-paper)] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md text-center animate-fade-up">
        <div className="w-20 h-20 rounded-full bg-[var(--color-forest)] patch-stitch flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-[var(--color-gold)]" />
        </div>
        <h1 className="font-display font-black text-3xl text-[var(--color-forest-deep)] mb-3">تم استلام طلبك بنجاح!</h1>
        <p className="text-black/60 mb-8">سنبدأ بتجهيز جاكيتك قريبًا. احتفظ برقم الطلب التالي للمتابعة.</p>

        <div className="patch-card bg-white p-6 mb-8">
          <p className="text-sm text-black/50 mb-1">رقم الطلب</p>
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-[var(--color-forest)]" />
          ) : (
            <>
              <p className="font-data text-2xl font-bold text-[var(--color-burgundy)]">{order?.orderNumber || "—"}</p>
              <button
                type="button"
                onClick={async () => {
                  if (!order?.orderNumber) return;
                  await navigator.clipboard.writeText(order.orderNumber);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="mt-3 inline-flex items-center gap-2 rounded-xl border border-black/10 px-4 py-2 text-sm font-semibold"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "تم النسخ" : "نسخ رقم الطلب"}
              </button>
            </>
          )}
        </div>

        {order?.printElements?.some((e: any) => e.imageSource === "EXTERNAL") && (
          <div className="patch-card bg-[var(--color-gold)]/10 border-[var(--color-gold)]/40 p-5 mb-8 text-right">
            <p className="font-bold mb-2">مهم: الصور الخارجية</p>
            <p className="text-sm leading-7 mb-2">
              أرسل الصور الخارجية إلى رقم الإدارة <strong dir="ltr">{EXTERNAL_IMAGE_PHONE}</strong>، وأرفق معها <strong>رقم الطلب</strong> وموقع كل صورة.
            </p>
            <p className="text-xs text-black/55 leading-6 mb-3">
              المواقع: {order.printElements.filter((e: any) => e.imageSource === "EXTERNAL").map((e: any) => e.printZone.labelAr).join("، ")}
            </p>
            <a
              className="inline-flex w-full items-center justify-center rounded-xl bg-[var(--color-forest)] text-white px-4 py-3 font-semibold"
              href={`https://wa.me/${EXTERNAL_IMAGE_PHONE.replace(/\D/g, "")}?text=${encodeURIComponent(
                `رقم الطلب: ${order.orderNumber}\nأماكن الصور: ${order.printElements
                  .filter((e: any) => e.imageSource === "EXTERNAL")
                  .map((e: any) => e.printZone.labelAr)
                  .join("، ")}`
              )}`}
              target="_blank"
              rel="noreferrer"
            >
              تجهيز رسالة WhatsApp
            </a>
          </div>
        )}

        <Link href="/">
          <Button variant="outline" size="lg" className="w-full">
            <Home className="w-5 h-5" />
            العودة للصفحة الرئيسية
          </Button>
        </Link>
      </div>
    </main>
  );
}
