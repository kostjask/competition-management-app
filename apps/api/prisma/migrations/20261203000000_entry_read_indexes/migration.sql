BEGIN;

CREATE INDEX "StudioRepresentative_userId_idx" ON "StudioRepresentative"("userId");
CREATE INDEX "StudioEventRegistration_eventId_idx" ON "StudioEventRegistration"("eventId");
CREATE INDEX "Dancer_studioId_idx" ON "Dancer"("studioId");
CREATE INDEX "Judge_eventId_idx" ON "Judge"("eventId");

COMMIT;
