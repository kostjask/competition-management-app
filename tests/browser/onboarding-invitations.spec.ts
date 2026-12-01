import { test, expect } from "@playwright/test";
import { chooseWorkspaceLanguage } from "./workspace-language";
import { getTranslation } from "../../apps/web/src/i18n/translations";
import type { UserProfile } from "../../packages/schemas/src/auth.schema";
type TextKey = "Flow.signup" | "Flow.checkEmail" | "Flow.unconfirmed" | "Flow.onboarding" | "Flow.resume" | "Flow.save" | "Flow.saved" | "Flow.cancel" | "Flow.cancelled" | "Flow.switchInvitationAccount" | "Shell.email" | "Shell.password" | "Shell.login" | "Flow.invitation" | "Flow.accepted" | "Flow.send" | "Flow.reset" | "Flow.terminal";
const denied = { code:"UNAUTHORIZED",reason:"authenticationRequired",params:{},issues:[] };
const details = { studioName:"Synthetic studio",country:"EE",city:"Tallinn",directorName:"Synthetic director",directorPhone:"" };
const owner: UserProfile = { id:"u",email:"owner@example.invalid",name:"Synthetic owner",preferredLocale:null,createdAt:"2026-01-01T00:00:00.000Z",isAdmin:false,roles:[],permissions:[] };
const event = { id:"e",name:"Synthetic event",startsAt:"2026-11-05T10:00:00.000Z",endsAt:"2026-11-05T12:00:00.000Z",timeZone:"UTC",registrationDeadline:null,createdAt:"2026-01-01T00:00:00.000Z",stage:"REGISTRATION_OPEN",venue:null,country:null,city:null,description:null,unclassifiedDescription:null,organizerEmail:null,organizerPhone:null,revision:1,maxStudios:null,maxPerformances:null,imageUrl:null };
for(const locale of ["et","en","ru"] as const) for(const width of [320,390,768,1440]) {
  test(locale+" studio signup and pending recovery at "+width+"px",async({page},info)=>{
    await page.setViewportSize({width,height:900}); await page.addInitScript(value=>localStorage.setItem("app-language",value),locale);
    const t=(key:TextKey)=>getTranslation(key,locale);
    let saves=0;let conflict=true;let cancelled=false;
    let releaseSave=()=>{};const pendingSave=new Promise<void>(resolve=>{releaseSave=resolve;});
    await page.route("**/api/v1/**",async route=>{
      const path=new URL(route.request().url()).pathname;
      if(path.endsWith("/auth/profile"))return route.fulfill({status:401,json:denied});
      if(path.endsWith("/auth/register")){const body=route.request().postDataJSON();expect(body.onboarding.details.studioName).toBe(details.studioName);expect(body.locale).toBe(locale);return route.fulfill({status:201,json:{message:"Registered",messageId:"registered",userId:owner.id,delivery:"unconfirmed"}});}
      if(path.endsWith("/onboarding/save")){saves++;if(conflict)await pendingSave;if(conflict)return route.fulfill({status:409,json:{...denied,code:"CONFLICT",reason:"concurrentChange"}});}
      if(path.endsWith("/onboarding/cancel"))cancelled=true;
      return route.fulfill({json:{email:owner.email,emailVerified:false,returnTo:"/events/e",draft:{id:"d",status:cancelled?"CANCELLED":"DRAFT",revision:cancelled?3:1,intendedEventId:"e",details,updatedAt:"2026-11-05T00:00:00.000Z"}}});
    });
    await page.goto("/app/auth/register?eventId=e");
    await page.getByRole("button",{name:t("Flow.signup"),exact:true}).click();await expect(page.getByRole("alert")).toBeVisible();
    await page.locator("#signup-name").fill(owner.name!);await chooseWorkspaceLanguage(page,"en");await expect(page.locator("#signup-name")).toHaveValue(owner.name!);await chooseWorkspaceLanguage(page,locale);await page.locator("#signup-email").fill(owner.email);await page.locator("#signup-password").fill("password123");
    for(const [key,value] of Object.entries(details))await page.locator("#signup-"+key).fill(value);
    await page.getByRole("button",{name:t("Flow.signup"),exact:true}).click();await expect(page.getByRole("heading",{name:t("Flow.checkEmail")})).toBeVisible();
    await expect(page.getByRole("status")).toContainText(t("Flow.unconfirmed"));
    await page.locator("main").getByRole("link",{name:t("Flow.onboarding"),exact:true}).click();
    await page.locator("#owner-email").fill(owner.email);await page.locator("#owner-password").fill("password123");await page.getByRole("button",{name:t("Flow.resume"),exact:true}).click();
    await expect(page.locator("#draft-city")).toHaveValue(details.city);await page.locator("#draft-city").fill("Unsaved local city");
    await page.getByRole("button",{name:t("Flow.save"),exact:true}).click();await expect(page.locator("#draft-city")).toBeDisabled();releaseSave();await expect(page.getByRole("alert")).toBeVisible();await expect(page.locator("#draft-city")).toHaveValue("Unsaved local city");expect(saves).toBe(1);
    conflict=false;await page.getByRole("button",{name:t("Flow.save"),exact:true}).click();await expect(page.getByText(t("Flow.saved"),{exact:true})).toBeVisible();
    page.once("dialog",dialog=>dialog.accept());await page.getByRole("button",{name:t("Flow.cancel"),exact:true}).click();await expect(page.getByText(t("Flow.cancelled"),{exact:true})).toBeVisible();await expect(page.locator("#draft-city")).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).not.toContain("password123");
    await page.screenshot({path:info.outputPath("cancelled.png"),fullPage:true});
  });
  if(width===390) test(locale+" admin invitation lifecycle controls",async({page},info)=>{
    await page.setViewportSize({width:390,height:900});await page.addInitScript(value=>localStorage.setItem("app-language",value),locale);
    let row={id:"i",email:owner.email,roleKey:"judge",eventId:"e",createdAt:"2026-11-05T00:00:00.000Z",expiresAt:"2027-01-01T00:00:00.000Z",usedAt:null,revokedAt:null as string|null,supersededAt:null as string|null,status:"PENDING"};let created=0;let resent=0;
    await page.route("**/api/v1/**",async route=>{
      const path=new URL(route.request().url()).pathname;
      if(path.endsWith("/auth/profile"))return route.fulfill({json:{...owner,isAdmin:true}});
      if(path.endsWith("/events"))return route.fulfill({json:[event]});
      if(path.endsWith("/resend")){expect(route.request().postDataJSON()).toEqual({expiresAt:row.expiresAt});resent++;row={...row,expiresAt:"2027-01-02T00:00:00.000Z"};return route.fulfill({json:{invitationId:row.id,messageId:"invitationResent",delivery:"unconfirmed"}});}
      if(path.endsWith("/revoke")){expect(route.request().postDataJSON()).toEqual({expiresAt:row.expiresAt});row={...row,status:"REVOKED",revokedAt:"2026-11-05T01:00:00.000Z",supersededAt:"2026-11-05T01:00:00.000Z"};return route.fulfill({json:{invitationId:row.id,messageId:"invitationRevoked"}});}
      if(route.request().method()==="POST"){created++;expect(route.request().postDataJSON().locale).toBeUndefined();return route.fulfill({status:201,json:{invitationId:row.id,messageId:"invitationCreated",message:"Created",delivery:"unconfirmed"}});}
      return route.fulfill({json:created?[row]:[]});
    });
    await page.goto("/app/admin/invitations");await page.locator("#staff-email").fill(owner.email);await page.locator("#staff-event").selectOption("e");
    await page.getByRole("button",{name:getTranslation("Flow.invite",locale),exact:true}).click();await expect(page.locator("main li")).toHaveCount(1);
    await page.getByRole("button",{name:getTranslation("Staff.resendNamed",locale,{email:owner.email}),exact:true}).click();await expect.poll(()=>resent).toBe(1);
    const revoke=page.getByRole("button",{name:getTranslation("Staff.revokeNamed",locale,{email:owner.email}),exact:true});
    const confirmation=page.getByRole("dialog");
    await revoke.click();
    await expect(confirmation).toContainText(event.name);
    await expect(confirmation).toContainText(owner.email);
    await expect(confirmation.getByRole("button",{name:getTranslation("Staff.cancel",locale),exact:true})).toBeFocused();
    await page.keyboard.press("Escape");await expect(revoke).toBeFocused();
    await revoke.click();
    await confirmation.getByRole("button",{name:getTranslation("Flow.revoke",locale),exact:true}).click();
    await expect(page.getByText(getTranslation("Flow.revoked",locale),{exact:true})).toBeVisible();
    await expect(page.getByRole("button",{name:getTranslation("Staff.resendNamed",locale,{email:owner.email}),exact:true})).toHaveCount(0);
    await expect(page.getByRole("link",{name:getTranslation("Staff.manageEvent",locale,{name:event.name}),exact:true})).toHaveAttribute("href","/app/admin/events/e/staff");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:info.outputPath("invitation-management.png"),fullPage:true});
  });
}
test("lost cross-event create response requires status refresh before another write", async ({ page }) => {
  let created = 0;
  await page.addInitScript(() => localStorage.setItem("app-language", "en"));
  await page.route("**/api/v1/**", route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/profile")) return route.fulfill({ json: { ...owner, isAdmin: true } });
    if (path.endsWith("/events")) return route.fulfill({ json: [event] });
    if (route.request().method() === "POST") {
      created++;
      return route.abort("failed");
    }
    return route.fulfill({ json: created ? [{
      id: "created", email: owner.email, roleKey: "judge", eventId: event.id, createdAt: "2026-11-05T00:00:00.000Z",
      expiresAt: "2027-01-01T00:00:00.000Z", usedAt: null, revokedAt: null, supersededAt: null, status: "PENDING",
    }] : [] });
  });
  await page.goto("/app/admin/invitations");
  await page.getByLabel("Email", { exact: true }).fill(owner.email);
  await page.getByLabel("Event", { exact: true }).selectOption(event.id);
  const submit = page.getByRole("button", { name: "Create invitation", exact: true });
  await submit.click();
  await expect(page.getByRole("heading", { name: "Couldn’t confirm the requested action" })).toBeVisible();
  await expect(submit).toBeDisabled();
  await page.getByRole("button", { name: "Refresh status" }).click();
  await expect(page.getByRole("heading", { name: owner.email })).toBeVisible();
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue(owner.email);
  expect(created).toBe(1);
});

