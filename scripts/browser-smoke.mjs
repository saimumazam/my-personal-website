import { mkdirSync } from "node:fs";
// End-to-end smoke tests for the published static pages, run against a local HTTP server.
// No messages are sent: WhatsApp navigation is intercepted before leaving the test browser.
import { chromium } from "playwright";
import { strict as assert } from "node:assert";
const base = "http://127.0.0.1:8765/";
const browser = await chromium.launch({headless:true,args:["--no-sandbox"]});
const errors=[];
mkdirSync("test-artifacts",{recursive:true});
async function newPage(width=390,height=844){
 const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600});
 const page=await context.newPage();
 page.on("pageerror",e=>errors.push(e.message));
 return {page,context};
}
try {
 for(const width of [360,390,768,1280]){
  const {page,context}=await newPage(width,width===390?844:800);
  await page.goto(base,{waitUntil:"domcontentloaded"});
  await assert.equal(await page.locator("main").count(),1);
  await assert.equal(await page.locator(".premium-reference-hero").count(),1);
  await assert.equal(await page.locator(".premium-core-services").count(),1);
  await assert.equal(await page.locator(".premium-reference-quick").count(),1);
  await assert.equal(await page.locator("#contact").count(),1);
  await page.locator(".premium-reference-hero").waitFor({state:"visible"});
  const layout=await page.evaluate(()=>{
    const nav=document.querySelector(".premium-reference-nav"),hero=document.querySelector(".premium-reference-hero");
    const n=nav.getBoundingClientRect(),h=hero.getBoundingClientRect(),style=getComputedStyle(hero);
    return {navVisible:getComputedStyle(nav).display!=="none"&&n.height>2,navHeight:n.height,heroHeight:h.height,heroDisplay:style.display,heroImage:style.backgroundImage,heroTop:h.top,scrollY:scrollY};
  });
  assert.ok(layout.heroHeight>=350,"Homepage hero must be substantial at "+width+"px: "+JSON.stringify(layout));
  const viewportLayout=await page.evaluate(()=>{
    const header=document.querySelector(".site-header").getBoundingClientRect();
    const hero=document.querySelector(".premium-reference-hero").getBoundingClientRect();
    const heading=document.querySelector("#home-title").getBoundingClientRect();
    return {headerHeight:header.height,heroTop:hero.top,headingTop:heading.top,headingVisible:getComputedStyle(document.querySelector("#home-title")).visibility==="visible"};
  });
  if(width<=900){
    assert.ok(viewportLayout.headerHeight<180,"Mobile header consumes too much vertical space: "+JSON.stringify(viewportLayout));
    assert.ok(viewportLayout.heroTop<190,"Mobile hero must start directly after compact header: "+JSON.stringify(viewportLayout));
  }
  assert.ok(viewportLayout.headingVisible&&viewportLayout.headingTop>=0,"Hero heading must be visible: "+JSON.stringify(viewportLayout));
  assert.ok(/laboratory-hero\.svg|\.webp/.test(layout.heroImage),"Hero must have laboratory artwork fallback at "+width+"px");
  assert.equal(layout.navVisible,true,"Unified navigation must remain visible at "+width+"px");
  await page.screenshot({path:`test-artifacts/homepage-${width}.png`,fullPage:true});
  await page.locator(".menu-toggle").click();
  assert.equal(await page.locator(".menu-toggle").getAttribute("aria-expanded"),"true");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".menu-toggle").getAttribute("aria-expanded"),"false");
  if(width<=800){
    await page.locator("#premiumSiteSearch button").click();
    assert.equal(await page.locator("#premiumSiteSearch").evaluate(el=>el.classList.contains("search-open")),true);
  }
  await page.locator("#premiumSearchInput").fill("booking");
  await page.locator("#premiumSearchInput").press("Enter");
  await page.waitForURL("**/service-hub.html#booking");
  await context.close();
 }
 const {page,context}=await newPage();
 await page.goto(base+"service-hub.html",{waitUntil:"domcontentloaded"});
 assert.equal(await page.locator("#homeBookingForm").count(),1);
 assert.equal(await page.locator("#feedbackForm").count(),1);
 assert.equal(await page.locator("#collectionDate").getAttribute("min")!==null,true);
 const outgoing=[];
 await page.route("https://wa.me/**",async route=>{outgoing.push(route.request().url());await route.abort();});
 // Invalid forms must not navigate or open a WhatsApp draft.
 await page.locator("#homeBookingForm button[type=submit]").click();
 assert.equal(outgoing.length,0,"Empty booking must not navigate");
 await page.locator("#patientName").fill("Test Patient");
 await page.locator("#patientPhone").fill("1234567890");
 await page.locator("#patientAddress").fill("Test address for automated verification only");
 await page.locator("#collectionDate").fill(await page.locator("#collectionDate").getAttribute("min"));
 await page.locator("#homeBookingForm button[type=submit]").click();
 await page.waitForTimeout(500);
 assert.equal(outgoing.length,1,"Booking should open exactly one WhatsApp draft");
 assert.match(decodeURIComponent(outgoing[0]),/Test Patient/);
 await page.goto(base+"service-hub.html",{waitUntil:"domcontentloaded"});
 await page.locator("#reviewName").fill("Test Reviewer");
 await page.locator("#reviewRating").selectOption("5 Stars");
 await page.locator("#reviewMessage").fill("short");
 await page.locator("#feedbackForm button[type=submit]").click();
 assert.equal(outgoing.length,1,"Short feedback must not navigate");
 await page.locator("#reviewMessage").fill("Helpful service and professional communication.");
 await page.locator("#feedbackForm button[type=submit]").click();
 await page.waitForTimeout(500);
 assert.equal(outgoing.length,2,"Feedback should open exactly one WhatsApp draft");
 assert.match(decodeURIComponent(outgoing[1]),/Test Reviewer/);
 await context.close();
 const pages=["index.html","about.html","healthcare.html","laboratory.html","pathology-tests.html","service-hub.html","projects.html","experience.html","professional-skills.html","highlights.html","service-areas.html"];
 for(const width of [360,390,768,1280]){
   const {page:check,context:checkContext}=await newPage(width,800);
   for(const path of pages){
     await check.goto(base+path,{waitUntil:"domcontentloaded"});
     assert.equal(await check.locator("main").count(),1,path+": missing main");
     assert.equal(await check.locator("footer").count(),1,path+": missing footer");
     assert.equal(await check.locator('a[href="#main-content"]').count(),1,path+": missing skip link");
     assert.equal(await check.locator("h1").count(),1,path+": expected one page heading");
     assert.equal(await check.locator(".site-header.unified-header .header-booking").count(),1,path+": missing shared booking");
     await check.screenshot({path:`test-artifacts/${path.replace(".html","")}-${width}-review.png`,fullPage:true});
     const overflow=await check.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
     assert.ok(overflow<=2,path+" at "+width+"px: horizontal page overflow "+overflow+"px");
   }
   await checkContext.close();
 }
 const {page:notFound,context:notFoundContext}=await newPage();
 await notFound.goto(base+"404.html",{waitUntil:"domcontentloaded"});
 assert.equal(await notFound.locator('a[href="./"]').count(),1);
 await notFoundContext.close();
 assert.deepEqual(errors,[],"Unexpected browser JavaScript errors");
 console.log("Browser smoke tests passed: 11 pages at 360/390/768/1280 widths, 404, navigation, search, booking, feedback.");
} finally {await browser.close();}
