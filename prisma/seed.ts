import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

// لوحة الألوان المستخرجة من صور المرجع (~48 لون)
const COLORS: { hex: string; nameAr: string }[] = [
  { hex: "#1C2B1E", nameAr: "أخضر غامق" },
  { hex: "#3B2A1A", nameAr: "بني غامق" },
  { hex: "#5DBA2F", nameAr: "أخضر ليموني" },
  { hex: "#7A2FBE", nameAr: "بنفسجي" },
  { hex: "#4FC3E8", nameAr: "سماوي" },
  { hex: "#4A7FD6", nameAr: "أزرق فاتح" },
  { hex: "#0B2E9E", nameAr: "أزرق ملكي" },
  { hex: "#0D1B3E", nameAr: "كحلي غامق" },
  { hex: "#12406B", nameAr: "أزرق بترولي" },
  { hex: "#0A0F2C", nameAr: "كحلي أسود" },
  { hex: "#0E3B2E", nameAr: "أخضر غامق مزرق" },
  { hex: "#0B2E22", nameAr: "أخضر زجاجي" },
  { hex: "#1A1A1A", nameAr: "أسود" },
  { hex: "#000000", nameAr: "أسود فاحم" },
  { hex: "#3D2A16", nameAr: "بني قهوة" },
  { hex: "#1E2A17", nameAr: "زيتي غامق" },
  { hex: "#274B2E", nameAr: "أخضر غابة" },
  { hex: "#173622", nameAr: "أخضر صنوبر" },
  { hex: "#6E6A52", nameAr: "زيتي فاتح" },
  { hex: "#F2A6C4", nameAr: "زهري فاتح" },
  { hex: "#F7D3E0", nameAr: "زهري باستيل" },
  { hex: "#D9A9A9", nameAr: "وردي غامق" },
  { hex: "#B48A5A", nameAr: "بيج بني" },
  { hex: "#5C0A15", nameAr: "عنابي غامق" },
  { hex: "#7A0E1F", nameAr: "أحمر عنابي" },
  { hex: "#8E1030", nameAr: "توتي" },
  { hex: "#C21E2B", nameAr: "أحمر" },
  { hex: "#D6237A", nameAr: "فوشيا" },
  { hex: "#F2C700", nameAr: "أصفر ذهبي" },
  { hex: "#A9DDF2", nameAr: "أزرق سماوي فاتح" },
  { hex: "#5A5A5A", nameAr: "رمادي غامق" },
  { hex: "#8A8A8A", nameAr: "رمادي" },
  { hex: "#3A2233", nameAr: "بنفسجي غامق" },
  { hex: "#4A2A2A", nameAr: "بني محروق" },
  { hex: "#5E1620", nameAr: "خمري" },
  { hex: "#4D0D14", nameAr: "نبيتي غامق" },
  { hex: "#9E1A22", nameAr: "أحمر طوبي" },
  { hex: "#B5122A", nameAr: "أحمر ناري" },
  { hex: "#E8365A", nameAr: "وردي ناري" },
  { hex: "#F28C6B", nameAr: "خوخي" },
  { hex: "#E9E8C8", nameAr: "بيج فاتح" },
  { hex: "#FFFFFF", nameAr: "أبيض" },
  { hex: "#C9C9C9", nameAr: "رمادي فاتح" },
];

const FABRICS = [
  { code: "LEATHER", name: "Leather", nameAr: "جلد" },
  { code: "SUITING", name: "Suiting", nameAr: "جوخ" },
];

const BUTTON_STYLES = [
  { name: "Turquoise", nameAr: "بيروز", sortOrder: 1 },
  { name: "Two-Tone", nameAr: "قضي", sortOrder: 2 },
  { name: "Regular", nameAr: "عادي", sortOrder: 3 },
];

