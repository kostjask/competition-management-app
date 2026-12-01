import { useState } from "react";
import { CreateInvitationSchema, RecipientLocaleSchema, type CreateInvitationInput } from "@dance/schemas";
import { Link } from "react-router-dom";
import { AccountField } from "../../auth/AccountField";
import { Alert, Button, ErrorSummary, Field } from "../../components/ui/Foundation";
import { toUiError, type UiError } from "../../api/error";
import { formatIssue } from "../../i18n/errors";
import { languageNames } from "../../i18n/locale";
import { useTranslation } from "../../i18n/useTranslation";

type EventChoice = { id: string; name: string };
type Scope = { event: EventChoice } | { events: readonly EventChoice[] };

export function StaffInvitationForm({ scope, disabled, error, onSubmit }: {
  scope: Scope;
  disabled: boolean;
  error: UiError | null;
  onSubmit: (input: CreateInvitationInput) => void;
}) {
  const { t, locale } = useTranslation();
  const events = "events" in scope ? scope.events : null;
  const [selectedId, setSelectedId] = useState("");
  const eventId = "event" in scope ? scope.event.id : selectedId;
  const [email, setEmail] = useState("");
  const [roleKey, setRoleKey] = useState<CreateInvitationInput["roleKey"]>("judge");
  const [mailLocale, setMailLocale] = useState("");
  const [validation, setValidation] = useState<UiError | null>(null);
  const displayed = validation ?? error;
  const issueFor = (path: string) => {
    const issue = displayed?.issues.find(item => item.path[0] === path);
    return issue ? formatIssue(issue, locale) : undefined;
  };

  return <form id="staff-invite" tabIndex={-1} noValidate className="staff-invite ui-panel" onSubmit={event => {
    event.preventDefault();
    if (disabled) return;
    const parsed = CreateInvitationSchema.safeParse({ email, eventId, roleKey, ...(mailLocale ? { locale: mailLocale } : {}) });
    if (!parsed.success) {
      setValidation(toUiError(parsed.error));
      return;
    }
    setValidation(null);
    onSubmit(parsed.data);
  }}>
    <h2>{t("Flow.invite")}</h2>
    {"event" in scope && <p className="staff-secondary">{scope.event.name}</p>}
    {events?.length === 0 && <Alert announce={false}>{t("Staff.noEvents")}</Alert>}
    <ErrorSummary error={displayed} title={t("Feedback.validation")} fields={{ email: "staff-email", eventId: "staff-event", roleKey: "staff-role", locale: "staff-locale" }} />
    <fieldset disabled={disabled || events?.length === 0}>
      <AccountField id="staff-email" path="email" label={t("Shell.email")} value={email} onChange={setEmail} error={displayed} type="email" autoComplete="email" />
      {events && <Field id="staff-event" label={t("Flow.event")} error={issueFor("eventId")} required>{props =>
        <select {...props} className="ui-input" value={eventId} onChange={event => setSelectedId(event.target.value)}>
          <option value="">{t("Staff.chooseEvent")}</option>
          {events.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      }</Field>}
      <div className="staff-invite-choices">
        <Field id="staff-role" label={t("Flow.role")} error={issueFor("roleKey")} required>{props =>
          <select {...props} className="ui-input" value={roleKey} onChange={event => setRoleKey(CreateInvitationSchema.shape.roleKey.parse(event.target.value))}>
            <option value="judge">{t("Shell.judge")}</option>
            <option value="moderator">{t("Shell.moderator")}</option>
          </select>
        }</Field>
        <Field id="staff-locale" label={t("Flow.language")} hint={mailLocale ? undefined : t("Flow.defaultLanguage")} error={issueFor("locale")}>{props =>
          <select {...props} className="ui-input" value={mailLocale} onChange={event => setMailLocale(event.target.value ? RecipientLocaleSchema.parse(event.target.value) : "")}>
            <option value="">{t("Staff.mailDefault")}</option>
            {Object.entries(languageNames).map(([key, name]) => <option key={key} value={key} lang={key}>{name}</option>)}
          </select>
        }</Field>
      </div>
      <Button type="submit">{t("Flow.invite")}</Button>
    </fieldset>
    {events?.some(event => event.id === eventId) && <Link className="ui-button ui-button-quiet mt-2" to={`/admin/events/${encodeURIComponent(eventId)}/staff`}>
      {t("Staff.openEventStaff")}
    </Link>}
  </form>;
}
