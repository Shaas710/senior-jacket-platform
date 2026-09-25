"use client";

import { forwardRef } from "react";
import { PartColorMap, JacketViewName, PRINT_ZONES } from "@/types/jacket";
import { PrintOverlay, OverlayElement } from "./PrintOverlay";

interface JacketSVGProps {
  view: JacketViewName;
  colors: PartColorMap;
  overlays?: OverlayElement[];
  onZoneClick?: (zoneCode: string) => void;
  activeZoneCode?: string | null;
}

const VIEW_BOX = "0 0 400 520";

function shade(hex: string, amount: number) {
  // amount negative = darker, positive = lighter (simple helper for seams/shadows)
  const num = parseInt(hex.replace("#", ""), 16);
  let r = (num >> 16) + amount;
  let g = ((num >> 8) & 0x00ff) + amount;
  let b = (num & 0x0000ff) + amount;
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const JacketSVG = forwardRef<SVGSVGElement, JacketSVGProps>(function JacketSVG(
  { view, colors, overlays = [], onZoneClick, activeZoneCode },
  ref
) {
  return (
    <svg ref={ref} viewBox={VIEW_BOX} className="w-full h-full drop-shadow-xl" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shadeBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(0,0,0,0.18)" />
          <stop offset="15%" stopColor="rgba(0,0,0,0)" />
          <stop offset="85%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
        </linearGradient>
        <linearGradient id="shadeSleeve" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.15)" />
        </linearGradient>
      </defs>

      {view === "FRONT" && <FrontView colors={colors} onZoneClick={onZoneClick} activeZoneCode={activeZoneCode} />}
      {view === "BACK" && <BackView colors={colors} onZoneClick={onZoneClick} activeZoneCode={activeZoneCode} />}
      {view === "LEFT" && <SideView colors={colors} mirrored={false} />}
      {view === "RIGHT" && <SideView colors={colors} mirrored={true} />}
      {view === "INSIDE" && <InsideView colors={colors} onZoneClick={onZoneClick} activeZoneCode={activeZoneCode} />}

      <PrintOverlay
        zones={PRINT_ZONES.filter((z) => z.view === view)}
        overlays={overlays}
        onZoneClick={onZoneClick}
        activeZoneCode={activeZoneCode}
      />
    </svg>
  );
});

function FrontView({ colors, onZoneClick, activeZoneCode }: { colors: PartColorMap; onZoneClick?: (c: string) => void; activeZoneCode?: string | null }) {
  return (
    <g>
      {/* الأكمام */}
      <path d="M132,96 L52,120 L34,410 L104,422 L130,150 Z" fill={colors.SLEEVE} stroke={shade(colors.SLEEVE, -40)} strokeWidth={2} />
      <path d="M268,96 L348,120 L366,410 L296,422 L270,150 Z" fill={colors.SLEEVE} stroke={shade(colors.SLEEVE, -40)} strokeWidth={2} />
      <path d="M132,96 L52,120 L34,410 L104,422 L130,150 Z" fill="url(#shadeSleeve)" />
      <path d="M268,96 L348,120 L366,410 L296,422 L270,150 Z" fill="url(#shadeSleeve)" />
      {/* أساور الأكمام */}
      <rect x="36" y="388" width="66" height="28" rx="8" fill={colors.CAP} />
      <rect x="298" y="388" width="66" height="28" rx="8" fill={colors.CAP} />

      {/* جسم الجاكيت */}
      <path d="M132,96 L268,96 L296,432 L104,432 Z" fill={colors.BODY} stroke={shade(colors.BODY, -35)} strokeWidth={2} />
      <path d="M132,96 L268,96 L296,432 L104,432 Z" fill="url(#shadeBody)" />

      {/* الحزام السفلي (Ribbing) */}
      <rect x="104" y="432" width="192" height="30" rx="6" fill={colors.CAP} />

      {/* الياقة/الكابيشون */}
      <path d="M162,60 Q200,88 238,60 L250,96 Q200,116 150,96 Z" fill={colors.CAP} stroke={shade(colors.CAP, -30)} strokeWidth={1.5} />

      {/* السحاب */}
      <rect x="196" y="98" width="8" height="330" fill={colors.ZIPPER} opacity={0.9} />

      {/* الأزرار */}
      {[128, 168, 208, 248, 288, 328, 368].map((y, i) => (
        <circle key={i} cx="200" cy={y} r="6.5" fill={colors.BUTTONS} stroke="#00000055" strokeWidth={1} />
      ))}

      {/* الجيوب */}
      <rect x="122" y="352" width="66" height="34" rx="6" fill={colors.POCKET} stroke={shade(colors.POCKET, -30)} strokeWidth={1.5} />
      <rect x="212" y="352" width="66" height="34" rx="6" fill={colors.POCKET} stroke={shade(colors.POCKET, -30)} strokeWidth={1.5} />

    </g>
  );
}

