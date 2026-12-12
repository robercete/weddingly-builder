-- CreateTable
CREATE TABLE "WeddingTranslation" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "targetLanguage" TEXT NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeddingTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WeddingTranslation_siteId_idx" ON "WeddingTranslation"("siteId");

-- CreateIndex
CREATE UNIQUE INDEX "WeddingTranslation_siteId_targetLanguage_sourceHash_key" ON "WeddingTranslation"("siteId", "targetLanguage", "sourceHash");

-- AddForeignKey
ALTER TABLE "WeddingTranslation" ADD CONSTRAINT "WeddingTranslation_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "WeddingSite"("id") ON DELETE CASCADE ON UPDATE CASCADE;
