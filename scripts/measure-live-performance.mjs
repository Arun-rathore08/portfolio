// Live Lighthouse lab baseline. No real-user tracking, submissions, or paid API.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import {resolve} from "node:path";
import {setTimeout as delay} from "node:timers/promises";
const require=createRequire(import.meta.url),origin=require("../config/site.json").origin;
const expected=process.env.EXPECTED_COMMIT||process.argv[2]||"";
assert.match(expected,/^[a-f0-9]{40}$/,"Exact expected release SHA required");
const dir=resolve(process.env.PERFORMANCE_REPORT_DIR||"performance-evidence");await mkdir(dir,{recursive:true});
const binary=process.env.LIGHTHOUSE_BIN||"lighthouse";
const baselinePaths=["/","/projects/","/services/","/services/ai-agent-development/","/blog/what-is-mcp-server/","/contact/"];
const full=process.env.PERFORMANCE_SCOPE==="all";
const shardCount=Number(process.env.PERFORMANCE_SHARD_COUNT||1),shardIndex=Number(process.env.PERFORMANCE_SHARD_INDEX||0);
assert.ok(Number.isInteger(shardCount)&&shardCount>=1&&shardCount<=12&&Number.isInteger(shardIndex)&&shardIndex>=0&&shardIndex<shardCount,"Invalid performance shard");
let paths=baselinePaths;
const report={expected,startedAt:new Date().toISOString(),result:"failed",method:"Lighthouse fresh navigation, three mobile homepage runs and one run for every other page/device; no consent interaction or field CWV claim",rows:[],errors:[]};
const marker=async()=>{const r=await fetch(origin+"/deployment.json",{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000)});assert.equal(r.status,200);return r.json()};
try{
 let verified=false;
 for(let i=0;i<12;i++){
  try{const m=await marker();report.observedCommit=m.commit;if(m.commit===expected){verified=true;break}}catch(e){console.log("Marker check: "+e.message)}
  if(i<11)await delay(30000);
 }
 assert.ok(verified,"Live deployment did not match expected commit");
 if(full){const response=await fetch(origin+"/sitemap.xml",{redirect:"error",signal:AbortSignal.timeout(20000)});assert.equal(response.status,200);const urls=[...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]));assert.ok(urls.length&&urls.every(u=>u.origin===origin&&!u.search&&!u.hash&&u.pathname.endsWith("/")));const all=urls.map(u=>u.pathname).sort();assert.equal(new Set(all).size,all.length);paths=all.filter((_,i)=>i%shardCount===shardIndex);report.scope={totalRoutes:all.length,shardCount,shardIndex,paths};report.method="Lighthouse fresh navigation; each sitemap route assigned to one shard, one mobile and desktop run per route; no consent interaction or field claim";}
 for(const path of paths){
  for(const device of ["mobile","desktop"]){
   const repetitions=!full&&path==="/"&&device==="mobile"?3:1;
   for(let sample=1;sample<=repetitions;sample++){
   const name=(path==="/"?"home":path.replace(/^\/|\/$/g,"").replaceAll("/","-"))+"-"+device;
   const file=resolve(dir,name+(sample===1?"":"-"+sample)+".json");
   try{
    const args=[origin+path,"--only-categories=performance,accessibility,seo","--output=json","--output-path="+file,"--quiet","--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage"];
    if(device==="desktop")args.push("--preset=desktop");
    const child=spawnSync(binary,args,{encoding:"utf8",timeout:180000,maxBuffer:2*1024*1024,env:process.env});
    assert.equal(child.status,0,"Lighthouse execution failed: "+String(child.error?.message||child.stderr||"").slice(-1000));
    const lhr=JSON.parse(await readFile(file,"utf8"));
    assert.ok(!lhr.runtimeError,"Lighthouse runtime error");assert.equal(lhr.finalDisplayedUrl||lhr.finalUrl,origin+path,"Unexpected final URL");
    const score=id=>{const v=lhr.categories[id]?.score;assert.ok(Number.isFinite(v),"Missing "+id+" score");return Math.round(v*100)};
    const metric=id=>{const v=lhr.audits[id]?.numericValue;assert.ok(Number.isFinite(v),"Missing "+id);return v};
    const row={path,device,sample,lighthouseVersion:lhr.lighthouseVersion,measuredAt:lhr.fetchTime,performance:score("performance"),accessibility:score("accessibility"),seo:score("seo"),lcpMs:Math.round(metric("largest-contentful-paint")),cls:Number(metric("cumulative-layout-shift").toFixed(4)),tbtMs:Math.round(metric("total-blocking-time")),fcpMs:Math.round(metric("first-contentful-paint"))};
    row.review=row.performance<90||row.seo<90||row.accessibility<90||row.lcpMs>2500||row.cls>0.1||row.tbtMs>200;
    const auditItems=id=>(lhr.audits[id]?.details?.items||[]).slice(0,8).map(item=>({url:typeof item.url==="string"?item.url.replace(/[?#].*$/,""):undefined,durationMs:Number.isFinite(item.duration)?Math.round(item.duration):undefined,totalMs:Number.isFinite(item.total)?Math.round(item.total):undefined,group:typeof item.group==="string"?item.group:undefined}));
    if(row.review)row.diagnostics={longTasks:auditItems("long-tasks"),mainThread:auditItems("mainthread-work-breakdown"),bootup:auditItems("bootup-time")};
    report.rows.push(row);console.log(JSON.stringify(row));
   }catch(e){const error={path,device,sample,message:String(e.message||e)};report.errors.push(error);console.error(JSON.stringify(error));}
   }
  }
 }
 assert.equal((await marker()).commit,expected,"Deployment changed during performance run");
 assert.equal(report.errors.length,0,"Some lab runs failed");
 assert.equal(report.rows.length,paths.length*2+(full?0:2));
 if(!full){
 const home=report.rows.filter(r=>r.path==="/"&&r.device==="mobile");
 assert.equal(home.length,3);
 const median=key=>home.map(r=>r[key]).sort((a,b)=>a-b)[1];
 report.mobileHomepage={samples:home.length,flagged:home.filter(r=>r.review).length,medianPerformance:median("performance"),medianTbtMs:median("tbtMs"),medianLcpMs:median("lcpMs"),maxTbtMs:Math.max(...home.map(r=>r.tbtMs))};
 console.log(JSON.stringify({mobileHomepage:report.mobileHomepage}));
 }
 report.result=report.rows.some(r=>r.review)?"review":"pass";
}catch(e){report.error=String(e.message||e);console.error(report.error);process.exitCode=1;}
finally{
 report.finishedAt=new Date().toISOString();
 await writeFile(resolve(dir,"summary.json"),JSON.stringify(report,null,2)+"\n");
 console.log(JSON.stringify({result:report.result,completed:report.rows.length,errors:report.errors.length,review:report.rows.filter(r=>r.review).map(r=>[r.path,r.device])}));
}
// Review thresholds are lab investigation flags, not a ranking or field-vitals pass.