test("acceptance receipt survives failed account refresh without another acceptance", async ({ page }) => {
  let accepts = 0;
  let profileFails = true;
  const assigned: UserProfile = { ...owner, roles: [{ id: "assigned-judge", role: { id: "j", key: "judge", name: "Judge" }, eventId: event.id,
    event: { id: event.id, name: event.name } }] };
  await page.addInitScript(() => localStorage.setItem("app-language", "en"));
  await page.route("**/api/v1/**", route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/auth/profile")) {
      if (accepts > 0 && profileFails) return route.abort("failed");
      return route.fulfill({ json: accepts > 0 ? assigned : owner });
    }
    if (path.endsWith("/invitations/accept")) {
      accepts++;
      return route.fulfill({ status: 201, json: { message: "Accepted", messageId: "invitationAccepted", accountCreated: false,
        user: { id: owner.id, email: owner.email, name: owner.name } } });
    }
    return route.fulfill({ json: { email: owner.email, roleKey: "judge", event: { id: event.id, name: event.name },
      expiresAt: "2027-01-01T00:00:00.000Z", status: "PENDING", accountExists: true } });
  });
  await page.goto("/app/auth/accept-invitation?token=synthetic-receipt");
  const accept = page.getByRole("button", { name: "Accept invitation", exact: true });
  await accept.click();
  await expect(page.getByText(getTranslation("Flow.accepted", "en"), { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Couldn’t check your account" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open judging" })).toHaveCount(0);
  profileFails = false;
  await page.getByRole("button", { name: "Check account again" }).click();
  await expect(page.getByRole("link", { name: "Open judging" })).toHaveAttribute("href", "/app/judge/events/e/score");
  await expect(accept).toHaveCount(0);
  expect(accepts).toBe(1);
});
for(const locale of ["et","en","ru"] as const) {
  test(locale+" wrong account switch and explicit existing acceptance",async({page},info)=>{
    const t=(key:TextKey)=>getTranslation(key,locale);
    const wrongEmail="other@example.invalid";
    let user:UserProfile={...owner,email:wrongEmail};
    let accepts=0;
    let signOuts=0;
    await page.setViewportSize({width:390,height:900});await page.addInitScript(value=>localStorage.setItem("app-language",value),locale);
    await page.addInitScript(value=>localStorage.setItem("workspace-appearance",value),locale==="ru"?"night":"day");
    await page.route("**/api/v1/**",async route=>{
      const path=new URL(route.request().url()).pathname;
      if(path.endsWith("/auth/profile"))return route.fulfill({json:user});
      if(path.endsWith("/auth/logout")){signOuts++;return route.fulfill({status:204});}
      if(path.endsWith("/auth/login")){
        const credentials: unknown = route.request().postDataJSON();
        if (typeof credentials === "object" && credentials && "password" in credentials && credentials.password === "wrong-password") return route.fulfill({status:401,json:denied});
        expect(credentials).toEqual({email:owner.email,password:"password123"});
        user=owner;
        return route.fulfill({json:{session:"cookie",expiresAt:"2026-11-05T23:00:00.000Z",user:{id:owner.id,email:owner.email,name:owner.name}}});
      }
      if(path.endsWith("/invitations/accept")){
        accepts++;
        expect(route.request().postDataJSON()).toEqual({token:"synthetic-secret"});
        user={...owner,roles:[{id:"assignment",eventId:event.id,role:{id:"moderator-role",key:"moderator",name:"Moderator"},event:{id:event.id,name:event.name}}]};
        return route.fulfill({status:201,json:{message:"Accepted",messageId:"invitationAccepted",accountCreated:false,user:{id:owner.id,email:owner.email,name:owner.name}}});
      }
      return route.fulfill({json:{email:owner.email,roleKey:"moderator",event:{id:"e",name:event.name},expiresAt:"2027-01-01T00:00:00.000Z",status:accepts?"ACCEPTED":"PENDING",accountExists:true}});
    });
    await page.goto("/app/auth/accept-invitation?token=synthetic-secret");
    await expect(page).toHaveURL("/app/auth/accept-invitation");
    await expect(page.getByText(getTranslation("Flow.wrongAccount",locale,{email:wrongEmail}),{exact:true})).toBeVisible();
    await page.screenshot({path:info.outputPath("invitation-wrong-account.png"),fullPage:true});
    await page.getByRole("button",{name:t("Flow.switchInvitationAccount"),exact:true}).click();
    const main=page.getByRole("main");
    await expect(main.getByLabel(t("Shell.email"),{exact:true})).toHaveAttribute("readonly","");
    const password=main.getByLabel(t("Shell.password"),{exact:true});
    const signIn=main.getByRole("button",{name:t("Shell.login"),exact:true});
    await expect(password).toBeFocused();
    await password.fill("wrong-password");await signIn.click();
    await expect(main.getByRole("alert")).toBeVisible();
    expect(user.email).toBe(wrongEmail);
    await password.fill("password123");await signIn.click();
    const accept=main.getByRole("button",{name:t("Flow.invitation"),exact:true});
    await expect(accept).toBeFocused();expect(accepts).toBe(0);
    await accept.click();
    await expect(main.getByText(t("Flow.accepted"),{exact:true})).toBeVisible();
    await expect(main.getByRole("link",{name:getTranslation("Flow.openModeration",locale),exact:true})).toHaveAttribute("href","/app/moderator/events/e/live");
    await page.goto("/app/auth/accept-invitation?token=synthetic-secret");
    await expect(main.getByText(getTranslation("Flow.invitationAcceptedWithAccess",locale),{exact:true})).toBeVisible();
    await expect(main.getByRole("link",{name:getTranslation("Flow.openModeration",locale),exact:true})).toHaveAttribute("href","/app/moderator/events/e/live");
    expect(accepts).toBe(1);expect(signOuts).toBe(0);
  });
  test(locale+" neutral recovery, reset, and new invitation terminal states",async({page})=>{
    const t=(key:TextKey)=>getTranslation(key,locale);let status="REVOKED";let accepts=0;
    await page.addInitScript(value=>localStorage.setItem("app-language",value),locale);
    await page.route("**/api/v1/**",async route=>{
      const path=new URL(route.request().url()).pathname;
      if(path.endsWith("/auth/profile"))return route.fulfill({status:401,json:denied});
      if(path.endsWith("/auth/reset-password"))return route.fulfill({json:{messageId:"passwordReset"}});
      if(path.endsWith("/invitations/accept")){accepts++;expect(route.request().postDataJSON().name).toBe(owner.name);return route.fulfill({status:201,json:{message:"Accepted",messageId:"invitationAccepted",accountCreated:true,session:"cookie",expiresAt:"2026-11-05T23:00:00.000Z",user:{id:owner.id,email:owner.email,name:owner.name}}});}
      if(path.includes("/invitations/"))return route.fulfill({json:{email:owner.email,roleKey:"judge",event:{id:"e",name:event.name},expiresAt:"2027-01-01T00:00:00.000Z",status,accountExists:false}});
      return route.fulfill({status:202,json:{messageId:"authRequestAccepted",delivery:"unconfirmed"}});
    });
    for(const path of ["resend-verification","forgot-password","correct-email"]){await page.goto("/app/auth/"+path);await page.locator("#recovery-email").fill(owner.email);if(path==="correct-email"){await page.locator("#recovery-password").fill("password123");await page.locator("#recovery-newEmail").fill("corrected@example.invalid");}await page.getByRole("button",{name:t("Flow.send"),exact:true}).click();await expect(page.getByText(t("Flow.unconfirmed"),{exact:true})).toBeVisible();}
    await page.goto("/app/auth/reset-password?token=synthetic-reset");await expect(page).toHaveURL("/app/auth/reset-password");await page.locator("#reset-password").fill("new-password123");await page.getByRole("button",{name:t("Flow.reset"),exact:true}).click();await expect(page.locator("#reset-password")).toHaveCount(0);
    for (const [terminal, label] of [["REVOKED", "Flow.revoked"], ["EXPIRED", "Flow.expired"]] as const) {
      status=terminal;
      await page.goto("/app/auth/accept-invitation?token=synthetic-new");
      await expect(page.getByText(t("Flow.terminal"),{exact:true})).toBeVisible();
      await expect(page.getByText(getTranslation(label,locale),{exact:true})).toBeVisible();
      await expect(page.getByRole("button",{name:t("Flow.invitation"),exact:true})).toHaveCount(0);
    }
    expect(accepts).toBe(0);status="PENDING";
    await page.goto("/app/auth/accept-invitation?token=synthetic-new");await page.locator("#invite-name").fill(owner.name!);await page.locator("#invite-password").fill("password123");await page.getByRole("button",{name:t("Flow.invitation"),exact:true}).click();await expect(page.getByText(t("Flow.accepted"),{exact:true})).toBeVisible();expect(accepts).toBe(1);
  });
}
