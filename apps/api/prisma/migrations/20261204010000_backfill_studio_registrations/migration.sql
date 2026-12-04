BEGIN;

LOCK TABLE "Event", "Studio", "StudioEventRegistration" IN SHARE ROW EXCLUSIVE MODE;

-- The stored event is the only relationship available for a studio without
-- any application. Studios with other-event records need provenance review.
INSERT INTO "StudioEventRegistration" (id, "studioId", "eventId", status, "createdAt", "updatedAt")
SELECT gen_random_uuid()::text, s.id, s."eventId", 'PENDING',
    CURRENT_TIMESTAMP AT TIME ZONE 'UTC', CURRENT_TIMESTAMP AT TIME ZONE 'UTC'
FROM "Studio" s
WHERE NOT EXISTS (SELECT FROM "StudioEventRegistration" r WHERE r."studioId" = s.id);

COMMIT;
