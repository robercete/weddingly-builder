-- AlterTable
ALTER TABLE "WeddingSite"
ADD COLUMN "guideEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "guideTitle" TEXT NOT NULL DEFAULT 'De aquí y de allá',
ADD COLUMN "guideTitleEn" TEXT NOT NULL DEFAULT 'From Here and There';

-- CreateTable
CREATE TABLE "GuideSection" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "content" TEXT,
    "contentEn" TEXT,
    "imageUrl" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuideSection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GuideSection_siteId_idx" ON "GuideSection"("siteId");

-- AddForeignKey
ALTER TABLE "GuideSection"
ADD CONSTRAINT "GuideSection_siteId_fkey"
FOREIGN KEY ("siteId") REFERENCES "WeddingSite"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
