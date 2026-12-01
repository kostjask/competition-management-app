import { Link } from "react-router-dom";
import type { Invitation, StaffAssignment } from "@dance/schemas";
import { Button, StatusBadge } from "../../components/ui/Foundation";
import { roleLabel } from "../../auth/roleLabel";
import { formatInstant } from "../../i18n/format";
import { useTranslation } from "../../i18n/useTranslation";

const assignmentKeys = {
  REMOVED: "Staff.removedStatus",
  ACCOUNT_UNAVAILABLE: "Staff.accountUnavailable",
  JUDGE_MISSING: "Staff.judgeMissing",
  ACTIVE: "Staff.active",
} as const;

const invitationStatusKeys = {
  PENDING: "Flow.pending",
  ACCEPTED: "Flow.acceptedStatus",
  REVOKED: "Flow.revoked",
  SUPERSEDED: "Flow.superseded",
  EXPIRED: "Flow.expired",
} as const;

export function StaffAssignments({ rows, disabled, onRemove }: {
  rows: StaffAssignment[];
  disabled: boolean;
  onRemove: (row: StaffAssignment, button: HTMLButtonElement) => void;
}) {
  const { t, locale } = useTranslation();
  const renderAccess = (row: StaffAssignment) => <>
    <StatusBadge tone={row.status === "ACTIVE" ? "success" : row.status === "REMOVED" ? "neutral" : "warning"}>{t(assignmentKeys[row.status])}</StatusBadge>
    {row.removedAt && <p className="staff-secondary"><time dateTime={row.removedAt}>{formatInstant(row.removedAt, locale, "long", "short")}</time></p>}
  </>;
  const remove = (row: StaffAssignment) => row.removedAt ? null : <Button variant="quiet" className="staff-destructive" disabled={disabled}
    aria-label={t("Staff.removeNamed", { name: row.user.name })} onClick={event => onRemove(row, event.currentTarget)}>{t("Staff.remove")}</Button>;

  return <section className="staff-assignments" aria-labelledby="staff-assignments-title">
    <h2 id="staff-assignments-title">{t("Staff.assignments")}</h2>
    {!rows.length ? <p className="staff-empty">{t("Staff.noAssignments")}</p> : <>
      <ul className="staff-people">
        {rows.map(row => <li key={row.id}>
          <div><h3>{row.user.name}</h3><p className="staff-secondary">{row.user.email}</p></div>
          <p>{roleLabel(row.roleKey, row.roleKey, locale)}</p>
          <div>{renderAccess(row)}</div>
          {remove(row)}
        </li>)}
      </ul>
      <table className="staff-table">
        <caption className="sr-only">{t("Staff.assignments")}</caption>
        <thead><tr>
          <th scope="col">{t("Shell.name")}</th>
          <th scope="col">{t("Flow.role")}</th>
          <th scope="col">{t("Staff.access")}</th>
          <th scope="col"><span className="sr-only">{t("Staff.actions")}</span></th>
        </tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}>
          <th scope="row"><strong>{row.user.name}</strong><p className="staff-secondary">{row.user.email}</p></th>
          <td>{roleLabel(row.roleKey, row.roleKey, locale)}</td>
          <td>{renderAccess(row)}</td>
          <td>{remove(row)}</td>
        </tr>)}</tbody>
      </table>
    </>}
    <p className="staff-secondary mt-3">{t("Staff.readinessHelp")}</p>
  </section>;
}

export function StaffInvitations({ rows, disabled, eventNames, onResend, onRevoke }: {
  rows: Invitation[];
  disabled: boolean;
  eventNames?: ReadonlyMap<string, string>;
  onResend: (row: Invitation) => void;
  onRevoke: (row: Invitation, button: HTMLButtonElement) => void;
}) {
  const { t, locale } = useTranslation();
  const pending = rows.filter(row => row.status === "PENDING");
  const history = rows.filter(row => row.status !== "PENDING");
  const list = (items: Invitation[]) => <ul className="staff-invitation-list">
    {items.map(row => {
      const eventName = row.eventId ? eventNames?.get(row.eventId) : undefined;
      return <li key={row.id}>
        <div>
          <h3>{row.email}</h3>
          <p>{roleLabel(row.roleKey, row.roleKey, locale)}</p>
          {eventNames && (row.eventId ? <Link className="staff-event-link" to={`/admin/events/${encodeURIComponent(row.eventId)}/staff`}>
            {t("Staff.manageEvent", { name: eventName ?? row.eventId })}
          </Link> : <p className="staff-secondary">{t("Staff.eventUnavailable")}</p>)}
        </div>
        <div className="staff-invitation-status">
          <StatusBadge tone={row.status === "PENDING" ? "info" : "neutral"}>{t(invitationStatusKeys[row.status])}</StatusBadge>
          <p className="staff-secondary">{t("Flow.expires", { date: formatInstant(row.expiresAt, locale, "long", "short") })}</p>
          {row.status === "EXPIRED" && <p className="staff-secondary">{t("Staff.replaceExpired")}</p>}
          {row.status === "ACCEPTED" && <p className="staff-secondary">{t("Staff.acceptedHelp")}</p>}
        </div>
        {row.status === "PENDING" && <div className="staff-row-actions">
          <Button variant="tonal" disabled={disabled} aria-label={t("Staff.resendNamed", { email: row.email })} onClick={() => onResend(row)}>{t("Staff.resend")}</Button>
          <Button variant="quiet" className="staff-destructive" disabled={disabled} aria-label={t("Staff.revokeNamed", { email: row.email })} onClick={event => onRevoke(row, event.currentTarget)}>{t("Staff.revoke")}</Button>
        </div>}
      </li>;
    })}
  </ul>;
  return <div className="staff-invitations">
    <section aria-labelledby="staff-invitations-title">
      <h2 id="staff-invitations-title">{t("Staff.pendingInvitations")}</h2>
      {pending.length ? list(pending) : <p className="staff-empty">{t("Staff.noPending")}</p>}
    </section>
    {history.length > 0 && <section className="staff-history" aria-labelledby="staff-history-title">
      <h2 id="staff-history-title">{t("Staff.history")}</h2>
      {list(history)}
    </section>}
  </div>;
}
