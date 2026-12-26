import { checkDelayedWorkspaceError } from "./workspace-error";
import { test, expect, type Page } from "@playwright/test";
import { chooseWorkspaceLanguage } from "./workspace-language";
import { CreatePerformanceBodySchema, MusicCreateSchema, MusicReceiptSchema, MusicWorkspaceSchema, PerformanceSchema, type Performance } from "../../packages/schemas/src/index";
import { EventSchema, StudioSchema, StudioRegistrationSchema, NewStudioRegistrationBodySchema, UpdateStudioBodySchema, UpdateStudioApprovalBodySchema, UpdateStudioRegistrationBodySchema, UpdateRepresentativeBodySchema, RegisterSchema, SaveApplicationEstimatesSchema, type ApplicationEstimateRevision, type StudioRegistration, type UserProfile } from "../../packages/schemas/src/index";
import { getTranslation, type TranslationKey, type TranslationArgs } from "../../apps/web/src/i18n/translations";
import type { Locale } from "../../apps/web/src/i18n/locale";
import { mkdirSync, writeFileSync } from "node:fs";
type PlainKey = { [K in TranslationKey]: TranslationArgs<K> extends [] ? K : never }[TranslationKey];
const label = (key: PlainKey, locale: Locale = "en") => getTranslation(key, locale);
const instant = "2026-01-01T00:00:00.000Z";
const account = (admin: boolean): UserProfile => ({ id: "applicant", name: "Synthetic applicant", email: "applicant@example.invalid", createdAt: instant, preferredLocale: null, isAdmin: admin, roles: [], permissions: [] });
const eventFixture = () => EventSchema.parse({ id: "e", name: "Synthetic competition", startsAt: "2099-06-01T08:00:00.000Z", endsAt: "2099-06-01T10:00:00.000Z", timeZone: "Europe/Tallinn", registrationDeadline: null, createdAt: instant, stage: "REGISTRATION_OPEN", venue: "Hall", country: "EE", city: "Tallinn", description: null, unclassifiedDescription: null, organizerEmail: "organizer@example.invalid", organizerPhone: null, revision: 1, maxStudios: null, maxPerformances: null, imageUrl: null });
const registration = (): StudioRegistration => StudioRegistrationSchema.parse({ id: "r", studioId: "s", eventId: "e", status: "PENDING", revision: 1, decisionReason: null, nextActor: "ORGANIZER", canEditDuringReview: false, createdAt: instant, updatedAt: instant, studio: { id: "s", revision: 1, name: "Synthetic studio", approvalStatus: "PENDING", country: "EE", city: "Tallinn" } });
const failure = (reason = "concurrentChange") => ({ code: "CONFLICT", reason, params: {}, issues: [] });
async function fixture(page: Page, options: { admin?: boolean; empty?: boolean; locale?: Locale; width?: number; draft?: boolean } = {}) {
  await page.setViewportSize({ width: options.width ?? 390, height: 950 });
  await page.addInitScript(locale => localStorage.setItem("app-language", locale), options.locale ?? "en");
  const state = { admin: options.admin ?? false, event: eventFixture(), row: options.empty ? null : registration(), draft: options.draft ?? false, valid: true, failRead: false, failDraft: false, failWrite: false, loseResponse: false, failReadback: false, writes: [] as Record<string, unknown>[], signups: [] as Record<string, unknown>[], city: "Tallinn", contact: "Synthetic applicant", contactEmail: "applicant@example.invalid" };
  const estimates: ApplicationEstimateRevision[] = [];
  const estimateOperations = new Map<string, ApplicationEstimateRevision>();
  let decisionRevision: number | null = null;
  let organizationDecisionRevision: number | null = null;
  const profile = () => { const row = state.row; return row ? StudioSchema.parse({ id: "s", revision: row.studio.revision, name: row.studio.name, approvalStatus: row.studio.approvalStatus, approvalReason: row.studio.approvalReason, country: "EE", city: state.city, directorName: null, directorPhone: null, invoiceDetails: null, logoUrl: null, registrations: [{ ...row, studio: undefined, nextActor: undefined }].map(({ studio: _studio, nextActor: _actor, ...value }) => value), representatives: [{ id: "rep", studioId: "s", userId: "applicant", name: state.contact, email: state.contactEmail, active: true, createdAt: instant }] }) : null; };
  const studioReceipts = new Map<string, { operationId: string; studioId: string; action: string; revision: number; archived: boolean }>();
  await page.route("**/api/v1/**", async route => {
    const path = new URL(route.request().url()).pathname; const method = route.request().method();
    if (path.endsWith("/auth/register")) { const body = RegisterSchema.parse(route.request().postDataJSON()); state.signups.push(body); return route.fulfill({ status: 201, json: { message: "Registered", messageId: "registered", userId: "applicant", delivery: "unconfirmed" } }); }
    if (path.endsWith("/auth/verify-email")) { state.valid = true; return route.fulfill({ json: { session: "cookie", expiresAt: "2099-01-01T00:00:00.000Z", user: { id: "applicant", name: "Synthetic applicant", email: "applicant@example.invalid" }, messageId: "emailVerified", message: "Verified" } }); }
    if (path.endsWith("/auth/login")) { state.valid = true; return route.fulfill({ json: { session: "cookie", expiresAt: "2099-01-01T00:00:00.000Z", user: { id: "applicant", name: "Synthetic applicant", email: "applicant@example.invalid" } } }); }
    if (!state.valid) return route.fulfill({ status: 401, json: failure("authenticationRequired") });
    if (path.endsWith("/auth/profile")) return route.fulfill({ json: account(state.admin) });
    if (path.endsWith("/auth/onboarding/read")) {
      if (state.failDraft) return route.abort();
      return route.fulfill({ json: { email: "applicant@example.invalid", emailVerified: true, returnTo: "/events/e", draft: state.draft ? { id: "draft", status: "DRAFT", revision: 2, intendedEventId: "e", details: { studioName: "Verified draft studio", country: "EE", city: "Tartu", directorName: "Director", directorPhone: "" }, updatedAt: instant } : null } });
    }
    if (method === "GET" && state.failRead) return route.abort();
    if (path === "/api/v1/events/dance-express/workspace" && method === "GET") return route.fulfill({ json: {
      kind: "studio", eventId: state.event.id, eventName: state.event.name, canApply: state.event.stage === "REGISTRATION_OPEN",
    } });
    if (path === "/api/v1/events/e" && method === "GET") return route.fulfill({ json: state.event });
    if (path === "/api/v1/events" && method === "GET") return route.fulfill({ json: [state.event] });
    if (path === "/api/v1/studios" && method === "GET") return route.fulfill({ json: state.row ? [profile()] : [] });
    if (path === "/api/v1/studios/s" && method === "GET") return route.fulfill({ json: profile() });
    if (path === "/api/v1/studios/s/review") return route.fulfill({ json: { history: [], notifications: organizationDecisionRevision
      ? [{ id: "org-notice", revision: organizationDecisionRevision, axis: "ORGANIZATION", state: "RETRYING", createdAt: instant }]
      : [] } });
    if (path.endsWith("/review")) return route.fulfill({ json: { estimates, history: [{ action: "REGISTRATION_CREATED", createdAt: instant, revision: 1, fromStatus: null, toStatus: null, reason: null }], notifications: decisionRevision ? [{ id: "notice", revision: decisionRevision, axis: "EVENT", state: "RETRYING", createdAt: instant }] : [] } });
    if (path === "/api/v1/events/e/studio-registrations" && method === "GET") return route.fulfill({ json: state.row ? [state.row] : [] });
    const body: Record<string, unknown> = method === "DELETE" ? {} : route.request().postDataJSON(); state.writes.push(body);
    if (state.failWrite) return route.fulfill({ status: 409, json: failure() });
    if (path.endsWith("/estimates") && state.row) {
      const parsed = SaveApplicationEstimatesSchema.parse(body);
      let receipt = estimateOperations.get(parsed.operationId);
      if (!receipt) {
        if (parsed.revision !== state.row.revision) return route.fulfill({ status: 409, json: failure() });
        state.row.revision++;
        receipt = { revision: state.row.revision, eventRevision: parsed.eventRevision, counts: parsed.counts, timeZone: state.event.timeZone, source: state.admin ? "ORGANIZER" : "APPLICANT", reason: parsed.reason ?? null, createdAt: instant };
        estimates.unshift(receipt); estimateOperations.set(parsed.operationId, receipt);
      }
      if (state.loseResponse) { state.loseResponse = false; return route.abort(); }
      return route.fulfill({ json: receipt });
    }
    let studioReceipt;
    if (method === "PATCH" && state.row && (path === "/api/v1/studios/s" || path.endsWith("/approval"))) {
      const approval = path.endsWith("/approval");
      const parsed = approval ? UpdateStudioApprovalBodySchema.parse(body) : UpdateStudioBodySchema.parse(body);
      studioReceipt = studioReceipts.get(parsed.operationId);
      if (!studioReceipt) {
        expect(parsed.expectedRevision).toBe(state.row.studio.revision);
        const studio = { ...state.row.studio, revision: state.row.studio.revision + 1 };
        if ("status" in parsed) {
          studio.approvalStatus = parsed.status;
          studio.approvalReason = parsed.reason ?? null;
          organizationDecisionRevision = studio.revision;
        } else {
          state.city = parsed.city ?? state.city;
          studio.city = state.city;
          studio.name = parsed.name ?? studio.name;
        }
        state.row = { ...state.row, studio };
        studioReceipt = { operationId: parsed.operationId, studioId: "s", action: approval ? "SET_APPROVAL" : "UPDATE_PROFILE", revision: studio.revision, archived: false };
        studioReceipts.set(parsed.operationId, studioReceipt);
      }
    } else if (method === "POST") {
      if ("studioId" in body && state.row) state.row = { ...state.row, status: "PENDING", revision: state.row.revision + 1 };
      else { const parsed = NewStudioRegistrationBodySchema.parse(body); state.row = registration(); state.row.studio.name = parsed.name; state.city = parsed.city ?? ""; if (parsed.onboardingRevision) state.draft = false; if (parsed.estimates && estimates.length === 0) estimates.unshift({ revision: 1, eventRevision: parsed.eventRevision ?? 1, counts: parsed.estimates, timeZone: state.event.timeZone, source: "APPLICANT", reason: null, createdAt: instant }); }
    } else if (method === "DELETE" && state.row) { state.row = { ...state.row, status: "CANCELLED", revision: state.row.revision + 1 }; }
    else if (path.endsWith("/studio-registrations/s") && state.row) {
      const parsed = UpdateStudioRegistrationBodySchema.parse(body); expect(parsed.revision).toBe(state.row.revision); expect(parsed.studioRevision).toBe(state.row.studio.revision); state.row = { ...state.row, status: parsed.status, decisionReason: parsed.reason ?? null, canEditDuringReview: parsed.canEditDuringReview ?? false, revision: state.row.revision + 1 };
      decisionRevision = state.row.revision;
    } else if (path.endsWith("/representatives/rep") && state.row) {
      const parsed = UpdateRepresentativeBodySchema.parse(body);
      state.contact = parsed.name ?? state.contact; state.contactEmail = parsed.email ?? state.contactEmail;
    }
    if (state.loseResponse) { state.loseResponse = false; return route.abort(); }
    if (state.failReadback) { state.failRead = true; state.failReadback = false; }
    return route.fulfill({ ...(method === "DELETE" ? { status: 204 } : { json: studioReceipt ?? (path.endsWith("/representatives/rep") ? profile()?.representatives[0] : state.row) }) });
  });
  return state;
}

