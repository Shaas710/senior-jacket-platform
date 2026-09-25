import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get("all") === "1";

  const session = includeInactive ? await getAdminSession() : null;
  const where = includeInactive && session ? {} : { isActive: true };

  const designs = await db.jacketDesign.findMany({
    where,
    orderBy: { sortOrder: "asc" },
    include: { parts: { orderBy: { sortOrder: "asc" } }, printZones: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ designs });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json();
  const design = await db.jacketDesign.create({
    data: {
      name: body.name,
      nameAr: body.nameAr,
      description: body.description || null,
      basePrice: body.basePrice ?? 55,
      thumbnailUrl: body.thumbnailUrl || null,
      isActive: body.isActive ?? true,
      sortOrder: body.sortOrder ?? 0,
    },
  });

  return NextResponse.json({ design }, { status: 201 });
}
