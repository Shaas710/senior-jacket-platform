"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Copy, Loader2, Pencil, Palette } from "lucide-react";
import { JacketSVG } from "@/components/jacket-designer/JacketSVG";
import { ViewSwitcher } from "@/components/jacket-designer/ViewSwitcher";
import { PartColorPicker } from "@/components/jacket-designer/PartColorPicker";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { DEFAULT_COLORS, JacketViewName, PartColorMap } from "@/types/jacket";
import { svgElementToPngDataUrl, uploadDataUrl } from "@/lib/svg-export";
import { EXTERNAL_IMAGE_PHONE } from "@/lib/image-config";

const STEPS = [
  { title: "تفاصيل الجاكيت", short: "التفاصيل" },
  { title: "الاسم المطبوع", short: "الاسم" },
  { title: "جملة أسفل الظهر", short: "الجملة" },
  { title: "الصور", short: "الصور" },
  { title: "باقي التفاصيل", short: "التفاصيل" },
  { title: "مراجعة الطلب", short: "المراجعة" },
  { title: "إرسال الطلب", short: "الإرسال" },
];

const SIZES = ["S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"];

const PART_LABELS: Record<keyof PartColorMap, string> = {
  BODY: "نوع/لون البدن",
  SLEEVE: "نوع/لون الكم",
  CAP: "الريب والكابيشون",
  POCKET: "الجيب",
  ZIPPER: "السحاب",
  BUTTONS: "الأزرار",
  INSIDE: "البطانة الداخلية",
};

type ImageSource = "BARCODE" | "EXTERNAL" | "";
type ExtraImage = {
  id: string;
  placement: "LEFT_SHOULDER_TOP" | "RIGHT_SLEEVE_BOTTOM" | "LEFT_SLEEVE_BOTTOM";
  source: "BARCODE" | "EXTERNAL" | "";
  imageCode: string;
};

const IMAGE_PLACEMENTS = [
  { value: "LEFT_SHOULDER_TOP", label: "الكتف الأيسر - من الأعلى" },
  { value: "RIGHT_SLEEVE_BOTTOM", label: "الكم الأيمن - من الأسفل" },
  { value: "LEFT_SLEEVE_BOTTOM", label: "الكم الأيسر - من الأسفل" },
] as const;

function isArabic(text: string) {
  return /[\u0600-\u06FF]/.test(text);
}

function fontForPreview(value: string, text: string) {
  // الأرقام/الأسماء التقنية للخط تبقى محفوظة كما أدخلها الطالب.
  // للمعاينة نستخدم خطًا عربيًا مناسبًا عندما يكون النص عربيًا.
  if (isArabic(text)) return "var(--font-cairo), sans-serif";
  if (/^(font\s*)?\d+$/i.test(value.trim())) return "CollegeBold, sans-serif";
  return value.trim() || "CollegeBold, sans-serif";
}

