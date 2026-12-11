import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { getStaff, removeStaff } from "../../api/staff";
import { createInvitation, resendInvitation, revokeInvitation } from "../../api/invitations";
import { roleLabel } from "../../auth/roleLabel";
import { useTranslation } from "../../i18n/useTranslation";
import { useOrganizerEventName } from "../../components/layouts/organizerEventContext";
import { StaffInvitationForm } from "./StaffInvitationForm";
import { StaffAssignments, StaffInvitations } from "./StaffRecords";
import { StaffStatus, StaffWorkspaceConfirmation } from "./StaffStatus";
import { useStaffWorkspace } from "./useStaffWorkspace";
import "./staff.css";

function EventStaff({ eventId }: { eventId: string }) {
  const { t, locale } = useTranslation();
  const read = useCallback(() => getStaff(eventId), [eventId]);
  const staff = useStaffWorkspace(read);
  const { data, disabled, commandError, attachSection, run, confirm } = staff;
  useOrganizerEventName(data?.event.name);

  return <section ref={attachSection} className="staff-workspace">
    <header className="staff-header">
      <div>
        <h1>{t("Staff.title")}</h1>
        {data && <h2 className="staff-event-name">{data.event.name}</h2>}
      </div>
      <div className="staff-header-actions">
        {data && <a className="ui-button ui-button-tonal staff-invite-jump" href="#staff-invite">{t("Flow.invite")}</a>}
        <Link className="ui-button ui-button-quiet" to="/admin/invitations">{t("Staff.allInvitations")}</Link>
      </div>
    </header>
    <StaffStatus staff={staff} />
    {data && <div className="staff-grid">
      <StaffAssignments rows={data.assignments} disabled={disabled} onRemove={(row, button) => confirm({
        kind: "remove", event: data.event.name, person: row.user.name, role: roleLabel(row.roleKey, row.roleKey, locale),
        execute: () => removeStaff(eventId, row.id),
      }, button)} />
      <StaffInvitationForm scope={{ event: data.event }} disabled={disabled} error={commandError?.issues.length ? commandError : null}
        onSubmit={input => { void run(() => createInvitation(input), "created"); }} />
      <StaffInvitations rows={data.invitations} disabled={disabled}
        onResend={row => { void run(() => resendInvitation(row.id, row.expiresAt), "resent"); }}
        onRevoke={(row, button) => confirm({
          kind: "revoke", event: data.event.name, person: row.email, role: roleLabel(row.roleKey, row.roleKey, locale),
          execute: () => revokeInvitation(row.id, row.expiresAt),
        }, button)} />
    </div>}
    <StaffWorkspaceConfirmation staff={staff} />
  </section>;
}

export default function StaffPage() {
  const { eventId = "" } = useParams();
  return <EventStaff key={eventId} eventId={eventId} />;
}