function BackView({ colors, onZoneClick, activeZoneCode }: { colors: PartColorMap; onZoneClick?: (c: string) => void; activeZoneCode?: string | null }) {
  return (
    <g>
      <path d="M132,96 L52,120 L34,410 L104,422 L130,150 Z" fill={colors.SLEEVE} stroke={shade(colors.SLEEVE, -40)} strokeWidth={2} />
      <path d="M268,96 L348,120 L366,410 L296,422 L270,150 Z" fill={colors.SLEEVE} stroke={shade(colors.SLEEVE, -40)} strokeWidth={2} />
      <rect x="36" y="388" width="66" height="28" rx="8" fill={colors.CAP} />
      <rect x="298" y="388" width="66" height="28" rx="8" fill={colors.CAP} />

      <path d="M120,90 L280,90 L296,432 L104,432 Z" fill={colors.BODY} stroke={shade(colors.BODY, -35)} strokeWidth={2} />
      <path d="M120,90 L280,90 L296,432 L104,432 Z" fill="url(#shadeBody)" />

      <rect x="104" y="432" width="192" height="30" rx="6" fill={colors.CAP} />
      <path d="M155,80 Q200,100 245,80 L250,98 Q200,112 150,98 Z" fill={colors.CAP} />

      {/* خط وسط الظهر */}
      <line x1="200" y1="96" x2="200" y2="430" stroke={shade(colors.BODY, -45)} strokeWidth={1.5} opacity={0.5} />
    </g>
  );
}

function SideView({ colors, mirrored }: { colors: PartColorMap; mirrored: boolean }) {
  return (
    <g transform={mirrored ? "translate(400,0) scale(-1,1)" : undefined}>
      <path d="M150,96 L230,96 L245,432 L135,432 Z" fill={colors.BODY} stroke={shade(colors.BODY, -35)} strokeWidth={2} />
      <rect x="135" y="432" width="110" height="30" rx="6" fill={colors.CAP} />
      <path d="M170,70 Q190,92 215,70 L222,98 Q190,112 163,98 Z" fill={colors.CAP} />
      <path d="M150,96 L70,120 L48,410 L128,422 L148,150 Z" fill={colors.SLEEVE} stroke={shade(colors.SLEEVE, -40)} strokeWidth={2} />
      <rect x="52" y="388" width="66" height="28" rx="8" fill={colors.CAP} />
      <rect x="145" y="352" width="60" height="34" rx="6" fill={colors.POCKET} />
    </g>
  );
}
function ZoneHint({
  code,
  x,
  y,
  w,
  h,
  onClick,
  active,
}: {
  code: string;
  x: number;
  y: number;
  w: number;
  h: number;
  onClick?: (code: string) => void;
  active?: boolean;
}) {
  return (
    <g
      onClick={() => onClick?.(code)}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill="none"
        stroke={active ? "#2563eb" : "#888"}
        strokeWidth={active ? 2 : 1}
        strokeDasharray="5 4"
        opacity={active ? 1 : 0.7}
      />
    </g>
  );
}

function InsideView({ colors, onZoneClick, activeZoneCode }: { colors: PartColorMap; onZoneClick?: (c: string) => void; activeZoneCode?: string | null }) {
  return (
    <g>
      <rect x="80" y="90" width="240" height="340" rx="18" fill={colors.INSIDE} stroke={shade(colors.INSIDE, -30)} strokeWidth={2} />
      <path d="M162,60 Q200,88 238,60 L250,96 Q200,116 150,96 Z" fill={colors.CAP} />
      <rect x="140" y="150" width="70" height="46" rx="6" fill="none" stroke={shade(colors.INSIDE, -50)} strokeWidth={1.5} strokeDasharray="4 3" />
      <text x="175" y="178" fontSize="10" textAnchor="middle" fill={shade(colors.INSIDE, -60)}>
        Barcode Jackets
      </text>
      <ZoneHint code="INSIDE_TEXT" x={140} y={220} w={120} h={40} onClick={onZoneClick} active={activeZoneCode === "INSIDE_TEXT"} />
    </g>
  );
}
