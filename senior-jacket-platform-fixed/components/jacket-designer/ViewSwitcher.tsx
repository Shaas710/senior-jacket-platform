"use client";

import { JacketViewName } from "@/types/jacket";
import clsx from "clsx";

const VIEWS: { key: JacketViewName; label: string }[] = [
  { key: "FRONT", label: "أمام" },
  { key: "LEFT", label: "يسار" },
  { key: "BACK", label: "خلف" },
  { key: "RIGHT", label: "يمين" },
  { key: "INSIDE", label: "داخل" },
];

export function ViewSwitcher({ current, onChange }: { current: JacketViewName; onChange: (v: JacketViewName) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {VIEWS.map((v) => (
        <button
          key={v.key}
          onClick={() => onChange(v.key)}
          className={clsx(
            "px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors border-2",
            current === v.key
              ? "bg-[var(--color-gold)] border-[var(--color-gold)] text-[var(--color-forest-deep)]"
              : "bg-white border-black/10 text-black/60 hover:border-[var(--color-forest)]/40"
          )}
        >
          {v.label}
        </button>
      ))}
    </div>
  );
}
