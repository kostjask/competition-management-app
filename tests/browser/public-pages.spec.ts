import { test, expect } from "@playwright/test";
import { createServer, type Server } from "node:http";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { parsePublicRoute, renderPublicPage, renderPublicError, publicCopy, type PublicData } from "../../packages/public-site/src";
import { fixture, ids, portal } from "../../packages/public-site/tests/fixture.cjs";
import type { CmsLocale, CmsPublic } from "../../packages/schemas/src";

// Real request-rendered HTML and CSS, with synthetic published DTOs. PostgreSQL,
// withdrawal/rights and canonical policy are exercised by check-public-pages.cjs.
async function start() {
  const servers: Server[]=[];
  const origins={studio:"",festival:""};
  const state={fallback:false,missing:false,failed:false,policyChanged:false,external:false,sparseStudio:false,
    archivedOnly:false,artwork:false,homepage:"edition" as "edition"|"portal"|"empty",brand:"forest" as NonNullable<CmsPublic["brand"]>,
    schedule:false,workspaceAvailable:false};
  for(const surface of ["studio","festival"] as const) {
    const server=createServer((req,res)=>{
      res.setHeader("Cache-Control","no-store");
      res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; script-src 'none'");
      if(req.url===`/${surface}-assets/oswald.ttf` || req.url===(surface==="studio"?"/studio-assets/leap.webp":"/festival-assets/express.webp")) {
        res.setHeader("Content-Type",req.url.endsWith(".ttf")?"font/ttf":"image/webp");
        res.end(readFileSync("packages/public-site/assets/"+req.url.split("/").pop()));return;
      }
      if(req.url==="/site.css") {res.setHeader("Content-Type","text/css");res.end(readFileSync("packages/public-site/dist/site.css"));return;}
      if(req.url===`/api/v1/public/assets/${ids.asset}`&&state.artwork) {
        res.setHeader("Content-Type","image/png");
        res.end(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==","base64"));
        return;
      }
      const route=parsePublicRoute(req.url??"",surface)??{surface,locale:"et",section:"home"};
      res.setHeader("Content-Type","text/html; charset=utf-8");
      if(state.missing||state.failed){res.statusCode=state.missing?404:503;res.end(renderPublicError(route,origins,state.missing?404:503));return;}
      const read=(locale:CmsLocale):PublicData=>{
        const homepage=surface==="festival"&&!route.festivalSlug;
        if(surface==="festival"&&!route.editionSlug&&(!homepage||state.homepage!=="edition")) {
          const index=portal(locale,state.fallback);
          index.content.brand=state.brand;
          if(state.archivedOnly)index.editions=index.editions.filter(row=>row.period==="past");
          return homepage ? {homepage:state.homepage==="empty"?null:index.content} : index;
        }
        else {
          const content=fixture(locale,surface==="studio"?"STUDIO_SITE":"FESTIVAL_EDITION",state.fallback);
          if(surface==="studio"&&state.sparseStudio){
            content.classes=[];
            content.timetable=[];
          }
          content.policyChanged=state.policyChanged;
          if(state.external)content.action={kind:"external",url:"https://example.invalid/current-registration"};
          if(surface==="festival") {
            content.brand=state.brand;
            content.facts={startsAt:"2026-11-17T10:00:00Z",endsAt:"2026-11-18T16:00:00Z",timeZone:"Europe/Tallinn",venue:"Example festival venue",registrationDeadline:"2026-11-01T22:00:00Z"};
            const opening = { et: "Avamine", en: "Opening ceremony", ru: "Церемония открытия" };
            if(state.schedule) content.schedule=[{id:ids.asset,date:"2026-11-17",start:"12:00",end:"12:30",
              title:{text:opening[locale],lang:locale,fallback:false},location:{text:"Example festival hall",lang:locale,fallback:false}}];
            if(route.editionSlug==="2025"){
              const title=content.fields.find(row=>row.path==="title");
              if(title)title.value.text="Dance Express 2025";
              content.facts=null;
              content.startsOn="2025-11-17";
              content.endsOn="2025-11-18";
            }
            if(state.archivedOnly)content.fields=content.fields.filter(row=>!row.path.startsWith("rules."));
            if(state.artwork)content.images.push({path:"brand.artwork",image:{id:ids.asset,url:`/api/v1/public/assets/${ids.asset}`,width:480,height:640,alt:{text:"Dance Express 2026",lang:locale,fallback:false},decorative:false}});
            content.links.push({path:"results.fixture",title:{text:"Dance Express 2025",lang:locale,fallback:false},url:"https://example.invalid/results.pdf",result:{editionLabel:"Dance Express 2025",date:"2025-11-17",locale:"et"}});
          }
          return homepage ? {homepage:content} : content;
        }
      };
      const variants={et:read("et"),en:read("en"),ru:read("ru")};
      res.end(renderPublicPage({route,data:variants[route.locale],variants,origins,workspaceAvailable:state.workspaceAvailable}));
    });
    server.listen(0,"127.0.0.1");await once(server,"listening");
    const address=server.address();if(!address||typeof address==="string")throw new Error("Missing fixture port");
    origins[surface]=`http://127.0.0.1:${address.port}`;servers.push(server);
  }
  return {origins,state,close:async()=>{await Promise.all(servers.map(server=>new Promise<void>(resolve=>{server.close(()=>resolve());server.closeAllConnections();})));}};
}
test.use({javaScriptEnabled:false});
for (const locale of ["et", "en", "ru"] as const) {
  test(`${locale} visitors can read the festival schedule and find the studio workspace without JavaScript`, async ({ page }, testInfo) => {
    const f = await start();
    try {
      f.state.schedule = true;
      f.state.workspaceAvailable = true;
      await page.setViewportSize({ width: locale === "en" ? 1440 : 320, height: 900 });
      await page.emulateMedia({ colorScheme: locale === "en" ? "light" : "dark" });
      const copy = publicCopy[locale];
      await page.goto(`${f.origins.festival}/${locale}`);
      await expect(page.getByText("Example festival venue", { exact: true })).toBeVisible();
      await expect(page.getByRole("link", { name: copy.studioWorkspace })).toHaveAttribute("href", `/app/applications/current?lang=${locale}`);
      await page.getByRole("link", { name: copy.viewSchedule }).click();
      const schedule = page.getByRole("region", { name: copy.festivalSchedule });
      await expect(page).toHaveURL(/#schedule$/);
      await expect(schedule).toBeFocused();
      await expect(schedule).toContainText("12:00");
      await expect(schedule).toContainText("12:30");
      await expect(schedule).toContainText("Example festival hall");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({path:testInfo.outputPath("festival-schedule.png"),fullPage:true});
      f.state.schedule = false;
      f.state.workspaceAvailable = false;
      await page.reload();
      await expect(schedule).toHaveCount(0);
      await expect(page.getByRole("link", { name: copy.viewSchedule })).toHaveCount(0);
      await expect(page.getByRole("link", { name: copy.studioWorkspace })).toHaveCount(0);
    } finally { await f.close(); }
  });
}
const appearances = [{surface:"studio",mode:"light"},{surface:"studio",mode:"dark"},{surface:"festival",mode:"light"},{surface:"festival",mode:"dark"}] as const;
for(const locale of ["et","en","ru"] as const)for(const width of [320,375,390,768,1280,1440,1920])for(const {surface,mode} of appearances) {
  test(`${surface} ${locale} readable without JavaScript at ${width}px in ${mode}`,async({page},testInfo)=>{
    const f=await start();try {
      await page.emulateMedia({colorScheme:mode});
      await page.setViewportSize({width,height:width===1280?800:width===1920?1080:900});const response=await page.goto(`${f.origins[surface]}/${locale}`);expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang",locale);await expect(page.locator("h1")).toBeVisible();
      expect(await page.locator("script").count()).toBe(0);
      const contrasts=await page.evaluate(()=>{
        const context=document.createElement("canvas").getContext("2d");if(!context)throw new Error("Missing colour conversion");
        const luminance=(colour:string)=>{context.fillStyle=colour;context.fillRect(0,0,1,1);const rgb=context.getImageData(0,0,1,1).data;const channel=(n:number)=>{const c=n/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;};return .2126*channel(rgb[0]!)+.7152*channel(rgb[1]!)+.0722*channel(rgb[2]!);};
        const ratio=(a:string,b:string)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
        const style=getComputedStyle(document.body);const background=style.backgroundColor;const token=(name:string)=>style.getPropertyValue(name).trim();
        const opening=document.querySelector(".studio-opening, .festival-edition-opening");
        const preview=document.querySelector(".studio-timetable-preview");
        const openingBackground=opening?getComputedStyle(opening).backgroundColor:background;
        const previewBackground=preview&&getComputedStyle(preview).backgroundColor!=="rgba(0, 0, 0, 0)"?getComputedStyle(preview).backgroundColor:openingBackground;
        return {body:ratio(style.color,background),link:ratio(getComputedStyle(document.querySelector(".masthead>a")!).color,background),muted:ratio(token("--color-muted"),background),primary:ratio(token("--color-accent-ink"),token("--color-accent")),focus:ratio(token("--color-focus"),background),boundary:ratio(token("--color-control"),background),
          preview:ratio(getComputedStyle(preview??opening??document.body).getPropertyValue("--color-accent").trim(),previewBackground),
          previewMuted:ratio(getComputedStyle(preview??opening??document.body).getPropertyValue("--color-muted").trim(),previewBackground),
          openingFocus:ratio(opening?getComputedStyle(opening).getPropertyValue("--color-focus").trim():token("--color-focus"),openingBackground)};
      });
      for(const key of ["body","link","muted","primary","preview","previewMuted"] as const)expect(contrasts[key],key).toBeGreaterThanOrEqual(4.5);
      for(const key of ["focus","boundary","openingFocus"] as const)expect(contrasts[key],key).toBeGreaterThanOrEqual(3);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      if([320,375,768,1440,1920].includes(width))await page.screenshot({path:testInfo.outputPath(`${surface}-${locale}-${width}-home.png`),fullPage:true});
      if([1280,1440,1920].includes(width))await page.screenshot({path:testInfo.outputPath(`${surface}-${locale}-${width}-fold.png`)});
      await page.keyboard.press("Tab");await expect(page.locator(".skip")).toBeFocused();await page.keyboard.press("Enter");await expect(page.locator("main")).toBeFocused();
      const copy=publicCopy[locale];
      if(surface==="studio") {
        await expect(page.locator(".studio-art")).toHaveJSProperty("naturalWidth",1536);
        expect(await page.evaluate(async()=> (await document.fonts.load("600 32px Oswald")).length)).toBeGreaterThan(0);
        await expect(page.locator("html")).toHaveCSS("color-scheme",mode);
        const navLines=await page.locator(".section-nav a").evaluateAll(anchors=>anchors.map(anchor=>{
          const text=document.createRange();text.selectNodeContents(anchor);return text.getClientRects().length;
        }));
        expect(navLines).toEqual([1,1,1,1]);
        const primary=page.locator("main .primary");
        await expect(primary).toHaveCount(1);await expect(primary).toHaveText(copy.findClass);await expect(primary).toBeInViewport({ratio:1});await primary.click();
        await expect(page.getByRole("heading",{name:copy.classes,exact:true})).toBeVisible();
        await expect(page.getByRole("link",{name:"Example teacher",exact:true})).toHaveAttribute("href",`/${locale}/teachers#${ids.teacher}`);
        await page.getByRole("link",{name:copy.classTimes,exact:true}).click();
        const slot=page.locator(".schedule li:target");
        await expect(slot).toHaveAttribute("id",`class-${ids.class}`);
        await expect(slot).toContainText("17:00–18:00");await expect(slot).toContainText("Europe/Tallinn");await expect(slot).toContainText("Example hall");
        await expect(page.locator("main").getByRole("link",{name:copy.join,exact:true})).toHaveAttribute("href",`/${locale}/join`);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
        if([320,768,1440,1920].includes(width))await page.screenshot({path:testInfo.outputPath(`studio-${locale}-${width}-timetable.png`),fullPage:true});
        await slot.getByRole("link").click();await expect(page.locator("article:target")).toContainText("Example teacher");
        const alternate=locale==="ru"?"et":"ru";
        await page.locator(`.languages a[lang=${alternate}]`).click();
        expect(new URL(page.url()).pathname).toBe(`/${alternate}/classes`);
        await page.locator(".section-nav").getByRole("link",{name:publicCopy[alternate].joinNav,exact:true}).click();
        await expect(page.locator('a[href^="mailto:"]')).toHaveAttribute("href","mailto:public%40example.invalid");
        await expect(page.locator('a[href^="tel:"]')).toHaveAttribute("href","tel:+3725551234");
      } else {
        await expect(page.locator("html")).toHaveCSS("color-scheme",mode);
        await expect(page.locator(".edition-list, .festival-families")).toHaveCount(0);
        await expect(page.locator('link[rel=canonical]')).toHaveAttribute("href",f.origins.festival+`/${locale}`);
        await expect(page.locator(".festival-facts")).toContainText("Example festival venue");
        await expect(page.locator(".opening-artwork")).toHaveCount(0);
        await expect(page.locator(".festival-edition-opening")).toContainText(copy.registrationUnavailable);
        const overview=page.locator(".section-nav [aria-current=page]");
        await expect(overview).toHaveText(copy.overview);
        await expect(overview).toHaveAttribute("href",`/${locale}`);
        const navLines=await page.locator(".section-nav a").evaluateAll(anchors=>anchors.map(anchor=>{
          const text=document.createRange();text.selectNodeContents(anchor);return text.getClientRects().length;
        }));
        expect(navLines).toEqual([1,1,1,1,1,1]);
        if([320,375,1440,1920].includes(width))await page.screenshot({path:testInfo.outputPath(`festival-${locale}-${width}-edition.png`),fullPage:true});
        await page.locator("main .primary").click();await expect(page.locator("main .festival-rule")).toBeVisible();
        await page.locator(".section-nav").getByRole("link",{name:copy.judges,exact:true}).click();await expect(page.locator(".profile")).toBeVisible();
        await page.locator(".section-nav").getByRole("link",{name:copy.rules,exact:true}).click();
        await page.locator(".languages a[lang=ru]").click();expect(new URL(page.url()).pathname).toBe("/ru/festivals/dance-express/2026/rules");
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      if([320,768,1440,1920].includes(width))await page.screenshot({path:testInfo.outputPath(`${surface}-${locale}-${width}.png`),fullPage:true});
    } finally {await f.close();}
  });
}
test("source fallback, mixed metadata and authored locale links stay explicit",async({page})=>{
  const f=await start();try {
    f.state.fallback=true;await page.goto(f.origins.studio+"/ru/about");
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute("href",f.origins.studio+"/et/about");
    await expect(page.locator('link[rel=alternate]')).toHaveCount(1);await expect(page.locator('main .prose[lang=et]')).toHaveCount(2);
    await expect(page.locator("main")).toContainText(publicCopy.ru.fallback);
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content","et_EE");
  } finally {await f.close();}
});
test("all studio sections, contact/social and cross-site links work without a shell",async({page})=>{
  const f=await start();try {
    for(const section of ["about","teachers","classes","timetable","join","contact","media"]) {
      const response=await page.goto(`${f.origins.studio}/en/${section}`);expect(response?.status()).toBe(200);await expect(page.locator("h1")).toBeVisible();
    }
    await page.goto(f.origins.studio+"/en/contact");await expect(page.locator('a[href^="mailto:"]')).toHaveAttribute("href","mailto:public%40example.invalid");
    await expect(page.locator('a[href^="tel:"]')).toHaveAttribute("href","tel:+3725551234");
    await expect(page.locator('a[href="https://example.invalid/social"]')).toBeVisible();
    await page.getByRole("link",{name:publicCopy.en.festivalsSite,exact:true}).click();expect(page.url()).toBe(f.origins.festival+"/en");
    f.state.sparseStudio=true;
    await page.goto(f.origins.studio+"/en");
    await expect(page.locator("main .primary")).toHaveAttribute("href","/en/join");
    await expect(page.locator(".studio-timetable-preview, .studio-opening-photo")).toHaveCount(0);
    for(const [section,message] of [["classes","noClasses"],["timetable","noTimetable"],["media","noPhotos"]] as const){
      await page.goto(`${f.origins.studio}/en/${section}`);
      await expect(page.locator("main")).toContainText(publicCopy.en[message]);
    }
  } finally {await f.close();}
});
test("policy changes remove registration/rules on reload and retain contact and results",async({page})=>{
  const f=await start();try {
    f.state.external=true;const base=f.origins.festival+"/en/festivals/dance-express/2026";
    const homepage=f.origins.festival+"/en";
    await page.goto(homepage);
    await page.locator("main .primary").click();
    await expect(page).toHaveURL(base+"/registration");
    await expect(page.getByRole("link",{name:publicCopy.en.externalAction})).toBeVisible();await expect(page.locator("address")).toContainText("public@example.invalid");
    await page.locator(".section-nav").getByRole("link",{name:publicCopy.en.overview,exact:true}).click();
    await expect(page).toHaveURL(base);
    await page.goto(homepage);
    f.state.policyChanged=true;await page.reload();
    await expect(page.locator("main .primary")).toHaveAttribute("href","/en/festivals/dance-express/2026/contact");
    await expect(page.getByRole("note")).toContainText(publicCopy.en.policy);
    await page.goto(base+"/registration");
    await expect(page.getByRole("link",{name:publicCopy.en.externalAction})).toHaveCount(0);await expect(page.getByRole("note")).toContainText(publicCopy.en.policy);
    await page.goto(base+"/rules");await expect(page.locator(".festival-rule")).toHaveCount(0);await expect(page.getByRole("note")).toContainText(publicCopy.en.policy);
    await expect(page.locator("main").getByRole("link",{name:publicCopy.en.contactOrganizer})).toHaveAttribute("href","/en/festivals/dance-express/2026/contact");
    await page.goto(base+"/results");await expect(page.locator('a[href="https://example.invalid/results.pdf"]')).toBeVisible();await expect(page.locator("main")).toContainText(publicCopy.en.resultLanguage);
  } finally {await f.close();}
});
test("artwork, actual handoff and a retired link keep their edition context",async({page},info)=>{
  const f=await start();try {
    f.state.artwork=true;f.state.external=true;f.state.brand="brick";
    await page.setViewportSize({width:320,height:900});await page.emulateMedia({colorScheme:"dark"});
    const root=f.origins.festival+"/ru/festivals/dance-express/2026";
    await page.goto(root);
    const artwork=page.locator(".opening-artwork img");
    await expect(artwork).toHaveAttribute("alt","Dance Express 2026");
    expect(await artwork.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
    const registration=page.locator(".festival-edition-opening .primary");
    await expect(registration).toBeInViewport({ratio:1});
    await expect(page.locator(".festival-facts")).toContainText("Europe/Tallinn");
    const navigation=await page.locator(".festival-edition-nav").boundingBox();
    const poster=await artwork.boundingBox();
    expect(navigation&&poster&&navigation.y+navigation.height<=poster.y).toBe(true);
    await page.screenshot({path:info.outputPath("festival-artwork-night.png"),fullPage:true});
    await registration.click();
    const approved=page.getByRole("link",{name:publicCopy.ru.externalAction,exact:true});
    await expect(approved).toHaveAttribute("href","https://example.invalid/current-registration");
    await expect(page.getByRole("link",{name:"public@example.invalid"})).toBeVisible();
    await page.route("https://example.invalid/current-registration",request=>request.fulfill({contentType:"text/plain",body:"Synthetic registration destination"}));
    await approved.click();
    await expect(page).toHaveURL("https://example.invalid/current-registration");
    f.state.external=false;
    await page.goto(root+"/registration");
    await expect(approved).toHaveCount(0);
    await expect(page.getByText(publicCopy.ru.registrationUnavailable,{exact:true})).toBeVisible();
    await expect(page.getByRole("link",{name:"public@example.invalid"})).toBeVisible();
  } finally {await f.close();}
});
test("archive-only discovery leads to reviewed documents with edition and language attribution",async({page})=>{
  const f=await start();try {
    f.state.archivedOnly=true;
    await page.goto(f.origins.festival+"/en/festivals/dance-express");
    await expect(page.getByRole("heading",{name:publicCopy.en.upcoming,exact:true})).toHaveCount(0);
    await page.getByRole("link",{name:"Dance Express 2025",exact:true}).click();
    await page.locator("main .primary").click();
    await expect(page.getByRole("heading",{name:publicCopy.en.resultsArchive,exact:true})).toBeVisible();
    await expect(page.locator(".festival-result-details")).toContainText("Dance Express 2025");
    await expect(page.locator(".festival-result-details dd[lang=et]")).toHaveText("Eesti");
    await expect(page.locator('a[href="https://example.invalid/results.pdf"]')).toBeVisible();
  } finally {await f.close();}
});
test("Dance Express between editions retains published contact and localized navigation",async({page},info)=>{
  const f=await start();try {
    f.state.homepage="portal";
    await page.setViewportSize({width:320,height:900});
    await page.emulateMedia({colorScheme:"dark"});
    await page.goto(f.origins.festival+"/en");
    await expect(page.getByRole("heading",{level:1})).toHaveText("Dance Express");
    await expect(page.locator('main a[href="mailto:public%40example.invalid"]')).toBeVisible();
    await expect(page.locator(".edition-list, .festival-edition-opening")).toHaveCount(0);
    await page.screenshot({path:info.outputPath("dance-express-between-editions.png"),fullPage:true});
    await page.locator(".languages a[lang=ru]").click();
    await expect(page).toHaveURL(f.origins.festival+"/ru");
    f.state.homepage="empty";
    f.state.workspaceAvailable=true;
    await page.reload();
    const workspace=page.getByRole("link",{name:publicCopy.ru.studioWorkspace});
    await expect(workspace).toBeVisible();
    expect(await workspace.evaluate(link=>{
      const style=getComputedStyle(link);
      return style.color!==style.backgroundColor;
    })).toBe(true);
    await expect(page.locator("main")).toContainText(publicCopy.ru.betweenEditions);
    await expect(page.locator("main")).toContainText(publicCopy.ru.danceFestival);
    await expect.poll(()=>page.locator(".express-art").evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await expect(page.locator("address")).toHaveCount(0);
  } finally {await f.close();}
});
test("localized unpublished and failed reads have navigation and a real retry",async({page})=>{
  const f=await start();try {
    for(const locale of ["et","en","ru"] as const) {
      f.state.missing=true;expect((await page.goto(`${f.origins.studio}/${locale}/teachers`))?.status()).toBe(404);await expect(page.locator("h1")).toHaveText(publicCopy[locale].missing);
      f.state.missing=false;f.state.failed=true;await page.reload();await expect(page.locator("h1")).toHaveText(publicCopy[locale].unavailable);
      f.state.failed=false;await page.getByRole("link",{name:publicCopy[locale].retry,exact:true}).click();await expect(page.locator("h1")).toHaveText(publicCopy[locale].teachers);
    }
  } finally {await f.close();}
});
