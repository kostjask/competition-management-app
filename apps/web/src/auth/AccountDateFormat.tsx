import { useEffect, useRef, useState } from "react";
import { DateFormatSchema, type DateFormat } from "@dance/schemas";
import { toUiError, type UiError } from "../api/error";
import { Alert, Button, ErrorSummary } from "../components/ui/Foundation";
import { numericEventDate } from "../features/events/discovery";
import { useTranslation } from "../i18n/useTranslation";
import { useAuth } from "./useAuth";

const example = "2026-03-17T12:00:00Z";

export function AccountDateFormat() {
  const { user, saveDateFormat } = useAuth();
  const { t } = useTranslation();
  const [choice, setChoice] = useState<DateFormat | null>(user?.preferredDateFormat ?? null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<UiError | null>(null);
  const control = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (!busy && (saved || error) && document.activeElement === document.body) control.current?.focus();
  }, [busy, error, saved]);
  return <form className="workspace-preference" onSubmit={event => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setSaved(false); setError(null);
    void saveDateFormat(choice).then(() => setSaved(true)).catch((failure: unknown) => setError(toUiError(failure))).finally(() => setBusy(false));
  }}>
    <label htmlFor="account-date-format">{t("Preferences.dateFormat")}</label>
    <p id="account-date-format-help">{t("Preferences.dateHelp")}</p>
    <select ref={control} id="account-date-format" className="ui-input" aria-describedby="account-date-format-help" disabled={busy}
      value={choice ?? ""} onChange={event => { setChoice(DateFormatSchema.safeParse(event.target.value).data ?? null); setSaved(false); setError(null); }}>
      <option value="">{t("Preferences.dateAutomatic")}</option>
      {DateFormatSchema.options.map(format => <option key={format} value={format}>{numericEventDate(example, "UTC", format)}</option>)}
    </select>
    <ErrorSummary error={error} title={t("Feedback.validation")} />
    {saved && <Alert tone="success">{t("Preferences.dateSaved")}</Alert>}
    <Button type="submit" pending={busy} disabled={choice === (user?.preferredDateFormat ?? null)}>{t("Preferences.dateSave")}</Button>
  </form>;
}
