// Read-only external reference check. Only HTTPS public documentation/profile hosts are permitted.
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
import {setTimeout as delay} from "node:timers/promises";
const require=createRequire(import.meta.url),{origin,output}=require("../lib/expected-release.cjs")();
// Explicit public documentation hosts; never auto-trust URLs from content or redirects.
const allowed=new Set(["a2a-protocol.org","aclanthology.org","anthropic.com","arxiv.org","assemblyai.com","bird-bench.github.io","blog.modelcontextprotocol.io","blog.n8n.io","cfa.nhs.uk","cheatsheetseries.owasp.org","clarity.microsoft.com","claude.com","cloud.google.com","code.claude.com","codelabs.developers.google.com","developer.salesforce.com","developers.google.com","developers.hubspot.com","developers.openai.com","docs.cloud.google.com","docs.grok.com","docs.langchain.com","docs.n8n.io","docs.netlify.com","docs.nvidia.com","docs.ollama.com","docs.oracle.com","docs.pola.rs","docs.python.org","docs.snowflake.com","docs.stripe.com","docs.weaviate.io","duckdb.org","elevenlabs.io","fastapi.tiangolo.com","feedly.com","forum.cursor.com","github.com","grok.com","helpx.adobe.com","langfuse.com","learn.chatgpt.com","learn.microsoft.com","linkedin.com","manpages.debian.org","modelcontextprotocol.io","n8n.io","netlify.com","ollama.com","openai.com","openai.github.io","otexts.com","pac.pdf-accessibility.org","pandas.pydata.org","pdfa.org","playwright.dev","plotly.com","policies.google.com","privacy.microsoft.com","py.sdk.modelcontextprotocol.io","pymupdf.readthedocs.io","pypdf.readthedocs.io","reference.langchain.com","research.google","scm.ncsu.edu","support.google.com","support.microsoft.com","tasks.extensions.modelcontextprotocol.io","www.anthropic.com","www.assemblyai.com","www.elastic.co","www.fedcourt.gov.au","www.github.com","www.google.com","www.indexnow.org","www.langchain.com","www.linkedin.com","www.mdpi.com","www.microsoft.com","www.mlflow.org","www.netlify.com","www.postgresql.org","www.promptfoo.dev","www.rfc-editor.org","www.sciencedirect.com","www.twilio.com","www.w3.org"]);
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
