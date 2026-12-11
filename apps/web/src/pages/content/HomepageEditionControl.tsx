import { useEffect, useState, type FormEvent } from "react";
import type { HomepageEdition } from "@dance/schemas";
import { contentApi } from "../../api/content";
import { toUiError, type UiError } from "../../api/error";
import { Alert, Button, ErrorSummary, Field, LoadingState } from "../../components/ui/Foundation";
import { contentTranslations } from "../../i18n/contentTranslations";
import { useTranslation } from "../../i18n/useTranslation";

export function HomepageEditionControl({ disabled }: { disabled: boolean }) {
  const { locale } = useTranslation();
  const [opened, setOpened] = useState(false);
  return <details onToggle={event => { if (event.currentTarget.open) setOpened(true); }}>
    <summary>{contentTranslations.homepageSelection[locale]}</summary>
    {opened && <HomepageEditionForm disabled={disabled} />}
  </details>;
}

function HomepageEditionForm({ disabled }: { disabled: boolean }) {
  const { t, locale } = useTranslation();
  const copy = <K extends keyof typeof contentTranslations>(key: K) => contentTranslations[key][locale];
  const [value, setValue] = useState<HomepageEdition | null>(null);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState<UiError | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    void contentApi.homepageEdition().then(result => {
      if (!active) return;
      setValue(result);
      setChoice(result.selectedEditionId ?? "");
    }).catch((cause: unknown) => { if (active) setError(toUiError(cause)); });
    return () => { active = false; };
  }, [attempt]);

  const missing = value?.selectedEditionId && !value.editions.some(edition => edition.id === value.selectedEditionId)
    ? value.selectedEditionId : null;
  const changed = choice !== (value?.selectedEditionId ?? "");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!value || disabled || saving || error || !changed) return;
    const option = value.editions.find(edition => edition.id === choice);
    if (choice && !option) return;
    setSaving(true);
    setSaved(false);
    try {
      const result = await contentApi.selectHomepageEdition({ expectedRevision: value.revision,
        selection: option ? { editionId: option.id, publishedRevisionId: option.publishedRevisionId } : null });
      setValue(result);
      setChoice(result.selectedEditionId ?? "");
      setSaved(true);
    } catch (cause) {
      setError(toUiError(cause));
    } finally {
      setSaving(false);
    }
  }

  return <div className="cms-homepage-selection">
    <ErrorSummary error={error} title={copy("homepageError")} />
    {error && <Button variant="secondary" onClick={() => {
      setError(null); setValue(null); setSaved(false); setAttempt(value => value + 1);
    }}>{copy("homepageReload")}</Button>}
    {!value && !error && <LoadingState label={t("Access.loading")} />}
    {value && <form onSubmit={save}>
      <Field id="cms-homepage-edition" label={copy("homepageSelection")} hint={copy("homepageHelp")}>
        {attributes => <select {...attributes} value={choice} disabled={disabled || saving || !!error}
          onChange={event => { setChoice(event.target.value); setSaved(false); }}>
          <option value="">{copy("homepageGeneral")}</option>
          {missing && <option value={missing} disabled>{copy("homepageWithdrawn")}</option>}
          {value.editions.map(edition => <option key={edition.id} value={edition.id}>{edition.slug}</option>)}
        </select>}
      </Field>
      {missing && <p className="cms-help">{copy("homepageWithdrawnHelp")}</p>}
      {!value.editions.length && !missing && <p className="cms-help">{copy("homepageNoPublished")}</p>}
      <Button type="submit" variant="secondary" pending={saving} disabled={disabled || !changed || !!error}>{copy("homepageSave")}</Button>
      {saved && <Alert tone="success">{copy("homepageSaved")}</Alert>}
    </form>}
  </div>;
}
