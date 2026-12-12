/*
  Warnings:

  - You are about to drop the `WeddingTranslation` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."WeddingTranslation" DROP CONSTRAINT "WeddingTranslation_siteId_fkey";

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "locationEn" TEXT,
ADD COLUMN     "titleEn" TEXT;

-- AlterTable
ALTER TABLE "WeddingSite" ADD COLUMN     "galleryTitleEn" TEXT,
ADD COLUMN     "registryTextEn" TEXT,
ADD COLUMN     "registryTitleEn" TEXT,
ADD COLUMN     "storyTextEn" TEXT,
ADD COLUMN     "storyTitleEn" TEXT;

-- DropTable
DROP TABLE "public"."WeddingTranslation";
