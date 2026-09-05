import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { studentSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    console.log("📥 Student body:", body);

    const parsed = studentSchema.safeParse(body);

    if (!parsed.success) {
      console.log(
        "❌ Student validation error:",
        parsed.error.flatten().fieldErrors
      );

      return NextResponse.json(
        {
          error: "بيانات غير صحيحة",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const student = await db.student.create({
      data: {
        fullName: data.fullName,
        grade: data.grade,
        section: data.section,
        phone: data.phone,
        gender: data.gender,
        email: data.email || null,
        studentNumber: data.studentNumber || null,
      },
    });

    console.log("✅ Student created:", student.id);

    return NextResponse.json(
      { student },
      { status: 201 }
    );
  } catch (err) {
    console.error("❌ Student API error:", err);

    return NextResponse.json(
      { error: "حدث خطأ أثناء حفظ البيانات" },
      { status: 500 }
    );
  }
}