for (const locale of ["et", "en", "ru"] as const) for (const width of [320, 1440]) {
  test(`${locale} expired notification retry preserves review drafts at ${width}px`, async ({ page }) => {
    const state = await fixture(page, { admin: true, locale, width });
    const before = structuredClone(state.row);
    let retried = false; let fail = true; let release = () => {};
    const hold = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/studio-registrations/s/review", route => route.fulfill({ json: { history: [], notifications: [
      { id: "notice", revision: 1, axis: "EVENT", state: retried ? "QUEUED" : "EXPIRED", retryable: !retried, createdAt: instant },
    ] } }));
    await page.route("**/review/notice/retry", async route => {
      expect(route.request().postDataJSON()).toEqual({});
      if (fail) return route.fulfill({ status: 409, json: failure() });
      await hold; retried = true;
      return route.fulfill({ status: 204 });
    });
    await page.goto("/app/admin/events/e/applications?studio=s");
    await page.locator("#organization-status").selectOption("REJECTED");
    await page.locator("#profile-city").fill("Unsaved city");
    const retry = page.getByRole("button", { name: label("Application.retryNotification", locale), exact: true });
    await retry.focus(); await page.keyboard.press("Enter");
    await expect(page.locator(".ui-error-summary")).toBeFocused();
    await expect(page.locator(".ui-error-summary")).toHaveCSS("outline-style", "none");
    await expect(page.locator("#profile-city")).toHaveValue("Unsaved city");
    fail = false; await retry.click();
    await expect(retry).toBeDisabled(); release();
    await expect(page.getByText(label("Application.retrySaved", locale), { exact: true })).toBeVisible();
    await expect(retry).toHaveCount(0);
    await expect(page.getByRole("heading", { name: label("Application.notifications", locale), exact: true })).toBeFocused();
    await expect(page.locator("#organization-status")).toHaveValue("REJECTED");
    await expect(page.locator("#profile-city")).toHaveValue("Unsaved city");
    expect(state.row).toEqual(before); expect(state.writes).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    state.admin = false; await page.goto("/app/events/e/studio?studio=s");
    await expect(page.locator("#profile-city")).toBeVisible();
    await expect(retry).toHaveCount(0);
  });
}

