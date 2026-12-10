import type { CreateEventInput, Event, EventStage } from "@dance/schemas";
export const eventFieldIds: Record<string, string> = Object.fromEntries(["name", "venue", "city", "country", "organizerEmail", "organizerPhone", "timeZone", "startsAt", "endsAt", "registrationDeadline", "description", "maxStudios", "maxPerformances"].map(key => [key, "event-" + key]));
eventFieldIds.description = "event-description-language";
eventFieldIds.registrationDeadline = "event-cutoff";
export const stageKey = {
  PRE_REGISTRATION: "Events.stagePreRegistration", REGISTRATION_OPEN: "Events.stageRegistrationOpen", DATA_REVIEW: "Events.stageDataReview",
  SCHEDULED: "Schedule.SCHEDULED", LIVE: "Schedule.LIVE",
  FINALIZED: "Events.stageFinalized", ENDED: "Events.stageEnded", CANCELLED: "Events.stageCancelled",
} as const satisfies Record<EventStage, string>;

export const organizerStageAction = {
  PRE_REGISTRATION: { path: "setup", label: "Setup.title" },
  REGISTRATION_OPEN: { path: "applications", label: "Application.review" },
  DATA_REVIEW: { path: "applications", label: "Application.review" },
  SCHEDULED: { path: "schedule", label: "Schedule.title" },
  LIVE: { path: "live", label: "Events.sectionLive" },
  FINALIZED: { path: "results", label: "Results.title" },
  ENDED: { path: "results", label: "Results.title" },
  CANCELLED: { path: "setup", label: "Setup.title" },
} as const satisfies Record<EventStage, { path: string; label: string }>;

export function eventInput(event: Event): CreateEventInput {
  return { name: event.name, startsAt: event.startsAt, endsAt: event.endsAt, timeZone: event.timeZone,
    registrationDeadline: event.registrationDeadline, venue: event.venue, country: event.country, city: event.city,
    organizerEmail: event.organizerEmail, organizerPhone: event.organizerPhone, description: event.description,
    maxStudios: event.maxStudios, maxPerformances: event.maxPerformances };
}
export function eventDate(value: string, locale: string, timeZone: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short", timeZone }).format(new Date(value));
}
