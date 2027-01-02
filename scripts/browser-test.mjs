// Isolated browser regression: no production network, analytics, or real enquiries.
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {chromium,firefox,webkit} from "playwright";
import {mkdir} from "node:fs/promises";
import {createRequire} from "node:module";
const productionOrigin=createRequire(import.meta.url)("../config/site.json").origin;
const engine=process.env.BROWSER_ENGINE||"chromium",browserType={chromium,firefox,webkit}[engine];
if(!browserType)throw Error("Unsupported browser engine: "+engine);
import AxeBuilder from "@axe-core/playwright";
const dist=resolve("dist"),types={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".json":"application/json",".xml":"application/xml",".svg":"image/svg+xml",".jpeg":"image/jpeg",".webp":"image/webp",".png":"image/png",".ico":"image/x-icon",".ttf":"font/ttf",".mp4":"video/mp4"};
const server=createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,"http://127.0.0.1");
  if(u.pathname==="/api/contact"){res.writeHead(503,{"Content-Type":"application/json"});res.end('{"ready":false}');return;}
  if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);res.end();return;}
  let file=resolve(dist,"."+decodeURIComponent(u.pathname));
  if(file!==dist&&!file.startsWith(dist+sep))throw Error("outside dist");
  if((await stat(file)).isDirectory())file=resolve(file,"index.html");
  const data=await readFile(file),type=types[extname(file)]||"application/octet-stream";
  if(type==="video/mp4"){const headers={"Content-Type":type,"Accept-Ranges":"bytes"};const range=req.headers.range;if(range){const match=/^bytes=(\d*)-(\d*)$/.exec(range);let start=0,end=data.length-1;if(match&&(match[1]||match[2])){if(!match[1])start=Math.max(0,data.length-Number(match[2]));else{start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]));}}else start=data.length;if(start>=data.length||start>end){res.writeHead(416,{...headers,"Content-Range":"bytes */"+data.length});res.end();return;}res.writeHead(206,{...headers,"Content-Range":`bytes ${start}-${end}/${data.length}`,"Content-Length":end-start+1});res.end(req.method==="HEAD"?undefined:data.subarray(start,end+1));return;}res.writeHead(200,{...headers,"Content-Length":data.length});res.end(req.method==="HEAD"?undefined:data);return;}
  res.writeHead(200,{"Content-Type":type});res.end(req.method==="HEAD"?undefined:data);
 }catch{res.writeHead(404);res.end("Not found");}
});
await new Promise((ok,bad)=>{server.once("error",bad);server.listen(0,"127.0.0.1",ok);});
const origin="http://127.0.0.1:"+server.address().port,key="portfolio-analytics-consent-v2";
const widths=[320,375,390,768,1024,1440,1920],routes=["/","/projects/","/projects/stockzero/","/projects/cohabi-crm/","/projects/playwright-mcp/","/projects/seo-keyword-research-mcp/","/projects/stemcut-stereo/","/services/","/services/ai-agent-development/","/blog/","/blog/subscribe/","/blog/what-is-mcp-server/","/blog/category/ai-agents-mcp/","/blog/category/rag-llm-engineering/","/blog/category/document-engineering-privacy/","/blog/category/ai-engineering/","/about/","/research/","/contact/","/resume/","/privacy/"];
// Audit every generated sitemap destination at both accessibility widths.
// Retain the existing seven-width representative interaction suite.
const sitemap=await readFile(resolve(dist,"sitemap.xml"),"utf8");
const indexableRoutes=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>{const parsed=new URL(url);assert.equal(parsed.origin,productionOrigin);return parsed.pathname;});
assert.ok(indexableRoutes.length>0,"Sitemap must contain indexable pages");
assert.equal(new Set(indexableRoutes).size,indexableRoutes.length,"Duplicate sitemap routes");
const allAuditRoutes=[...new Set([...routes,...indexableRoutes,"/404.html"])];
let browser;
try{
 assert.ok(!indexableRoutes.includes("/projects/crm-automation/"),"Withdrawn project must not be indexable");
 assert.equal((await fetch(origin+"/projects/crm-automation/",{redirect:"manual"})).status,404,"Withdrawn project must be a real 404");
 browser=await browserType.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{})});
 // Temporary New Year homepage: exercise the rendered entry point with a
 // deliberately different browser timezone and explicit IST boundary instants.
 for(const [width,reducedMotion] of [[1440,"no-preference"],[390,"reduce"]]){
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion,timezoneId:"America/Los_Angeles"});
  await ctx.addInitScript(({key})=>{window.__newYearTestNow=Date.parse(sessionStorage.getItem("newYearTestInstant")||"2026-12-31T18:29:59Z");Date.now=()=>window.__newYearTestNow;localStorage.setItem(key,JSON.stringify({choice:"denied",expires:Date.now()+86400000}));},{key});
  await ctx.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  const page=await ctx.newPage();await page.goto(origin+"/",{waitUntil:"load"});
  const greeting=page.locator(".new-year-greeting"),hero=page.locator(".home-hero"),title=hero.locator("h1");
  assert.equal(await greeting.count(),0,"No greeting before Jan 1 IST");
  await page.evaluate(()=>document.fonts.ready);const baseline=await title.boundingBox();
  for(const instant of ["2026-12-31T18:30:00Z","2027-01-02T18:29:50Z"]){
   await page.evaluate(value=>sessionStorage.setItem("newYearTestInstant",value),instant);await page.reload({waitUntil:"load"});
   await page.evaluate(()=>document.fonts.ready);assert.equal(await greeting.textContent(),"Hello, 2027!");assert.deepEqual(await title.boundingBox(),baseline,"Greeting must not shift the title");
   const bounds=await greeting.boundingBox(),heroBounds=await hero.boundingBox();assert.ok(bounds.x>=heroBounds.x&&bounds.x+bounds.width<=heroBounds.x+heroBounds.width&&bounds.y>=heroBounds.y&&bounds.y+bounds.height<=(await hero.locator(".eyebrow").first().boundingBox()).y,"Greeting is constrained to reserved hero padding");
   assert.equal(await greeting.evaluate(e=>getComputedStyle(e).pointerEvents),"none");
   if(reducedMotion==="reduce")assert.equal(await greeting.locator(".new-year-confetti").count(),0,"Reduced motion must be static");
   else{assert.equal(await greeting.locator(".new-year-confetti i").count(),8);await greeting.locator(".new-year-confetti").waitFor({state:"detached",timeout:3000});}
  }
  await page.evaluate(()=>{window.__newYearTestNow=Date.parse("2027-01-02T18:30:00Z");document.dispatchEvent(new Event("visibilitychange"));});assert.equal(await greeting.count(),0,"Open tab expires at Jan 3 IST");
  await page.evaluate(()=>sessionStorage.setItem("newYearTestInstant","2027-01-02T18:30:00Z"));await page.reload({waitUntil:"load"});assert.equal(await greeting.count(),0,"Jan 3 IST must no-op");
  await page.evaluate(()=>sessionStorage.setItem("newYearTestInstant","2027-01-01T00:00:00Z"));await page.goto(origin+"/projects/",{waitUntil:"load"});assert.equal(await greeting.count(),0,"Other routes must no-op");await ctx.close();
 }
 let count=0,axeCount=0;
 for(const colorScheme of ["light","dark"]){
  const ctx=await browser.newContext({viewport:{width:390,height:900},colorScheme});
  await ctx.addInitScript(({key,colorScheme})=>{localStorage.setItem(key,JSON.stringify({choice:"denied",expires:Date.now()+86400000}));localStorage.setItem("portfolio-theme",colorScheme);},{key,colorScheme});
  await ctx.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
  for(const width of widths){
   await page.setViewportSize({width,height:900});
   for(const path of ([390,1440].includes(width)?allAuditRoutes:routes)){
    const response=await page.goto(origin+path,{waitUntil:"load"});assert.equal(response.status(),200,path);
    assert.equal(await page.locator('a[href="/projects/crm-automation/"],a[href="'+productionOrigin+'/projects/crm-automation/"]').count(),0,"No withdrawn project link on "+path);
    await page.locator("#theme-toggle").waitFor({state:"visible"});
    const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,h1:document.querySelectorAll("main h1").length,theme:document.documentElement.dataset.theme}));
    assert.equal(state.overflow,false,"Horizontal overflow "+colorScheme+" "+width+" "+path);assert.equal(state.h1,1,path);assert.equal(state.theme,colorScheme);
    if(path==="/contact/"){const portrait=page.locator(".contact-portrait");assert.equal(await portrait.count(),1);await portrait.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const i=document.querySelector(".contact-portrait");return i.complete&&i.naturalWidth===760&&i.naturalHeight===711;});assert.equal(await portrait.getAttribute("src"),"/arun-contact-portrait.webp");assert.equal(await portrait.evaluate(i=>getComputedStyle(i).filter),"none");assert.equal(await portrait.evaluate(i=>getComputedStyle(i).opacity),"1");}
    if(path==="/projects/"||path==="/blog/"){
     const cards=await page.locator("main .editorial-list").first().evaluate(grid=>({columns:getComputedStyle(grid).gridTemplateColumns.split(" ").length,border:getComputedStyle(grid.querySelector(".card")).borderTopWidth,radius:parseFloat(getComputedStyle(grid.querySelector(".card")).borderTopLeftRadius)}));
     assert.equal(cards.columns,width<768?1:width<1280?2:3,"Card columns "+width+" "+path);
     assert.equal(cards.border,"1px","Card outline "+path);assert.ok(cards.radius>0,"Card radius "+path);
    }
    if(path==="/"){const menu=page.locator("#menu-toggle"),navigation=page.locator("#site-navigation");if(width<768){await menu.waitFor({state:"visible"});assert.equal(await navigation.isVisible(),false,"Compact menu initially closed");await menu.click();assert.equal(await menu.getAttribute("aria-expanded"),"true");assert.equal(await navigation.isVisible(),true);await menu.press("Escape");assert.equal(await menu.getAttribute("aria-expanded"),"false");assert.equal(await navigation.isVisible(),false);assert.equal(await page.locator(".skill-disclosure[open]").count(),0);await page.locator(".skill-disclosure summary").first().click();assert.equal(await page.locator(".skill-disclosure[open]").count(),1);await page.locator(".skill-disclosure summary").first().click();}else{assert.equal(await navigation.isVisible(),true);assert.equal(await menu.isVisible(),false);assert.ok(await page.locator(".skill-disclosure[open]").count()>0);}await page.evaluate(()=>document.fonts.ready);assert.ok(await page.evaluate(()=>[...document.fonts].some(f=>f.family==="Jost"&&f.status==="loaded")),"Local display font loaded");assert.equal(await page.locator("#work .home-flagship").count(),3,"Three selected case studies");assert.equal(await page.locator("#featured-writing .featured-reading-list li").count(),4,"Four selected articles");const portrait=page.locator(".profile-photo");if(await page.locator(".home-hero.without-portrait").count()){assert.equal(await portrait.count(),0,"Disabled portrait must not render");}else{await portrait.waitFor({state:"visible"});await page.waitForFunction(()=>{const img=document.querySelector(".profile-photo");return img.complete&&img.naturalWidth>0});assert.ok((await portrait.evaluate(img=>img.currentSrc)).includes("arun-rathore-ai-engineer"),"Portrait source missing");}}
    if([390,1440].includes(width)){
     for(const block of await page.locator("main pre").all()){
      assert.equal(await block.getAttribute("tabindex"),"0","Keyboard-accessible code block "+path);
      assert.equal(await block.getAttribute("role"),"region");
      assert.ok((await block.getAttribute("aria-label"))?.trim(),"Code block accessible name "+path);
      if(await block.evaluate(el=>el.scrollWidth>el.clientWidth+2)){
       await block.evaluate(el=>{el.scrollLeft=0});
       await block.focus();
       assert.equal(await block.evaluate(el=>document.activeElement===el),true,"Code block focus "+path);
       await block.press("ArrowRight");
       await block.evaluate(el=>new Promise((resolve,reject)=>{const start=performance.now();function check(){if(el.scrollLeft>0)return resolve();if(performance.now()-start>3000)return reject(Error("Keyboard did not scroll code block"));requestAnimationFrame(check)}check()}));
       await block.press("Tab");
       assert.equal(await block.evaluate(el=>document.activeElement===el),false,"Code block must not trap keyboard focus "+path);
      }
     }
     const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
     assert.deepEqual(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],"Accessibility "+colorScheme+" "+width+" "+path);axeCount++;
     if(path==="/"){
      const directory=page.locator("#portfolio-directory"),groups=directory.locator("details");
      assert.ok(await groups.count()>0,"Homepage directory missing");
      assert.equal(await directory.locator("details[open]").count(),0,"Directory initially compact");
      for(const group of await groups.all()){const summary=group.locator("summary"),link=group.locator("a").first();assert.equal(await link.isVisible(),false,"Collapsed directory link");await summary.press("Enter");assert.equal(await group.getAttribute("open"),"","Keyboard opens native disclosure");assert.equal(await link.isVisible(),true,"Expanded directory link");}
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1),false,"Expanded directory overflow "+colorScheme+" "+width);
      // Measure targets with each link centered, outside sticky navigation and viewport clipping.
      for(const link of await directory.locator("details[open] a").all()){
       const target=await link.evaluate(async el=>{el.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const r=el.getBoundingClientRect(),s=getComputedStyle(el),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {href:el.getAttribute("href"),width:r.width,height:r.height,display:s.display,minHeight:s.minHeight,hit:hit===el||el.contains(hit)};});
       assert.ok(target.width>=24&&target.height>=44&&target.hit,"Directory link must be full-size and reachable "+engine+" "+colorScheme+" "+width+" "+JSON.stringify(target));
      }
      // Restore a stable viewport before the whole-page audit rather than leaving a
      // partially clipped target underneath the sticky header after the geometry loop.
      await page.evaluate(async()=>{window.scrollTo({top:0,behavior:"instant"});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
      const expandedAudit=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
      assert.deepEqual(expandedAudit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),[],"Expanded directory accessibility "+colorScheme+" "+width);axeCount++;
      for(const group of await groups.all()){await group.locator("summary").press("Enter");}
      assert.equal(await directory.locator("details[open]").count(),0,"Keyboard closes directory");
     }
    }
    count++;
   }
  }
  assert.deepEqual(errors,[],"Uncaught page errors");await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:390,height:844},colorScheme:"light"}),received=[];let failNext=true;
 await ctx.route("**/*",async route=>{
  const req=route.request();if(!req.url().startsWith(origin+"/"))return route.abort();
  if(new URL(req.url()).pathname!=="/api/contact")return route.continue();
  if(req.method()==="GET")return route.fulfill({json:{ready:true}});
  received.push(req.postDataJSON());
  if(failNext){failNext=false;return route.fulfill({status:503,json:{ok:false}});}
  return route.fulfill({json:{ok:true,duplicate:false}});
 });
 const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(origin+"/projects/");
 await page.keyboard.press("Tab");assert.equal(await page.locator(".skip").evaluate(el=>el===document.activeElement),true);
 await page.keyboard.press("Tab");assert.equal(await page.locator("#analytics-consent").evaluate(el=>el.contains(document.activeElement)),true,"Consent must be reachable immediately after skip link");
 assert.equal(await page.locator("#analytics-consent").evaluate(el=>getComputedStyle(el).position),"static","Consent must not overlay content");
 await page.getByRole("button",{name:"Reject analytics"}).click();assert.equal(await page.locator("#analytics-consent").isVisible(),false);
 await page.locator("#theme-toggle").click();assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
 await page.reload();assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
 const all=await page.locator("[data-filter-grid] article[data-filter]").count();assert.ok(all>=31);for(const slug of ["nexus-behaviour-analysis","stemcut-stereo","agent-workflow-qa","polygon-quote-research"])assert.equal(await page.locator('[data-filter-grid] a[href="/projects/'+slug+'/"]').count(),0,"Research-only entry in projects "+slug);
 await page.locator("#projects-query").fill("stockzero");assert.equal(await page.locator("[data-filter-grid] article[data-filter]:visible").count(),1);
 assert.ok(page.url().includes("q=stockzero"),"Shareable filter state");await page.reload();assert.equal(await page.locator("#projects-query").inputValue(),"stockzero");assert.equal(await page.locator("[data-filter-grid] article[data-filter]:visible").count(),1);
 await page.locator("#projects-query").fill("nonexistent-project-query-999");assert.equal(await page.locator("[data-filter-empty]").isVisible(),true);
 await page.getByRole("button",{name:"Clear search"}).click();assert.equal(await page.locator("[data-filter-grid] article[data-filter]:visible").count(),all);assert.equal(new URL(page.url()).search,"","Reset removes filter query");assert.equal(await page.locator("[data-filter-controls] select").count(),0);
 const privacy=page.locator("footer [data-privacy-settings]");await privacy.click();assert.equal(await page.locator("#analytics-consent").isVisible(),true);
 await page.keyboard.press("Escape");assert.equal(await page.locator("#analytics-consent").isVisible(),false);assert.equal(await privacy.evaluate(el=>el===document.activeElement),true);
 await page.goto(origin+"/");await page.keyboard.press("Tab");assert.equal(await page.locator(".skip").evaluate(el=>el===document.activeElement),true);await page.keyboard.press("Enter");assert.equal(await page.locator("#main").evaluate(el=>el===document.activeElement),true);
 await page.goto(origin+"/blog/");
 assert.equal(await page.getByRole("navigation",{name:"Article topics"}).isVisible(),false);
 await page.getByText("Browse topics",{exact:true}).click();
 assert.equal(await page.getByRole("navigation",{name:"Article topics"}).isVisible(),true);
 assert.equal(await page.locator("#blog-featured .featured-reading-list li").count(),4,"Curated reading links");
 const archiveCount=await page.locator("[data-filter-grid] article[data-filter]:visible").count();
 const articleCount=indexableRoutes.filter(p=>/^\/blog\/(?!category\/|page\/|subscribe\/)[^/]+\/$/.test(p)).length;
 const extraTitle=await page.locator("template[data-blog-search-extra]").evaluate(el=>el.content.querySelector("h2 a")?.textContent);
 assert.ok(articleCount>=archiveCount);
 await page.locator("#blog-query").fill("real-time ai voice agent");
 assert.equal(await page.locator("#blog-featured").isVisible(),false,"Featured reading hidden while searching");
 assert.equal(await page.locator("[data-filter-grid] article[data-filter]:visible a[href=\"/blog/real-time-ai-voice-agent/\"]").count(),1);
 if(extraTitle){await page.locator("#blog-query").fill(extraTitle);assert.ok(await page.getByRole("link",{name:extraTitle,exact:true}).isVisible(),"Search finds off-page articles");assert.equal(await page.locator("nav.pager").isVisible(),false);}
 await page.locator("#blog-query").fill("nonexistent-article-query-999");assert.equal(await page.locator("[data-filter-empty]").isVisible(),true);
 await page.getByRole("button",{name:"Clear search"}).click();assert.equal(await page.locator("[data-filter-grid] article[data-filter]:visible").count(),archiveCount);assert.equal(await page.locator("#blog-featured").isVisible(),true,"Featured reading restored");if(extraTitle)assert.equal(await page.locator("nav.pager").isVisible(),true);
 await page.goto(origin+"/blog/");
 const feedRequests=[];page.on("request",r=>{if(new URL(r.url()).pathname==="/feed.xml")feedRequests.push(r.url());});
 await page.getByRole("link",{name:"Follow via RSS",exact:true}).click();await page.waitForURL(origin+"/blog/subscribe/");
 assert.equal(await page.getByRole("heading",{name:"Follow the blog"}).isVisible(),true);
 assert.deepEqual(feedRequests,[],"Opening the chooser should not fetch the raw feed");
 assert.equal(await page.locator('main a[href="/feed.xml"]').count(),0,"No raw feed navigation");
 assert.equal(await page.getByRole("link",{name:"Open in Feedly"}).getAttribute("href"),"https://feedly.com/i/subscription/feed/"+encodeURIComponent(productionOrigin+"/feed.xml"));
 await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async value=>{window.copiedFeed=value;}}}));
 await page.getByRole("button",{name:"Copy RSS link"}).click();
 assert.equal(await page.locator("[data-rss-status]").textContent(),"RSS link copied. Paste it into your reader.");
 assert.equal(await page.evaluate(()=>window.copiedFeed),productionOrigin+"/feed.xml");
 await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw Error("Clipboard blocked");}}}));
 await page.getByRole("button",{name:"Copy RSS link"}).click();
 assert.equal(await page.locator("#rss-feed-address").isVisible(),true);
 assert.equal(await page.locator("#rss-feed-address").inputValue(),productionOrigin+"/feed.xml");
 assert.equal(await page.getByRole("link",{name:"Explore more articles",exact:true}).isVisible(),true);
 await page.getByRole("link",{name:"Search articles",exact:true}).click();await page.waitForURL(origin+"/blog/#blog-query");assert.equal(await page.locator("#blog-query").evaluate(el=>el===document.activeElement),true);
 await page.goto(origin+"/research/");
 for(const slug of ["nexus-behaviour-analysis","stemcut-stereo","agent-workflow-qa","polygon-quote-research"])assert.equal(await page.locator('main a[href="/projects/'+slug+'/"]').count(),1,"Research entry missing "+slug);
 await page.getByRole("link",{name:"Case studies",exact:true}).click();assert.equal(new URL(page.url()).hash,"#case-studies");
 await page.goto(origin+"/contact/");await page.waitForFunction(()=>!document.querySelector(".contact-send").disabled);
 assert.equal(await page.locator("input[name=website]").isVisible(),false);
 await page.locator("#contact-name").fill("Test Person");await page.locator("#contact-email").fill("test@example.com");await page.locator("#contact-message").fill("Synthetic browser regression message.");
 await page.getByRole("button",{name:"Send message"}).click();await page.locator(".contact-status[data-state=error]").waitFor();assert.equal(received.length,1);
 await page.getByRole("button",{name:"Send message"}).click();await page.locator(".contact-status[data-state=success]").waitFor();assert.equal(received.length,2);assert.equal(received[0].requestId,received[1].requestId,"Retry must preserve request ID");
 assert.equal(await page.locator("#contact-name").inputValue(),"");
 assert.deepEqual(errors,[]);await ctx.close();
 const staticCtx=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:800}}),staticPage=await staticCtx.newPage();
 await staticCtx.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
 await staticPage.goto(origin+"/projects/");assert.equal(await staticPage.locator("[data-filter-grid] article[data-filter]:visible").count(),all);assert.equal(await staticPage.locator("[data-filter-controls]").isVisible(),false);
 await staticPage.goto(origin+"/contact/");assert.equal(await staticPage.getByRole("button",{name:"Send message"}).isDisabled(),true);assert.ok(await staticPage.locator('a[href^="mailto:"]').count());await staticCtx.close();
 // Production-origin consent and conversion integration, with every HTTP request intercepted.
 // No real GTM, Clarity, contact API or production website requests may leave the browser.
 let conversionChecks=0;
 for(const choice of ["granted","denied"]){
  const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"}),payloads=[];
  let gtmRequests=0,attempt=0;
  await c.addInitScript(({key,choice})=>{
   localStorage.setItem(key,JSON.stringify({choice,expires:Date.now()+86400000}));
   window.syntheticSavedEvents=0;document.addEventListener("portfolio-contact-saved",()=>window.syntheticSavedEvents++);
  },{key,choice});
  await c.route("**/*",async r=>{
   const req=r.request(),u=new URL(req.url());
   if(u.origin==="https://www.googletagmanager.com"&&u.pathname==="/gtm.js"){gtmRequests++;return r.fulfill({status:200,contentType:"application/javascript",body:"/* isolated GTM stub */"});}
   if(u.origin!==productionOrigin)return r.abort();
   if(u.pathname==="/api/contact"){
    if(req.method()==="GET")return r.fulfill({json:{ready:true}});
    if(req.method()!=="POST")return r.abort();
    payloads.push(req.postDataJSON());attempt++;
    if(attempt===1)return r.fulfill({status:503,json:{ok:false}});
    return r.fulfill({json:{ok:true,duplicate:attempt===2}});
   }
   if(req.method()!=="GET")return r.abort();
   try{let file=resolve(dist,"."+decodeURIComponent(u.pathname));if(file!==dist&&!file.startsWith(dist+sep))return r.abort();if((await stat(file)).isDirectory())file=resolve(file,"index.html");return r.fulfill({status:200,contentType:types[extname(file)]||"application/octet-stream",body:await readFile(file)});}catch{return r.fulfill({status:404,body:"Not found"});}
  });
  try{
   const p=await c.newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));
   await p.goto(productionOrigin+"/contact/?private=synthetic",{waitUntil:"load"});
   await p.waitForFunction(()=>!document.querySelector(".contact-send").disabled);
   const fill=async()=>{await p.locator("#contact-name").fill("Synthetic Person");await p.locator("#contact-email").fill("synthetic@example.test");await p.locator("#contact-message").fill("Synthetic private conversion test.");};
   // Wait for the matching POST and completed UI state, not the previous success message.
   const send=async(expectedStatus,state)=>{
    const responsePromise=p.waitForResponse(r=>r.url()===productionOrigin+"/api/contact"&&r.request().method()==="POST");
    await p.getByRole("button",{name:"Send message"}).click();
    const response=await responsePromise;assert.equal(response.status(),expectedStatus);
    await p.waitForFunction(state=>{const button=document.querySelector(".contact-send"),status=document.querySelector(".contact-status");return !button.disabled&&status.dataset.state===state;},state);
   };
   const inspect=()=>p.evaluate(()=>({saved:window.syntheticSavedEvents,events:(window.dataLayer||[]).filter(e=>e.event==="contact_submit"),layer:JSON.stringify(window.dataLayer||[])}));
   await fill();await send(503,"error");
   let state=await inspect();assert.equal(state.saved,0);assert.equal(state.events.length,0);
   await send(200,"success");
   assert.equal(payloads[0].requestId,payloads[1].requestId,"Retry must reuse ID");
   state=await inspect();assert.equal(state.saved,0,"Duplicate success must not emit save event");assert.equal(state.events.length,0);
   await fill();await send(200,"success");
   assert.equal(payloads.length,3);assert.notEqual(payloads[2].requestId,payloads[1].requestId,"New submission needs new ID");
   state=await inspect();assert.equal(state.saved,1,"Exactly one newly saved submission after completion ("+choice+")");assert.equal(state.events.length,choice==="granted"?1:0,"Consent-dependent conversion count ("+choice+")");
   if(choice==="granted"){assert.equal(gtmRequests,1);assert.equal(state.events[0].contact_method,"form");assert.equal(state.events[0].page_location,productionOrigin+"/contact/");}
   else assert.equal(gtmRequests,0);
   for(const value of ["Synthetic Person","synthetic@example.test","Synthetic private conversion test.","private=synthetic",...payloads.map(x=>x.requestId)])assert.ok(!state.layer.includes(value),"Private input must never enter dataLayer");
   assert.ok(!state.layer.includes("clarity_consent_granted"),"Contact route must not activate Clarity");
   assert.deepEqual(errs,[]);conversionChecks++;
  }finally{await c.close();}
 }
 assert.equal(conversionChecks,2);
 // Test the first-party analytics gate across origins. Every request is fulfilled locally or blocked.
 const analyticsGateCases=[
  ["production granted",productionOrigin,"granted",false,"",true],
  ["production denied",productionOrigin,"denied",false,"",false],
  ["production excluded",productionOrigin,"granted",true,"",false],
  ["production opt-out command",productionOrigin,"granted",false,"#analytics-exclude",false],
  ["Netlify preview","https://deploy-preview-1--arunrathore.netlify.app","granted",false,"",false],
  ["legacy Netlify","https://arunrathore.netlify.app","granted",false,"",false],
  ["localhost","http://localhost:8123","granted",false,"",false],
  ["loopback",origin,"granted",false,"",false],
  ["automated test","https://portfolio.example.test","granted",false,"",false]
 ];
 for(const [label,siteOrigin,choice,excluded,hash,shouldLoad] of analyticsGateCases){
  const c=await browser.newContext({serviceWorkers:"block"}),attempted=[];
  await c.addInitScript(({key,choice,excluded})=>{
   localStorage.setItem(key,JSON.stringify({choice,expires:Date.now()+86400000}));
   if(excluded)localStorage.setItem("portfolio-analytics-excluded-v1","1");
   window.confirm=()=>true;
  },{key,choice,excluded});
  await c.route("**/*",async r=>{
   const req=r.request(),url=new URL(req.url());
   // Observe the real browser's attempted loader call, then block it and all other non-site requests.
   if(url.origin!==siteOrigin){attempted.push(req.url());return r.abort();}
   if(req.method()!=="GET"||url.pathname.startsWith("/api/"))return r.abort();
   try{
    let file=resolve(dist,"."+decodeURIComponent(url.pathname));
    if(file!==dist&&!file.startsWith(dist+sep))return r.abort();
    if((await stat(file)).isDirectory())file=resolve(file,"index.html");
    return r.fulfill({status:200,contentType:types[extname(file)]||"application/octet-stream",body:await readFile(file)});
   }catch{return r.fulfill({status:404,body:"Not found"});}
  });
  try{
   const p=await c.newPage(),errors=[];p.on("pageerror",err=>errors.push(err.message));
   const response=await p.goto(siteOrigin+"/"+hash,{waitUntil:"load"});assert.equal(response.status(),200,label);
   const state=await p.evaluate(()=>({configured:document.body.dataset.siteOrigin,events:(window.dataLayer||[]).map(x=>x.event),excluded:localStorage.getItem("portfolio-analytics-excluded-v1"),hash:location.hash}));
   assert.equal(state.configured,productionOrigin,label+" must run the unmodified build");
   assert.equal(state.events.includes("analytics_consent_granted"),shouldLoad,label);
   assert.equal(state.events.includes("clarity_consent_granted"),shouldLoad,label);
   const googleOrClarity=attempted.filter(raw=>{const hostname=new URL(raw).hostname;return ["googletagmanager.com","google-analytics.com","analytics.google.com","clarity.ms"].some(domain=>hostname===domain||hostname.endsWith("."+domain));});
   assert.deepEqual(googleOrClarity,shouldLoad?["https://www.googletagmanager.com/gtm.js?id=GTM-M6NPMK34"]:[],label);
   if(hash){assert.equal(state.excluded,"1",label);assert.equal(state.hash,"",label);}
   assert.deepEqual(errors,[],label);
   console.log("Analytics network gate:",label,googleOrClarity.length?"one GTM loader attempt (blocked)":"zero analytics requests");
  }finally{await c.close();}
 }
 // Verify source-linked visual assets at mobile and desktop widths.
 const evidenceCtx=await browser.newContext({viewport:{width:390,height:900}});
 await evidenceCtx.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
 const evidencePage=await evidenceCtx.newPage();
 for(const width of [390,1440]){
  await evidencePage.setViewportSize({width,height:900});
  for(const slug of ["pdf-proof","stockzero","unified-ai-system"]){
   await evidencePage.goto(origin+"/projects/"+slug+"/");const img=evidencePage.locator(".project-evidence-visual img");
   await img.scrollIntoViewIfNeeded();await evidencePage.waitForFunction(()=>{const el=document.querySelector(".project-evidence-visual img");return el.complete&&el.naturalWidth>0});
   assert.ok(await img.getAttribute("alt"));assert.ok(await img.evaluate(el=>el.getBoundingClientRect().width<=document.documentElement.clientWidth));
   const caption=evidencePage.locator(".project-evidence-visual figcaption");
   const source=createRequire(import.meta.url)("../content/evidence-visuals.json")[slug];
   assert.equal(await caption.count(),1);
   assert.ok(await caption.textContent().then(text=>text.includes(source.sourceLabel)));
   if(source.privateRepository===true){
    assert.ok(await caption.textContent().then(text=>text.includes(source.sourceLabel+" (private repository)")));
    assert.equal(await caption.locator("a").count(),0,"Private evidence must remain a visible citation, not an inaccessible link");
   }else{
    assert.equal(await caption.locator("a").getAttribute("href"),source.source,"Public evidence must retain its exact link");
   }
  }
 }
 for(const width of [320,390,768,1440]){await evidencePage.setViewportSize({width,height:900});for(const slug of ["ai-cv-ranking","voice-ai-agents","multi-agent-learning","supergpt","eyewear-classification"]){await evidencePage.goto(origin+"/projects/"+slug+"/");const diagram=evidencePage.locator(".architecture-map"),table=evidencePage.locator("#flagship-example .evidence-table-wrap");assert.equal(await diagram.count(),1);assert.ok(await diagram.locator("li").count()>=3);assert.equal(await table.count(),1);assert.ok(await diagram.evaluate(el=>el.getBoundingClientRect().right<=document.documentElement.clientWidth+1));assert.ok(await table.evaluate(el=>el.getBoundingClientRect().right<=document.documentElement.clientWidth+1));assert.ok(await evidencePage.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"Flagship page overflows at "+width+" "+slug);}}
 for(const width of [320,390,768,1440]){await evidencePage.setViewportSize({width,height:900});await evidencePage.goto(origin+"/projects/stemcut-stereo/",{waitUntil:"load"});const illustration=evidencePage.locator(".project-concept-visual img");assert.equal(await illustration.count(),1);await illustration.scrollIntoViewIfNeeded();await evidencePage.waitForFunction(()=>{const el=document.querySelector(".project-concept-visual img");return el.complete&&el.naturalWidth===800&&el.naturalHeight===450;});assert.ok(await illustration.getAttribute("alt"));assert.ok(await illustration.evaluate(el=>el.getBoundingClientRect().right<=document.documentElement.clientWidth+1));assert.ok(await evidencePage.locator(".project-concept-visual figcaption").textContent().then(s=>s.includes("not model output")));}
 for(const width of [320,390,768,1440]){
  await evidencePage.setViewportSize({width,height:900});
  await evidencePage.goto(origin+"/projects/stemcut-stereo/");
  const video=evidencePage.locator(".project-concept-video video");
  assert.equal(await video.count(),1);
  const state=await video.evaluate(el=>({controls:el.hasAttribute("controls")&&el.controls,inline:el.hasAttribute("playsinline"),autoplay:el.autoplay||el.hasAttribute("autoplay"),preload:el.getAttribute("preload"),left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right,clientWidth:document.documentElement.clientWidth,width:el.getBoundingClientRect().width}));
  assert.equal(state.controls,true,engine+" video controls");
  // Firefox may not expose the playsInline IDL property; test the actual standard HTML attribute.
  assert.equal(state.inline,true,engine+" playsinline attribute");
  assert.equal(state.autoplay,false,engine+" no autoplay");
  assert.equal(state.preload,"none",engine+" preload policy");
  assert.ok(state.width>0&&state.left>=-1&&state.right<=state.clientWidth+1,engine+" video layout at "+width+": "+JSON.stringify(state));
  assert.equal(await video.locator("source").getAttribute("src"),"/videos/stemcut-stereo.mp4");
  assert.equal(await evidencePage.locator('a[href*="share.gemini.google"]').count(),0);
 }
 const range=await evidencePage.request.get(origin+"/videos/stemcut-stereo.mp4",{headers:{Range:"bytes=0-15"}});assert.equal(range.status(),206);assert.match(range.headers()["content-type"],/video\/mp4/);assert.equal((await range.body()).toString("ascii",4,8),"ftyp");
 const video=evidencePage.locator(".project-concept-video video");
 const supported=await video.evaluate(el=>el.canPlayType('video/mp4; codecs="avc1.42E01E"')!=="");
 if(supported){
  await evidencePage.bringToFront();
  // WebKit can suspend off-screen media. Exercise playback in view, via trusted user activation.
  await video.evaluate(el=>{el.scrollIntoView({block:"center"});el.muted=true;el.load();});
  const mediaState=()=>video.evaluate(el=>({readyState:el.readyState,networkState:el.networkState,paused:el.paused,ended:el.ended,currentTime:el.currentTime,duration:el.duration,videoWidth:el.videoWidth,videoHeight:el.videoHeight,visibility:document.visibilityState,mediaError:el.error?{code:el.error.code,message:el.error.message}:null,rect:{top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom},viewport:innerHeight,activation:el.dataset.testPlayback}));
  try{
   await evidencePage.waitForFunction(()=>{const el=document.querySelector(".project-concept-video video");return el.readyState>=1&&Number.isFinite(el.duration)&&el.duration>0&&el.videoWidth>0;},{},{timeout:30000,polling:100});
   await video.evaluate(el=>{
    const trigger=document.createElement("button");trigger.type="button";trigger.id="test-start-video";trigger.textContent="Start playback test";
    trigger.addEventListener("click",()=>{el.dataset.testPlayback="requested";el.play().then(()=>{el.dataset.testPlayback="playing";}).catch(error=>{el.dataset.testPlayback="error:"+error.name+":"+error.message;});},{once:true});
    el.before(trigger);
   });
   await evidencePage.locator("#test-start-video").click();
   await evidencePage.waitForFunction(()=>{const el=document.querySelector(".project-concept-video video");return el.dataset.testPlayback==="playing"||el.dataset.testPlayback?.startsWith("error:");},{},{timeout:15000,polling:100});
   assert.equal(await video.getAttribute("data-test-playback"),"playing",engine+" play() must resolve after user activation");
   await evidencePage.waitForFunction(()=>{const el=document.querySelector(".project-concept-video video");return el.currentTime>0.1&&!el.error;},{},{timeout:20000,polling:100});
   await video.evaluate(el=>{el.pause();document.getElementById("test-start-video")?.remove();});
   assert.equal(await video.evaluate(el=>el.paused),true,engine+" playback pause");
   console.log("Native MP4 playback verified in "+engine+" "+JSON.stringify(await mediaState()));
  }catch(error){console.error("Video playback diagnostic "+engine+": "+JSON.stringify(await mediaState()));throw error;}
 }else console.log("MP4 H.264 decoding unavailable in "+engine+" test runtime; markup and byte-range verified.");
 // Exercise optional article calculators on the existing mobile layout, without production calls.
 for(const [slug,id,expected,field,value,next] of [["evaluate-rag-before-changing-models","rag-retrieval","Recall: 50.0%; precision: 33.3%.","matches","2","Recall: 100.0%; precision: 66.7%."],["real-time-ai-voice-agent","voice-latency","Sequential estimate: 1.100 seconds.","model","950","Sequential estimate: 1.600 seconds."],["inventory-forecasting-stockouts","reorder-point","Illustrative reorder point: 170 units.","lead","10","Illustrative reorder point: 230 units."]]){
  await evidencePage.setViewportSize({width:390,height:900});await evidencePage.goto(origin+"/blog/"+slug+"/");const box=evidencePage.locator('[data-article-utility="'+id+'"]');await box.locator("..").locator("summary").click();await box.waitFor({state:"visible"});const output=box.locator("[data-utility-result]");assert.equal(await output.textContent(),expected);await box.locator('[data-utility-field="'+field+'"]').fill(value);assert.equal(await output.textContent(),next);await box.locator('[data-utility-field="'+field+'"]').fill("-1");assert.match(await output.textContent(),/Enter whole numbers/);if(id==="rag-retrieval"){await box.locator('[data-utility-field="matches"]').fill("4");assert.match(await output.textContent(),/cannot exceed/);await box.locator('[data-utility-field="matches"]').fill("0");await box.locator('[data-utility-field="relevant"]').fill("0");assert.match(await output.textContent(),/Recall: undefined/);}assert.ok(await box.evaluate(el=>el.getBoundingClientRect().right<=document.documentElement.clientWidth));
 }
 await evidencePage.goto(origin+"/blog/moq-vs-case-pack/");
 const calculator=evidencePage.locator('[data-article-utility="case-pack"]');
 await calculator.locator("..").locator("summary").click();
 const checkOrder=async(field,value,expected)=>{
  if(field)await calculator.locator('[data-utility-field="'+field+'"]').fill(value);
  assert.match(await calculator.locator("output").textContent(),expected);
 };
 await checkOrder(null,null,/Review required.*by 10 units.*120 units .*5 cartons.*Minimum adds 30, carton rounding adds 20/);
 await checkOrder("capacity","120",/Within.*120 units/);
 await checkOrder("need","120",/Within.*5 cartons.*Minimum adds 0, carton rounding adds 0/);
 await checkOrder("need","121",/Review required.*by 24 units.*144 units .*6 cartons/);
 await checkOrder("need","0",/No order needed/);
 for(const value of ["0","-1","1.5",""])await checkOrder("pack",value,/Enter whole numbers/);
 await checkOrder("pack","24",/No order needed/);
 assert.ok(await calculator.evaluate(el=>el.getBoundingClientRect().right<=document.documentElement.clientWidth));
 await evidencePage.goto(origin+"/blog/inventory-fill-rate-vs-cycle-service-level/");
 const serviceBox=evidencePage.locator('[data-article-utility="inventory-service"]');
 await serviceBox.locator("..").locator("summary").click();
 const checkService=async(field,value,expected)=>{
  if(field)await serviceBox.locator('[data-utility-field="'+field+'"]').fill(value);
  assert.match(await serviceBox.locator("output").textContent(),expected);
 };
 await checkService(null,null,/98[.]00%.*90[.]00%.*20.*9 of 10/);
 await checkService("short","5",/98[.]00%.*50[.]00%.*5 of 10/);
 await checkService("short","11",/cannot exceed completed/);
 await checkService("short","0",/at least one cycle/);
 await checkService("filled","1000",/100[.]00%.*100[.]00%/);
 await checkService("filled","1001",/cannot exceed demand/);
 await checkService("filled","999",/at least one cycle/);
 await checkService("short","2",/unfilled unit/);
 await checkService("filled","0",/filled unit/);
 await checkService("short","10",/rate: 0[.]00%.*level: 0[.]00%/);
 await checkService("demand","9",/unit of demand/);
 for(const value of ["0","-1","1.5",""])await checkService("demand",value,/Enter whole numbers/);
 assert.ok(await serviceBox.evaluate(el=>el.getBoundingClientRect().right<=document.documentElement.clientWidth));
 await evidenceCtx.close();
 // The compact navigation must initialize before the deferred enhancement bundle.
 // Block that bundle to verify the header remains usable, without an initial expanded row.
 const earlyCtx=await browser.newContext({viewport:{width:390,height:900}});
 await earlyCtx.route("**/*",r=>r.request().url().startsWith(origin+"/")&&!/\/enhance\.[a-f0-9]{12}\.js$/.test(r.request().url())?r.continue():r.abort());
 const early=await earlyCtx.newPage();await early.goto(origin+"/services/",{waitUntil:"load"});
 assert.equal(await early.locator("#site-navigation").isVisible(),false,"Mobile header initialized without deferred script");
 await early.locator("#menu-toggle").click();assert.equal(await early.locator("#site-navigation").isVisible(),true);
 await early.locator("#menu-toggle").press("Escape");assert.equal(await early.locator("#site-navigation").isVisible(),false);
 await earlyCtx.close();
 const noMenuCtx=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});
 const noMenu=await noMenuCtx.newPage();await noMenu.goto(origin+"/");assert.equal(await noMenu.locator("#site-navigation").isVisible(),true,"No-JS links remain available");await noMenuCtx.close();
 // Capture actual public-site test renders, not fabricated project screenshots.
 const screenshotDir=process.env.BROWSER_SCREENSHOTS;
 if(screenshotDir){
  await mkdir(screenshotDir,{recursive:true});
  // Render the exact, reviewed repository HTML report offline. Capture only a synthetic fixture.
  if(engine==="chromium"){
   const capture=await browser.newContext({viewport:{width:1200,height:900},javaScriptEnabled:false});
   await capture.route("**/*",r=>r.abort());
   const report=await capture.newPage();await report.setContent(await readFile("fixtures/evidence/pdf-proof-sample-native-text.html","utf8"));
   assert.equal(await report.locator("h1").textContent(),"PDF Proof report");
   await report.screenshot({path:screenshotDir+"/pdf-proof-original-report.png",fullPage:true,animations:"disabled"});await capture.close();
  }
  for(const width of [390,834,1440]){
   const snapshot=await browser.newContext({viewport:{width,height:900},colorScheme:"light"});
   await snapshot.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
   const p=await snapshot.newPage();
   await p.goto(origin+"/",{waitUntil:"load"});await p.locator("#analytics-consent").waitFor({state:"visible"});
   await p.screenshot({path:screenshotDir+"/"+engine+"-"+width+"-first-visit.png",fullPage:false,animations:"disabled"});
   await p.getByRole("button",{name:"Reject analytics"}).click();
   const visualRoutes=engine==="chromium"?[["home","/"],["projects","/projects/"],["about","/about/"],["services","/services/"],["blog","/blog/"],["research","/research/"],["contact","/contact/"],["resume","/resume/"],["case-study","/projects/ai-cv-ranking/"],["stemcut-research","/projects/stemcut-stereo/"],["article","/blog/what-is-mcp-server/"],["service-detail","/services/ai-agent-development/"],["privacy","/privacy/"],["rss","/blog/subscribe/"]]:[["projects","/projects/"]];
   for(const [label,path] of visualRoutes){
    await p.goto(origin+path,{waitUntil:"load"});await p.evaluate(()=>document.fonts.ready);
    await p.screenshot({path:screenshotDir+"/"+engine+"-"+width+"-"+label+".png",fullPage:false,animations:"disabled"});
   }
   await snapshot.close();
  }
 }
 console.log(JSON.stringify({engine,responsivePageChecks:count,automatedAccessibilityScans:axeCount,interactions:"passed",conversionConsentScenarios:conversionChecks,realContactSubmissions:0},null,2));
}finally{await browser?.close();await new Promise(ok=>server.close(ok));}
