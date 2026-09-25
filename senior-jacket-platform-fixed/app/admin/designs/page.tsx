"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Eye, EyeOff, Trash2, ArrowUp, ArrowDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export default function AdminDesignsPage() {
  const [designs, setDesigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [basePrice, setBasePrice] = useState("55");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/designs?all=1");
    const data = await res.json();
    setDesigns(data.designs || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);

  async function toggleActive(d: any) {
    await fetch(`/api/designs/${d.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !d.isActive }),
    });
    load();
  }

  async function move(d: any, direction: -1 | 1) {
    const idx = designs.findIndex((x) => x.id === d.id);
    const swapWith = designs[idx + direction];
    if (!swapWith) return;
    await Promise.all([
      fetch(`/api/designs/${d.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: swapWith.sortOrder }),
      }),
      fetch(`/api/designs/${swapWith.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: d.sortOrder }),
      }),
    ]);
    load();
  }

  async function handleDelete(d: any) {
    if (!confirm(`هل تريد حذف تصميم "${d.nameAr}"؟`)) return;
    const res = await fetch(`/api/designs/${d.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error);
      return;
    }
    load();
  }

  async function handleCreate() {
    setError("");
    if (!name || !nameAr) {
      setError("الرجاء تعبئة اسم التصميم بالعربي والإنجليزي");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/designs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, nameAr, basePrice: parseFloat(basePrice) || 55 }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "حدث خطأ");
      return;
    }
    setShowCreate(false);
    setName("");
    setNameAr("");
    setBasePrice("55");
    load();
  }

  return (
    <div className="p-6 md:p-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-black text-3xl text-[var(--color-forest-deep)]">إدارة التصاميم</h1>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" /> تصميم جديد
        </Button>
      </div>

      {loading ? (
        <Loader2 className="w-6 h-6 animate-spin text-[var(--color-forest)]" />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {designs.map((d, i) => (
            <div key={d.id} className="patch-card bg-white p-5 flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold">{d.nameAr}</h3>
                  {!d.isActive && <span className="text-xs px-2 py-0.5 rounded-full bg-black/5 text-black/40">مخفي</span>}
                </div>
                <p className="text-black/50 text-sm">{d.name}</p>
                <p className="font-data text-sm text-[var(--color-burgundy)] mt-1">{d.basePrice.toFixed(3)} د.أ</p>
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => move(d, -1)} disabled={i === 0} className="p-1.5 rounded-lg hover:bg-black/5 disabled:opacity-20">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button onClick={() => move(d, 1)} disabled={i === designs.length - 1} className="p-1.5 rounded-lg hover:bg-black/5 disabled:opacity-20">
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
              <button onClick={() => toggleActive(d)} className="p-2 rounded-lg hover:bg-black/5" title={d.isActive ? "إخفاء" : "إظهار"}>
                {d.isActive ? <Eye className="w-4 h-4 text-[var(--color-forest)]" /> : <EyeOff className="w-4 h-4 text-black/30" />}
              </button>
              <button onClick={() => handleDelete(d)} className="p-2 rounded-lg hover:bg-black/5">
                <Trash2 className="w-4 h-4 text-[var(--color-burgundy)]" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="إضافة تصميم جديد">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold block mb-1.5">اسم التصميم (عربي)</label>
            <input value={nameAr} onChange={(e) => setNameAr(e.target.value)} className="w-full rounded-xl border-2 border-black/10 px-4 py-2.5" />
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1.5">اسم التصميم (إنجليزي)</label>
            <input value={name} onChange={(e) => setName(e.target.value)} dir="ltr" className="w-full rounded-xl border-2 border-black/10 px-4 py-2.5" />
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1.5">السعر الأساسي (د.أ)</label>
            <input
              type="number"
              step="0.1"
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              dir="ltr"
              className="w-full rounded-xl border-2 border-black/10 px-4 py-2.5"
            />
          </div>
          {error && <p className="text-sm text-[var(--color-burgundy)]">{error}</p>}
          <Button className="w-full" onClick={handleCreate} disabled={saving}>
            {saving ? "جارٍ الحفظ..." : "إضافة التصميم"}
          </Button>
          <p className="text-xs text-black/40">
            ملاحظة: يمكنك لاحقًا ربط أجزاء ومناطق كتابة مخصصة لهذا التصميم عبر قاعدة البيانات مباشرة أو توسيع هذه الشاشة لاحقًا.
          </p>
        </div>
      </Modal>
    </div>
  );
}
