"use client";

import { useState } from "react";

interface ColorOption {
  id: string;
  hex: string;
  nameAr?: string | null;
}
interface FabricOption {
  id: string;
  code: string;
  nameAr: string;
}

interface PartColorPickerProps {
  partLabel: string;
  colors: ColorOption[];
  fabrics: FabricOption[];
  supportsFabric: boolean;
  selectedColorHex: string;
  selectedFabricId?: string;
  onColorChange: (hex: string) => void;
  onFabricChange?: (fabricId: string) => void;
}

export function PartColorPicker({
  partLabel,
  colors,
  fabrics,
  supportsFabric,
  selectedColorHex,
  selectedFabricId,
  onColorChange,
  onFabricChange,
}: PartColorPickerProps) {
  const [showAll, setShowAll] = useState(false);
  const visibleColors = showAll ? colors : colors.slice(0, 18);

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-[var(--color-forest-deep)]">{partLabel}</h3>

      {supportsFabric && fabrics.length > 0 && (
        <div>
          <p className="text-xs text-black/50 mb-2 font-semibold">نوع القماش</p>
          <div className="flex gap-3">
            {fabrics.map((f) => (
              <button
                key={f.id}
                onClick={() => onFabricChange?.(f.id)}
                className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-colors ${
                  selectedFabricId === f.id
                    ? "border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-forest-deep)]"
                    : "border-black/10 text-black/60 hover:border-black/25"
                }`}
              >
                {f.nameAr}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-xs text-black/50 mb-2 font-semibold">اللون</p>
        <div className="grid grid-cols-9 gap-2">
          {visibleColors.map((c) => (
            <button
              key={c.id}
              title={c.nameAr || c.hex}
              onClick={() => onColorChange(c.hex)}
              className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                selectedColorHex === c.hex ? "border-[var(--color-forest)] ring-2 ring-offset-2 ring-[var(--color-gold)]" : "border-black/10"
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
        {colors.length > 18 && (
          <button
            onClick={() => setShowAll((s) => !s)}
            className="mt-3 text-xs font-bold text-[var(--color-burgundy)] hover:underline"
          >
            {showAll ? "عرض أقل" : `عرض كل الألوان (${colors.length})`}
          </button>
        )}
      </div>
    </div>
  );
}
