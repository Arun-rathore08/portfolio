"use strict";
// Prints a REVIEW-ONLY Netlify redirect draft; never writes or deploys files.
// Usage before migration: node scripts/plan-domain-move.cjs https://arunrathore.arunlabs.co.in
const assert=require("node:assert/strict");
function originOnly(value){
 const u=new URL(value);
 if(u.protocol!=="https:"||u.origin!==value||u.username||u.password||u.port)throw Error("Supply a bare HTTPS origin");
 return u.origin;
}
function planMove({origin,output},destination){
 const from=originOnly(origin),to=originOnly(destination);
 assert.notEqual(from,to,"Old and new origins must differ");
 const mappings=new Map();
 const add=(source,target=source)=>{
  for(const route of [source,target])assert.match(route,/^\/(?:[a-zA-Z0-9._~-]+\/)*[a-zA-Z0-9._~-]*$/,"Unexpected route "+route);
  assert.ok(!source.startsWith("/api/")&&!target.startsWith("/api/"),"API routes require separate review");
  assert.ok(!mappings.has(source)||mappings.get(source)===target,"Conflicting mapping "+source);
  mappings.set(source,target);
 };
 const sitemap=[...output["sitemap.xml"].matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>{
  const u=new URL(url);assert.equal(u.origin,from);assert.equal(u.href,u.origin+u.pathname);return u.pathname;
 });
 assert.ok(sitemap.length,"No sitemap URLs");assert.equal(new Set(sitemap).size,sitemap.length,"Duplicate sitemap paths");
 const canonical=new Set(sitemap);
 const fileFor=route=>route==="/"?"index.html":route.endsWith("/")?route.slice(1)+"index.html":route.slice(1);
 for(const route of canonical){assert.ok(output[fileFor(route)],"Missing generated page "+route);add(route);}
 for(const line of output["_redirects"].trim().split(/\r?\n/).filter(line=>line.trim().startsWith("/"))){
  const [source,target,status,...extra]=line.trim().split(/\s+/);
  assert.ok(status==="301"&&!extra.length&&canonical.has(target),"Review legacy redirect "+line);
  assert.ok(!canonical.has(source),"Legacy source overlaps canonical page "+source);add(source,target);
 }
 for(const route of ["/blog/subscribe/","/feed.xml","/robots.txt","/sitemap.xml"]){assert.ok(output[fileFor(route)],"Missing utility "+route);add(route);}
 const rules=[...mappings].sort(([a],[b])=>a.localeCompare(b)).map(([source,target])=>from+source+" "+to+target+" 301!");
 return {indexablePages:sitemap.length,rules};
}
module.exports=planMove;
if(require.main===module){
 if(process.argv.length!==3)throw Error("Usage: node scripts/plan-domain-move.cjs https://new-host");
 const {indexablePages,rules}=planMove(require("../lib/expected-release.cjs")(),process.argv[2]);
 process.stderr.write("DRAFT ONLY: "+indexablePages+" indexable pages; "+rules.length+" explicit rules. Verify DNS, HTTPS, legacy aliases, platform redirect precedence and existing asset URLs before activation. Do not redirect unknown routes or the contact API.\n");
 process.stdout.write(rules.join("\n")+"\n");
}
