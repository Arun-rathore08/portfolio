// Independent same-origin production crawl and structural diagnostics.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
const require=createRequire(import.meta.url),origin=require("../config/site.json").origin;
const expected=process.env.EXPECTED_COMMIT;
assert.match(expected??"",/^[a-f0-9]{40}$/);
async function get(path){const u=new URL(path,origin);assert.equal(u.origin,origin);const r=await fetch(u,{redirect:"error",signal:AbortSignal.timeout(20000),cache:"no-store"});assert.equal(r.status,200,u.pathname);return r;}
const marker=async()=>(await(await get("/deployment.json")).json()).commit;
const decode=s=>s.replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g,x=>({"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'","&nbsp;":" "}[x]));
const plain=s=>decode(s.replace(/<(script|style|svg|noscript|pre)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();
const words=s=>(s.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length;
const report={expected,checkedAt:new Date().toISOString(),pages:[],errors:[],limitations:"Generated site HTML conventions; structural and readability diagnostics, not manual assistive technology or external schema vocabulary/rich result validation."};
try{
 assert.equal(await marker(),expected,"Production release changed");
 const sitemap=await(await get("/sitemap.xml")).text();
 const routes=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>{const u=new URL(m[1]);assert.equal(u.origin,origin);assert.ok(!u.search&&!u.hash);return u.pathname;});
 assert.ok(routes.length);assert.equal(new Set(routes).size,routes.length);
 const all=[...new Set([...routes,"/blog/subscribe/"])],pages=new Map();let index=0;
 await Promise.all(Array.from({length:4},async()=>{for(;;){const route=all[index++];if(!route)return;try{pages.set(route,await(await get(route)).text());}catch(e){report.errors.push({route,error:String(e.message||e)})}}}));
 const sets=new Map(),links=new Map();
 for(const [route,html] of pages){
   const ids=[...html.matchAll(/<[^!\/][^>]*?\s+id="([^"]+)"/gi)].map(m=>decode(m[1]));
   sets.set(route,new Set(ids));
   links.set(route,[...html.matchAll(/<a\b[^>]*?\s+href="([^"]+)"/gi)].flatMap(m=>{try{const u=new URL(decode(m[1]),origin+route);return u.origin===origin?[{path:u.pathname,hash:u.hash}]:[]}catch{return []}}));
 }
 const depth=new Map([["/",0]]),queue=["/"];while(queue.length){const route=queue.shift();for(const l of links.get(route)||[]){if(pages.has(l.path)&&!depth.has(l.path)){depth.set(l.path,depth.get(route)+1);queue.push(l.path)}}}
 for(const route of routes){
   const html=pages.get(route);if(!html)continue;
   const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]??"",headings=[...main.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map(m=>({level:Number(m[1]),text:plain(m[2])}));
   const findings=[],ids=[...html.matchAll(/<[^!\/][^>]*?\s+id="([^"]+)"/gi)].map(m=>decode(m[1]));
   if(!main)findings.push("Missing main");
   if(headings.filter(h=>h.level===1).length!==1)findings.push("Main H1 count");
   for(let i=0;i<headings.length;i++){const h=headings[i];if(!h.text)findings.push("Empty heading");if(i>0&&h.level>headings[i-1].level+1)findings.push("Skipped heading level: "+h.text);}
   if(ids.length!==new Set(ids).size)findings.push("Duplicate HTML id");
   for(const l of links.get(route)||[]){if(!l.hash||!sets.has(l.path))continue;let id;try{id=decodeURIComponent(l.hash.slice(1));}catch{id=l.hash.slice(1)}if(id&&!sets.get(l.path).has(id))findings.push("Missing fragment: "+l.path+l.hash);}
   const types=[];let schemaCount=0;
   for(const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){
     schemaCount++;
     try{const doc=JSON.parse(m[1]);if(doc["@context"]!=="https://schema.org")findings.push("Unexpected schema context");
       const graph=doc["@graph"];if(!Array.isArray(graph)||!graph.length){findings.push("Empty graph");continue;}
       for(const n of graph){
         if(!n["@type"])findings.push("Missing schema node type");else types.push(n["@type"]);
         if(n["@type"]==="BlogPosting"&&(!n.headline||!n.datePublished||!n.author||!n.image))findings.push("Incomplete BlogPosting");
         if(n["@type"]==="BreadcrumbList"){const list=n.itemListElement;if(!Array.isArray(list)||!list.length||list.some((v,i)=>v.position!==i+1||!v.name||!v.item))findings.push("Breadcrumb fields or positions");}
       }
     }catch{findings.push("Invalid structured data JSON");}
   }
   if(!schemaCount)findings.push("Missing JSON-LD");
   if(!depth.has(route))findings.push("Unreachable from home");
   const prose=[...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>plain(m[1])).filter(Boolean).join(" ");
   const n=words(prose),sentenceCount=(prose.match(/[.!?](?=\s|$)/g)||[]).length;
   report.pages.push({route,depth:depth.get(route)??null,headingCount:headings.length,headings:headings.map(h=>h.level),paragraphWords:n,approxWordsPerSentence:sentenceCount?Number((n/sentenceCount).toFixed(1)):null,schemaTypes:types,findings:[...new Set(findings)]});
 }
 assert.equal(await marker(),expected,"Production release changed during crawl");
 report.result=report.errors.length?"failed":report.pages.some(p=>p.findings.length)?"review":"pass";
 assert.equal(report.errors.length,0,"Failed page requests");assert.equal(report.pages.length,routes.length,"Incomplete sitemap coverage");
}catch(e){report.result="failed";report.error=String(e.message||e);process.exitCode=1;}
finally{await writeFile("live-content-audit.json",JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify({result:report.result,coverage:report.pages.length,maximumDepth:Math.max(0,...report.pages.map(p=>p.depth??0)),findings:report.pages.filter(p=>p.findings.length).map(p=>({route:p.route,findings:p.findings})),errors:report.errors,error:report.error}));}
