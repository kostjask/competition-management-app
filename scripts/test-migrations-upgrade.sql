DO $$
BEGIN
    IF EXISTS (SELECT FROM studio_identity_before b LEFT JOIN "Studio" s USING (id) WHERE to_jsonb(s) - 'revision' IS DISTINCT FROM b.record)
       OR EXISTS (SELECT FROM studio_registration_before b LEFT JOIN "StudioEventRegistration" r USING (id) WHERE to_jsonb(r) IS DISTINCT FROM b.record) THEN
        RAISE EXCEPTION 'Studio registration preparation changed a retained identity or application';
    END IF;
    IF EXISTS (SELECT FROM "Studio" WHERE revision <> 1)
       OR NOT EXISTS (SELECT FROM "ReviewNotice" WHERE id = 'legacy-org-notice' AND "registrationId" = 'registration'
        AND "studioId" IS NULL AND revision = 4 AND axis = 'ORGANIZATION' AND mode = 'SIMULATED' AND "createdAt" = '2026-01-03') THEN
        RAISE EXCEPTION 'Studio revision migration changed historical review ownership or initialized an invalid revision';
    END IF;
    IF (SELECT count(*) FROM "StudioEventRegistration" WHERE "studioId" IN ('legacy-unregistered', 'legacy-archived')
        AND "eventId" = 'event' AND status = 'PENDING' AND NOT "canEditDuringReview" AND revision = 1
        AND "createdBy" IS NULL AND "operationId" IS NULL AND "createdAt" = "updatedAt"
        AND "createdAt" BETWEEN (CURRENT_TIMESTAMP AT TIME ZONE 'UTC') - INTERVAL '1 minute'
        AND (CURRENT_TIMESTAMP AT TIME ZONE 'UTC') + INTERVAL '1 minute') <> 2
       OR (SELECT count(*) FROM "StudioEventRegistration") <> (SELECT count(*) + 2 FROM studio_registration_before) THEN
        RAISE EXCEPTION 'Studio registration preparation must add only the two unambiguous pending applications';
    END IF;
    IF NOT EXISTS (SELECT FROM "Performance" WHERE id = 'performance' AND "studioId" = 'studio' AND "registrationId" = 'registration' AND "eventId" = 'event' AND title = 'Fixture' AND "durationSec" = 60 AND "orderOnStage" = 1)
       OR NOT EXISTS (SELECT FROM "PerformanceParticipant" WHERE "performanceId" = 'performance' AND "dancerId" = 'dancer' AND "studioId" = 'studio')
       OR NOT EXISTS (SELECT FROM "Score" WHERE id = 'ownership-score' AND "performanceId" = 'performance' AND "judgeId" = 'ownership-judge' AND criterion = 'Fixture' AND value = 5) THEN
        RAISE EXCEPTION 'Ownership migration lost identity, participants or scores';
    END IF;
    IF EXISTS (SELECT FROM "Event" WHERE "timeZone" <> 'UTC' OR "registrationDeadline" IS NOT NULL) THEN
        RAISE EXCEPTION 'Registration migration changed existing event time interpretation';
    END IF;
    IF EXISTS (SELECT FROM "StudioEventRegistration" WHERE revision <> 1 OR "decisionReason" IS NOT NULL OR "operationId" IS NOT NULL OR "requestDigest" IS NOT NULL OR "createdBy" IS NOT NULL) THEN
        RAISE EXCEPTION 'Registration migration rewrote existing decisions or retry ownership';
    END IF;
    IF NOT EXISTS (SELECT FROM "User" WHERE id = 'user' AND "sessionVersion" = 0) THEN
        RAISE EXCEPTION 'Existing user session revision default was not preserved';
    END IF;
    BEGIN
        UPDATE "User" SET "sessionVersion" = -1 WHERE id = 'user';
        RAISE EXCEPTION 'Negative session revision was accepted';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    IF (SELECT count(*) FROM "StudioEventRegistration" WHERE status::text = CASE WHEN id = 'registration' THEN 'LOCKED' ELSE id END) <> 4 THEN
        RAISE EXCEPTION 'Existing registration status was changed';
    END IF;
    IF NOT EXISTS (SELECT FROM "StudioEventRegistration" WHERE id = 'registration' AND "canEditDuringReview" AND "updatedAt" = '2026-01-01') THEN
        RAISE EXCEPTION 'Registration metadata was changed';
    END IF;
    IF NOT EXISTS (SELECT FROM "Studio" WHERE id = 'studio' AND name = 'Fixture studio' AND "approvalStatus" = 'PENDING' AND "deletedBy" IS NULL)
       OR NOT EXISTS (SELECT FROM "User" WHERE id = 'user' AND "deactivatedBy" IS NULL)
       OR NOT EXISTS (SELECT FROM "StudioRepresentative" WHERE id = 'rep' AND active AND "deactivatedBy" IS NULL)
       OR NOT EXISTS (SELECT FROM "Dancer" WHERE id = 'dancer' AND "deletedBy" IS NULL)
       OR NOT EXISTS (SELECT FROM "Performance" WHERE id = 'performance' AND "deletedAt" IS NULL AND "deletedBy" IS NULL)
       OR NOT EXISTS (SELECT FROM "PerformanceParticipant" WHERE "performanceId" = 'performance' AND "dancerId" = 'dancer') THEN
        RAISE EXCEPTION 'Existing entities/relations or nullable actor defaults were changed';
    END IF;
    IF EXISTS (SELECT FROM "Event" WHERE "maxPerformances" IS NOT NULL) THEN
        RAISE EXCEPTION 'Existing events must retain unlimited performances';
    END IF;
    UPDATE "Event" SET "maxPerformances" = 50, stage = 'CANCELLED' WHERE id = 'event';
    INSERT INTO "Studio" (id, "eventId", name) VALUES ('default-studio', 'event', 'Default fixture');
    INSERT INTO "StudioEventRegistration" (id, "studioId", "eventId", "updatedAt") VALUES ('default-registration', 'default-studio', 'event', now());
    IF (SELECT status::text FROM "StudioEventRegistration" WHERE id = 'default-registration') <> 'PENDING' THEN
        RAISE EXCEPTION 'PENDING registration default was lost';
    END IF;
    INSERT INTO "Studio" (id, "eventId", name) VALUES ('same-name', 'event', 'Fixture studio');
    UPDATE "Studio" SET "deletedAt" = now() WHERE id = 'same-name';
    UPDATE "Studio" SET "deletedAt" = NULL WHERE id = 'same-name';
    IF (SELECT count(*) FROM "Studio" WHERE "eventId" = 'event' AND name = 'Fixture studio' AND "deletedAt" IS NULL) <> 2 THEN
        RAISE EXCEPTION 'Shared display name must preserve distinct active studios';
    END IF;
END $$;

-- Both invitations satisfy the deployed studio foreign key. Only the first has
-- a registration for the event named on the retained invitation.
INSERT INTO "Role" (id, key, name) VALUES ('identity-rehearsal-representative', 'representative', 'Representative')
ON CONFLICT (key) DO NOTHING;
INSERT INTO "Invitation" (id, email, "roleKey", "roleId", "studioId", "eventId", "createdBy", "createdAt", "expiresAt", "usedAt")
SELECT fixture.id, 'fixture@example.invalid', r.key, r.id, fixture.studio_id, 'event', 'user', '2026-01-01', '2026-01-02', '2026-01-01'
FROM (VALUES ('identity-retained-invitation', 'studio'), ('identity-unmatched-invitation', 'legacy-ambiguous')) AS fixture(id, studio_id)
JOIN "Role" r ON r.key = 'representative';
