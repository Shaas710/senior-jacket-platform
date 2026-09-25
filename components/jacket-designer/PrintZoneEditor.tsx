"use client";

import { useRef, useState } from "react";
import { Type, Image as ImageIcon, CaseSensitive, Trash2 } from "lucide-react";
import { DraftPrintElement, FONT_OPTIONS, LetterStyle, TextAlign } from "@/types/jacket";

interface PrintZoneEditorProps {
  zoneLabel: string;
  value: DraftPrintElement | null;
  onChange: (el: DraftPrintElement | null) => void;
}

type Mode = "TEXT" | "LETTER" | "IMAGE";

export function PrintZoneEditor({ zoneLabel, value, onChange }: PrintZoneEditorProps) {
  const [mode, setMode] = useState<Mode>(value?.type || "TEXT");
  const fileRef = useRef<HTMLInputElement>(null);

  function base(): DraftPrintElement {
    return (
      value || {
        id: crypto.randomUUID(),
        printZoneCode: "",
        view: "FRONT",
        type: mode,
        fontFamily: FONT_OPTIONS[0].value,
        fontSize: 20,
        fillColor: "#ffffff",
        align: "CENTER",
      }
    );
  }

  function update(patch: Partial<DraftPrintElement>) {
    onChange({ ...base(), ...patch, type: mode });
  }

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      update({ imageDataUrl: reader.result as string });
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-[var(--color-forest-deep)]">{zoneLabel}</h3>
        {value && (
          <button onClick={() => onChange(null)} className="text-black/40 hover:text-[var(--color-burgundy)]" title="حذف المحتوى">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex gap-2">
        {[
          { key: "LETTER" as Mode, label: "حرف", icon: CaseSensitive },
          { key: "TEXT" as Mode, label: "نص", icon: Type },
          { key: "IMAGE" as Mode, label: "صورة", icon: ImageIcon },
        ].map((m) => (
          <button
            key={m.key}
            onClick={() => setMode(m.key)}
            className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border-2 text-xs font-semibold transition-colors ${
              mode === m.key ? "bg-[var(--color-forest)] border-[var(--color-forest)] text-white" : "border-black/10 text-black/60"
            }`}
          >
            <m.icon className="w-4 h-4" />
            {m.label}
          </button>
        ))}
      </div>

      {(mode === "TEXT" || mode === "LETTER") && (
        <div className="space-y-3">
          <input
            type="text"
            maxLength={mode === "LETTER" ? 2 : 20}
            placeholder={mode === "LETTER" ? "الحرف الأول" : "اكتب النص هنا"}
            value={value?.text || ""}
            onChange={(e) => update({ text: e.target.value })}
            className="w-full rounded-xl border-2 border-black/10 px-4 py-2.5 focus:border-[var(--color-forest)] outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={value?.fontFamily || FONT_OPTIONS[0].value}
              onChange={(e) => update({ fontFamily: e.target.value })}
              className="rounded-xl border-2 border-black/10 px-3 py-2 text-sm"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
            <select
              value={value?.fontSize || 20}
              onChange={(e) => update({ fontSize: Number(e.target.value) })}
              className="rounded-xl border-2 border-black/10 px-3 py-2 text-sm"
            >
              {[12, 16, 20, 24, 28, 34, 40].map((s) => (
                <option key={s} value={s}>
                  حجم {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-black/50">اللون</span>
            <input
              type="color"
              value={value?.fillColor || "#ffffff"}
              onChange={(e) => update({ fillColor: e.target.value })}
              className="w-10 h-10 rounded-lg border-2 border-black/10 cursor-pointer"
            />
            <div className="flex gap-1 mr-auto">
              {(["RIGHT", "CENTER", "LEFT"] as TextAlign[]).map((a) => (
                <button
                  key={a}
                  onClick={() => update({ align: a })}
                  className={`w-8 h-8 rounded-lg border-2 text-xs ${
                    value?.align === a ? "border-[var(--color-forest)] bg-[var(--color-forest)]/10" : "border-black/10"
                  }`}
                >
                  {a === "RIGHT" ? "◀" : a === "LEFT" ? "▶" : "◆"}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {mode === "IMAGE" && (
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          {value?.imageDataUrl ? (
            <div className="flex items-center gap-3">
              <img src={value.imageDataUrl} alt="شعار مرفوع" className="w-16 h-16 object-contain rounded-lg border" />
              <button onClick={() => fileRef.current?.click()} className="text-sm font-semibold text-[var(--color-burgundy)]">
                تغيير الصورة
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full py-8 border-2 border-dashed border-black/20 rounded-xl text-black/50 text-sm hover:border-[var(--color-forest)] transition-colors"
            >
              اضغط لرفع شعار أو صورة (PNG/JPG)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
