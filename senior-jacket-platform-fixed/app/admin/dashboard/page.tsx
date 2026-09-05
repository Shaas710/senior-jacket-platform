"use client";

import { useEffect, useState } from "react";
import { Package, Users, Shirt, Palette, Ruler } from "lucide-react";

const STATUS_AR: Record<string, string> = {
  PENDING: "قيد الانتظار",
  CONFIRMED: "مؤكد",
  IN_PRODUCTION: "قيد التصنيع",
  READY: "جاهز",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغى",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch("/api/orders/stats")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  const cards = [
    { label: "عدد الطلبات", value: stats?.ordersCount ?? "—", icon: Package },
    { label: "عدد الطلاب", value: stats?.studentsCount ?? "—", icon: Users },
    { label: "التصاميم المستخدمة", value: stats?.designsUsedCount ?? "—", icon: Shirt },
  ];

  return (
    <div className="p-6 md:p-10 space-y-8">
      <h1 className="font-display font-black text-3xl text-[var(--color-forest-deep)]">نظرة عامة</h1>

      <div className="grid sm:grid-cols-3 gap-5">
        {cards.map((c, i) => (
          <div key={i} className="patch-card bg-white p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[var(--color-forest)]/10 flex items-center justify-center">
              <c.icon className="w-6 h-6 text-[var(--color-forest)]" />
            </div>
            <div>
              <p className="text-sm text-black/50">{c.label}</p>
              <p className="font-data text-2xl font-bold text-[var(--color-forest-deep)]">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="patch-card bg-white p-6">
          <h2 className="font-bold flex items-center gap-2 mb-4">
            <Ruler className="w-5 h-5 text-[var(--color-burgundy)]" /> أكثر المقاسات اختيارًا
          </h2>
          <div className="space-y-2">
            {stats?.topSizes?.length ? (
              stats.topSizes.map((s: any) => (
                <div key={s.size} className="flex items-center justify-between text-sm">
                  <span className="font-data font-semibold">{s.size}</span>
                  <div className="flex-1 mx-3 h-2 bg-black/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[var(--color-forest)]"
                      style={{ width: `${(s.count / stats.topSizes[0].count) * 100}%` }}
                    />
                  </div>
                  <span className="text-black/50">{s.count}</span>
                </div>
              ))
            ) : (
              <p className="text-black/40 text-sm">لا توجد بيانات بعد</p>
            )}
          </div>
        </div>

        <div className="patch-card bg-white p-6">
          <h2 className="font-bold flex items-center gap-2 mb-4">
            <Palette className="w-5 h-5 text-[var(--color-burgundy)]" /> أكثر الألوان اختيارًا
          </h2>
          <div className="space-y-3">
            {stats?.topColors?.length ? (
              stats.topColors.map((c: any, i: number) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <span className="w-6 h-6 rounded-full border border-black/10" style={{ backgroundColor: c.color?.hex }} />
                  <span className="flex-1">{c.color?.nameAr || c.color?.hex}</span>
                  <span className="text-black/50">{c.count}</span>
                </div>
              ))
            ) : (
              <p className="text-black/40 text-sm">لا توجد بيانات بعد</p>
            )}
          </div>
        </div>
      </div>

      {stats?.statusCounts?.length > 0 && (
        <div className="patch-card bg-white p-6">
          <h2 className="font-bold mb-4">حالة الطلبات</h2>
          <div className="flex flex-wrap gap-3">
            {stats.statusCounts.map((s: any) => (
              <div key={s.status} className="px-4 py-2 rounded-full bg-[var(--color-forest)]/5 text-sm font-semibold">
                {STATUS_AR[s.status] || s.status}: <span className="font-data">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
