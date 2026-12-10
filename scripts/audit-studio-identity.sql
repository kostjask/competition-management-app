-- Legacy studio identity preflight. Emit aggregate counts without row identities.
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;

WITH studio_scope AS (
    SELECT s.id, s."deletedAt", s."approvalStatus",
        count(r.id) FILTER (WHERE r."eventId" = s."eventId") AS expected_count,
        count(r.id) FILTER (WHERE r."eventId" <> s."eventId") AS other_count
    FROM "Studio" s
    LEFT JOIN "StudioEventRegistration" r ON r."studioId" = s.id
    GROUP BY s.id
), registration_scope AS (
    SELECT r.status, r."canEditDuringReview", r."eventId" = s."eventId" AS expected_event
    FROM "StudioEventRegistration" r
    JOIN "Studio" s ON s.id = r."studioId"
), invitation_scope AS (
    SELECT s.id IS NOT NULL AS matches_legacy_studio, r.id IS NOT NULL AS has_registration
    FROM "Invitation" i
    LEFT JOIN "Studio" s ON (s.id, s."eventId") = (i."studioId", i."eventId")
    LEFT JOIN "StudioEventRegistration" r ON (r."studioId", r."eventId") = (i."studioId", i."eventId")
    WHERE i."studioId" IS NOT NULL
)
SELECT finding, count FROM (
    SELECT 'active_studios' AS finding, count(*) AS count FROM studio_scope WHERE "deletedAt" IS NULL
    UNION ALL SELECT 'archived_studios', count(*) FROM studio_scope WHERE "deletedAt" IS NOT NULL
    UNION ALL SELECT 'studios_without_any_registration', count(*) FROM studio_scope WHERE expected_count = 0 AND other_count = 0
    UNION ALL SELECT 'studios_missing_expected_registration_with_other_events', count(*) FROM studio_scope WHERE expected_count = 0 AND other_count > 0
    UNION ALL SELECT 'studios_with_registrations_for_other_events', count(*) FROM studio_scope WHERE other_count > 0
    UNION ALL SELECT 'registrations_for_other_events', count(*) FROM registration_scope WHERE NOT expected_event
    UNION ALL SELECT 'expected_registrations_with_review_allowance', count(*) FROM registration_scope WHERE expected_event AND "canEditDuringReview"
    UNION ALL SELECT 'other_registrations_with_review_allowance', count(*) FROM registration_scope WHERE NOT expected_event AND "canEditDuringReview"
    UNION ALL SELECT 'studio_approval_' || lower("approvalStatus"::text), count(*) FROM studio_scope GROUP BY "approvalStatus"
    UNION ALL SELECT (CASE WHEN expected_event THEN 'expected_registration_' ELSE 'other_registration_' END) || lower(status::text), count(*)
        FROM registration_scope GROUP BY expected_event, status
    UNION ALL SELECT 'performance_owner_mismatches', count(*) FROM "Performance" p
        LEFT JOIN "Studio" s ON s.id = p."studioId" AND s."eventId" = p."eventId"
        LEFT JOIN "StudioEventRegistration" r ON (r.id, r."studioId", r."eventId") = (p."registrationId", p."studioId", p."eventId")
        WHERE s.id IS NULL OR r.id IS NULL
    UNION ALL SELECT 'participant_studio_mismatches', count(*) FROM "PerformanceParticipant" pp
        LEFT JOIN "Performance" p ON (p.id, p."studioId") = (pp."performanceId", pp."studioId")
        LEFT JOIN "Dancer" d ON (d.id, d."studioId") = (pp."dancerId", pp."studioId")
        WHERE p.id IS NULL OR d.id IS NULL
    UNION ALL SELECT 'studio_scoped_invitations', count(*) FROM invitation_scope
    UNION ALL SELECT 'studio_invitation_scope_mismatches', count(*) FROM invitation_scope WHERE NOT matches_legacy_studio
    UNION ALL SELECT 'studio_invitations_with_exact_registration', count(*) FROM invitation_scope WHERE has_registration
    UNION ALL SELECT 'studio_invitations_missing_registration', count(*) FROM invitation_scope WHERE NOT has_registration
) findings
ORDER BY finding;

COMMIT;