test("uncertain notification retry survives session recovery independently of review edits", async ({ page }) => {
  const state = await fixture(page, { admin: true });
  let queued = false; let attempts = 0;
  await page.route("**/studio-registrations/s/review", route => route.fulfill({ json: { history: [], notifications: [
    { id: "notice", revision: 1, axis: "EVENT", state: queued ? "QUEUED" : "EXPIRED", retryable: !queued, createdAt: instant },
  ] } }));
  await page.route("**/review/notice/retry", route => {
    attempts++;
    if (!state.valid) return route.fulfill({ status: 401, json: failure("authenticationRequired") });
    if (!queued) { queued = true; return route.abort(); }
    return route.fulfill({ status: 204 });
  });
  await page.goto("/app/admin/events/e/applications?studio=s");
  await page.locator("#profile-city").fill("Retained retry draft");
  const retry = page.getByRole("button", { name: label("Application.retryNotification"), exact: true });
  await retry.click(); await expect(page.locator(".ui-error-summary")).toBeVisible();
  state.valid = false; await retry.click(); await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").locator('input[type="password"]').fill("synthetic password");
  await page.getByRole("dialog").getByRole("button", { name: label("Shell.login"), exact: true }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(attempts).toBe(2);
  await retry.click(); await expect(retry).toHaveCount(0);
  await expect(page.locator("#profile-city")).toHaveValue("Retained retry draft");
  expect(attempts).toBe(3); expect(state.writes).toEqual([]); expect(state.row?.revision).toBe(1);
});

for (const locale of ["et", "en", "ru"] as const) for (const width of [320, 390, 768, 1440]) {
  test(`${locale} S06 independent decision ledger and S08 profile at ${width}px`, async ({ page }, info) => {
    const state = await fixture(page, { admin: true, locale, width });
    await page.goto("/app/admin/events/e/applications?studio=s");
    await expect(page.getByRole("heading", { name: "Synthetic studio", exact: true })).toBeVisible();
    await expect(page.locator("#organization-status")).toHaveValue("PENDING");
    await page.locator("#organization-status").selectOption("APPROVED");
    await page.locator("form").filter({ has: page.locator("#organization-status") }).getByRole("button").click();
    await expect(page.getByRole("dialog")).toBeVisible(); await expect(page.getByRole("button", { name: label("Staff.cancel", locale), exact: true })).toBeFocused();
    await page.keyboard.press("Escape"); await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.locator("form").filter({ has: page.locator("#organization-status") }).getByRole("button").click();
    await page.getByRole("button", { name: label("Application.confirm", locale), exact: true }).click();
    await expect(page.locator("#organization-status")).toHaveValue("APPROVED");
    await expect(page.getByRole("heading", { name: "Synthetic studio", exact: true })).toBeFocused();
    expect(state.row?.status).toBe("PENDING");
    await expect(page.getByText(label("Application.retrying", locale), { exact: true })).toBeVisible();
    const wrapped = await page.locator(".event-workbench .ui-button").evaluateAll(elements => elements.filter(element => { const style = getComputedStyle(element); const range = document.createRange(); range.selectNodeContents(element); return range.getBoundingClientRect().height > Number.parseFloat(style.lineHeight) + 2; }).map(element => element.textContent));
    expect(wrapped).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`review-${locale}-${width}.png`), fullPage: true });
    state.admin = false; await page.goto("/app/events/e/studio?studio=s");
    await expect(page.locator("#profile-studioName")).toBeVisible();
    await page.screenshot({ path: info.outputPath(`applicant-${locale}-${width}.png`), fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("organizer dashboard announces a failed edition lookup without moving focus", async ({ page }) => {
  await fixture(page, { admin: true, width: 1440 });
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/v1/content/dance-express/workspace-edition", async route => {
    await pending;
    await route.fulfill({ status: 500, json: {} });
  });
  await page.goto("/app/admin");
  const manage = page.getByRole("link", { name: label("DanceExpress.manageEditions") });
  await manage.focus();
  release();
  await expect(page.locator(".ui-error-summary").getByRole("alert")).toBeVisible();
  await expect(manage).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: label("DanceExpress.refresh") })).toBeFocused();
  let finishRefresh!: () => void;
  const refreshed = new Promise<void>(resolve => { finishRefresh = resolve; });
  await page.route("**/api/v1/content/dance-express/workspace-edition", async route => {
    await refreshed;
    await route.fulfill({ json: { revision: 0, selectedEditionId: null, editions: [] } });
  });
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(manage).toBeFocused();
  finishRefresh();
  await expect(page.getByRole("heading", { name: label("DanceExpress.noEdition") })).toBeVisible();
  await expect(manage).toBeFocused();
});