async function main() {
  console.log("🌱 بدء تعبئة البيانات الأساسية...");

  // --- الأدمن الافتراضي ---
  const adminUsername = process.env.ADMIN_DEFAULT_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "ChangeMe123!";
  const hashed = await bcrypt.hash(adminPassword, 10);
  await db.admin.upsert({
    where: { username: adminUsername },
    update: {},
    create: { username: adminUsername, password: hashed, fullName: "مدير النظام" },
  });

  // --- الألوان ---
  for (const c of COLORS) {
    await db.color.upsert({
      where: { hex: c.hex },
      update: { nameAr: c.nameAr },
      create: { hex: c.hex, nameAr: c.nameAr },
    });
  }

  // --- الأقمشة ---
  for (const f of FABRICS) {
    await db.fabric.upsert({
      where: { code: f.code },
      update: { name: f.name, nameAr: f.nameAr },
      create: f,
    });
  }

  // --- أنماط الأزرار ---
  for (const b of BUTTON_STYLES) {
    const existing = await db.buttonStyle.findFirst({ where: { nameAr: b.nameAr } });
    if (!existing) {
      await db.buttonStyle.create({ data: b });
    }
  }

  // --- تصميم الجاكيت الافتراضي (Varsity Classic) ---
  let design = await db.jacketDesign.findFirst({ where: { nameAr: "الجاكيت الكلاسيكي" } });
  if (!design) {
    design = await db.jacketDesign.create({
      data: {
        name: "Classic Varsity Jacket",
        nameAr: "الجاكيت الكلاسيكي",
        description: "جاكيت التوجيهي الرسمي - تصميم varsity قابل للتخصيص الكامل",
        basePrice: 55.0,
        isActive: true,
        sortOrder: 1,
      },
    });
  }

  const parts: { code: any; label: string; labelAr: string; svgSelector: string; supportsFabric: boolean }[] = [
    { code: "BODY", label: "Body", labelAr: "الجسم", svgSelector: "part-body", supportsFabric: true },
    { code: "SLEEVE", label: "Sleeve", labelAr: "الأكمام", svgSelector: "part-sleeve", supportsFabric: true },
    { code: "CAP", label: "Cap / Collar", labelAr: "الكابيشون والياقة", svgSelector: "part-cap", supportsFabric: false },
    { code: "POCKET", label: "Pocket", labelAr: "الجيوب", svgSelector: "part-pocket", supportsFabric: false },
    { code: "ZIPPER", label: "Zipper", labelAr: "السحاب", svgSelector: "part-zipper", supportsFabric: false },
    { code: "BUTTONS", label: "Buttons", labelAr: "الأزرار", svgSelector: "part-buttons", supportsFabric: false },
    { code: "INSIDE", label: "Inside Lining", labelAr: "البطانة الداخلية", svgSelector: "part-inside", supportsFabric: false },
  ];

  for (const [i, p] of parts.entries()) {
    await db.designPart.upsert({
      where: { designId_code: { designId: design.id, code: p.code } },
      update: {},
      create: { ...p, designId: design.id, sortOrder: i },
    });
  }

  const printZones = [
    { code: "FRONT_LEFT", label: "Front Left", labelAr: "الصدر الأيسر", view: "FRONT" as const, x: 20, y: 30, width: 15, height: 12 },
    { code: "FRONT_RIGHT", label: "Front Right", labelAr: "الصدر الأيمن", view: "FRONT" as const, x: 65, y: 30, width: 15, height: 12 },
    { code: "FRONT_CENTER", label: "Front Center", labelAr: "منتصف الصدر", view: "FRONT" as const, x: 40, y: 45, width: 20, height: 18 },
    { code: "BACK_CENTER", label: "Back", labelAr: "الظهر", view: "BACK" as const, x: 30, y: 20, width: 40, height: 35 },
    { code: "INSIDE_TEXT", label: "Inside Text", labelAr: "نص داخلي", view: "INSIDE" as const, x: 35, y: 40, width: 30, height: 10 },
  ];

  for (const [i, z] of printZones.entries()) {
    const existing = await db.printZone.findFirst({ where: { designId: design.id, code: z.code } });
    if (!existing) {
      await db.printZone.create({ data: { ...z, designId: design.id, sortOrder: i } });
    }
  }

  console.log("✅ تمت تعبئة البيانات الأساسية بنجاح");
  console.log(`   👤 حساب الأدمن: ${adminUsername} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
