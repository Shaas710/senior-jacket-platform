import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Size } from "@prisma/client";
import {
  createOrderSchema,
  type CreateOrderInput,
} from "@/lib/validations";
import { generateOrderNumber } from "@/lib/order-number";
import { getAdminSession } from "@/lib/auth";

const EXTRA_IMAGE_ZONES = {
  LEFT_SHOULDER_TOP: { label: "Left Shoulder Top", labelAr: "الكتف الأيسر - من الأعلى", view: "FRONT" as const, x: 78, y: 18, width: 48, height: 18 },
  RIGHT_SLEEVE_BOTTOM: { label: "Right Sleeve Bottom", labelAr: "الكم الأيمن - من الأسفل", view: "RIGHT" as const, x: 25, y: 65, width: 50, height: 20 },
  LEFT_SLEEVE_BOTTOM: { label: "Left Sleeve Bottom", labelAr: "الكم الأيسر - من الأسفل", view: "LEFT" as const, x: 25, y: 65, width: 50, height: 20 },
} as const;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "بيانات الطلب غير صحيحة",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const student = await db.student.findUnique({
      where: { id: data.studentId },
    });

    if (!student) {
      return NextResponse.json(
        { error: "الطالب غير موجود" },
        { status: 404 }
      );
    }

    const design = await db.jacketDesign.findUnique({
      where: { id: data.designId },
    });

    if (!design) {
      return NextResponse.json(
        { error: "التصميم غير موجود" },
        { status: 404 }
      );
    }

    const extraImages = data.extraImages || [];
    for (const image of extraImages) {
      if (image.source === "BARCODE" && !image.imageCode?.trim()) {
        return NextResponse.json({ error: "كود صورة Barcode مطلوب لكل صورة" }, { status: 400 });
      }
    }

    // مناطق النص والصور المسموح بها فقط. لا يوجد أي Placement حر.
    // إذا كان التصميم القديم لا يحتوي BACK_BOTTOM، ننشئه تلقائيًا بدل تغيير بقية النظام.
    let printZones = await db.printZone.findMany({ where: { designId: design.id } });
    if (!printZones.some((z) => z.code === "BACK_BOTTOM")) {
      const created = await db.printZone.create({
        data: {
          designId: design.id,
          code: "BACK_BOTTOM",
          label: "Back Bottom",
          labelAr: "أسفل الظهر - الجملة",
          view: "BACK",
          x: 25,
          y: 60,
          width: 50,
          height: 12,
          sortOrder: 999,
        },
      });
      printZones = [...printZones, created];
    }

    for (const [code, zone] of Object.entries(EXTRA_IMAGE_ZONES)) {
      if (!printZones.some((z) => z.code === code)) {
        const created = await db.printZone.create({
          data: {
            designId: design.id,
            code,
            label: zone.label,
            labelAr: zone.labelAr,
            view: zone.view,
            x: zone.x,
            y: zone.y,
            width: zone.width,
            height: zone.height,
            sortOrder: 500,
          },
        });
        printZones = [...printZones, created];
      }
    }

    const orderNumber = await generateOrderNumber();

    const order = await db.order.create({
      data: {
        orderNumber,
        studentId: data.studentId,
        designId: data.designId,
        size: {
          "S": Size.S,
          "M": Size.M,
          "L": Size.L,
          "XL": Size.XL,
          "XXL": Size.XXL,
          "3XL": Size.XL3,
          "4XL": Size.XL4,
          "5XL": Size.XL5,
        }[data.size],
        gender: data.gender,

        buttonStyleId: data.buttonStyleId || null,
        printedName: data.printedName || null,
        printedNameLayout: data.printedNameLayout || null,
        printedNameFont: data.printedNameFont || null,
        printedSentence: data.printedSentence || null,
        printedSentenceFont: data.printedSentenceFont || null,
        nickname: data.nickname || null,
        printedNumber: data.printedNumber || null,
        remark: data.remark || null,

        totalPrice: design.basePrice,

        finalPreviewUrl: data.finalPreviewUrl || null,
        rightSleeveImageUrl:
          data.rightSleeveImageUrl || null,

        wantsExtraImage: extraImages.length > 0,
        extraImageSource: data.extraImageSource || null,
        extraImageCode: data.extraImageCode || null,
        extraImageUrl: null,
        extraImageLocation:
          data.extraImageLocation || null,

        partSelections: {
          create: data.partSelections.map(
            (
              p: CreateOrderInput["partSelections"][number]
            ) => ({
              partId: p.partId,
              fabricId: p.fabricId || null,
              colorId: p.colorId || null,
            })
          ),
        },

        printElements: {
          create: [
            ...data.printElements
              .map((e) => ({
                e,
                zone: printZones.find((z) => z.id === e.printZoneId) ||
                  printZones.find((z) => z.code === e.printZoneId),
              }))
              .filter(({ e, zone }) =>
                e.type === "TEXT" && !!zone &&
                ["FRONT_LEFT", "BACK_BOTTOM"].includes(zone.code)
              )
              .map(({ e, zone }) => ({
                printZoneId: zone!.id,
                type: "TEXT" as const,
                text: e.text || null,
                letterStyle: null,
                fontFamily: e.fontFamily || null,
                fontSize: e.fontSize || null,
                fillColor: e.fillColor || null,
                strokeColor: null,
                align: "CENTER" as const,
                imageUrl: null,
                imageSource: null,
                imageCode: null,
              })),
            ...extraImages.map((image) => {
              const zone = printZones.find((z) => z.code === image.placement);
              return {
                printZoneId: zone!.id,
                type: "IMAGE" as const,
                text: null,
                letterStyle: null,
                fontFamily: null,
                fontSize: null,
                fillColor: null,
                strokeColor: null,
                align: null,
                imageUrl: image.imageUrl || null,
                imageSource: image.source,
                imageCode: image.source === "BARCODE" ? image.imageCode!.trim() : null,
              };
            }),
          ],
        },
      },

      include: {
        student: true,
        design: true,
      },
    });

    return NextResponse.json(
      { order },
      { status: 201 }
    );
  } catch (err) {
    console.error("❌ POST /api/orders error:", err);

    return NextResponse.json(
      { error: "حدث خطأ أثناء إرسال الطلب" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getAdminSession();

    if (!session) {
      return NextResponse.json(
        { error: "غير مصرح" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);

    const page = Math.max(
      Number(searchParams.get("page") || "1"),
      1
    );

    const pageSize = Math.max(
      Number(searchParams.get("pageSize") || "10"),
      1
    );

    const status =
      searchParams.get("status") || undefined;

    const where = status
      ? { status: status as any }
      : {};

    const [orders, total] = await Promise.all([
      db.order.findMany({
        where,
        include: {
          student: true,
          design: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),

      db.order.count({
        where,
      }),
    ]);

    return NextResponse.json({
      orders,
      total,
      totalPages: Math.ceil(total / pageSize),
      page,
      pageSize,
    });
  } catch (err) {
    console.error(
      "❌ GET /api/orders error:",
      err
    );

    return NextResponse.json(
      { error: "حدث خطأ أثناء جلب الطلبات" },
      { status: 500 }
    );
  }
}