test("organizer dashboard retries the selected event by keyboard", async ({ page }) => {
  await fixture(page, { admin: true });
  const editionId = "00000000-0000-4000-8000-000000000001";
  await page.route("**/api/v1/content/dance-express/workspace-edition", route => route.fulfill({ json: {
    revision: 1, selectedEditionId: editionId, editions: [{ id: editionId, slug: "2027", eventId: "e", eventName: eventFixture().name }],
  } }));
  await page.route("**/api/v1/events/e", route => route.abort());
  await page.goto("/app/admin");
  await expect(page.locator(".ui-error-summary").getByRole("alert")).toBeVisible();
  await page.unroute("**/api/v1/events/e");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: label("DanceExpress.manageEditions") })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: label("Shell.retry"), exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: eventFixture().name, exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("organizer dashboard shows independent pending counts and keeps selected filtered detail recoverable", async ({ page }) => {
  await fixture(page, { admin: true, width: 1440 });
  await page.route("**/api/v1/content/dance-express/workspace-edition", route => {
    const editionId = "00000000-0000-4000-8000-000000000001";
    return route.fulfill({ json: { revision: 1, selectedEditionId: editionId, editions: [{ id: editionId, slug: "2027", eventId: "e", eventName: eventFixture().name }] } });
  });
  await page.goto("/app/admin");
  await page.getByRole("link", { name: `${label("Application.organization")}: 1, ${eventFixture().name}`, exact: true }).click();
  await expect(page.locator("#review-axis")).toHaveValue("ORGANIZATION");
  await page.getByRole("link", { name: "Synthetic studio", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Synthetic studio", exact: true })).toBeVisible();
  await page.locator("#review-filter").selectOption("APPROVED");
  await expect(page).toHaveURL(/studio=s/);
  await expect(page.getByText(label("Application.keepOpen"), { exact: true })).toBeVisible();
  await page.getByRole("button", { name: label("Application.showAll"), exact: true }).click();
  await expect(page.getByRole("link", { name: "Synthetic studio", exact: true })).toBeVisible();
});

for (const locale of ["et", "en", "ru"] as const) for (const width of [320, 1440]) {
  test(`${locale} organizer finds and confirms the exact same-named studio at ${width}px`, async ({ page }, info) => {
    const state = await fixture(page, { admin: true, locale, width });
    const original = registration();
    const otherId = "same-name-peer-studio";
    const other = StudioRegistrationSchema.parse({ ...original, id: "other-registration", studioId: otherId,
      studio: { ...original.studio, id: otherId } });
    await page.route("**/api/v1/events/e/studio-registrations", route => route.request().method() === "GET"
      ? route.fulfill({ json: [state.row, other] }) : route.fallback());
    await page.addInitScript(appearance => localStorage.setItem("workspace-appearance", appearance), width === 320 ? "night" : "day");
    await page.goto("/app/admin/events/e/applications");

    const firstLabel = "Synthetic studio (Tallinn, EE, s)";
    const secondLabel = `Synthetic studio (Tallinn, EE, ${otherId.slice(-8)})`;
    const first = page.getByRole("link", { name: firstLabel, exact: true });
    const second = page.getByRole("link", { name: secondLabel, exact: true });
    const search = page.getByRole("searchbox", { name: label("Application.searchStudio", locale), exact: true });
    await search.fill("Tallinn");
    await expect(first).toBeVisible();
    await expect(second).toBeVisible();
    await page.screenshot({ path: info.outputPath("same-name-review-queue.png"), fullPage: true });
    await search.fill(otherId);
    await expect(first).toHaveCount(0);
    await expect(second).toBeVisible();
    await search.fill("missing-location");
    await expect(page.getByRole("heading", { name: label("Application.noMatch", locale), exact: true })).toBeVisible();
    await page.getByRole("button", { name: label("Application.showAll", locale), exact: true }).click();
    await expect(search).toHaveValue("");
    await expect(search).toBeFocused();
    await first.click();
    await expect(page).toHaveURL(/[?&]studio=s(?:&|$)/);
    await expect(page.getByRole("heading", { name: firstLabel, exact: true })).toBeFocused();
    await page.locator("#organization-status").selectOption("APPROVED");
    await page.locator("form").filter({ has: page.locator("#organization-status") }).getByRole("button").click();
    await expect(page.getByRole("dialog")).toContainText(firstLabel);
    await expect(page.getByRole("dialog")).not.toContainText(secondLabel);
    await page.screenshot({ path: info.outputPath("same-name-confirmation.png"), fullPage: true });
    await page.getByRole("dialog").getByRole("button", { name: label("Application.confirm", locale), exact: true }).click();
    await expect(page.locator("#organization-status")).toHaveValue("APPROVED");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("phone review opens the selected studio and returns to the same filtered queue", async ({ page }, info) => {
  await fixture(page, { admin: true, width: 320 });
  await page.addInitScript(() => localStorage.setItem("workspace-appearance", "night"));
  await page.goto("/app/admin/events/e/applications?axis=EVENT&status=PENDING");
  const filter = page.getByLabel("Decision filter", { exact: true });
  await expect(filter).toHaveValue("PENDING");
  await page.screenshot({ path: info.outputPath("queue-night.png") });
  const studio = page.getByRole("link", { name: "Synthetic studio", exact: true });
  await studio.press("Enter");
  await expect(page.getByRole("heading", { name: "Synthetic studio", exact: true })).toBeFocused();
  await expect(filter).toBeHidden();
  const decision = page.locator("#event-status");
  await expect(page.locator(".application-decision").first().getByRole("heading", { name: "Event acceptance", exact: true })).toBeVisible();
  await expect(decision).toBeVisible();
  await expect(decision).toHaveCSS("color-scheme", "dark");
  const bounds = await decision.boundingBox();
  expect(bounds ? bounds.y + bounds.height : Infinity).toBeLessThan(715);
  await expect(page.getByRole("button", { name: "Save verification", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save event decision", exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath("review-night.png") });
  await page.getByRole("link", { name: "Back to review queue", exact: true }).press("Enter");
  await expect(page).toHaveURL(/\?axis=EVENT&status=PENDING$/);
  await expect(page.getByRole("heading", { name: "Review queue", exact: true })).toBeFocused();
  await expect(studio).toBeVisible();
});

test("My applications resumes the saved draft in its event", async ({ page }, info) => {
  const state = await fixture(page, { empty: true, draft: true, width: 390 });
  await page.addInitScript(() => localStorage.setItem("workspace-appearance", "night"));
  await page.goto("/app/applications");
  const resume = page.getByRole("link", { name: "Resume application", exact: true });
  await expect(resume).toHaveAttribute("href", "/app/events/e/register");
  await expect(resume).toHaveCSS("color-scheme", "dark");
  await expect(page.getByRole("heading", { name: "No applications", exact: true })).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("draft-night.png") });
  await resume.click();
  await expect(page.getByRole("heading", { name: "Resume application", exact: true })).toBeVisible();
  await expect(page.locator("#apply-studioName")).toHaveValue("Verified draft studio");
  expect(state.writes).toHaveLength(0);
});

for (const locale of ["et", "en", "ru"] as const) for (const lookup of ["workspace", "draft"] as const) {
  test(`${locale} Dance Express rechecks the edition when retrying a failed ${lookup} lookup by keyboard`, async ({ page }) => {
    const state = await fixture(page, { empty: true, draft: true, locale });
    const workspace = "**/api/v1/events/dance-express/workspace?role=studio";
    if (lookup === "workspace") await page.route(workspace, route => route.abort());
    else state.failDraft = true;
    await page.goto("/app/applications/current");
    await expect(page.locator(".ui-error-summary")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: label("Shell.retry", locale), exact: true })).toBeFocused();
    state.failDraft = false;
    await page.route(workspace, route => route.fulfill({ json: { kind: "noEdition" } }));
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: label("DanceExpress.noCurrentEdition", locale) })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("main").getByRole("link", { name: label("Application.title", locale), exact: true })).toBeFocused();
    await expect(page).toHaveURL("/app/applications/current");
    expect(state.writes).toHaveLength(0);
  });
}

test("Dance Express resumes the current application and opens approved entries directly", async ({ page }) => {
  const state = await fixture(page);
  await page.goto("/app/applications/current");
  await expect(page).toHaveURL("/app/events/e/studio?studio=s");
  await expect(page.getByRole("heading", { name: state.event.name })).toBeVisible();
  state.row = { ...registration(), status: "APPROVED" };
  await page.goto("/app/applications");
  await expect(page.getByRole("link", { name: "View status for Synthetic studio" })).toBeVisible();
  await expect(page.locator('a[href$="/performances"]')).toHaveCount(0);
  state.row = { ...registration(), status: "APPROVED", studio: { ...registration().studio, approvalStatus: "APPROVED" } };
  await page.goto("/app/applications/current");
  await expect(page).toHaveURL("/app/events/e/studios/s/performances");
  await page.goto("/app/applications");
  await expect(page.getByRole("link", { name: "View status for Synthetic studio" })).toHaveAttribute("href", "/app/events/e/studio?studio=s");
  await expect(page.getByRole("link", { name: `${label("Roster.entries")}: Synthetic studio` })).toHaveAttribute("href", "/app/events/e/studios/s/performances");
});

test("Dance Express keeps a draft in its original edition when the default changes", async ({ page }) => {
  await fixture(page, { empty: true, draft: true });
  await page.goto("/app/applications/current");
  await expect(page).toHaveURL("/app/events/e/register");
  await page.route("**/api/v1/events/dance-express/workspace?role=studio", route => route.fulfill({ json: {
    kind: "studio", eventId: "next", eventName: "Dance Express next edition", canApply: true,
  } }));
  await page.goto("/app/applications/current");
  await expect(page.getByText(label("Application.otherDraft"))).toBeVisible();
  await expect(page).toHaveURL("/app/applications/current");
  await page.getByRole("main").getByRole("link", { name: label("Application.title"), exact: true }).click();
  await expect(page.getByRole("link", { name: label("Application.resume"), exact: true })).toHaveAttribute("href", "/app/events/e/register");
});

test("Dance Express lets a representative choose between their studios for this edition", async ({ page }, info) => {
  const state = await fixture(page);
  const profile = (studioId: string, name: string, eventId: string, userId: string, status: "PENDING" | "APPROVED") => StudioSchema.parse({
    id: studioId, revision: 1, name, approvalStatus: status, country: "EE", city: "Tallinn",
    directorName: null, directorPhone: null, invoiceDetails: null, logoUrl: null,
    registrations: [{ id: `${studioId}-application`, studioId, eventId, status, revision: 1, decisionReason: null,
      canEditDuringReview: false, createdAt: instant, updatedAt: instant }],
    representatives: [{ id: `${studioId}-member`, studioId, userId, name, email: `${studioId}@example.invalid`, active: true, createdAt: instant }],
  });
  await page.route("**/api/v1/studios", route => route.fulfill({ json: [
    profile("studio-one", "First studio", "e", "applicant", "PENDING"),
    profile("studio-two", "Second studio", "e", "applicant", "APPROVED"),
    profile("studio-old", "Earlier studio application", "old-edition", "applicant", "APPROVED"),
    profile("studio-foreign", "Other representative's studio", "e", "someone-else", "APPROVED"),
  ] }));
  await page.goto("/app/applications/current");
  await expect(page.getByRole("heading", { name: label("DanceExpress.chooseStudio") })).toBeVisible();
  await expect(page).toHaveTitle(`${label("DanceExpress.studioWorkspace")} | ${label("Shell.brand")}`);
  await expect(page.getByText(state.event.name, { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: `${label("Application.viewStatus")}: First studio` })).toHaveAttribute("href", "/app/events/e/studio?studio=studio-one");
  await expect(page.getByRole("link", { name: `${label("Roster.entries")}: Second studio` })).toHaveAttribute("href", "/app/events/e/studios/studio-two/performances");
  await expect(page.getByText("Earlier studio application")).toHaveCount(0);
  await expect(page.getByText("Other representative's studio")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath("studio-choice.png") });
});

