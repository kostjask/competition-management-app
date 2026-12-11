BEGIN;

ALTER TABLE "Festival" ADD COLUMN "homepageEditionId" TEXT,
  ADD COLUMN "homepageEditionRevision" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Festival" ADD CONSTRAINT "Festival_id_homepageEditionId_fkey"
  FOREIGN KEY ("id", "homepageEditionId") REFERENCES "FestivalEdition"("festivalId", "id")
  ON DELETE RESTRICT ON UPDATE RESTRICT;

-- SQL-only guards
ALTER TABLE "Festival" ADD CONSTRAINT "Festival_homepageEditionRevision_nonnegative" CHECK ("homepageEditionRevision" >= 0);

DO $$
DECLARE definition TEXT;
BEGIN
  SELECT pg_get_constraintdef(oid) INTO STRICT definition FROM pg_constraint
    WHERE conrelid = '"AuditLog"'::regclass AND conname = 'AuditLog_action';
  ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_action";
  EXECUTE 'ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_action" CHECK (('
    || substr(definition, 8, length(definition) - 8)
    || ') OR action = ''HOMEPAGE_EDITION_CHANGED'')';

  SELECT pg_get_constraintdef(oid) INTO STRICT definition FROM pg_constraint
    WHERE conrelid = '"AuditLog"'::regclass AND conname = 'AuditLog_safe_metadata';
  ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_safe_metadata";
  EXECUTE format($check$
    ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_safe_metadata" CHECK (
      CASE WHEN action = 'HOMEPAGE_EDITION_CHANGED' THEN COALESCE(
        "targetType" = 'FESTIVAL' AND "eventId" IS NULL AND "studioId" IS NULL
        AND jsonb_typeof(metadata) = 'object'
        AND metadata - ARRAY['revision','previousEditionId','selectedEditionId'] = '{}'::jsonb
        AND jsonb_typeof(metadata->'revision') = 'number' AND (metadata->>'revision') ~ '^[1-9][0-9]{0,9}$'
        AND (metadata->'previousEditionId' = 'null'::jsonb OR (metadata->>'previousEditionId') ~ '^[0-9a-f-]{36}$')
        AND (metadata->'selectedEditionId' = 'null'::jsonb OR (metadata->>'selectedEditionId') ~ '^[0-9a-f-]{36}$'),
      false) ELSE (%s) END
    )
  $check$, substr(definition, 8, length(definition) - 8));
END $$;

COMMIT;
