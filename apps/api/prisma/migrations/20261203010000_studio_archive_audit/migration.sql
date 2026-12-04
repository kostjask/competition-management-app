BEGIN;

-- SQL-only guards
DO $$
DECLARE definition TEXT;
BEGIN
  SELECT pg_get_constraintdef(oid) INTO STRICT definition FROM pg_constraint
    WHERE conrelid = '"AuditLog"'::regclass AND conname = 'AuditLog_action';
  ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_action";
  EXECUTE 'ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_action" CHECK (('
    || substr(definition, 8, length(definition) - 8)
    || ') OR action = ''STUDIO_ARCHIVED'')';
END $$;

COMMIT;
