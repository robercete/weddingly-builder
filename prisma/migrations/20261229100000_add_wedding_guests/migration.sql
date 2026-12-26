CREATE TABLE "WeddingGuest" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "maxAdults" INTEGER NOT NULL DEFAULT 1,
    "maxChildren" INTEGER NOT NULL DEFAULT 0,
    "attendingAdults" INTEGER,
    "attendingChildren" INTEGER,
    "attending" BOOLEAN,
    "email" TEXT,
    "dietaryRestrictions" TEXT,
    "message" TEXT,
    "respondedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WeddingGuest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "WeddingGuest_siteId_idx" ON "WeddingGuest"("siteId");
CREATE INDEX "WeddingGuest_siteId_firstName_lastName_idx" ON "WeddingGuest"("siteId", "firstName", "lastName");

ALTER TABLE "WeddingGuest"
ADD CONSTRAINT "WeddingGuest_siteId_fkey"
FOREIGN KEY ("siteId") REFERENCES "WeddingSite"("id") ON DELETE CASCADE ON UPDATE CASCADE;
