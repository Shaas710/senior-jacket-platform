
import { z } from "zod";
export const studentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(6, "الاسم الثلاثي يجب أن يحتوي على الأقل 6 أحرف")
    .refine(
      (val) =>
        val
          .split(/\s+/)
          .filter(Boolean)
          .length >= 3,
      {
        message: "الرجاء إدخال الاسم الثلاثي كاملًا",
      }
    ),

  grade: z
    .string()
    .trim()
    .min(1, "حقل التوجيهي مطلوب"),

  section: z
    .string()
    .trim()
    .min(1, "الشعبة مطلوبة"),

  phone: z
    .string()
    .trim()
    .regex(
      /^(07[789])\d{7}$/,
      "رقم هاتف أردني غير صحيح، مثال: 0791234567"
    ),

  email: z
    .string()
    .trim()
    .email("البريد الإلكتروني غير صحيح")
    .optional()
    .nullable(),

  studentNumber: z
    .string()
    .trim()
    .optional()
    .nullable(),

  gender: z
    .enum(["MALE", "FEMALE"])
    .optional()
    .nullable(),
});
/*
|--------------------------------------------------------------------------
| اختيار جزء من الجاكيت
|--------------------------------------------------------------------------
*/

export const partSelectionSchema = z.object({
  partId: z.string(),

  fabricId: z
    .string()
    .optional()
    .nullable(),

  colorId: z
    .string()
    .optional()
    .nullable(),
});

/*
|--------------------------------------------------------------------------
| عنصر طباعة
|--------------------------------------------------------------------------
*/

export const printElementSchema = z.object({
  printZoneId: z.string(),

  type: z.enum([
    "TEXT",
    "LETTER",
    "IMAGE",
  ]),

  text: z
    .string()
    .max(100)
    .optional()
    .nullable(),

  letterStyle: z
    .enum([
      "FAMILY",
      "ABC",
      "ABC_SMALL_CAPS",
    ])
    .optional()
    .nullable(),

  fontFamily: z
    .string()
    .optional()
    .nullable(),

  fontSize: z
    .number()
    .int()
    .min(6)
    .max(72)
    .optional()
    .nullable(),

  fillColor: z
    .string()
    .optional()
    .nullable(),

  strokeColor: z
    .string()
    .optional()
    .nullable(),

  align: z
    .enum([
      "LEFT",
      "CENTER",
      "RIGHT",
    ])
    .optional()
    .nullable(),

  imageUrl: z
    .string()
    .optional()
    .nullable(),

  imageSource: z
    .enum(["BARCODE", "EXTERNAL"])
    .optional()
    .nullable(),

  imageCode: z
    .string()
    .max(100)
    .optional()
    .nullable(),
});

/*
|--------------------------------------------------------------------------
| إنشاء الطلب
|--------------------------------------------------------------------------
*/

export const createOrderSchema = z.object({
  studentId: z.string(),

  designId: z.string(),

  size: z.enum([
    "S",
    "M",
    "L",
    "XL",
    "XXL",
    "3XL",
    "4XL",
    "5XL",
  ]),

  gender: z.enum([
    "MALE",
    "FEMALE",
  ]),

  buttonStyleId: z
    .string()
    .optional()
    .nullable(),

  printedName: z
    .string()
    .max(40)
    .optional()
    .nullable(),

  printedNameLayout: z.enum(["HORIZONTAL", "VERTICAL"]).optional().nullable(),
  printedNameFont: z.string().max(100).optional().nullable(),
  printedSentence: z.string().max(100).optional().nullable(),
  printedSentenceFont: z.string().max(100).optional().nullable(),

  nickname: z
    .string()
    .max(20)
    .optional()
    .nullable(),

  printedNumber: z
    .string()
    .max(4)
    .optional()
    .nullable(),

  remark: z
    .string()
    .max(300)
    .optional()
    .nullable(),

  finalPreviewUrl: z
    .string()
    .optional()
    .nullable(),

  /*
  |--------------------------------------------------------------------------
  | الصورة على اليد اليمنى
  |--------------------------------------------------------------------------
  */

  rightSleeveImageUrl: z
    .string()
    .optional()
    .nullable(),

  /*
  |--------------------------------------------------------------------------
  | هل يريد صورة إضافية؟
  |--------------------------------------------------------------------------
  */
wantsExtraImage: z.boolean().default(false),

extraImages: z
  .array(
    z.object({
      source: z.enum(["BARCODE", "EXTERNAL"]),
      imageCode: z
        .string()
        .max(100)
        .optional()
        .nullable(),
      imageUrl: z
        .string()
        .optional()
        .nullable(),
      placement: z.string().max(100),
    })
  )
  .default([]),

extraImageUrl: z
  .string()
  .optional()
  .nullable(),

extraImageSource: z
  .enum(["BARCODE", "EXTERNAL"])
  .optional()
  .nullable(),

extraImageCode: z
  .string()
  .max(100)
  .optional()
  .nullable(),

extraImageLocation: z
  .string()
  .max(100)
  .optional()
  .nullable(),



  /*
  |--------------------------------------------------------------------------
  | الاختيارات
  |--------------------------------------------------------------------------
  */

  partSelections: z
    .array(partSelectionSchema)
    .default([]),

  printElements: z
    .array(printElementSchema)
    .default([]),
}).passthrough();

/*
|--------------------------------------------------------------------------
| تحديث الطلب
|--------------------------------------------------------------------------
*/

export const updateOrderSchema =
  createOrderSchema.partial().extend({
    status: z
      .enum([
        "PENDING",
        "CONFIRMED",
        "IN_PRODUCTION",
        "READY",
        "DELIVERED",
        "CANCELLED",
      ])
      .optional(),
  });

/*
|--------------------------------------------------------------------------
| تسجيل دخول الأدمن
|--------------------------------------------------------------------------
*/

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1),

  password: z
    .string()
    .min(1),
});

export type CreateOrderInput =
  z.infer<typeof createOrderSchema>;

export type StudentInput =
  z.infer<typeof studentSchema>;