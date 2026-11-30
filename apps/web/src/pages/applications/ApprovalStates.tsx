import type { StudioRegistration } from "@dance/schemas";
import { StatusBadge } from "../../components/ui/Foundation";
import { useTranslation } from "../../i18n/useTranslation";
import { reasonKey, statusKey } from "./policy";

function tone(status: StudioRegistration["status"]) {
  switch (status) {
    case "APPROVED": return "success";
    case "PENDING": return "warning";
    case "REJECTED": return "danger";
    default: return "neutral";
  }
}

export function ApprovalStates({ organization, event, showReasons = false }: {
  organization: Pick<StudioRegistration["studio"], "approvalStatus" | "approvalReason">;
  event?: Pick<StudioRegistration, "status" | "decisionReason">;
  showReasons?: boolean;
}) {
  const { t } = useTranslation();
  return <dl className="application-approvals">
    <div><dt>{t("Application.organization")}</dt>
      <dd><StatusBadge tone={tone(organization.approvalStatus)}>{t(statusKey[organization.approvalStatus])}</StatusBadge></dd>
      {showReasons && organization.approvalReason && <dd>{t(reasonKey[organization.approvalReason])}</dd>}
    </div>
    {event && <div><dt>{t("Application.event")}</dt>
      <dd><StatusBadge tone={tone(event.status)}>{t(statusKey[event.status])}</StatusBadge></dd>
      {showReasons && event.decisionReason && <dd>{t(reasonKey[event.decisionReason])}</dd>}
    </div>}
  </dl>;
}
