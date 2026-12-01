import { Link } from "react-router-dom";
import { createInvitation, getInvitations, resendInvitation, revokeInvitation } from "../../api/invitations";
import { getEvents } from "../../api/events";
import { roleLabel } from "../../auth/roleLabel";
import { useTranslation } from "../../i18n/useTranslation";
import { StaffInvitationForm } from "./StaffInvitationForm";
import { StaffInvitations } from "./StaffRecords";
import { StaffStatus, StaffWorkspaceConfirmation } from "./StaffStatus";
import { useStaffWorkspace } from "./useStaffWorkspace";
import "./staff.css";

async function readInvitations() {
  const [invitations, events] = await Promise.all([getInvitations(), getEvents()]);
  return { invitations, events };
}

export default function InvitationsPage() {
  const { t, locale } = useTranslation();
  const staff = useStaffWorkspace(readInvitations);
  const { data, disabled, commandError, attachSection, run, confirm } = staff;
  const eventNames = new Map(data?.events.map(event => [event.id, event.name]));

  return <section ref={attachSection} className="staff-workspace">
    <header className="staff-header">
      <div>
        <h1>{t("Staff.allInvitations")}</h1>
        <p className="staff-secondary">{t("Staff.crossEventHelp")}</p>
      </div>
      <Link className="ui-button ui-button-quiet" to="/admin">{t("Setup.dashboard")}</Link>
    </header>
    <StaffStatus staff={staff} />
    {data && <div className="staff-grid staff-grid--global">
      <StaffInvitationForm scope={{ events: data.events }} disabled={disabled} error={commandError?.issues.length ? commandError : null}
        onSubmit={input => { void run(() => createInvitation(input), "created"); }} />
      <StaffInvitations rows={data.invitations} disabled={disabled} eventNames={eventNames}
        onResend={row => { void run(() => resendInvitation(row.id, row.expiresAt), "resent"); }}
        onRevoke={(row, button) => confirm({
          kind: "revoke", event: (row.eventId && eventNames.get(row.eventId)) || row.eventId || t("Staff.eventUnavailable"),
          person: row.email, role: roleLabel(row.roleKey, row.roleKey, locale),
          execute: () => revokeInvitation(row.id, row.expiresAt),
        }, button)} />
    </div>}
    <StaffWorkspaceConfirmation staff={staff} />
  </section>;
}
