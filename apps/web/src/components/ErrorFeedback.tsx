import type { UiError } from "../api/error";
import { useLanguage } from "../i18n/useLanguage";
import { formatError, formatIssue } from "../i18n/errors";
export function ErrorFeedback({ error, fields = {}, message }: { error: UiError | null; fields?: Record<string, string>; message?: string }) {
  const { locale } = useLanguage();
  if (!error) return null;
  return <div role="alert"><p>{message ?? formatError(error, locale)}</p>{error.issues.length > 0 && <ul>{error.issues.map((issue, index) => {
    const field = issue.path.join(".");
    const target = Object.hasOwn(fields, field) ? fields[field] : undefined;
    return <li key={index}>{target ? <a className="underline" href={"#" + target} onClick={event => {
      const field = document.getElementById(target);
      if (!field) return;
      event.preventDefault();
      for (let ancestor = field.parentElement; ancestor; ancestor = ancestor.parentElement) {
        if (ancestor instanceof HTMLDetailsElement) ancestor.open = true;
      }
      field.focus();
    }}>{formatIssue(issue, locale)}</a> : formatIssue(issue, locale)}</li>;
  })}</ul>}</div>;
}
