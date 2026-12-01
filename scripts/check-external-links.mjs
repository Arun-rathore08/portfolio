// Read-only external reference check. Only HTTPS public documentation/profile hosts are permitted.
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
import {setTimeout as delay} from "node:timers/promises";
const require=createRequire(import.meta.url),{origin,output}=require("../lib/expected-release.cjs")();
const allowed=new Set(["github.com","www.github.com","www.linkedin.com","linkedin.com","learn.microsoft.com","modelcontextprotocol.io","py.sdk.modelcontextprotocol.io","blog.modelcontextprotocol.io","www.anthropic.com","anthropic.com","openai.com","developers.openai.com","helpx.adobe.com","cfa.nhs.uk","www.fedcourt.gov.au","docs.ollama.com","ollama.com","www.netlify.com","netlify.com","policies.google.com","support.google.com","privacy.microsoft.com","www.microsoft.com","clarity.microsoft.com","www.google.com"]);
const urls=new Map();
for(const [file,html] of Object.entries(output)){
 if(!file.endsWith(".html"))continue;
 for(const match of html.matchAll(/<a\b[^>]*href="(https:\/\/[^"]+)"/gi)){
  try{const u=new URL(match[1].replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"'));if(u.origin===origin)continue;u.hash="";if(!urls.has(u.href))urls.set(u.href,new Set());urls.get(u.href).add(file);}catch{}
 }
}
function allowedUrl(u){return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&allowed.has(u.hostname)}
async function probe(start,method){
 let u=new URL(start);
 for(let i=0;i<5;i++){
  if(!allowedUrl(u))return {state:"review",reason:"Host outside verified public allowlist",final:u.origin+u.pathname};
  let r;
  try{r=await fetch(u,{method,redirect:"manual",signal:AbortSignal.timeout(12000),headers:{"User-Agent":"Portfolio-Reference-Check/1.0",...(method==="GET"?{Range:"bytes=0-2047"}:{})}});}
  catch{return {state:"unverified",reason:"Network or timeout"};}
  const status=r.status,location=r.headers.get("location");await r.body?.cancel().catch(()=>{});
  if(status>=300&&status<400&&location){u=new URL(location,u);continue;}
  const final=u.origin+u.pathname; // do not publish redirected query parameters
  if(status>=200&&status<300)return {state:"reachable",status,final,redirected:i>0};
  if(status===404||status===410)return {state:"review-missing",status,final};
  return {state:"unverified",status,final,reason:"Access, throttling or HTTP response requires review"};
 }
 return {state:"unverified",reason:"Redirect limit"};
}
const jobs=Array.from(urls,([url,files])=>({url,files:[...files]})),results=[];let index=0;
await Promise.all(Array.from({length:3},async()=>{for(;;){const i=index++;if(i>=jobs.length)return;const j=jobs[i];let outcome=await probe(j.url,"HEAD");if(outcome.state!=="reachable"&&outcome.state!=="review"&&outcome.status!==429){await delay(400);outcome=await probe(j.url,"GET");}results.push({...j,...outcome});await delay(500);}}));
results.sort((a,b)=>a.url.localeCompare(b.url));const counts=results.reduce((m,r)=>(m[r.state]=(m[r.state]||0)+1,m),{}),report={checkedAt:new Date().toISOString(),uniqueLinks:results.length,counts,results,limitations:"HTTP reachability only; anchors, content accuracy, login and rate-limit cases require manual review. No content is automatically changed."};
console.log(JSON.stringify({uniqueLinks:results.length,counts,review:results.filter(r=>r.state!=="reachable").map(({url,state,status,reason})=>({url,state,status,reason}))},null,2));if(process.env.LINK_REPORT)await writeFile(process.env.LINK_REPORT,JSON.stringify(report,null,2)+"\n");
// A public reference returning 404/410 is a review item, not conclusive proof of deletion.
