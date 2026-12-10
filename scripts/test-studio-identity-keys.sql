-- Run only from test-migrations.ps1 after deployed-schema parity has passed.
BEGIN;

DO $$
BEGIN
    IF current_database() !~ '^dance_migrations_[0-9a-f]{32}$'
       OR current_schema() !~ '^migration_upgrade_[0-9a-f]{32}$' THEN
        RAISE EXCEPTION 'Studio key rehearsal requires the disposable migration upgrade fixture';
    END IF;
END $$;

INSERT INTO "Role" (id, key, name) VALUES ('identity-rehearsal-judge', 'judge', 'Judge')
ON CONFLICT (key) DO NOTHING;

INSERT INTO "Invitation" (id, email, "roleKey", "roleId", "studioId", "eventId", "createdBy", "createdAt", "expiresAt", "usedAt")
SELECT fixtures.id, 'fixture@example.invalid', r.key, r.id, studio_id, event_id, 'user', '2026-01-01', '2026-01-02', '2026-01-01'
FROM (VALUES ('identity-retained-archive', 'representative', 'legacy-archived', 'event'),
             ('identity-retained-staff', 'judge', NULL, 'legacy-terminal-event')) AS fixtures(id, role_key, studio_id, event_id)
JOIN "Role" r ON r.key = fixtures.role_key;

-- Repoint and validate both keys before releasing the legacy relationships.
CREATE FUNCTION pg_temp.repoint_studio_keys() RETURNS void LANGUAGE plpgsql AS $$
BEGIN
    ALTER TABLE "Performance" ADD CONSTRAINT "Performance_studioId_fkey"
        FOREIGN KEY ("studioId") REFERENCES "Studio" (id) ON DELETE RESTRICT ON UPDATE RESTRICT;
    ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_registration_scope_fkey"
        FOREIGN KEY ("studioId", "eventId") REFERENCES "StudioEventRegistration" ("studioId", "eventId")
        ON DELETE RESTRICT ON UPDATE RESTRICT;
    ALTER TABLE "Invitation" DROP CONSTRAINT "Invitation_studioId_eventId_fkey";
    ALTER TABLE "Performance" DROP CONSTRAINT "Performance_studioId_eventId_fkey";
    DROP INDEX "Studio_id_eventId_key";
    ALTER TABLE "Studio" DROP CONSTRAINT "Studio_eventId_fkey", DROP COLUMN "eventId";
END $$;

DO $$
DECLARE failed_constraint text;
BEGIN
    BEGIN
        -- This is the same retained invitation flagged by the preflight.
        PERFORM pg_temp.repoint_studio_keys();
        RAISE EXCEPTION 'Candidate accepted an invitation without the exact registration';
    EXCEPTION WHEN foreign_key_violation THEN
        GET STACKED DIAGNOSTICS failed_constraint = CONSTRAINT_NAME;
        IF failed_constraint <> 'Invitation_registration_scope_fkey' THEN RAISE; END IF;
    END;
    IF NOT EXISTS (SELECT FROM pg_attribute WHERE attrelid = '"Studio"'::regclass AND attname = 'eventId' AND NOT attisdropped)
       OR NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid = '"Invitation"'::regclass AND conname = 'Invitation_studioId_eventId_fkey')
       OR EXISTS (SELECT FROM pg_constraint WHERE conrelid = '"Performance"'::regclass AND conname = 'Performance_studioId_fkey') THEN
        RAISE EXCEPTION 'Candidate refusal changed the existing scope';
    END IF;
END $$;

-- Remove only the synthetic blocker inside the rolled-back rehearsal. A real
-- relationship with missing provenance requires a reviewed resolution.
DELETE FROM "Invitation" WHERE id = 'identity-unmatched-invitation';

UPDATE "Studio" SET revision = 2, "approvalStatus" = 'APPROVED' WHERE id = 'studio';
UPDATE "Studio" SET revision = 2, "deletedBy" = 'user' WHERE id = 'legacy-archived';
INSERT INTO "StudioOperation" ("operationId", "studioId", "actorId", revision, action, digest, archived)
VALUES ('b128bbd1-1bca-47a1-b949-96439b390901', 'studio', 'user', 2, 'SET_APPROVAL', repeat('a', 64), false),
       ('b128bbd1-1bca-47a1-b949-96439b390902', 'legacy-archived', 'user', 2, 'ARCHIVE', repeat('b', 64), true);
INSERT INTO "AuditLog" (id, action, "actorKind", "actorId", "targetType", "targetId", "studioId", metadata)
VALUES ('identity-studio-approval-audit', 'STUDIO_APPROVAL_CHANGED', 'USER', 'user', 'STUDIO', 'studio', 'studio',
        '{"revision":2,"operationId":"b128bbd1-1bca-47a1-b949-96439b390901","fromStatus":"PENDING","toStatus":"APPROVED","reasonCode":null}');
