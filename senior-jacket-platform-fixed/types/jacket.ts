export type JacketViewName =
  | "FRONT"
  | "BACK"
  | "LEFT"
  | "RIGHT"
  | "INSIDE";

export interface PartColorMap {
  BODY: string;
  SLEEVE: string;
  CAP: string;
  POCKET: string;
  ZIPPER: string;
  BUTTONS: string;
  INSIDE: string;
}

export const DEFAULT_COLORS: PartColorMap = {
  BODY: "#1C2B1E",
  SLEEVE: "#7A0E1F",
  CAP: "#0A0F2C",
  POCKET: "#1C2B1E",
  ZIPPER: "#0A0F2C",
  BUTTONS: "#0A0F2C",
  INSIDE: "#C9C9C9",
};

export type PrintElementType = "TEXT" | "LETTER" | "IMAGE";

export type LetterStyle =
  | "FAMILY"
  | "ABC"
  | "ABC_SMALL_CAPS";

export type TextAlign =
  | "LEFT"
  | "CENTER"
  | "RIGHT";

export interface DraftPrintElement {
  id: string;

  printZoneCode: string;

  view: JacketViewName;

  type: PrintElementType;

  text?: string;

  letterStyle?: LetterStyle;

  fontFamily?: string;

  fontSize?: number;

  fillColor?: string;

  strokeColor?: string;

  align?: TextAlign;

  imageDataUrl?: string;

  /**
   * للصورة الإضافية فقط
   */
  isExtraImage?: boolean;

  /**
   * المكان الذي اختاره الطالب للصورة الإضافية
   */
  imageLocation?: string;
}

export interface PrintZoneDef {
  code: string;

  labelAr: string;

  view: JacketViewName;

  x: number;

  y: number;

  width: number;

  height: number;

  /**
   * المنطقة ثابتة ولا يستطيع الطالب تعديلها
   */
  fixed?: boolean;

  /**
   * نص ثابت يظهر تلقائيًا
   */
  fixedText?: string;

  /**
   * السماح بإضافة نص
   */
  allowText?: boolean;

  /**
   * السماح برفع صورة
   */
  allowImage?: boolean;

  /**
   * صورة إضافية بمقابل
   */
  extraPaid?: boolean;
}

/**
 * مناطق الطباعة الخاصة بالجاكيت
 */
export const PRINT_ZONES: PrintZoneDef[] = [
  {
    code: "LEFT_SHOULDER_TOP",
    labelAr: "الكتف الأيسر - من الأعلى",
    view: "FRONT",
    x: 78,
    y: 18,
    width: 48,
    height: 18,
    allowText: false,
    allowImage: true,
    fixed: true,
  },
  {
    code: "RIGHT_SLEEVE_BOTTOM",
    labelAr: "الكم الأيمن - من الأسفل",
    view: "RIGHT",
    x: 25,
    y: 65,
    width: 50,
    height: 20,
    allowText: false,
    allowImage: true,
    fixed: true,
  },
  {
    code: "LEFT_SLEEVE_BOTTOM",
    labelAr: "الكم الأيسر - من الأسفل",
    view: "LEFT",
    x: 25,
    y: 65,
    width: 50,
    height: 20,
    allowText: false,
    allowImage: true,
    fixed: true,
  },

  {
    code: "FRONT_LEFT",
    labelAr: "الصدر الأيسر - الاسم الثنائي",
    view: "FRONT",
    x: 20,
    y: 30,
    width: 15,
    height: 12,
    allowText: true,
    allowImage: false,
    fixed: false,
  },

  {
    code: "BACK_CENTER",
    labelAr: "وسط الظهر - الشعار الموحد",
    view: "BACK",
    x: 30,
    y: 20,
    width: 40,
    height: 35,
    allowText: false,
    allowImage: false,
    fixed: true,
  },

  {
    code: "BACK_BOTTOM",
    labelAr: "أسفل الظهر - الجملة",
    view: "BACK",
    x: 25,
    y: 60,
    width: 50,
    height: 12,
    allowText: true,
    allowImage: false,
    fixed: false,
  },

  {
    code: "LEFT_SLEEVE_09",
    labelAr: "اليد اليسرى - 09",
    view: "LEFT",
    x: 30,
    y: 35,
    width: 40,
    height: 15,
    fixed: true,
    fixedText: "09",
    allowText: false,
    allowImage: false,
  },

  {
    code: "RIGHT_SLEEVE",
    labelAr: "اليد اليمنى - صورة الطالب",
    view: "RIGHT",
    x: 25,
    y: 30,
    width: 50,
    height: 30,
    allowText: false,
    allowImage: true,
    fixed: false,
  },

  {
    code: "RIGHT_SLEEVE_EXTRA",
    labelAr: "صورة إضافية - اختر مكانها",
    view: "RIGHT",
    x: 25,
    y: 65,
    width: 50,
    height: 20,
    allowText: false,
    allowImage: true,
    extraPaid: true,
    fixed: false,
  },
];

export const FONT_OPTIONS = [
  {
    value: "Arial, sans-serif",
    label: "Arial",
  },
  {
    value: "'Times New Roman', serif",
    label: "Times New Roman",
  },
  {
    value: "'Brush Script MT', cursive",
    label: "Brush Script",
  },
  {
    value: "CollegeBold, serif",
    label: "College Bold",
  },
];

export const SIZES = [
  "S",
  "M",
  "L",
  "XL",
  "XXL",
] as const;

export const GENDERS = [
  "MALE",
  "FEMALE",
] as const;

export type Gender = (typeof GENDERS)[number];

export const GENDER_LABELS: Record<Gender, string> = {
  MALE: "ذكر",
  FEMALE: "أنثى",
};

export const GRADES = [
  {
    value: "HEALTH",
    label: "التوجيهي - الحقل الصحي",
  },
  {
    value: "BUSINESS",
    label: "التوجيهي - حقل إدارة الأعمال",
  },
  {
    value: "ENGINEERING_TECHNOLOGY",
    label: "التوجيهي - الحقل الهندسي والتكنولوجي",
  },
];

export const SECTIONS = [
  "أ",
  "ب",
  "ج",
  "د",
] as const;