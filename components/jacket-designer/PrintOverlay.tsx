"use client";

import { PrintZoneDef } from "@/types/jacket";

export interface OverlayElement {
  printZoneCode: string;
  type: "TEXT" | "LETTER" | "IMAGE";
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fillColor?: string;
  strokeColor?: string;
  align?: "LEFT" | "CENTER" | "RIGHT";
  imageDataUrl?: string;
  vertical?: boolean;
  direction?: "ltr" | "rtl";
}

const VB_W = 400;
const VB_H = 520;

interface PrintOverlayProps {
  zones: PrintZoneDef[];
  overlays: OverlayElement[];
  onZoneClick?: (code: string) => void;
  activeZoneCode?: string | null;
}

export function PrintOverlay({ zones, overlays }: PrintOverlayProps) {
  return (
    <g>
      {zones.map((zone) => {
        const elements = overlays.filter((o) => o.printZoneCode === zone.code);
        if (!elements.length) return null;

        const x = (zone.x / 100) * VB_W;
        const y = (zone.y / 100) * VB_H;
        const w = (zone.width / 100) * VB_W;
        const h = (zone.height / 100) * VB_H;
        const cx = x + w / 2;
        const cy = y + h / 2;

        return (
          <g key={zone.code}>
            {elements.map((el, index) => {
              if (el.type === "IMAGE" && el.imageDataUrl) {
                return (
                  <image
                    key={`${zone.code}-image-${index}`}
                    href={el.imageDataUrl}
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    preserveAspectRatio="xMidYMid meet"
                  />
                );
              }

              if (el.type === "TEXT" || el.type === "LETTER") {
                const anchor = el.align === "LEFT" ? "start" : el.align === "RIGHT" ? "end" : "middle";
                const textX = el.align === "LEFT" ? x : el.align === "RIGHT" ? x + w : cx;
                return (
                  <text
                    key={`${zone.code}-text-${index}`}
                    x={textX}
                    y={cy}
                    fontSize={el.fontSize || 20}
                    fontFamily={el.fontFamily || "CollegeBold, serif"}
                    fill={el.fillColor || "#ffffff"}
                    stroke={el.strokeColor || "none"}
                    strokeWidth={el.strokeColor ? 0.6 : 0}
                    textAnchor={anchor}
                    dominantBaseline="middle"
                    direction={el.direction || "ltr"}
                    unicodeBidi="plaintext"
                    style={{ direction: el.direction || "ltr" }}
                  >
                    {el.vertical
                      ? (el.text || "").split("").map((char, i) => (
                          <tspan key={i} x={textX} dy={i === 0 ? 0 : el.fontSize || 20}>
                            {char}
                          </tspan>
                        ))
                      : el.text}
                  </text>
                );
              }
              return null;
            })}
          </g>
        );
      })}
    </g>
  );
}
