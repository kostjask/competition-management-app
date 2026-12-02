import type { DateFormat, Event } from "@dance/schemas";
import type { Locale } from "../../i18n/locale";
import { wallTime } from "./eventTime";

export function numericEventDate(value: string, timeZone: string, format: DateFormat): string {
  const date = wallTime(value, timeZone).slice(0, 10);
  if (!date) return "—";
  const [year, month, day] = date.split("-");
  if (format === "DAY_MONTH_YEAR") return `${day}.${month}.${year}`;
  if (format === "MONTH_DAY_YEAR") return `${month}/${day}/${year}`;
  return date;
}

function regionalFormat(country: string | null, preference?: DateFormat | null): DateFormat | null {
  if (preference) return preference;
  const code = country?.toUpperCase();
  if (code === "US") return "MONTH_DAY_YEAR";
  if (code && ["CN", "HU", "JP", "KR", "LT", "SE"].includes(code)) return "YEAR_MONTH_DAY";
  return null;
}

export function eventDateRange(event: Event, locale: Locale, preference?: DateFormat | null) {
  const pattern = regionalFormat(event.country, preference);
  if (pattern) {
    const start = numericEventDate(event.startsAt, event.timeZone, pattern);
    const end = numericEventDate(event.endsAt, event.timeZone, pattern);
    return start === end ? start : `${start} – ${end}`;
  }
  const format = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: event.timeZone,
  });
  return format.formatRange(new Date(event.startsAt), new Date(event.endsAt));
}

export function discoveryTime(value: string, locale: Locale, timeZone: string, country: string | null, preference?: DateFormat | null) {
  const pattern = regionalFormat(country, preference);
  const time = { hour: "numeric", minute: "2-digit", timeZoneName: "short", timeZone } as const;
  if (pattern) {
    const date = numericEventDate(value, timeZone, pattern);
    return date === "—" ? date : `${date}, ${new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, time).format(new Date(value))}`;
  }
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...time,
  }).format(new Date(value));
}

export function eventLocality(event: Event, locale: Locale) {
  const country = event.country && /^[a-z]{2}$/i.test(event.country)
    ? new Intl.DisplayNames(locale, { type: "region" }).of(event.country.toUpperCase())
    : event.country;
  return [event.city, country].filter(Boolean).join(", ");
}
