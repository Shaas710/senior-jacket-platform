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
      if (!image.placement?.trim()) {
        return NextResponse.json({ error: "مكان الصورة مطلوب لكل صورة" }, { status: 400 });
      }
      if (image.source === "BARCODE" && !image.imageCode?.trim()) {
        return NextResponse.json({ error: "كود صورة Barcode مطلوب لكل صورة" }, { status: 400 });
      }
      if (image.source === "EXTERNAL" && image.imageUrl && !/^https?:\/\//i.test(image.imageUrl)) {
        return NextResponse.json({ error: "رابط الصورة الخارجية غير صالح" }, { status: 400 });
      }
    }

    // Resolve all zones once and reject invalid client references instead of silently dropping data.
    let printZones = await db.printZone.findMany({ where: { designId: design.id } });
    const ensureZone = async (code: string, defaults: { label: string; labelAr: string; view: "FRONT" | "BACK" | "LEFT" | "RIGHT" | "INSIDE"; x: number; y: number; width: number; height: number; sortOrder?: number }) => {
      const existing = printZones.find((z) => z.code === code);
      if (existing) return existing;
      const created = await db.printZone.create({ data: { designId: design.id, code, ...defaults, sortOrder: defaults.sortOrder ?? 999 } });
      printZones = [...printZones, created];
      return created;
    };

    await ensureZone("BACK_BOTTOM", { label: "Back Bottom", labelAr: "أسفل الظهر - الجملة", view: "BACK", x: 25, y: 60, width: 50, height: 12, sortOrder: 999 });
    for (const [code, zone] of Object.entries(EXTRA_IMAGE_ZONES)) {
      await ensureZone(code, zone);
    }

    const resolvedPrintElements = data.printElements.map((element) => {
      const zone = printZones.find((z) => z.id === element.printZoneId || z.code === element.printZoneId);
      if (!zone) throw new Error(`INVALID_PRINT_ZONE:${element.printZoneId}`);
      return { element, zone };
    });

    const extraImageElements = extraImages.map((image) => {
      const zone = printZones.find((z) => z.code === image.placement);
      if (!zone) throw new Error(`INVALID_IMAGE_PLACEMENT:${image.placement}`);
      return {
        printZoneId: zone.id,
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
    });

    const printElementCreates = resolvedPrintElements.map(({ element, zone }) => ({
      printZoneId: zone.id,
      type: element.type,
      text: element.text || null,
      letterStyle: element.letterStyle || null,
      fontFamily: element.fontFamily || null,
      fontSize: element.fontSize || null,
      fillColor: element.fillColor || null,
      strokeColor: element.strokeColor || null,
      align: element.align || null,
      imageUrl: element.imageUrl || null,
      imageSource: element.imageSource || null,
      imageCode: element.imageCode || null,
    }));

    const basePrice = Number(design.basePrice || 0);
    const additionalPrice = 0;
    const totalPrice = basePrice + additionalPrice;
    const orderNumber = await generateOrderNumber();
    const submissionData = JSON.parse(JSON.stringify({
      submittedPayload: body,
      validatedPayload: data,
      serverDerived: {
        orderNumber,
        basePrice,
        additionalPrice,
        totalPrice,
        submittedAt: new Date().toISOString(),
        externalImagePhone: process.env.NEXT_PUBLIC_EXTERNAL_IMAGE_PHONE || process.env.EXTERNAL_IMAGE_PHONE || "0790267016",
      },
      resolved: {
        student: { id: student.id, fullName: student.fullName, grade: student.grade, section: student.section, phone: student.phone, email: student.email, studentNumber: student.studentNumber, gender: student.gender },
        design: { id: design.id, name: design.name, nameAr: design.nameAr, basePrice: design.basePrice },
      },
    }));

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

        basePrice,
        additionalPrice,
        totalPrice,
        submissionData,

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

        printElements: { create: [...printElementCreates, ...extraImageElements] },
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
    const message = err instanceof Error ? err.message : "";
    if (message.startsWith("INVALID_PRINT_ZONE:")) {
      return NextResponse.json({ error: "يوجد عنصر تخصيص مرتبط بمكان غير صالح في التصميم." }, { status: 400 });
    }
    if (message.startsWith("INVALID_IMAGE_PLACEMENT:")) {
      return NextResponse.json({ error: "يوجد مكان صورة غير صالح. اختر مكانًا من الخيارات المتاحة." }, { status: 400 });
    }
    return NextResponse.json({ error: "حدث خطأ أثناء إرسال الطلب. حاول مرة أخرى." }, { status: 500 });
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

    const rawPage = Number(searchParams.get("page") || "1");
    const rawPageSize = Number(searchParams.get("pageSize") || "10");
    const page = Number.isFinite(rawPage) ? Math.max(Math.floor(rawPage), 1) : 1;
    const pageSize = Number.isFinite(rawPageSize) ? Math.min(Math.max(Math.floor(rawPageSize), 1), 100) : 10;

    const status =
      searchParams.get("status") || undefined;

    const q = (searchParams.get("q") || "").trim();
    const size = searchParams.get("size") || undefined;

    const where = {
      ...(status ? { status: status as any } : {}),
      ...(size ? { size: size as any } : {}),
      ...(q ? {
        OR: [
          { orderNumber: { contains: q, mode: "insensitive" as const } },
          { student: { fullName: { contains: q, mode: "insensitive" as const } } },
          { student: { phone: { contains: q, mode: "insensitive" as const } } },
        ],
      } : {}),
    };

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