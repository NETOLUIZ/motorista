-- CreateTable
CREATE TABLE "Banner" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(60) NOT NULL,
    "url" VARCHAR(300),
    "image" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Banner_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Banner_createdAt_idx" ON "Banner"("createdAt");
