import { EventStage } from "@prisma/client";

type AllowedAction =
  | "studio.register"
  | "studio.edit"
  | "dancer.manage"
  | "performance.manage";

export function isTerminalEvent(stage: EventStage) {
  return stage === "FINALIZED" || stage === "ENDED" || stage === "CANCELLED";
}

export function isActionAllowed(
  stage: EventStage,
  action: AllowedAction,
  canEditDuringReview = false,
): boolean {
  switch (stage) {
    case "PRE_REGISTRATION":
      return ["studio.register", "studio.edit"].includes(action);

    case "REGISTRATION_OPEN":
      return true; // All actions allowed

    case "DATA_REVIEW":
      if (!canEditDuringReview) return false;
      return ["dancer.manage", "performance.manage"].includes(action);

    case "FINALIZED":
      return false; // No edits allowed

    case "ENDED":
      return false; // No edits allowed

    case "CANCELLED":
      return false; // No edits allowed

    default:
      return false;
  }
}
