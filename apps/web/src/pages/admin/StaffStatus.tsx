import { Alert, ErrorSummary, LoadingState } from "../../components/ui/Foundation";
import { useTranslation } from "../../i18n/useTranslation";
import { StaffConfirmation } from "./StaffConfirmation";
import type { useStaffWorkspace } from "./useStaffWorkspace";

type StaffWorkspace = ReturnType<typeof useStaffWorkspace<unknown>>;
const notices = { created: "Staff.created", resent: "Staff.resent", revoked: "Staff.revoked", removed: "Staff.removed" } as const;

export function StaffStatus({ staff }: { staff: StaffWorkspace }) {
  const { t } = useTranslation();
  const { busy, loading, readError, commandError, notice, fresh, data, attachRefresh, load, sessionExpired } = staff;
  return <div className="staff-status">
    {notice && <Alert tone="success">{t(notices[notice])}</Alert>}
    <ErrorSummary error={commandError?.issues.length ? null : commandError} title={t("Staff.commandError")} />
    <ErrorSummary error={readError} title={t("Staff.readError")} />
    {!fresh && !loading && !busy && data != null && <Alert tone="warning">{t("Staff.stale")}</Alert>}
    {loading && <LoadingState label={t("Staff.loading")} />}
    {(data != null || readError != null) && <button ref={attachRefresh} type="button" className="ui-button ui-button-secondary"
      disabled={loading || busy || sessionExpired} onClick={() => { void load(); }}>{t("Staff.refresh")}</button>}
  </div>;
}

export function StaffWorkspaceConfirmation({ staff }: { staff: StaffWorkspace }) {
  const { confirmation, busy, close, run } = staff;
  if (!confirmation) return null;
  const { kind, event, person, role, execute } = confirmation;
  return <StaffConfirmation kind={kind} event={event} person={person} role={role} busy={busy}
    onCancel={() => close()} onConfirm={() => { void run(execute, kind === "remove" ? "removed" : "revoked"); }} />;
}
