CREATE TYPE "DateFormat" AS ENUM ('DAY_MONTH_YEAR', 'MONTH_DAY_YEAR', 'YEAR_MONTH_DAY');

ALTER TABLE "User" ADD COLUMN "preferredDateFormat" "DateFormat";

CREATE TABLE "RevokedBrowserSession" (
    "digest" CHAR(64) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RevokedBrowserSession_pkey" PRIMARY KEY ("digest")
);

CREATE INDEX "RevokedBrowserSession_expiresAt_idx" ON "RevokedBrowserSession"("expiresAt");

-- SQL-only guards
DO $$
DECLARE definition TEXT;
BEGIN
  SELECT pg_get_constraintdef(oid) INTO STRICT definition FROM pg_constraint
    WHERE conrelid = '"AuditLog"'::regclass AND conname = 'AuditLog_safe_metadata';
  ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_safe_metadata";
  EXECUTE 'ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_safe_metadata" CHECK (('
    || substr(definition, 8, length(definition) - 8)
    || ') OR (action = ''SESSION_REVOKED'' AND "targetType" = ''USER'' AND metadata IN (''{"sessionScope":"browser"}''::jsonb, ''{"sessionScope":"account"}''::jsonb)))';
END $$;