test("draft read failure leaves submitted applications available and can be retried", async ({ page }) => {
  const state = await fixture(page, { width: 1440 });
  state.failDraft = true;
  await page.goto("/app/applications");
  await expect(page.getByText("We couldn’t load your saved draft.")).toBeVisible();
  const status = page.getByRole("link", { name: "View status for Synthetic studio", exact: true });
  await expect(status).toHaveAttribute("href", "/app/events/e/studio?studio=s");
  state.failDraft = false;
  await page.getByRole("button", { name: label("Shell.retry"), exact: true }).click();
  await expect(page.getByText("We couldn’t load your saved draft.")).toHaveCount(0);
  await expect(status).toBeVisible();
});

test("rejected verification directs the studio to its correction form", async ({ page }) => {
  const state = await fixture(page);
  if (!state.row) throw new Error("Expected an application fixture");
  state.row.nextActor = "APPLICANT";
  state.row.studio.approvalStatus = "REJECTED";
  state.row.studio.approvalReason = "INCOMPLETE_DETAILS";
  await page.goto("/app/applications");
  await page.getByRole("link", { name: "Review next steps for Synthetic studio", exact: true }).click();
  const correction = page.getByRole("link", { name: "Correct studio details", exact: true });
  await expect(correction).toBeVisible();
  await correction.press("Enter");
  await expect(page.getByRole("heading", { name: "Studio details", exact: true })).toBeFocused();
  await expect(page.locator("#profile-studioName")).toBeEditable();
  await expect(page.getByRole("link", { name: "Entries", exact: true })).toHaveCount(0);
});

test("saving verification retains the other decision draft and uses the latest revision", async ({ page }) => {
  const state = await fixture(page, { admin: true });
  await page.goto("/app/admin/events/e/applications?studio=s");
  await page.locator("#event-status").selectOption("REJECTED");
  await page.locator("#event-reason").selectOption("CAPACITY");
  await page.getByLabel(label("Application.allowance"), { exact: true }).check();
  await page.locator("#organization-status").selectOption("APPROVED");
  await page.getByRole("button", { name: "Save verification", exact: true }).click();
  await page.getByRole("button", { name: label("Application.confirm"), exact: true }).click();
  await expect(page.getByText(label("Application.saved"), { exact: true })).toBeVisible();
  await expect(page.locator("#event-status")).toHaveValue("REJECTED");
  await expect(page.locator("#event-reason")).toHaveValue("CAPACITY");
  await expect(page.getByLabel(label("Application.allowance"), { exact: true })).toBeChecked();
  expect(state.row?.status).toBe("PENDING");
  await page.getByRole("button", { name: "Save event decision", exact: true }).click();
  await page.getByRole("button", { name: label("Application.confirm"), exact: true }).click();
  await expect(page.getByText(label("Application.saved"), { exact: true })).toBeVisible();
  expect(state.writes).toEqual([
    { operationId: expect.any(String), expectedRevision: 1, status: "APPROVED", reason: null },
    { revision: 1, studioRevision: 2, status: "REJECTED", reason: "CAPACITY", canEditDuringReview: true },
  ]);
});

test("profile save recovers a lost studio receipt without advancing the application", async ({ page }) => {
  const state = await fixture(page);
  state.loseResponse = true;
  await page.goto("/app/events/e/studio?studio=s");
  await page.locator("#profile-city").fill("Tartu");
  await page.getByRole("button", { name: label("Application.saveProfile"), exact: true }).click();
  await page.getByRole("button", { name: label("Setup.retrySame"), exact: true }).click();
  await expect(page.getByText(label("Application.saved"), { exact: true })).toBeVisible();
  expect(state.writes).toHaveLength(2);
  expect(state.writes[0]).toEqual(state.writes[1]);
  expect(state.row?.studio.revision).toBe(2);
  expect(state.row?.revision).toBe(1);
});

