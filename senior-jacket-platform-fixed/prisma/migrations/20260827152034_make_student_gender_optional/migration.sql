/*
  Warnings:

  - Added the required column `gender` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."Gender" AS ENUM ('MALE', 'FEMALE');

-- AlterTable
ALTER TABLE "public"."Order" ADD COLUMN     "extraImageLocation" TEXT,
ADD COLUMN     "extraImageUrl" TEXT,
ADD COLUMN     "gender" "public"."Gender" NOT NULL,
ADD COLUMN     "rightSleeveImageUrl" TEXT,
ADD COLUMN     "wantsExtraImage" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."Student" ADD COLUMN     "gender" "public"."Gender";
