import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const student = await db.student.findUnique({ where: { id } });
  if (!student) return NextResponse.json({ error: "الطالب غير موجود" }, { status: 404 });
  return NextResponse.json({ student });
}