for (const locale of ["et", "en", "ru"] as const) {
  test(`${locale} application validation opens an optional section and focuses the invalid field by keyboard`, async ({ page }) => {
    const state = await fixture(page, { empty: true, draft: true, locale });
    await page.goto("/app/events/e/register");
    const optional = page.getByText(label("Application.optional", locale), { exact: true });
    await optional.click();
    const country = page.locator("#optional-country");
    await country.fill("  ");
    await optional.click();
    await page.locator("#apply-estimate-2099-06-01").fill("1");
    await page.getByRole("button", { name: label("Application.apply", locale), exact: true }).press("Enter");
    const errorLink = page.locator('.ui-error-summary a[href="#optional-country"]');
    await expect(page.locator(".ui-error-summary")).toBeFocused();
    await expect(country).toBeHidden();
    await page.keyboard.press("Tab");
    await expect(errorLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(country).toBeFocused();
    expect(state.writes).toHaveLength(0);
  });
}

for (const locale of ["et", "en", "ru"] as const) {
  test(`profile and contact validation focus their own fields in ${locale}`, async ({ page }, info) => {
    const state = await fixture(page, { locale }); await page.goto("/app/events/e/studio?studio=s");
    await page.locator("#profile-studioName").fill("");
    await page.getByRole("button", { name: label("Application.saveProfile", locale), exact: true }).click();
    await page.locator('.ui-error-summary a[href="#profile-studioName"]').click();
    await expect(page.locator("#profile-studioName")).toBeFocused();
    await expect(page.locator("#contact-name")).toHaveAttribute("aria-invalid", "false");
    await page.locator("#contact-name").fill(""); await page.locator("#contact-email").fill("invalid-email");
    await page.getByRole("button", { name: label("Application.saveContact", locale), exact: true }).click();
    const contact = page.locator("form").filter({ has: page.locator("#contact-name") });
    await contact.locator('.ui-error-summary a[href="#contact-name"]').click();
    await expect(page.locator("#contact-name")).toBeFocused();
    await contact.locator('.ui-error-summary a[href="#contact-email"]').click();
    await expect(page.locator("#contact-email")).toBeFocused();
    await page.screenshot({ path: info.outputPath(`validation-${locale}.png`), fullPage: true });
    await page.locator("#contact-name").fill("Corrected contact"); await page.locator("#contact-email").fill("corrected@example.invalid");
    await page.getByRole("button", { name: label("Application.saveContact", locale), exact: true }).click();
    await expect(page.getByText(label("Application.saved", locale), { exact: true })).toBeVisible();
    await expect(page.locator(".application-receipt")).toBeFocused();
    expect(state.writes).toHaveLength(1);
    expect(state.writes[0]).toEqual({ name: "Corrected contact", email: "corrected@example.invalid" });
    await expect(page.locator("#contact-name")).toHaveValue("Corrected contact");
    await expect(page.locator("#contact-email")).toHaveValue("corrected@example.invalid");
  });
}

test("synthetic signup, verification, application, independent review and returning applicant journey", async ({ page }, info) => {
  test.setTimeout(60000);
  const state = await fixture(page, { empty: true, draft: true }); state.valid = false;
  await page.goto("/app/events/e/register"); await page.getByRole("link", { name: label("Shell.login"), exact: true }).last().click();
  await page.getByRole("link", { name: label("Flow.signup"), exact: true }).click(); await expect(page).toHaveURL(/\/auth\/register\?eventId=e$/);
  for (const [id, value] of Object.entries({ name: "Synthetic applicant", email: "applicant@example.invalid", password: "fixture-password", studioName: "Verified draft studio", country: "EE", city: "Tartu", directorName: "Director" })) await page.locator("#signup-" + id).fill(value);
  await page.getByRole("button", { name: label("Flow.signup"), exact: true }).click(); await expect(page.getByRole("heading", { name: label("Flow.checkEmail"), exact: true })).toBeVisible();
  expect(state.signups[0]).toHaveProperty("onboarding.intendedEventId", "e");
  await page.goto("/app/verify-email?token=synthetic-verification"); await page.getByRole("button", { name: label("Shell.verify"), exact: true }).click();
  await page.getByRole("link", { name: label("Shell.continue"), exact: true }).click(); await page.getByRole("link", { name: label("Application.open"), exact: true }).click();
  await expect(page.locator("#apply-studioName")).toHaveValue("Verified draft studio"); await page.locator('#apply-estimate-2099-06-01').fill('0'); await page.getByRole("button", { name: label("Application.apply"), exact: true }).click();
  await expect(page.locator("#profile-studioName")).toBeVisible(); state.admin = true;
  await page.goto("/app/admin/events/e/applications?studio=s");
  for (const axis of ["organization", "event"]) { await page.locator(`#${axis}-status`).selectOption("APPROVED"); await page.locator("form").filter({ has: page.locator(`#${axis}-status`) }).getByRole("button").click(); await page.getByRole("button", { name: label("Application.confirm"), exact: true }).click(); await expect(page.locator(`#${axis}-status`)).toHaveValue("APPROVED"); }
  state.admin = false; await page.goto("/app/applications"); await page.getByRole("link", { name: "View status for Verified draft studio", exact: true }).click();
  await expect(page.locator(".application-approvals dd")).toHaveText([label("Registration.approved"), label("Registration.approved")]);
  await expect(page.getByText(label("Application.accepted"), { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: label("Roster.title"), exact: true })).toHaveAttribute("href", "/app/events/e/studios/s/dancers");
  const entries: Performance[] = [];
  await page.route("**/api/v1/events/e/studios/s/entry-context**", route => route.fulfill({ json: {
    eventId: "e", studioId: "s", eventName: state.event.name, studioName: state.row?.studio.name, timeZone: state.event.timeZone,
    ageDate: "2099-06-01", settings: null, issues: [], writableFields: ["entries", "roster"], options: { categories: [], ages: [], formats: [] },
  } }));
  await page.route("**/api/v1/events/e/studios/s/dancers", route => route.fulfill({ json: [] }));
  await page.route("**/api/v1/events/e/performances?studioId=s", route => route.fulfill({ json: entries }));
  await page.route("**/api/v1/events/e/performances", route => {
    const body = CreatePerformanceBodySchema.parse(route.request().postDataJSON());
    expect(body.studioId).toBe(state.row?.studioId);
    const entry = PerformanceSchema.parse({
      id: entries.length === 0 ? "first" : "second", revision: 1, title: body.title, eventId: state.event.id, studioId: body.studioId,
      registrationId: state.row?.id, durationSec: null, orderOnStage: null, categoryId: null,
      ageGroupId: null, formatId: null, participants: [],
    });
    entries.push(entry);
    return route.fulfill({ status: 201, json: entry });
  });
  await page.getByRole("link", { name: label("Roster.entries"), exact: true }).click();
  await expect(page).toHaveURL("/app/events/e/studios/s/performances");
  await expect(page.getByRole("link", { name: label("Roster.newEntry"), exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: label("Roster.title"), exact: true })).toHaveAttribute("href", "/app/events/e/studios/s/dancers");
  await page.getByRole("link", { name: label("Entry.application"), exact: true }).click();
  await expect(page).toHaveURL("/app/events/e/studio?studio=s");
  await page.goto("/app/applications/current");
  await page.getByRole("link", { name: label("Roster.newEntry"), exact: true }).click();
  await page.locator("#entry-new-title").fill("First studio draft");
  await page.getByRole("button", { name: label("Performance.saveDraft"), exact: true }).click();
  const editor = "/app/events/e/studios/s/performances/first/edit";
  await expect(page).toHaveURL(editor);
  await expect(page.locator("#edit-title")).toHaveValue("First studio draft");
  await page.goto("/app/applications/current");
  await page.getByRole("row").filter({ hasText: "First studio draft" }).getByRole("link", { name: label("Entry.edit") }).click();
  await expect(page).toHaveURL(editor);
  await expect(page.locator("#edit-title")).toHaveValue("First studio draft");
  const music = MusicWorkspaceSchema.parse({
    eventName: state.event.name, studioName: state.row?.studio.name, organizer: false, tracks: [],
    configuration: { revision: 1, providerReady: true, policy: {
      allowedMime: ["audio/wav"], maxBytes: 20000000, maxDurationMs: 240000,
      deadline: "2099-06-01T00:00:00Z", exceptionUntil: "2099-06-02T00:00:00Z",
    } },
  });
  await page.route("**/api/v1/events/e/performances/first", route => route.fulfill({ json: entries[0] }));
  await page.route("**/api/v1/events/e/studios/s/music", route => {
    if (route.request().method() === "GET") return route.fulfill({ json: music });
    const body = MusicCreateSchema.parse(route.request().postDataJSON());
    expect(body.performanceId).toBe(entries[0].id);
    const receipt = MusicReceiptSchema.parse({ operationId: body.operationId, track: {
      id: body.trackId, performanceId: body.performanceId, eventId: entries[0].eventId,
      studioId: entries[0].studioId, registrationId: entries[0].registrationId,
      state: "DRAFT", revision: 1, currentVersion: null,
    } });
    music.tracks.push(receipt.track);
    return route.fulfill({ status: 201, json: receipt });
  });
  const closeEditor = page.getByRole("button", { name: label("Entry.close"), exact: true });
  const closeMusic = page.getByRole("link", { name: label("Entry.close"), exact: true });
  const openMusic = page.getByRole("link", { name: label("Music.title"), exact: true });
  await openMusic.click();
  await expect(page).toHaveURL("/app/events/e/studios/s/music?performance=first");
  await page.getByRole("button", { name: label("Music.newTrack") }).click();
  await expect(page.getByText(label("Music.trackLinked"), { exact: true })).toBeVisible();
  await expect(page.locator(".music-track").getByText("First studio draft", { exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath("linked-entry-music.png"), fullPage: true });
  expect(music.tracks).toHaveLength(1);
  await closeMusic.click();
  await expect(page).toHaveURL(editor);
  await closeEditor.click();
  await expect(page).toHaveURL("/app/events/e/studios/s/performances");
  const firstRow = page.getByRole("row").filter({ hasText: "First studio draft" });
  await expect(firstRow).toBeVisible();

  await page.getByRole("link", { name: label("Roster.newEntry"), exact: true }).click();
  await page.locator("#entry-new-title").fill("Second studio draft");
  await page.getByRole("button", { name: label("Performance.saveDraft"), exact: true }).click();
  await expect(page.locator("#edit-title")).toHaveValue("Second studio draft");
  await closeEditor.click();
  const search = page.getByLabel("Search by title");
  await search.fill("Second");
  await expect(firstRow).toHaveCount(0);
  await page.getByRole("row").filter({ hasText: "Second studio draft" }).getByRole("link", { name: label("Entry.edit") }).click();
  await openMusic.click();
  await expect(page).toHaveURL(/[?&]performance=second(&|$)/);
  await expect(page.getByText(label("Music.noTracks"), { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: label("Music.newTrack") })).toBeEnabled();
  await expect(page.locator(".music-track")).toHaveCount(0);
  await closeMusic.click();
  await expect(page.locator("#edit-title")).toHaveValue("Second studio draft");
  await closeEditor.click();
  await expect(search).toHaveValue("Second");
  await expect(firstRow).toHaveCount(0);

  await search.fill("First");
  await firstRow.getByRole("link", { name: label("Entry.edit") }).click();
  await openMusic.click();
  await expect(page).toHaveURL(/[?&]performance=first(&|$)/);
  await expect(page.locator(".music-track").getByText("First studio draft", { exact: true })).toBeVisible();
  expect(music.tracks).toHaveLength(1);
  await page.route("**/api/v1/events/e/studios/other/entry-context**", route => route.fulfill({
    status: 403, json: { code: "FORBIDDEN", reason: "permissionDenied", params: {}, issues: [] },
  }));
  await page.route("**/api/v1/events/e/performances?studioId=other", route => route.fulfill({ json: [] }));
  await page.goto("/app/events/e/studios/other/performances/first/edit");
  await expect(page.locator(".ui-error-summary")).toBeVisible();
  await expect(page.locator("#edit-title")).toHaveCount(0);
  await expect(page.getByText("First studio draft", { exact: false })).toHaveCount(0);
  expect(entries).toHaveLength(2);
});

test("guest return retains exact studio and refuses arbitrary redirect parameters", async ({ page }) => {
  const state = await fixture(page); state.valid = false; await page.goto("/app/events/e/studio?studio=s");
  await page.getByRole("link", { name: label("Shell.login"), exact: true }).last().click();
  await expect(page).toHaveURL(/returnTo=%2Fapp%2Fevents%2Fe%2Fstudio%3Fstudio%3Ds$/);
  await page.locator("#login-email").fill("applicant@example.invalid"); await page.locator("#login-password").fill("fixture-password"); await page.getByRole("button", { name: label("Shell.login"), exact: true }).click();
  await expect(page).toHaveURL(/\/events\/e\/studio\?studio=s$/); await expect(page.locator("#profile-studioName")).toBeVisible();
});

test("roleless verified draft applies, preserves operation ID after lost response and returns through My applications", async ({ page }) => {
  const state = await fixture(page, { empty: true, draft: true }); await page.goto("/app/events/e/register");
  await expect(page.locator("#apply-studioName")).toHaveValue("Verified draft studio"); await page.locator('#apply-estimate-2099-06-01').fill('2'); state.loseResponse = true;
  await page.getByRole("button", { name: label("Application.apply"), exact: true }).click();
  await expect(page.getByText(label("Application.uncertain"), { exact: true })).toBeVisible();
  await page.getByRole("button", { name: label("Setup.retrySame"), exact: true }).click();
  await expect(page.getByRole("heading", { name: "Verified draft studio", exact: true })).toBeVisible();
  expect(state.writes).toHaveLength(2); expect(state.writes[0]).toEqual(state.writes[1]); expect(state.writes[0]?.onboardingRevision).toBe(2);
  await page.goto("/app/applications"); await page.getByRole("link", { name: "View status for Verified draft studio", exact: true }).click();
  await expect(page.locator("#profile-studioName")).toHaveValue("Verified draft studio");
});

test("pending cancellation confirms, retains identity and reapplies", async ({ page }) => {
  const state = await fixture(page); await page.goto("/app/events/e/studio");
  await page.getByRole("button", { name: label("Application.cancel"), exact: true }).click();
  await page.getByRole("button", { name: label("Application.confirm"), exact: true }).click();
  await expect(page.getByRole("button", { name: label("Application.reapply"), exact: true })).toBeVisible();
  expect(state.row?.studioId).toBe("s"); await page.getByRole("button", { name: label("Application.reapply"), exact: true }).click();
  await expect(page.getByRole("button", { name: label("Application.cancel"), exact: true })).toBeVisible(); expect(state.row?.revision).toBe(3);
});

test("stale decision retains chosen reason until explicit server comparison", async ({ page }) => {
  const state = await fixture(page, { admin: true }); await page.goto("/app/admin/events/e/applications?studio=s");
  await page.locator("#event-status").selectOption("REJECTED"); await page.locator("#event-reason").selectOption("CAPACITY"); state.failWrite = true;
  await page.locator("form").filter({ has: page.locator("#event-status") }).getByRole("button").click();
  await page.getByRole("button", { name: label("Application.confirm"), exact: true }).click();
  await expect(page.locator("#event-reason")).toHaveValue("CAPACITY");
  await page.getByRole("button", { name: label("Application.compare"), exact: true }).click();
  await expect(page.getByRole("heading", { name: label("Setup.serverCopy"), exact: true })).toBeVisible();
  await expect(page.locator("#event-reason")).toHaveValue("CAPACITY");
  state.failWrite = false; await page.getByRole("button", { name: label("Application.replace"), exact: true }).click();
  await expect(page.locator("#event-status")).toHaveValue("PENDING");
});

test("acknowledged decision survives failed readback without repeating write", async ({ page }) => {
  const state = await fixture(page, { admin: true }); await page.goto("/app/admin/events/e/applications?studio=s"); await page.locator("#event-status").selectOption("APPROVED");
  state.failReadback = true; await page.locator("form").filter({ has: page.locator("#event-status") }).getByRole("button").click(); await page.getByRole("button", { name: label("Application.confirm"), exact: true }).click();
  await expect(page.getByText(label("Application.readbackFailed"), { exact: true })).toBeVisible(); expect(state.writes).toHaveLength(1);
  state.failRead = false; await page.getByRole("button", { name: label("Application.compare"), exact: true }).click(); await expect(page.locator("#event-status")).toHaveValue("APPROVED"); expect(state.writes).toHaveLength(1);
});

test("profile input survives language and expired-session recovery", async ({ page }) => {
  const state = await fixture(page); await page.goto("/app/events/e/studio"); await page.locator("#profile-city").fill("Retained city");
  await chooseWorkspaceLanguage(page, "ru"); await expect(page.locator("#profile-city")).toHaveValue("Retained city");
  state.valid = false; await page.locator("form").filter({ has: page.locator("#profile-city") }).getByRole("button").click();
  await expect(page.getByRole("dialog")).toBeVisible(); await page.getByRole("dialog").getByLabel(label("Shell.password", "ru"), { exact: true }).fill("fixture-password");
  await page.getByRole("dialog").getByRole("button", { name: label("Shell.login", "ru"), exact: true }).click();
  await expect(page.locator("#profile-city")).toHaveValue("Retained city");
  await page.getByRole("button", { name: label("Setup.retrySame", "ru"), exact: true }).click();
  await expect(page.getByText(label("Application.saved", "ru"), { exact: true })).toBeVisible();
});

test("empty, failed, locked, wrong studio and denied review routes are truthful", async ({ page }) => {
  const state = await fixture(page, { empty: true }); await page.goto("/app/applications"); await expect(page.getByRole("heading", { name: label("Application.none"), exact: true })).toBeVisible();
  state.failRead = true; await page.reload(); await expect(page.getByRole("button", { name: label("Shell.retry"), exact: true })).toBeVisible();
  state.failRead = false; state.row = registration(); state.event.stage = "DATA_REVIEW"; await page.goto("/app/events/e/studio?studio=s"); await expect(page.locator("#profile-studioName")).toBeDisabled();
  await page.goto("/app/events/e/studio?studio=other"); await expect(page.getByText(label("Shell.notFound"), { exact: true })).toBeVisible();
  await page.goto("/app/admin/events/e/applications"); await expect(page.getByRole("heading", { name: label("Access.denied"), exact: true })).toBeVisible();
});

for (const locale of ["et", "en", "ru"] as const) for (const width of [320, 390, 768, 1440]) {
  test(`${locale} event-day estimates validate, save and support organizer review at ${width}px`, async ({ page }, info) => {
    const state = await fixture(page, { locale, width });
    state.event.startsAt = "2028-02-28T22:30:00.000Z"; state.event.endsAt = "2028-03-02T00:00:00.000Z";
    await page.goto("/app/events/e/studio?studio=s");
    await expect(page.locator(".estimate-fields input")).toHaveCount(3);
    await page.getByRole("button", { name: label("Application.saveEstimates", locale), exact: true }).click();
    await page.locator('.ui-error-summary a[href="#estimate-2028-02-29"]').click();
    await expect(page.locator("#estimate-2028-02-29")).toBeFocused();
    await page.locator("#estimate-2028-02-29").fill("0"); await page.locator("#estimate-2028-03-01").fill("2"); await page.locator("#estimate-2028-03-02").fill("4");
    await page.getByRole("button", { name: label("Application.saveEstimates", locale), exact: true }).focus(); await page.keyboard.press("Enter");
    await expect(page.getByText(label("Application.saved", locale), { exact: true })).toBeVisible();
    expect(state.row?.status).toBe("PENDING"); expect(state.row?.studio.approvalStatus).toBe("PENDING");
    expect(state.writes[0]).toHaveProperty("counts", [{ date: "2028-02-29", count: 0 }, { date: "2028-03-01", count: 2 }, { date: "2028-03-02", count: 4 }]);
    state.admin = true; state.event.stage = "DATA_REVIEW"; await page.goto("/app/admin/events/e/applications?studio=s");
    await expect(page.locator("#estimate-2028-02-29")).toHaveValue("0");
    await page.locator("#estimate-2028-03-01").fill("3");
    await page.getByRole("button", { name: label("Application.saveEstimates", locale), exact: true }).click();
    await page.locator('.ui-error-summary a[href="#estimate-reason"]').click(); await expect(page.locator("#estimate-reason")).toBeFocused();
    await page.locator("#estimate-reason").fill("Confirmed by studio"); await page.getByRole("button", { name: label("Application.saveEstimates", locale), exact: true }).click();
    await expect(page.getByText(label("Application.saved", locale), { exact: true })).toBeVisible();
    await page.getByText(label("Application.estimateHistory", locale), { exact: true }).click();
    await expect(page.locator(".estimate-history > li")).toHaveCount(2);
    await expect(page.locator(".estimate-history")).toContainText("Confirmed by studio");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`estimates-${locale}-${width}.png`), fullPage: true });
    if (locale === "en" && width === 1440) {
      const html = await page.evaluate(() => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${[...document.querySelectorAll("style")].map(style => style.outerHTML).join("")}</head><body>${document.querySelector(".event-workbench")?.outerHTML}</body></html>`);
      mkdirSync(".hallmark/estimates", { recursive: true }); writeFileSync(".hallmark/estimates/review.html", html);
    }
    state.admin = false; await page.goto("/app/events/e/studio?studio=s");
    await expect(page.locator("#estimate-2028-02-29")).toBeDisabled();
  });
}

test("estimate lost response and expired session retain one operation until acknowledged", async ({ page }) => {
  const state = await fixture(page); await page.goto("/app/events/e/studio?studio=s");
  await page.locator("#estimate-2099-06-01").fill("5"); state.loseResponse = true;
  await page.getByRole("button", { name: label("Application.saveEstimates"), exact: true }).click();
  await expect(page.locator("#estimate-2099-06-01")).toHaveValue("5");
  state.valid = false; await page.getByRole("button", { name: label("Setup.retrySame"), exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").locator('input[type="password"]').fill("synthetic password");
  await page.getByRole("dialog").getByRole("button", { name: label("Shell.login"), exact: true }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByRole("button", { name: label("Setup.retrySame"), exact: true }).click();
  await expect(page.getByText(label("Application.saved"), { exact: true })).toBeVisible();
  expect(state.row?.revision).toBe(2); expect(state.writes[0]).toEqual(state.writes[1]);
});

test("stale estimate retains local values until explicit server replacement", async ({ page }) => {
  const state = await fixture(page); await page.goto("/app/events/e/studio?studio=s");
  await page.locator("#estimate-2099-06-01").fill("7"); state.failWrite = true;
  await page.getByRole("button", { name: label("Application.saveEstimates"), exact: true }).click();
  await expect(page.locator("#estimate-2099-06-01")).toHaveValue("7");
  await page.getByRole("button", { name: label("Application.compare"), exact: true }).click();
  await expect(page.locator(".application-compare")).toContainText(label("Application.noEstimates"));
  await expect(page.locator("#estimate-2099-06-01")).toHaveValue("7");
  await page.getByRole("button", { name: label("Application.replace"), exact: true }).click();
  await expect(page.locator("#estimate-2099-06-01")).toHaveValue("");
});

test("initial estimate refreshes changed event days without losing application input", async ({ page }) => {
  const state = await fixture(page, { empty: true, draft: true }); await page.goto("/app/events/e/register");
  await page.locator("#apply-estimate-2099-06-01").fill("2"); state.failWrite = true;
  await page.getByRole("button", { name: label("Application.apply"), exact: true }).click();
  await expect(page.getByRole("button", { name: label("Application.refreshDays"), exact: true })).toBeVisible();
  state.event.revision = 2; state.event.endsAt = "2099-06-02T10:00:00.000Z";
  await page.getByRole("button", { name: label("Application.refreshDays"), exact: true }).click();
  await expect(page.locator("#apply-studioName")).toHaveValue("Verified draft studio");
  await expect(page.locator("#apply-estimate-2099-06-01")).toHaveValue("2");
  await page.locator("#apply-estimate-2099-06-02").fill("0"); state.failWrite = false;
  await page.getByRole("button", { name: label("Application.apply"), exact: true }).click();
  await expect(page.getByText(label("Application.saved"), { exact: true }).first()).toBeVisible();
  expect(state.writes[1]).toHaveProperty("eventRevision", 2);
  expect(state.writes[1]).toHaveProperty("estimates", [{ date: "2099-06-01", count: 2 }, { date: "2099-06-02", count: 0 }]);
});

test("Dance Express keeps the studio link focused after a delayed lookup failure", async ({ page }) => {
  await fixture(page, { empty: true, draft: true, locale: "en" });
  await checkDelayedWorkspaceError(page, "studio");
});
