import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const [colors, fabrics, buttonStyles] = await Promise.all([
    db.color.findMany({ orderBy: { hex: "asc" } }),
    db.fabric.findMany(),
    db.buttonStyle.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({ colors, fabrics, buttonStyles });
}
