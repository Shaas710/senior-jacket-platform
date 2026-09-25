"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, FileSpreadsheet, FileText, FileArchive, Trash2, Pencil, Eye, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Input";

const STATUS_AR: Record<string, string> = {
  PENDING: "قيد الانتظار",
  CONFIRMED: "مؤكد",
  IN_PRODUCTION: "قيد التصنيع",
  READY: "جاهز",
  DELIVERED: "تم التسليم",
  CANCELLED: "ملغى",
};
const SIZES = ["S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [q, setQ] = useState("");
  const [size, setSize] = useState("");
  const [status, setStatus] = useState("");

  const [editOrder, setEditOrder] = useState<any>(null);
  const [deleteOrder, setDeleteOrder] = useState<any>(null);
  const [exporting, setExporting] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (size) params.set("size", size);
    if (status) params.set("status", status);
    params.set("page", String(page));
    try {
      const res = await fetch(`/api/orders?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "تعذر تحميل الطلبات");
      setOrders(data.orders || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (e: any) {
      setError(e?.message || "تعذر تحميل الطلبات");
    } finally {
      setLoading(false);
    }
  }, [q, size, status, page]);

  useEffect(() => {
    const t = setTimeout(fetchOrders, 300);
    return () => clearTimeout(t);
  }, [fetchOrders]);

  async function handleExport(type: "excel" | "csv" | "pdf" | "designs-zip") {
    setExporting(type);
    try {
      const res = await fetch(`/api/orders/export/${type}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `orders-export.${type === "designs-zip" ? "zip" : type === "excel" ? "xlsx" : type}`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(null);
    }
  }

  async function handleDelete() {
    if (!deleteOrder) return;
    await fetch(`/api/orders/${deleteOrder.id}`, { method: "DELETE" });
    setDeleteOrder(null);
    fetchOrders();
  }

  async function handleSaveEdit(patch: any) {
    await fetch(`/api/orders/${editOrder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    setEditOrder(null);
    fetchOrders();
  }

  return (
    <div className="p-6 md:p-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display font-black text-3xl text-[var(--color-forest-deep)]">إدارة الطلبات ({total})</h1>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => handleExport("excel")} disabled={exporting === "excel"}>
            <FileSpreadsheet className="w-4 h-4" /> {exporting === "excel" ? "جارٍ التصدير..." : "تصدير Excel"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport("csv")} disabled={exporting === "csv"}>
            <FileText className="w-4 h-4" /> CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport("pdf")} disabled={exporting === "pdf"}>
            <FileText className="w-4 h-4" /> PDF
          </Button>
          <Button variant="secondary" size="sm" onClick={() => handleExport("designs-zip")} disabled={exporting === "designs-zip"}>
            <FileArchive className="w-4 h-4" /> تحميل كل التصاميم (ZIP)
          </Button>
        </div>
      </div>

      {/* البحث والفلاتر */}
      <div className="patch-card bg-white p-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[220px]">
          <label className="text-xs font-semibold text-black/50 block mb-1.5">بحث (اسم، رقم طلب، هاتف)</label>
          <div className="relative">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-black/30" />
            <input
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              className="w-full rounded-xl border-2 border-black/10 pr-10 pl-4 py-2.5 text-sm focus:border-[var(--color-forest)] outline-none"
              placeholder="اكتب للبحث..."
            />
          </div>
        </div>
        <div className="w-32">
          <Select
            id="filterSize"
            label="المقاس"
            placeholder="الكل"
            options={SIZES.map((s) => ({ value: s, label: s }))}
            value={size}
            onChange={(e) => {
              setPage(1);
              setSize(e.target.value);
            }}
          />
        </div>
        <div className="w-40">
          <Select
            id="filterStatus"
            label="الحالة"
            placeholder="الكل"
            options={Object.entries(STATUS_AR).map(([v, l]) => ({ value: v, label: l }))}
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          />
        </div>
        {(q || size || status) && (
          <button
            onClick={() => {
              setQ("");
              setSize("");
              setStatus("");
              setPage(1);
            }}
            className="text-sm text-black/40 hover:text-[var(--color-burgundy)] flex items-center gap-1 pb-2.5"
          >
            <X className="w-4 h-4" /> مسح الفلاتر
          </button>
        )}
      </div>

      {error && (
        <div className="patch-card bg-white p-4 flex items-center justify-between gap-4">
          <p className="text-sm text-[var(--color-burgundy)] font-semibold">{error}</p>
          <Button size="sm" onClick={fetchOrders}>إعادة المحاولة</Button>
        </div>
      )}

      {/* الجدول */}
      <div className="patch-card bg-white overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead>
            <tr className="text-right text-black/50 border-b border-black/5">
              <th className="p-4 font-semibold">رقم الطلب</th>
              <th className="p-4 font-semibold">الاسم</th>
              <th className="p-4 font-semibold">الصف/الشعبة</th>
              <th className="p-4 font-semibold">الهاتف</th>
              <th className="p-4 font-semibold">المقاس</th>
              <th className="p-4 font-semibold">التصميم</th>
              <th className="p-4 font-semibold">الحالة</th>
              <th className="p-4 font-semibold">التاريخ</th>
              <th className="p-4 font-semibold">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center p-8 text-black/40">
                  جارٍ التحميل...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center p-8 text-black/40">
                  لا توجد طلبات مطابقة
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="border-b border-black/5 hover:bg-black/[0.02]">
                  <td className="p-4 font-data font-semibold">{o.orderNumber}</td>
                  <td className="p-4">{o.student.fullName}</td>
                  <td className="p-4 text-black/60">
                    {o.student.grade} / {o.student.section}
                  </td>
                  <td className="p-4 font-data text-black/60" dir="ltr">
                    {o.student.phone}
                  </td>
                  <td className="p-4">{o.size}</td>
                  <td className="p-4 text-black/60">{o.design.nameAr}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full bg-[var(--color-forest)]/10 text-[var(--color-forest)] text-xs font-semibold">
                      {STATUS_AR[o.status]}
                    </span>
                  </td>
                  <td className="p-4 text-black/50 text-xs">{new Date(o.createdAt).toLocaleDateString("ar-JO")}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Link href={`/admin/orders/${o.id}`} className="p-2 rounded-lg hover:bg-black/5" title="عرض">
                        <Eye className="w-4 h-4 text-[var(--color-forest)]" />
                      </Link>
                      <button onClick={() => setEditOrder(o)} className="p-2 rounded-lg hover:bg-black/5" title="تعديل">
                        <Pencil className="w-4 h-4 text-[var(--color-gold)]" />
                      </button>
                      <button onClick={() => setDeleteOrder(o)} className="p-2 rounded-lg hover:bg-black/5" title="حذف">
                        <Trash2 className="w-4 h-4 text-[var(--color-burgundy)]" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-semibold ${
                page === p ? "bg-[var(--color-forest)] text-white" : "bg-white border border-black/10"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* تعديل سريع */}
      <Modal open={!!editOrder} onClose={() => setEditOrder(null)} title={`تعديل الطلب ${editOrder?.orderNumber || ""}`}>
        {editOrder && <EditOrderForm order={editOrder} onSave={handleSaveEdit} />}
      </Modal>

      {/* تأكيد الحذف */}
      <Modal open={!!deleteOrder} onClose={() => setDeleteOrder(null)} title="تأكيد الحذف">
        <p className="text-black/70 mb-6">
          هل أنت متأكد من حذف الطلب <span className="font-data font-bold">{deleteOrder?.orderNumber}</span> الخاص بـ{" "}
          <span className="font-bold">{deleteOrder?.student?.fullName}</span>؟ هذا الإجراء لا يمكن التراجع عنه.
        </p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={handleDelete} className="flex-1">
            حذف نهائيًا
          </Button>
          <Button variant="ghost" onClick={() => setDeleteOrder(null)} className="flex-1">
            إلغاء
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function EditOrderForm({ order, onSave }: { order: any; onSave: (patch: any) => void }) {
  const [size, setSize] = useState(order.size);
  const [status, setStatus] = useState(order.status);
  const [printedName, setPrintedName] = useState(order.printedName || "");
  const [nickname, setNickname] = useState(order.nickname || "");
  const [printedNumber, setPrintedNumber] = useState(order.printedNumber || "");

  return (
    <div className="space-y-4">
      <Select id="editSize" label="المقاس" options={SIZES.map((s) => ({ value: s, label: s }))} value={size} onChange={(e) => setSize(e.target.value)} />
      <Select
        id="editStatus"
        label="حالة الطلب"
        options={Object.entries(STATUS_AR).map(([v, l]) => ({ value: v, label: l }))}
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      />
      <div>
        <label className="text-sm font-semibold block mb-1.5">الاسم المطبوع</label>
        <input value={printedName} onChange={(e) => setPrintedName(e.target.value)} className="w-full rounded-xl border-2 border-black/10 px-4 py-2.5" />
      </div>
      <div>
        <label className="text-sm font-semibold block mb-1.5">اللقب</label>
        <input value={nickname} onChange={(e) => setNickname(e.target.value)} className="w-full rounded-xl border-2 border-black/10 px-4 py-2.5" />
      </div>
      <div>
        <label className="text-sm font-semibold block mb-1.5">الرقم المطبوع</label>
        <input value={printedNumber} onChange={(e) => setPrintedNumber(e.target.value)} dir="ltr" className="w-full rounded-xl border-2 border-black/10 px-4 py-2.5" />
      </div>
      <Button className="w-full" onClick={() => onSave({ size, status, printedName, nickname, printedNumber })}>
        حفظ التعديلات
      </Button>
    </div>
  );
}
