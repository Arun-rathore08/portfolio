// Read-only production smoke check. Never POST, never load analytics.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const origin=createRequire(import.meta.url)("../config/site.json").origin;
const expected=process.env.EXPECTED_COMMIT||process.argv[2]||"";
if(!/^[a-f0-9]{40}$/.test(expected))throw Error("Set EXPECTED_COMMIT to the exact current GitHub main SHA.");
const get=async path=>{
 const r=await fetch(origin+path,{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(20000),headers:{"User-Agent":"Portfolio-Release-Verification/1.0"}});
 if(!r.ok)throw Error(path+" returned HTTP "+r.status);
 return r;
};
const marker=await(await get("/deployment.json")).json();
assert.equal(marker.commit,expected,"Live release differs from expected commit");
assert.ok(Number.isFinite(Date.parse(marker.builtAt)),"Invalid build timestamp");
const sitemap=await(await get("/sitemap.xml")).text(),robots=await(await get("/robots.txt")).text();
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(urls.length,marker.indexablePages);assert.equal(new Set(urls).size,urls.length);assert.ok(robots.includes("Sitemap: "+origin+"/sitemap.xml"));
const routeList=["/","/projects/","/about/","/services/","/services/ai-agent-development/","/blog/","/contact/"];
assert.ok(urls.every(u=>u.startsWith(origin+"/")));
const checked=[];
for(const path of routeList){
 const response=await get(path);assert.ok(response.headers.get("permissions-policy")?.includes("camera=()"),"Permissions Policy missing "+path);assert.ok(response.headers.get("content-security-policy-report-only")?.includes("object-src 'none'"),"Report-only CSP missing "+path);const html=await response.text();
 assert.ok(urls.includes(origin+path),"Missing sitemap route "+path);
 assert.ok(html.includes('rel="canonical" href="'+origin+path+'"'),"Canonical mismatch "+path);
 assert.equal((html.match(/<h1>/g)||[]).length,1,"H1 "+path);
 assert.ok(!html.includes('name="robots" content="noindex'),"Unexpected noindex "+path);
 checked.push(path);
}
assert.ok(marker.profileImage?.optimized,"Portrait optimization not confirmed by release marker");
const imageResults=[];
for(const [name,expectedBytes] of Object.entries(marker.profileImage.variants||{})){
 assert.ok(/^[a-z0-9.-]+$/.test(name),"Invalid asset name");
 const res=await get("/"+name),bytes=(await res.arrayBuffer()).byteLength;
 assert.ok(res.headers.get("content-type")?.startsWith("image/"),"Not an image "+name);
 assert.equal(bytes,expectedBytes,"Image byte count "+name);
 assert.ok(bytes<marker.profileImage.originalBytes&&bytes<=150000,"Oversized image "+name);
 imageResults.push({name,bytes});
}
assert.equal(imageResults.length,4,"Missing image derivatives");
const after=await(await get("/deployment.json")).json();
assert.equal(after.commit,expected,"Deployment changed during verification");
console.log(JSON.stringify({result:"pass",commit:marker.commit,builtAt:marker.builtAt,indexablePages:urls.length,checkedRoutes:checked,profileImageOriginalBytes:marker.profileImage.originalBytes,images:imageResults,limitations:"Selected public routes and asset responses only; no actual enquiries or GA4 events."},null,2));
