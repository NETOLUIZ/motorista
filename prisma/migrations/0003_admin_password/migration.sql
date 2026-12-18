-- CreateTable
CREATE TABLE "AdminPassword" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "hash" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminPassword_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "AdminPassword_single_row" CHECK ("id" = 1)
);