INSERT INTO "ReviewNotice" (id, "studioId", revision, axis, mode)
VALUES ('identity-studio-notice', 'studio', 2, 'ORGANIZATION', 'QUEUED');
INSERT INTO "EmailDelivery" (id, state, "createdAt", "expiresAt", "acceptedAt", "providerId", "reviewNoticeId", "reviewRecipientId")
VALUES ('identity-studio-delivery', 'ACCEPTED', '2026-01-01', '2026-01-02', '2026-01-01',
        'identity-fixture-provider', 'identity-studio-notice', 'user');

INSERT INTO "EntryCheckpoint" (id, "registrationId", kind, revision, status, "earlyLocked")
VALUES ('identity-final-checkpoint', 'registration', 'FINAL', 2, 'REVIEW_PENDING', true);
INSERT INTO "EntryReceipt" (id, "checkpointId", revision, action, "actorId", "operationId", digest, visible, manifest)
SELECT 'identity-final-receipt', 'identity-final-checkpoint', 2, 'SUBMIT', 'user',
       'b128bbd1-1bca-47a1-b949-96439b390903', repeat('c', 64), true,
       jsonb_build_object('entries', jsonb_build_array(jsonb_build_object('id', p.id, 'revision', r.revision, 'snapshot', r.snapshot)),
           'roster', jsonb_build_array(jsonb_build_object('id', 'dancer', 'firstName', 'Fixture', 'lastName', 'Dancer', 'birthDate', '2012-02-29')),
           'settings', '{"basic":{"deadline":null,"enabled":false},"final":{"deadline":null,"enabled":true},"allowYounger":true,"olderPercent":20,"requireTeacher":false,"requireAuthor":false,"nominations":[]}'::jsonb)
FROM "Performance" p
JOIN "PerformanceRevision" r ON r."performanceId" = p.id AND r.revision = p.revision
WHERE p.id = 'performance';

CREATE FUNCTION pg_temp.studio_identity_records() RETURNS jsonb LANGUAGE sql AS $$
    SELECT jsonb_agg(jsonb_build_array(entity, record) ORDER BY entity, record)
    FROM (
        SELECT 'Studio' AS entity, to_jsonb(s) - 'eventId' AS record FROM "Studio" s
        UNION ALL SELECT 'StudioOperation', to_jsonb(o) FROM "StudioOperation" o
        UNION ALL SELECT 'StudioEventRegistration', to_jsonb(r) FROM "StudioEventRegistration" r
        UNION ALL SELECT 'StudioRepresentative', to_jsonb(r) FROM "StudioRepresentative" r
        UNION ALL SELECT 'ReviewNotice', to_jsonb(n) FROM "ReviewNotice" n
        UNION ALL SELECT 'EmailDelivery', to_jsonb(d) FROM "EmailDelivery" d
        UNION ALL SELECT 'AuditLog', to_jsonb(a) FROM "AuditLog" a
        UNION ALL SELECT 'Invitation', to_jsonb(i) FROM "Invitation" i
        UNION ALL SELECT 'Dancer', to_jsonb(d) FROM "Dancer" d
        UNION ALL SELECT 'Performance', to_jsonb(p) FROM "Performance" p
        UNION ALL SELECT 'PerformanceParticipant', to_jsonb(p) FROM "PerformanceParticipant" p
        UNION ALL SELECT 'PerformanceRevision', to_jsonb(r) FROM "PerformanceRevision" r
        UNION ALL SELECT 'EntryCheckpoint', to_jsonb(c) FROM "EntryCheckpoint" c
        UNION ALL SELECT 'EntryReceipt', to_jsonb(r) FROM "EntryReceipt" r
        UNION ALL SELECT 'Score', to_jsonb(s) FROM "Score" s
    ) AS retained;
$$;

DO $$
DECLARE original_records jsonb := pg_temp.studio_identity_records();
BEGIN
    IF NOT EXISTS (SELECT FROM "EntryReceipt" WHERE id = 'identity-final-receipt') THEN
        RAISE EXCEPTION 'Rehearsal requires a retained checkpoint receipt with an exact entry snapshot';
    END IF;
    PERFORM pg_temp.repoint_studio_keys();
    IF pg_temp.studio_identity_records() IS DISTINCT FROM original_records THEN
        RAISE EXCEPTION 'Candidate changed a retained identity, invitation, decision or historical record';
    END IF;
END $$;

-- Studio "studio" qualifies through the APPROVED registration in the second event.
INSERT INTO "Performance" (id, "studioId", "eventId", "registrationId", title)
VALUES ('identity-other-event-performance', 'studio', 'APPROVED', 'APPROVED', 'Rehearsed entry');
INSERT INTO "PerformanceParticipant" ("performanceId", "dancerId", "studioId")
VALUES ('identity-other-event-performance', 'dancer', 'studio');
SELECT capture_performance_revision('identity-other-event-performance', 'CREATE', 'user');

