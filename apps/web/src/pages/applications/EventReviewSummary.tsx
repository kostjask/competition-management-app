import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStudios } from "../../api/studios";
import { toUiError, type UiError } from "../../api/error";
import { Button } from "../../components/ui/Foundation";
import { ErrorFeedback } from "../../components/ErrorFeedback";
import { useTranslation } from "../../i18n/useTranslation";

export function EventReviewSummary({ eventId, eventName }: { eventId: string; eventName: string }) {
  const { t, locale } = useTranslation(); const [counts, setCounts] = useState<{ organization: number; event: number } | null>(null);
  const [error, setError] = useState<UiError | null>(null); const [attempt, setAttempt] = useState(0);
  useEffect(() => { let active = true; void getStudios(eventId).then(rows => { if (active) setCounts({ organization: rows.filter(row => row.studio.approvalStatus === "PENDING").length, event: rows.filter(row => row.status === "PENDING").length }); }).catch((err: unknown) => { if (active) setError(toUiError(err)); }); return () => { active = false; }; }, [eventId, attempt]);
  const root = `/admin/events/${encodeURIComponent(eventId)}/applications`;
  const number = new Intl.NumberFormat(locale);
  return (
    <div className="event-review-summary">
      <h3>{t("Setup.pendingReviews")}</h3>
      {error ? (
        <>
          <ErrorFeedback error={error} />
          <Button variant="quiet" aria-label={`${t("Setup.reloadReviews")}, ${eventName}`} onClick={() => {
            setError(null);
            setAttempt(value => value + 1);
          }}>{t("Setup.reloadReviews")}</Button>
        </>
      ) : !counts ? (
        <p role="status">{t("Access.loading")}</p>
      ) : (
        <div className="event-review-links">
          {([
            ["ORGANIZATION", "Application.organization", counts.organization],
            ["EVENT", "Application.event", counts.event],
          ] as const).map(([axis, label, count]) => {
            const text = `${t(label)}: ${number.format(count)}`;
            return <Link key={axis} to={`${root}?axis=${axis}&status=PENDING`} aria-label={`${text}, ${eventName}`}>{text}</Link>;
          })}
        </div>
      )}
    </div>
  );
}
