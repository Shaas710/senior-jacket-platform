-- CreateEnum
CREATE TYPE "public"."PartCode" AS ENUM ('BODY', 'SLEEVE', 'CAP', 'POCKET', 'ZIPPER', 'BUTTONS', 'INSIDE');

-- CreateEnum
CREATE TYPE "public"."JacketView" AS ENUM ('FRONT', 'BACK', 'LEFT', 'RIGHT', 'INSIDE');

-- CreateEnum
CREATE TYPE "public"."ElementType" AS ENUM ('TEXT', 'LETTER', 'IMAGE');

-- CreateEnum
CREATE TYPE "public"."LetterStyle" AS ENUM ('FAMILY', 'ABC', 'ABC_SMALL_CAPS');

-- CreateEnum
CREATE TYPE "public"."TextAlign" AS ENUM ('LEFT', 'CENTER', 'RIGHT');

-- CreateEnum
CREATE TYPE "public"."Size" AS ENUM ('S', 'M', 'L', 'XL', 'XXL');

-- CreateEnum
CREATE TYPE "public"."OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'IN_PRODUCTION', 'READY', 'DELIVERED', 'CANCELLED');

-- CreateTable
CREATE TABLE "public"."Student" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "studentNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."JacketDesign" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "description" TEXT,
    "basePrice" DOUBLE PRECISION NOT NULL DEFAULT 55.0,
    "thumbnailUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JacketDesign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DesignPart" (
    "id" TEXT NOT NULL,
    "designId" TEXT NOT NULL,
    "code" "public"."PartCode" NOT NULL,
    "label" TEXT NOT NULL,
    "labelAr" TEXT NOT NULL,
    "svgSelector" TEXT NOT NULL,
    "supportsFabric" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "DesignPart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Fabric" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "code" TEXT NOT NULL,

    CONSTRAINT "Fabric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Color" (
    "id" TEXT NOT NULL,
    "hex" TEXT NOT NULL,
    "name" TEXT,
    "nameAr" TEXT,

    CONSTRAINT "Color_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ButtonStyle" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "imageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ButtonStyle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PrintZone" (
    "id" TEXT NOT NULL,
    "designId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "labelAr" TEXT NOT NULL,
    "view" "public"."JacketView" NOT NULL,
    "x" DOUBLE PRECISION NOT NULL,
    "y" DOUBLE PRECISION NOT NULL,
    "width" DOUBLE PRECISION NOT NULL,
    "height" DOUBLE PRECISION NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PrintZone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."OrderPartSelection" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "partId" TEXT NOT NULL,
    "fabricId" TEXT,
    "colorId" TEXT,

    CONSTRAINT "OrderPartSelection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PrintElement" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "printZoneId" TEXT NOT NULL,
    "type" "public"."ElementType" NOT NULL,
    "text" TEXT,
    "letterStyle" "public"."LetterStyle",
    "fontFamily" TEXT,
    "fontSize" INTEGER,
    "fillColor" TEXT,
    "strokeColor" TEXT,
    "align" "public"."TextAlign",
    "imageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PrintElement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Order" (
    "id" TEXT NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "designId" TEXT NOT NULL,
    "size" "public"."Size" NOT NULL,
    "buttonStyleId" TEXT,
    "printedName" TEXT,
    "nickname" TEXT,
    "printedNumber" TEXT,
    "remark" TEXT,
    "totalPrice" DOUBLE PRECISION NOT NULL,
    "status" "public"."OrderStatus" NOT NULL DEFAULT 'PENDING',
    "finalPreviewUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Admin" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "fullName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Student_fullName_idx" ON "public"."Student"("fullName");

-- CreateIndex
CREATE INDEX "Student_phone_idx" ON "public"."Student"("phone");

-- CreateIndex
CREATE INDEX "JacketDesign_isActive_sortOrder_idx" ON "public"."JacketDesign"("isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "DesignPart_designId_code_key" ON "public"."DesignPart"("designId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Fabric_code_key" ON "public"."Fabric"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Color_hex_key" ON "public"."Color"("hex");

-- CreateIndex
CREATE UNIQUE INDEX "OrderPartSelection_orderId_partId_key" ON "public"."OrderPartSelection"("orderId", "partId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "public"."Order"("orderNumber");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "public"."Order"("status");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "public"."Order"("createdAt");

-- CreateIndex
CREATE INDEX "Order_orderNumber_idx" ON "public"."Order"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_username_key" ON "public"."Admin"("username");

-- AddForeignKey
ALTER TABLE "public"."DesignPart" ADD CONSTRAINT "DesignPart_designId_fkey" FOREIGN KEY ("designId") REFERENCES "public"."JacketDesign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PrintZone" ADD CONSTRAINT "PrintZone_designId_fkey" FOREIGN KEY ("designId") REFERENCES "public"."JacketDesign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OrderPartSelection" ADD CONSTRAINT "OrderPartSelection_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "public"."Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OrderPartSelection" ADD CONSTRAINT "OrderPartSelection_partId_fkey" FOREIGN KEY ("partId") REFERENCES "public"."DesignPart"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OrderPartSelection" ADD CONSTRAINT "OrderPartSelection_fabricId_fkey" FOREIGN KEY ("fabricId") REFERENCES "public"."Fabric"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OrderPartSelection" ADD CONSTRAINT "OrderPartSelection_colorId_fkey" FOREIGN KEY ("colorId") REFERENCES "public"."Color"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PrintElement" ADD CONSTRAINT "PrintElement_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "public"."Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PrintElement" ADD CONSTRAINT "PrintElement_printZoneId_fkey" FOREIGN KEY ("printZoneId") REFERENCES "public"."PrintZone"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Order" ADD CONSTRAINT "Order_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "public"."Student"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Order" ADD CONSTRAINT "Order_designId_fkey" FOREIGN KEY ("designId") REFERENCES "public"."JacketDesign"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Order" ADD CONSTRAINT "Order_buttonStyleId_fkey" FOREIGN KEY ("buttonStyleId") REFERENCES "public"."ButtonStyle"("id") ON DELETE SET NULL ON UPDATE CASCADE;
