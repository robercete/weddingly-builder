ALTER TABLE "WeddingSite"
ADD COLUMN "envelopeColor" TEXT NOT NULL DEFAULT '#7c035c',
ADD COLUMN "contentColor" TEXT NOT NULL DEFAULT '#7c035c',
ADD COLUMN "backgroundColor" TEXT NOT NULL DEFAULT '#f0e4c1',
ADD COLUMN "backgroundGradientColor" TEXT NOT NULL DEFAULT '#7c035c',
ADD COLUMN "photoFrameColor" TEXT NOT NULL DEFAULT '#f0e4c1',
ADD COLUMN "eventDate" TIMESTAMP(3),
ADD COLUMN "eventLocation" TEXT,
ADD COLUMN "eventLocationEn" TEXT,
ADD COLUMN "eventAddress" TEXT,
ALTER COLUMN "scheduleEnabled" SET DEFAULT true;

-- Backfill shared event details from the existing ceremony (or first) event
UPDATE "WeddingSite" AS ws
SET
    "eventDate" = COALESCE(ws."eventDate", src."date"),
    "eventLocation" = COALESCE(ws."eventLocation", src."location"),
    "eventLocationEn" = COALESCE(ws."eventLocationEn", src."locationEn"),
    "eventAddress" = COALESCE(ws."eventAddress", src."address")
FROM (
    SELECT DISTINCT ON ("siteId")
        "siteId",
        "date",
        "location",
        "locationEn",
        "address"
    FROM "Event"
    ORDER BY
        "siteId",
        CASE WHEN LOWER("title") LIKE '%ceremon%' OR LOWER(COALESCE("titleEn", '')) LIKE '%ceremon%' THEN 0 ELSE 1 END,
        "order" ASC
) AS src
WHERE ws."id" = src."siteId";

-- Preserve legacy weddingDate if no event existed
UPDATE "WeddingSite"
SET "eventDate" = "weddingDate"
WHERE "eventDate" IS NULL AND "weddingDate" IS NOT NULL;
