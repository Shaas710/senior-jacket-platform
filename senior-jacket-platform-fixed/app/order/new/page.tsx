"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const FIELDS = [
  "الحقل الصحي",
  "حقل إدارة الأعمال",
  "الحقل الهندسي والتكنولوجي",
];

const SECTIONS = ["أ", "ب", "ج", "د"];

export default function NewOrderPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: "",
    grade: "",
    section: "",
    phone: "",
    gender: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    setLoading(true);
    setServerError("");
    setErrors({});

    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.details) {
          const fieldErrors: Record<string, string> = {};

          for (const key in data.details) {
            fieldErrors[key] = data.details[key][0];
          }

          setErrors(fieldErrors);
        } else {
          setServerError(data.error || "حدث خطأ ما");
        }

        setLoading(false);
        return;
      }

      router.push(`/order/design/${data.student.id}`);
    } catch {
      setServerError("تعذّر الاتصال بالخادم، حاول مرة أخرى");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-6">
          <p className="text-sm text-black/40 mb-2">
            الخطوة ١ من ٢
          </p>

          <h1 className="text-2xl font-bold">
            بياناتك الأساسية
          </h1>

          <p className="text-sm text-black/50 mt-2">
            نحتاج هذه المعلومات لتوثيق طلبك بدقة
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="patch-card bg-white p-6 md:p-8 space-y-5 shadow-sm"
        >
          <Input
            id="fullName"
            label="الاسم الثلاثي *"
            placeholder="مثال: أحمد محمد الخطيب"
            value={form.fullName}
            onChange={(e) =>
              setForm({
                ...form,
                fullName: e.target.value,
              })
            }
            error={errors.fullName}
            required
          />

          <Select
            id="grade"
            label="الحقل التوجيهي *"
            placeholder="اختر الحقل"
            options={FIELDS.map((field) => ({
              value: field,
              label: field,
            }))}
            value={form.grade}
            onChange={(e) =>
              setForm({
                ...form,
                grade: e.target.value,
              })
            }
            error={errors.grade}
            required
          />

          <Select
            id="section"
            label="الشعبة *"
            placeholder="اختر الشعبة"
            options={SECTIONS.map((section) => ({
              value: section,
              label: section,
            }))}
            value={form.section}
            onChange={(e) =>
              setForm({
                ...form,
                section: e.target.value,
              })
            }
            error={errors.section}
            required
          />
<Select
  id="gender"
  label="الجنس *"
  placeholder="اختر الجنس"
  options={[
    {
      value: "MALE",
      label: "ذكر",
    },
    {
      value: "FEMALE",
      label: "أنثى",
    },
  ]}
  value={form.gender}
  onChange={(e) =>
    setForm({
      ...form,
      gender: e.target.value,
    })
  }
  error={errors.gender}
  required
/>
          <Input
            id="phone"
            label="رقم الهاتف *"
            placeholder="07XXXXXXXX"
            dir="ltr"
            value={form.phone}
            onChange={(e) =>
              setForm({
                ...form,
                phone: e.target.value,
              })
            }
            error={errors.phone}
            required
          />

          {serverError && (
            <p className="text-[var(--color-burgundy)] text-sm">
              {serverError}
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={loading}
          >
            {loading
              ? "جارٍ الحفظ..."
              : "التالي: صمّم جاكيتك"}
          </Button>
        </form>
      </div>
    </main>
  );
}