export default function JacketDesignerPage() {
  const { studentId } = useParams<{ studentId: string }>();
  const router = useRouter();
  const svgRef = useRef<SVGSVGElement>(null);

  const [student, setStudent] = useState<any>(null);
  const [design, setDesign] = useState<any>(null);
  const [masterData, setMasterData] = useState({ colors: [] as any[], fabrics: [] as any[], buttonStyles: [] as any[] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [view, setView] = useState<JacketViewName>("FRONT");

  const [partColors, setPartColors] = useState<PartColorMap>(DEFAULT_COLORS);
  const [partFabrics, setPartFabrics] = useState<Record<string, string>>({});
  const [activePart, setActivePart] = useState<keyof PartColorMap>("BODY");
  const [buttonStyleId, setButtonStyleId] = useState("");
  const [size, setSize] = useState("");
  const [remark, setRemark] = useState("");

  const [printedName, setPrintedName] = useState("");
  const [printedNameLayout, setPrintedNameLayout] = useState<"HORIZONTAL" | "VERTICAL">("HORIZONTAL");
  const [printedNameFont, setPrintedNameFont] = useState("");

  const [printedSentence, setPrintedSentence] = useState("");
  const [printedSentenceFont, setPrintedSentenceFont] = useState("");

  const [extraImages, setExtraImages] = useState<ExtraImage[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!studentId) return;
    async function load() {
      try {
        setLoading(true);
        const [studentRes, designsRes, masterRes] = await Promise.all([
          fetch(`/api/students/${studentId}`, { cache: "no-store" }),
          fetch("/api/designs", { cache: "no-store" }),
          fetch("/api/master-data", { cache: "no-store" }),
        ]);
        if (!studentRes.ok) throw new Error("لم يتم العثور على بيانات الطالب، الرجاء البدء من جديد");
        if (!designsRes.ok) throw new Error("تعذر تحميل تصاميم الجاكيت");
        if (!masterRes.ok) throw new Error("تعذر تحميل البيانات الأساسية");
        const studentData = await studentRes.json();
        const designsData = await designsRes.json();
        const master = await masterRes.json();
        const selectedDesign = designsData?.designs?.[0] || null;
        if (!selectedDesign) throw new Error("لا يوجد تصميم متاح حاليًا");
        setStudent(studentData.student);
        setDesign(selectedDesign);
        setMasterData({
          colors: master?.colors || [],
          fabrics: master?.fabrics || [],
          buttonStyles: master?.buttonStyles || [],
        });
      } catch (e: any) {
        setError(e?.message || "حدث خطأ أثناء تحميل الصفحة");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [studentId]);

  const overlays = useMemo(() => {
    const result: any[] = [];
    if (printedName.trim()) {
      result.push({
        printZoneCode: "FRONT_LEFT",
        type: "TEXT",
        text: printedName,
        fontFamily: fontForPreview(printedNameFont, printedName),
        fontSize: 20,
        fillColor: "#ffffff",
        align: "CENTER",
        vertical: printedNameLayout === "VERTICAL",
        direction: isArabic(printedName) ? "rtl" : "ltr",
      });
    }
    if (printedSentence.trim()) {
      result.push({
        printZoneCode: "BACK_BOTTOM",
        type: "TEXT",
        text: printedSentence,
        fontFamily: fontForPreview(printedSentenceFont, printedSentence),
        fontSize: 18,
        fillColor: "#ffffff",
        align: "CENTER",
        direction: isArabic(printedSentence) ? "rtl" : "ltr",
      });
    }
    return result;
  }, [printedName, printedNameLayout, printedNameFont, printedSentence, printedSentenceFont]);

  const previewZones = useMemo(() => [
    { code: "FRONT_LEFT", labelAr: "يسار الصدر", view: "FRONT", x: 20, y: 30, width: 15, height: 12 },
    { code: "BACK_BOTTOM", labelAr: "أسفل الظهر", view: "BACK", x: 25, y: 60, width: 50, height: 12 },
  ], []);

  function getPartSelections() {
    return (design?.parts || []).map((part: any) => {
      const colorHex = partColors[part.code as keyof PartColorMap];
      const colorMatch = masterData.colors.find((c: any) => c.hex?.toLowerCase() === colorHex?.toLowerCase());
      return { partId: part.id, fabricId: partFabrics[part.code] || null, colorId: colorMatch?.id || null };
    });
  }

  function validateStep(current: number) {
    setSubmitError("");
    if (current === 1 && printedName.trim() && !printedNameFont.trim()) {
      setSubmitError("اكتب رقم أو نوع الخط الخاص بالاسم.");
      return false;
    }
    if (current === 2 && printedSentence.trim() && !printedSentenceFont.trim()) {
      setSubmitError("اكتب رقم أو نوع الخط الخاص بالجملة.");
      return false;
    }
    if (current === 3) {
      for (const image of extraImages) {
        if (!image.placement) {
          setSubmitError("الرجاء اختيار مكان كل صورة.");
          return false;
        }
        if (!image.source) {
          setSubmitError("الرجاء اختيار مصدر كل صورة.");
          return false;
        }
        if (image.source === "BARCODE" && !image.imageCode.trim()) {
          setSubmitError("اكتب كود الصورة من منصة Barcode لكل صورة.");
          return false;
        }
      }
    }
    if (current === 4 && !size) {
      setSubmitError("الرجاء اختيار المقاس.");
      return false;
    }
    return true;
  }

  function nextStep() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function previousStep() {
    setSubmitError("");
    setStep((s) => Math.max(s - 1, 0));
  }

  function goToStep(target: number) {
    if (target <= step) {
      setSubmitError("");
      setStep(target);
    }
  }

  async function handleSubmit() {
    if (!validateStep(3) || !validateStep(4)) return;
    if (!design?.id) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const nameZone = design.printZones?.find((z: any) => z.code === "FRONT_LEFT");
      const sentenceZone = design.printZones?.find((z: any) => z.code === "BACK_BOTTOM");

      const printElements = [
        printedName.trim() && nameZone ? {
          printZoneId: nameZone?.id || "FRONT_LEFT",
          type: "TEXT",
          text: printedName.trim(),
          fontFamily: printedNameFont.trim() || null,
          fontSize: 20,
          fillColor: "#ffffff",
          align: "CENTER",
        } : null,
        printedSentence.trim() && sentenceZone ? {
          printZoneId: sentenceZone?.id || "BACK_BOTTOM",
          type: "TEXT",
          text: printedSentence.trim(),
          fontFamily: printedSentenceFont.trim() || null,
          fontSize: 18,
          fillColor: "#ffffff",
          align: "CENTER",
        } : null,
      ].filter(Boolean);

      const imageElements = extraImages.map((image) => {
        const zone = design.printZones?.find((z: any) => z.code === image.placement);
        return zone ? {
          printZoneId: zone.id,
          type: "IMAGE",
          imageUrl: null,
          imageSource: image.source,
          imageCode: image.source === "BARCODE" ? image.imageCode.trim() : null,
        } : null;
      }).filter(Boolean);

      const allPrintElements = [...printElements, ...imageElements];

      let finalPreviewUrl: string | null = null;
      if (svgRef.current) {
        const dataUrl = await svgElementToPngDataUrl(svgRef.current);
        finalPreviewUrl = await uploadDataUrl(dataUrl, "preview");
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          designId: design.id,
          size,
          gender: student?.gender,
          buttonStyleId: buttonStyleId || null,
          printedName: printedName.trim() || null,
          printedNameLayout: printedName ? printedNameLayout : null,
          printedNameFont: printedNameFont.trim() || null,
          printedSentence: printedSentence.trim() || null,
          printedSentenceFont: printedSentenceFont.trim() || null,
          nickname: null,
          printedNumber: null,
          remark: remark.trim() || null,
          finalPreviewUrl,
          rightSleeveImageUrl: null,
          wantsExtraImage: extraImages.length > 0,
          extraImageSource: extraImages[0]?.source || null,
          extraImageCode: extraImages[0]?.source === "BARCODE" ? extraImages[0].imageCode.trim() : null,
          extraImageLocation: extraImages[0]?.placement || null,
          extraImageUrl: null,
          extraImages: extraImages.map((image) => ({
            placement: image.placement,
            source: image.source,
            imageCode: image.source === "BARCODE" ? image.imageCode.trim() : null,
            imageUrl: null,
          })),
          partSelections: getPartSelections(),
          printElements: allPrintElements,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "تعذّر إرسال الطلب");
      router.push(`/order/success/${data.order.id}`);
    } catch (e: any) {
      setSubmitError(e?.message || "حدث خطأ أثناء إرسال الطلب");
    } finally {
      setSubmitting(false);
    }
  }

  function fieldHelp(text: string) {
    return <p className="text-xs text-black/50 mt-1.5">{text}</p>;
  }

  function ReviewSection({ title, target, children }: { title: string; target: number; children: React.ReactNode }) {
    return (
      <section className="rounded-2xl border border-black/10 bg-white p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="font-bold text-[var(--color-forest-deep)]">{title}</h3>
          <button onClick={() => goToStep(target)} className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-burgundy)]">
            <Pencil className="w-4 h-4" /> تعديل
          </button>
        </div>
        <div className="text-sm text-black/70 space-y-1">{children}</div>
      </section>
    );
  }

  function renderStep() {
    if (step === 0) return (
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-bold">تفاصيل الجاكيت</h2>
          {fieldHelp("اختر ألوان وأنواع أجزاء الجاكيت التي تريدها.")}
        </div>
        <div className="flex flex-wrap gap-2">
          {(design?.parts || []).map((p: any) => (
            <button key={p.code} onClick={() => setActivePart(p.code)} className={`px-3 py-2 rounded-xl text-xs font-semibold border-2 ${activePart === p.code ? "bg-[var(--color-forest)] text-white border-[var(--color-forest)]" : "border-black/10"}`}>
              {p.labelAr || PART_LABELS[p.code as keyof PartColorMap] || p.code}
            </button>
          ))}
        </div>
        <PartColorPicker
          partLabel={PART_LABELS[activePart]}
          colors={masterData.colors}
          fabrics={masterData.fabrics}
          supportsFabric={design?.parts?.find((p: any) => p.code === activePart)?.supportsFabric}
          selectedColorHex={partColors[activePart]}
          selectedFabricId={partFabrics[activePart]}
          onColorChange={(hex) => setPartColors((p) => ({ ...p, [activePart]: hex }))}
          onFabricChange={(id) => setPartFabrics((p) => ({ ...p, [activePart]: id }))}
        />
        {masterData.buttonStyles.length > 0 && (
          <div>
            <label className="font-semibold text-sm">نمط الأزرار</label>
            {fieldHelp("اختر شكل الأزرار الذي تفضله.")}
            <div className="flex flex-wrap gap-2 mt-2">
              {masterData.buttonStyles.map((b: any) => (
                <button key={b.id} onClick={() => setButtonStyleId(b.id)} className={`px-3 py-2 rounded-xl border-2 text-sm ${buttonStyleId === b.id ? "border-[var(--color-gold)] bg-[var(--color-gold)]/15" : "border-black/10"}`}>
                  {b.nameAr}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );

    if (step === 1) return (
      <div className="space-y-5">
        <div><h2 className="text-xl font-bold">الاسم المطبوع</h2>{fieldHelp("اكتب الاسم الذي تريد ظهوره على يسار الصدر.")}</div>
        <div>
          <label className="font-semibold text-sm">الاسم</label>
          <input value={printedName} onChange={(e) => setPrintedName(e.target.value)} maxLength={40} dir={isArabic(printedName) ? "rtl" : "ltr"} placeholder="مثال: Ahmad" className="w-full mt-1.5 rounded-xl border-2 border-black/10 px-4 py-3 outline-none focus:border-[var(--color-forest)]" />
          {fieldHelp("مكان الاسم ثابت: يسار الصدر فقط.")}
        </div>
        <div>
          <label className="font-semibold text-sm">طريقة ترتيب الاسم</label>
          {fieldHelp("اختر هل يظهر الاسم في سطر واحد أم حرفًا تحت الآخر.")}
          <div className="grid grid-cols-2 gap-3 mt-2">
            {[
              ["HORIZONTAL", "جنب بعض / أفقي"],
              ["VERTICAL", "تحت بعض / عمودي"],
            ].map(([value, label]) => (
              <button key={value} onClick={() => setPrintedNameLayout(value as any)} className={`rounded-xl border-2 p-3 text-sm font-semibold ${printedNameLayout === value ? "border-[var(--color-forest)] bg-[var(--color-forest)]/10" : "border-black/10"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="font-semibold text-sm">نوع الخط / رقم الخط</label>
          <input value={printedNameFont} onChange={(e) => setPrintedNameFont(e.target.value)} dir="ltr" placeholder="مثال: 03 أو Font 03" className="w-full mt-1.5 rounded-xl border-2 border-black/10 px-4 py-3 outline-none focus:border-[var(--color-forest)]" />
          {fieldHelp("اختر الخط من الصورة المرجعية ثم اكتب رقمه أو نوعه.")}
        </div>
        <FontReferenceSheet />
      </div>
    );

    if (step === 2) return (
      <div className="space-y-5">
        <div><h2 className="text-xl font-bold">جملة أسفل الظهر</h2>{fieldHelp("اكتب الجملة التي تريد ظهورها أسفل الظهر.")}</div>
        <div>
          <label className="font-semibold text-sm">الجملة</label>
          <input value={printedSentence} onChange={(e) => setPrintedSentence(e.target.value)} maxLength={100} dir={isArabic(printedSentence) ? "rtl" : "ltr"} placeholder="مثال: Class of 2027" className="w-full mt-1.5 rounded-xl border-2 border-black/10 px-4 py-3 outline-none focus:border-[var(--color-forest)]" />
          {fieldHelp("مكان الجملة ثابت: أسفل الظهر فقط.")}
        </div>
        <div>
          <label className="font-semibold text-sm">نوع الخط / رقم الخط</label>
          <input value={printedSentenceFont} onChange={(e) => setPrintedSentenceFont(e.target.value)} dir="ltr" placeholder="مثال: 07 أو Font 07" className="w-full mt-1.5 rounded-xl border-2 border-black/10 px-4 py-3 outline-none focus:border-[var(--color-forest)]" />
          {fieldHelp("اختر الخط من الصورة المرجعية ثم اكتب رقمه أو نوعه.")}
        </div>
        <FontReferenceSheet />
      </div>
    );

    if (step === 3) return (
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-bold">الصور</h2>
          {fieldHelp("يمكنك إضافة أكثر من صورة. كل صورة لها مكان ومصدر مستقلان. لا ترفع الصور هنا.")}
        </div>

        <div className="space-y-4">
          {extraImages.map((image, index) => (
            <div key={image.id} className="space-y-4 rounded-2xl bg-black/[0.025] p-4 border border-black/5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-bold">الصورة {index + 1}</h3>
                <button
                  type="button"
                  onClick={() => setExtraImages((items) => items.filter((item) => item.id !== image.id))}
                  className="text-sm font-semibold text-[var(--color-burgundy)]"
                >
                  حذف
                </button>
              </div>

              <div>
                <label className="font-semibold text-sm">مكان الصورة</label>
                {fieldHelp("اختر أحد الأماكن المسموحة فقط. لا يوجد سحب حر على الجاكيت.")}
                <div className="grid gap-2 mt-2">
                  {IMAGE_PLACEMENTS.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setExtraImages((items) => items.map((item) => item.id === image.id ? { ...item, placement: value } : item))}
                      className={`text-right rounded-xl border-2 px-4 py-3 ${image.placement === value ? "border-[var(--color-forest)] bg-[var(--color-forest)]/10" : "border-black/10 bg-white"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-semibold text-sm">مصدر الصورة</label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {[
                    ["BARCODE", "صورة من منصة Barcode"],
                    ["EXTERNAL", "صورة خارجية"],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setExtraImages((items) => items.map((item) => item.id === image.id ? { ...item, source: value as ImageSource, imageCode: value === "BARCODE" ? item.imageCode : "" } : item))}
                      className={`rounded-xl border-2 p-3 text-sm font-semibold ${image.source === value ? "border-[var(--color-forest)] bg-[var(--color-forest)]/10" : "border-black/10"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {image.source === "BARCODE" && (
                <div>
                  <label className="font-semibold text-sm">كود الصورة (Image Code)</label>
                  <input
                    value={image.imageCode}
                    onChange={(e) => setExtraImages((items) => items.map((item) => item.id === image.id ? { ...item, imageCode: e.target.value } : item))}
                    dir="ltr"
                    placeholder="IMG-154"
                    className="w-full mt-1.5 rounded-xl border-2 border-black/10 px-4 py-3 outline-none focus:border-[var(--color-forest)]"
                  />
                  {fieldHelp("اختر الصورة الموجودة في منصة Barcode ثم اكتب Image Code الخاص بها.")}
                </div>
              )}

              {image.source === "EXTERNAL" && (
                <div className="rounded-xl border border-[var(--color-gold)]/50 bg-[var(--color-gold)]/10 p-4">
                  <p className="font-bold mb-1">الصورة الخارجية</p>
                  <p className="text-sm leading-6">
                    بعد إرسال الطلب، أرسل هذه الصورة إلى الرقم التالي 0790267016، مع رقم الطلب الذي سيظهر لك بعد الإرسال.
                  </p>
                </div>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={() => setExtraImages((items) => [
              ...items,
              { id: `${Date.now()}-${Math.random()}`, placement: "LEFT_SHOULDER_TOP", source: "", imageCode: "" },
            ])}
            className="w-full rounded-xl border-2 border-dashed border-black/15 bg-white px-4 py-3 font-semibold hover:border-[var(--color-forest)]"
          >
            + إضافة صورة أخرى
          </button>
        </div>
      </div>
    );
    if (step === 4) return (
      <div className="space-y-5">
        <div><h2 className="text-xl font-bold">باقي تفاصيل الجاكيت</h2>{fieldHelp("اختر المقاس وأضف أي ملاحظة تريد أن يراها فريق التجهيز.")}</div>
        <div>
          <Select id="size" label="المقاس *" placeholder="اختر المقاس" options={SIZES.map((s) => ({ value: s, label: s }))} value={size} onChange={(e) => setSize(e.target.value)} />
          {fieldHelp("اختر مقاس الجاكيت المناسب لك.")}
        </div>
        <div>
          <label className="font-semibold text-sm">ملاحظة للمصمم (اختياري)</label>
          <textarea value={remark} onChange={(e) => setRemark(e.target.value)} maxLength={300} rows={4} placeholder="أي تفاصيل إضافية تريد توضيحها..." className="w-full mt-1.5 rounded-xl border-2 border-black/10 px-4 py-3 resize-none outline-none" />
          {fieldHelp("اكتب ملاحظة إضافية فقط إذا كانت ضرورية.")}
        </div>
      </div>
    );

    if (step === 5) return (
      <div className="space-y-4">
        <div><h2 className="text-xl font-bold">مراجعة الطلب</h2>{fieldHelp("تأكد من المعلومات قبل إرسال الطلب. يمكنك تعديل أي قسم مباشرة.")}</div>
        <ReviewSection title="المعلومات الأساسية" target={0}>
          <p><strong>الاسم:</strong> {student?.fullName || "—"}</p>
          <p><strong>الحقل:</strong> {student?.grade || "—"}</p>
          <p><strong>الشعبة:</strong> {student?.section || "—"}</p>
          <p><strong>الهاتف:</strong> {student?.phone || "—"}</p>
          <p><strong>الجنس:</strong> {student?.gender === "MALE" ? "ذكر" : "أنثى"}</p>
        </ReviewSection>
        <ReviewSection title="تفاصيل الجاكيت" target={0}>
          <p><strong>المقاس:</strong> {size || "—"}</p>
          {(design?.parts || []).map((p: any) => <p key={p.code}><strong>{p.labelAr}:</strong> {partColors[p.code as keyof PartColorMap] || "—"}</p>)}
          <p><strong>نمط الأزرار:</strong> {masterData.buttonStyles.find((b: any) => b.id === buttonStyleId)?.nameAr || "—"}</p>
        </ReviewSection>
        <ReviewSection title="الاسم المطبوع" target={1}>
          <p><strong>الاسم:</strong> {printedName || "—"}</p>
          <p><strong>المكان:</strong> يسار الصدر</p>
          <p><strong>الترتيب:</strong> {printedNameLayout === "VERTICAL" ? "تحت بعض / عمودي" : "جنب بعض / أفقي"}</p>
          <p><strong>الخط:</strong> {printedNameFont || "—"}</p>
        </ReviewSection>
        <ReviewSection title="جملة أسفل الظهر" target={2}>
          <p><strong>الجملة:</strong> {printedSentence || "—"}</p>
          <p><strong>المكان:</strong> أسفل الظهر</p>
          <p><strong>الخط:</strong> {printedSentenceFont || "—"}</p>
        </ReviewSection>
        <ReviewSection title="الصور" target={3}>
          {extraImages.length === 0 ? (
            <p>لا توجد صور.</p>
          ) : (
            extraImages.map((image, index) => (
              <div key={image.id}>
                <strong>الصورة {index + 1}:</strong>{" "}
                {IMAGE_PLACEMENTS.find((p) => p.value === image.placement)?.label || image.placement}
                {" — "}
                {image.source === "BARCODE" ? `منصة Barcode (${image.imageCode || "—"})` : "صورة خارجية"}
              </div>
            ))
          )}
        </ReviewSection>
      </div>
    );

    return (
      <div className="text-center py-8 space-y-4">
        <div className="w-16 h-16 rounded-full bg-[var(--color-forest)] flex items-center justify-center mx-auto">
          <Check className="w-8 h-8 text-[var(--color-gold)]" />
        </div>
        <h2 className="text-2xl font-bold">جاهز لإرسال الطلب</h2>
        <p className="text-black/60 max-w-md mx-auto">راجعت بياناتك. عند الضغط على الزر سيتم إنشاء رقم طلب فريد وإرسال الطلب للمنصة.</p>
        {submitError && <p className="text-sm text-[var(--color-burgundy)] font-semibold">{submitError}</p>}
        <Button size="lg" className="w-full max-w-md" onClick={handleSubmit} disabled={submitting}>
          {submitting ? <><Loader2 className="w-5 h-5 animate-spin" /> جارٍ إرسال الطلب...</> : "إرسال الطلب"}
        </Button>
      </div>
    );
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-[var(--color-forest)]" /></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center p-6 text-center"><div><p className="text-[var(--color-burgundy)] font-semibold mb-4">{error}</p><Button onClick={() => router.push("/order/new")}>الرجوع للبداية</Button></div></div>;
  if (!design) return null;

  return (
    <main className="min-h-screen bg-[var(--color-paper)]" dir="rtl">
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-black/5 px-4 md:px-8 py-3">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <p className="text-xs text-black/45">تخصيص الجاكيت للطالب</p>
              <p className="font-bold text-[var(--color-forest-deep)]">{student?.fullName}</p>
            </div>
            <p className="font-data font-bold text-[var(--color-forest)]">{Number(design.basePrice || 0).toFixed(3)} د.أ</p>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {STEPS.map((item, i) => (
              <button key={`step-${i}`} onClick={() => goToStep(i)} disabled={i > step} className={`flex items-center gap-2 min-w-max rounded-full px-3 py-2 text-xs md:text-sm font-semibold ${i === step ? "bg-[var(--color-forest)] text-white" : i < step ? "bg-[var(--color-gold)]/20 text-[var(--color-forest-deep)]" : "bg-black/[0.04] text-black/35"}`}>
                <span className="w-6 h-6 rounded-full border flex items-center justify-center">{i < step ? <Check className="w-4 h-4" /> : i + 1}</span>
                <span>{i + 1}. {item.short}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-[minmax(0,1fr)_430px] gap-6 p-4 md:p-8">
        <section className="order-2 lg:order-1 patch-card bg-white p-5 md:p-7 min-h-[520px]">
          {renderStep()}
          {submitError && step !== 6 && <p className="mt-5 text-sm text-[var(--color-burgundy)] font-semibold">{submitError}</p>}
          <div className="flex items-center justify-between gap-3 mt-8 pt-5 border-t border-black/5">
            <Button variant="outline" onClick={previousStep} disabled={step === 0 || submitting}><ChevronRight className="w-5 h-5" /> رجوع</Button>
            {step < 6 ? (
              <Button onClick={nextStep}>التالي <ChevronLeft className="w-5 h-5" /></Button>
            ) : null}
          </div>
        </section>

        <aside className="order-1 lg:order-2 lg:sticky lg:top-28 self-start bg-white rounded-3xl border border-black/5 p-4 md:p-5">
          <div className="flex items-center gap-2 mb-3">
            <Palette className="w-5 h-5 text-[var(--color-forest)]" />
            <h2 className="font-bold">المعاينة</h2>
          </div>
          <ViewSwitcher current={view} onChange={setView} />
          <div className="relative w-full max-w-sm mx-auto aspect-[400/520] mt-4">
            <JacketSVG ref={svgRef} view={view} colors={partColors} overlays={overlays} />
          </div>
          <p className="text-xs text-black/45 text-center mt-3">الاسم يظهر فقط في يسار الصدر، والجملة فقط في أسفل الظهر.</p>
        </aside>
      </div>
    </main>
  );
}

function FontReferenceSheet() {
  return (
    <details className="rounded-2xl border border-black/10 overflow-hidden">
      <summary className="cursor-pointer px-4 py-3 font-semibold bg-black/[0.025]">عرض أنواع الخطوط</summary>
      <div className="p-3 bg-white">
        <img src="/assets/font-reference.jpg" alt="صورة مرجعية لأنواع الخطوط" className="w-full h-auto max-h-[520px] object-contain rounded-xl border border-black/10" />
        <p className="text-xs text-black/50 mt-2">اختر الخط من الصورة، ثم اكتب رقم الخط أو نوعه في الخانة.</p>
      </div>
    </details>
  );
}
