BEGIN;

ALTER TABLE "Studio" ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 1;

CREATE TABLE "StudioOperation" (
  "operationId" UUID PRIMARY KEY,
  "studioId" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "revision" INTEGER NOT NULL,
  "action" TEXT NOT NULL,
  "digest" TEXT NOT NULL,
  "archived" BOOLEAN NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StudioOperation_studioId_fkey" FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT "StudioOperation_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE RESTRICT
);
CREATE INDEX "StudioOperation_studioId_idx" ON "StudioOperation"("studioId");
CREATE INDEX "StudioOperation_actorId_idx" ON "StudioOperation"("actorId");

ALTER TABLE "ReviewNotice" ALTER COLUMN "registrationId" DROP NOT NULL, ADD COLUMN "studioId" TEXT;
ALTER TABLE "ReviewNotice" ADD CONSTRAINT "ReviewNotice_studioId_fkey"
  FOREIGN KEY ("studioId") REFERENCES "Studio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "ReviewNotice_studioId_revision_key" ON "ReviewNotice"("studioId", "revision");

-- SQL-only guards
ALTER TABLE "Studio" ADD CONSTRAINT "Studio_revision_positive" CHECK ("revision" > 0);
ALTER TABLE "StudioOperation" ADD CONSTRAINT "StudioOperation_revision_positive" CHECK ("revision" > 0);
ALTER TABLE "StudioOperation" ADD CONSTRAINT "StudioOperation_action"
  CHECK ("action" IN ('UPDATE_PROFILE','SET_APPROVAL','ARCHIVE') AND "archived" = ("action" = 'ARCHIVE'));
CREATE FUNCTION prevent_studio_operation_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Studio receipts are immutable' USING ERRCODE = '23514';
END $$;
CREATE TRIGGER "StudioOperation_immutable" BEFORE UPDATE OR DELETE ON "StudioOperation"
  FOR EACH ROW EXECUTE FUNCTION prevent_studio_operation_change();

ALTER TABLE "ReviewNotice" ADD CONSTRAINT "ReviewNotice_subject" CHECK (
  ("registrationId" IS NOT NULL AND "studioId" IS NULL) OR
  ("registrationId" IS NULL AND "studioId" IS NOT NULL AND "axis" = 'ORGANIZATION')
);
DO $$
DECLARE definition TEXT;
BEGIN
  SELECT pg_get_constraintdef(oid) INTO STRICT definition FROM pg_constraint
    WHERE conrelid = '"AuditLog"'::regclass AND conname = 'AuditLog_action';
  ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_action";
  EXECUTE 'ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_action" CHECK (('
    || substr(definition, 8, length(definition) - 8)
    || ') OR action = ''STUDIO_PROFILE_UPDATED'')';

  SELECT pg_get_constraintdef(oid) INTO STRICT definition FROM pg_constraint
    WHERE conrelid = '"AuditLog"'::regclass AND conname = 'AuditLog_safe_metadata';
  ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_safe_metadata";
  EXECUTE format($check$
    ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_safe_metadata" CHECK (
      CASE WHEN action = 'STUDIO_PROFILE_UPDATED'
        OR (action IN ('STUDIO_APPROVAL_CHANGED','STUDIO_ARCHIVED') AND metadata ? 'operationId')
      THEN COALESCE(
        "targetType" = 'STUDIO' AND "targetId" = "studioId" AND "eventId" IS NULL
        AND jsonb_typeof(metadata) = 'object'
        AND metadata - ARRAY['revision','operationId','studioFields','fromStatus','toStatus','reasonCode'] = '{}'::jsonb
        AND jsonb_typeof(metadata->'revision') = 'number' AND (metadata->>'revision') ~ '^[1-9][0-9]{0,9}$'
        AND jsonb_typeof(metadata->'operationId') = 'string' AND (metadata->>'operationId') ~ '^[0-9a-f-]{36}$'
        AND (CASE WHEN action = 'STUDIO_PROFILE_UPDATED' THEN
          jsonb_typeof(metadata->'studioFields') = 'array'
          AND metadata->'studioFields' <> '[]'::jsonb
          AND metadata->'studioFields' <@ '["name","country","city","directorName","directorPhone","invoiceDetails"]'::jsonb
          ELSE NOT metadata ? 'studioFields' END)
        AND (NOT metadata ? 'fromStatus' OR COALESCE(metadata->>'fromStatus' IN ('PENDING','APPROVED','REJECTED'), false))
        AND (NOT metadata ? 'toStatus' OR COALESCE(metadata->>'toStatus' IN ('PENDING','APPROVED','REJECTED'), false))
        AND (NOT metadata ? 'reasonCode' OR metadata->'reasonCode' = 'null'::jsonb
          OR COALESCE(metadata->>'reasonCode' IN ('CONTACT_ORGANIZER','INCOMPLETE_DETAILS','INELIGIBLE','CAPACITY'), false)),
      false)
      ELSE (%s) END
    )
  $check$, substr(definition, 8, length(definition) - 8));
END $$;

COMMIT;
