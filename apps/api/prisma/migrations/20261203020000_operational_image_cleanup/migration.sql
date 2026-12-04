BEGIN;

CREATE TABLE "OperationalImageCleanup" (
    "key" TEXT NOT NULL,
    "dueAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OperationalImageCleanup_pkey" PRIMARY KEY ("key")
);

CREATE INDEX "OperationalImageCleanup_dueAt_key_idx" ON "OperationalImageCleanup"("dueAt", "key");

COMMIT;
