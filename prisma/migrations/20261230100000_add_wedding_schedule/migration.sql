ALTER TABLE "WeddingSite"
ADD COLUMN "scheduleEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "scheduleTitle" TEXT NOT NULL DEFAULT 'Programa',
ADD COLUMN "scheduleTitleEn" TEXT;

CREATE TABLE "WeddingScheduleItem" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleEn" TEXT,
    "description" TEXT,
    "descriptionEn" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WeddingScheduleItem_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "WeddingScheduleItem_siteId_idx" ON "WeddingScheduleItem"("siteId");

ALTER TABLE "WeddingScheduleItem"
ADD CONSTRAINT "WeddingScheduleItem_siteId_fkey"
FOREIGN KEY ("siteId") REFERENCES "WeddingSite"("id") ON DELETE CASCADE ON UPDATE CASCADE;