INSERT INTO "Invitation" (id, email, "roleKey", "roleId", "studioId", "eventId", "createdBy", "createdAt", "expiresAt", "usedAt")
SELECT 'identity-other-event-invitation', email, "roleKey", "roleId", "studioId", 'APPROVED', "createdBy", "createdAt", "expiresAt", "usedAt"
FROM "Invitation" WHERE id = 'identity-retained-invitation';
INSERT INTO "Invitation" (id, email, "roleKey", "roleId", "studioId", "eventId", "createdBy", "createdAt", "expiresAt", "usedAt")
SELECT 'identity-invitation-only', email, "roleKey", "roleId", "studioId", 'PENDING', "createdBy", "createdAt", "expiresAt", "usedAt"
FROM "Invitation" WHERE id = 'identity-retained-invitation';
INSERT INTO "Dancer" (id, "studioId", "firstName", "lastName", "birthDate")
VALUES ('identity-other-studio-dancer', 'legacy-unregistered', 'Other', 'Dancer', '2010-01-01');

DO $$
DECLARE failed_constraint text;
BEGIN
    BEGIN
        INSERT INTO "Performance" (id, "studioId", "eventId", "registrationId")
        VALUES ('identity-wrong-owner', 'studio', 'APPROVED', 'registration');
        RAISE EXCEPTION 'Performance accepted a registration from another event';
    EXCEPTION WHEN foreign_key_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO "Invitation" (id, email, "roleKey", "roleId", "studioId", "eventId", "createdBy", "createdAt", "expiresAt", "usedAt")
        SELECT 'identity-wrong-studio-invitation', email, "roleKey", "roleId", 'legacy-unregistered', "eventId", "createdBy", "createdAt", "expiresAt", "usedAt"
        FROM "Invitation" WHERE id = 'identity-other-event-invitation';
        RAISE EXCEPTION 'Invitation accepted a registration from another studio';
    EXCEPTION WHEN foreign_key_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO "PerformanceParticipant" ("performanceId", "dancerId", "studioId")
        VALUES ('identity-other-event-performance', 'identity-other-studio-dancer', 'legacy-unregistered');
        RAISE EXCEPTION 'Participant accepted a different performance studio';
    EXCEPTION WHEN foreign_key_violation THEN
        GET STACKED DIAGNOSTICS failed_constraint = CONSTRAINT_NAME;
        IF failed_constraint <> 'PerformanceParticipant_performanceId_studioId_fkey' THEN RAISE; END IF;
    END;
    BEGIN
        INSERT INTO "PerformanceParticipant" ("performanceId", "dancerId", "studioId")
        VALUES ('identity-other-event-performance', 'identity-other-studio-dancer', 'studio');
        RAISE EXCEPTION 'Participant accepted a dancer from a different studio';
    EXCEPTION WHEN foreign_key_violation THEN
        GET STACKED DIAGNOSTICS failed_constraint = CONSTRAINT_NAME;
        IF failed_constraint <> 'PerformanceParticipant_dancerId_studioId_fkey' THEN RAISE; END IF;
    END;
    BEGIN
        DELETE FROM "StudioEventRegistration" WHERE id = 'PENDING';
        RAISE EXCEPTION 'A registration referenced by a retained invitation was deleted';
    EXCEPTION WHEN foreign_key_violation THEN
        GET STACKED DIAGNOSTICS failed_constraint = CONSTRAINT_NAME;
        IF failed_constraint <> 'Invitation_registration_scope_fkey' THEN RAISE; END IF;
    END;
    UPDATE "Studio" SET name = 'Later shared name' WHERE id = 'studio';
    IF NOT EXISTS (
        SELECT FROM "PerformanceRevision"
        WHERE "performanceId" = 'identity-other-event-performance'
          AND snapshot->>'studioName' = 'Fixture studio' AND snapshot->>'registrationId' = 'APPROVED'
    ) THEN
        RAISE EXCEPTION 'A later profile rename changed the captured entry';
    END IF;
END $$;

ROLLBACK;

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM "Studio" WHERE id = 'studio' AND "eventId" = 'event' AND revision = 1)
       OR NOT EXISTS (SELECT FROM "Invitation" WHERE id = 'identity-unmatched-invitation')
       OR EXISTS (SELECT FROM "StudioOperation" WHERE "studioId" IN ('studio', 'legacy-archived'))
       OR EXISTS (SELECT FROM "EntryReceipt" WHERE id = 'identity-final-receipt') THEN
        RAISE EXCEPTION 'Rehearsal rollback changed the original upgrade fixture';
    END IF;
END $$;
