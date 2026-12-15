// Read-only production verification. No POST requests, analytics execution or third-party scripts.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFile,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {setTimeout as delay} from "node:timers/promises";
import {createReleaseRequester} from "../lib/release-request.mjs";
const require=createRequire(import.meta.url);
const {origin,output,posts}=require("../lib/expected-release.cjs")();
const expected=process.env.EXPECTED_COMMIT||process.argv[2]||"";
if(!/^[a-f0-9]{40}$/.test(expected))throw Error("Set EXPECTED_COMMIT to the checked-out GitHub main SHA.");
const attempts=Number(process.env.RELEASE_ATTEMPTS||1);
assert.ok(Number.isInteger(attempts)&&attempts>=1&&attempts<=12);
const headers={"User-Agent":"Portfolio-Release-Verification/1.0","Accept-Encoding":"gzip, br"};
const request=createReleaseRequester({origin,headers});
const get=async(path,options)=>{const r=await request(path,options);assert.equal(r.status,200,path+" HTTP status: "+r.status);return r};
const report={expected,checkedAt:new Date().toISOString(),result:"failed",pages:[],assets:[],redirects:[]};
const noindex=r=>assert.ok(/noindex/i.test(r.headers.get("x-robots-tag")||""),"Missing noindex response header");
const noStore=r=>assert.ok(/no-store/i.test(r.headers.get("cache-control")||""),"Missing no-store");
const fetchMarker=async(options)=>{const r=await get("/deployment.json",options);noindex(r);noStore(r);return r.json()};
const locs=xml=>[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const attr=(html,pattern)=>html.match(pattern)?.[1];
const canon=html=>attr(html,/<link rel="canonical" href="([^"]+)"/);
const graph=html=>JSON.parse(attr(html,/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)||"null");
const pool=async(items,fn)=>{let next=0;const errors=[];await Promise.all(Array.from({length:Math.min(4,items.length)},async()=>{for(;;){const i=next++;if(i>=items.length)return;try{await fn(items[i])}catch(e){errors.push({item:items[i],error:String(e.message||e)})}}}));return errors};
try{
 let marker,lastError;
 for(let i=0;i<attempts;i++){
  try{const candidate=await fetchMarker({attempts:1});report.observedCommit=candidate.commit;if(candidate.commit===expected){marker=candidate;break}lastError="Observed commit "+candidate.commit+" differs from "+expected;}
  catch(e){lastError=String(e.message||e);}
  if(i+1<attempts){console.log("Release not yet verified; attempt "+(i+1)+"/"+attempts+": "+lastError);await delay(30000);}
 }
 assert.ok(marker,lastError||"No matching deployment marker");
 report.builtAt=marker.builtAt;
 const pinnedNode=(await readFile(new URL("../.nvmrc",import.meta.url),"utf8")).trim();
 assert.equal(marker.nodeVersion,pinnedNode,"Production build Node.js version");
 report.nodeVersion=marker.nodeVersion;
 assert.ok(Number.isFinite(Date.parse(marker.builtAt)));
 assert.equal(marker.articles,posts.length);
 const sitemapRes=await get("/sitemap.xml"),sitemap=await sitemapRes.text(),robots=await(await get("/robots.txt")).text(),rss=await get("/feed.xml"),feed=await rss.text();
 assert.match(sitemapRes.headers.get("content-type")||"",/xml/i);assert.match(rss.headers.get("content-type")||"",/xml/i);
 assert.equal(robots,output["robots.txt"],"Robots content");
 const urls=locs(sitemap),expectedUrls=locs(output["sitemap.xml"]);
 assert.deepEqual(urls.slice().sort(),expectedUrls.slice().sort(),"Sitemap URLs differ from source");
 assert.equal(urls.length,marker.indexablePages);assert.equal(new Set(urls).size,urls.length);
 assert.deepEqual([...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m=>m[1]),[...output["sitemap.xml"].matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m=>m[1]),"Sitemap lastmod");
 assert.equal((feed.match(/<item>/g)||[]).length,posts.length,"RSS item count");
 for(const p of posts)assert.ok(feed.includes(origin+"/blog/"+p.slug+"/"),"Missing RSS article "+p.slug);
 const allAssets=new Set(),social=new Set(),visualAssets=new Set(),videoAssets=new Set(),titles=new Set(),descriptions=new Set();
 const pageErrors=await pool(urls,async url=>{
  const path=new URL(url).pathname,file=path==="/"? "index.html":path.slice(1)+"index.html",source=output[file];
  assert.ok(source,"Missing expected page");
  const r=await get(path),html=await r.text(),type=r.headers.get("content-type")||"";
  assert.match(type,/text\/html/i);
  assert.equal(canon(html),url,"Canonical");
  const title=attr(html,/<title>([^<]+)<\/title>/),desc=attr(html,/<meta name="description" content="([^"]+)"/);
  assert.equal(title,attr(source,/<title>([^<]+)<\/title>/),"Title");
  assert.equal(desc,attr(source,/<meta name="description" content="([^"]+)"/),"Description");
  assert.ok(title&&desc&&!titles.has(title)&&!descriptions.has(desc),"Duplicate or missing metadata");titles.add(title);descriptions.add(desc);
  assert.equal((html.match(/<h1>/g)||[]).length,1,"H1");
  assert.equal(attr(html,/<h1>([\s\S]*?)<\/h1>/),attr(source,/<h1>([\s\S]*?)<\/h1>/),"H1 content");
  assert.equal(attr(html,/<meta name="robots" content="([^"]+)"/),"index,follow,max-image-preview:large");
  assert.ok(!/noindex/i.test(r.headers.get("x-robots-tag")||""),"Unexpected header noindex");
  assert.deepEqual(graph(html),graph(source),"Structured data differs");
  if(require("../config/site.json").portraitEnabled===false)assert.ok(!html.includes("arun-rathore-ai-engineer"),"Old portrait reference on "+path);
  assert.match(r.headers.get("x-content-type-options")||"",/nosniff/i);
  assert.match(r.headers.get("x-frame-options")||"",/DENY/i);
  assert.match(r.headers.get("referrer-policy")||"",/strict-origin-when-cross-origin/i);
  assert.match(r.headers.get("permissions-policy")||"",/camera=\(\)/);
  assert.match(r.headers.get("content-security-policy-report-only")||"",/object-src 'none'/);
  for(const m of html.matchAll(/(?:href|src)="(\/(?:styles|enhance|analytics)\.[a-f0-9]{12}\.(?:css|js))"/g))allAssets.add(m[1]);
  for(const m of source.matchAll(/src="(\/evidence\/[a-z0-9-]+\.svg)"/g)){assert.ok(html.includes(m[0]),"Missing project visual "+m[1]);visualAssets.add(m[1]);}
  for(const m of source.matchAll(/<source src="(\/videos\/[a-z0-9-]+\.mp4)" type="video\/mp4">/g)){assert.ok(html.includes(m[0])&&html.includes('<video controls playsinline preload="none"'),"Missing native video "+m[1]);videoAssets.add(m[1]);}
  const image=attr(html,/<meta property="og:image" content="([^"]+)"/);assert.ok(image?.startsWith(origin+"/"));social.add(image.slice(origin.length));
  report.pages.push({path,status:r.status,encoding:r.headers.get("content-encoding")||"not reported",cache:r.headers.get("cache-control")||"not reported"});
 });
 report.pageErrors=pageErrors;assert.equal(pageErrors.length,0,JSON.stringify(pageErrors));
 assert.equal(allAssets.size,3,"Versioned stylesheet and script coverage");
 const imageNames=Object.keys(marker.profileImage?.variants||{});
 const portraitEnabled=require("../config/site.json").portraitEnabled!==false;
 if(portraitEnabled)assert.ok(marker.profileImage?.optimized&&imageNames.length===4,"Optimized portrait coverage");
 else{assert.equal(marker.profileImage?.optimized,false,"Disabled portrait marker");assert.equal(imageNames.length,0);for(const name of ["arun-rathore-ai-engineer.jpeg","arun-rathore-ai-engineer-240.jpeg","arun-rathore-ai-engineer-240.webp","arun-rathore-ai-engineer-480.webp"]){const response=await request("/"+name);assert.ok([404,410].includes(response.status),"Old portrait still available: "+name);await response.body?.cancel();}}
 const assets=[...allAssets,...social,...visualAssets,...imageNames.map(x=>"/"+x),"/favicon.ico","/ar-icon.svg","/ar-icon-96.png","/apple-touch-icon.png"];
 report.assetErrors=await pool([...new Set(assets)],async path=>{
  const r=await get(path),bytes=(await r.arrayBuffer()).byteLength;assert.ok(bytes>0,"Empty asset");
  const type=r.headers.get("content-type")||"",cache=r.headers.get("cache-control")||"";
  if(allAssets.has(path)){assert.match(cache,/immutable/i);assert.match(cache,/max-age=31536000/);assert.match(type,path.endsWith(".css")?/text\/css/i:/javascript/i);}
  else assert.match(type,/image\//i);
  if(imageNames.includes(path.slice(1))){assert.equal(bytes,marker.profileImage.variants[path.slice(1)]);assert.ok(bytes<=150000&&bytes<marker.profileImage.originalBytes);}
  if(visualAssets.has(path)){assert.match(type,/image\/svg\+xml/i);assert.ok(bytes<30000,"Evidence image size budget");}
  report.assets.push({path,bytes,type,cache,encoding:r.headers.get("content-encoding")||"not reported"});
 });assert.equal(report.assetErrors.length,0,JSON.stringify(report.assetErrors));
 for(const p of require("../content/projects.json").filter(p=>p.conceptVideo)){const path="/videos/"+p.slug+".mp4";assert.ok(videoAssets.has(path),"Missing video source in production page");const r=await get(path);assert.match(r.headers.get("content-type")||"",/video\/mp4/i);const actual=Buffer.from(await r.arrayBuffer()),expectedBytes=await readFile(new URL("../site/videos/"+p.conceptVideo.file,import.meta.url));const hash=bytes=>createHash("sha256").update(bytes).digest("hex");assert.equal(hash(actual),hash(expectedBytes),"Published video differs from original upload");const partial=await fetch(origin+path,{headers:{Range:"bytes=0-15","Accept-Encoding":"identity"},redirect:"error",signal:AbortSignal.timeout(20000)});assert.equal(partial.status,206,"Video server must support byte ranges");assert.match(partial.headers.get("content-range")||"",/^bytes 0-15\//);assert.deepEqual(Buffer.from(await partial.arrayBuffer()),expectedBytes.subarray(0,16));report.assets.push({path,bytes:actual.length,type:r.headers.get("content-type"),sha256:hash(actual),rangeSupported:true});}
 const downloads=require("../content/downloads.json");
 for(const p of posts)if(p.downloads?.length){const html=await(await get("/blog/"+p.slug+"/")).text();for(const id of p.downloads)assert.ok(html.includes('href="/downloads/'+downloads[id].file+'" download'),"Missing live resource link "+p.slug+" -> "+id);}
 for(const d of Object.values(downloads)){const path="/downloads/"+d.file;const response=await get(path);noindex(response);assert.match(response.headers.get("content-disposition")||"",/attachment/i);const bytes=Buffer.from(await response.arrayBuffer());const hash=createHash("sha256").update(bytes).digest("hex");assert.equal(bytes.length,d.bytes,"Download byte length "+path);assert.equal(hash,d.sha256,"Download digest "+path);report.assets.push({path,bytes:bytes.length,type:response.headers.get("content-type"),sha256:hash});}
 for(const line of output["_redirects"].trim().split("\n")){
  const [from,to,code]=line.split(/\s+/);
  const source=new URL(from,origin),target=new URL(to,origin);
  const requester=source.origin===origin?request:createReleaseRequester({origin:source.origin,headers});
  const r=await requester(source.pathname);
  assert.equal(r.status,Number(code.replace(/!$/,"")),from);
  assert.equal(new URL(r.headers.get("location"),source.origin).href,target.href,from);await r.body?.cancel();
  report.redirects.push({from,to,status:r.status});
 }
 for(const [path,file] of [["/blog/subscribe/","blog/subscribe/index.html"],...Object.keys(output).filter(k=>k.startsWith("blog/category/")&&k.endsWith(".html")&&output[k].includes('name="robots" content="noindex')).map(k=>["/"+k.replace(/index\.html$/,""),k])]){
  const html=await(await get(path)).text();assert.ok(output[file]?.includes('name="robots" content="noindex')&&html.includes('name="robots" content="noindex'),"Noindex mismatch "+path);assert.equal(canon(html),origin+path);
 }
 const subscribe=await get("/blog/subscribe/"),subscribeHtml=await subscribe.text();
 assert.match(subscribe.headers.get("content-type")||"",/text\/html/i);
 const expectedSubscribe=output["blog/subscribe/index.html"];
 assert.ok(expectedSubscribe&&attr(subscribeHtml,/<h1>([\s\S]*?)<\/h1>/)===attr(expectedSubscribe,/<h1>([\s\S]*?)<\/h1>/),"Live RSS subscription heading");
 assert.ok(subscribeHtml.includes('href="https://feedly.com/i/subscription/feed/'+encodeURIComponent(origin+"/feed.xml")+'"')&&subscribeHtml.includes('data-rss-copy')&&subscribeHtml.includes('value="'+origin+'/feed.xml" readonly')&&subscribeHtml.includes('href="/blog/#blog-query"')&&subscribeHtml.includes('href="/blog/">Explore more articles')&&!/<a\b[^>]*href="\/feed\.xml"/.test(subscribeHtml),"Live RSS reader chooser or actions missing");
 assert.ok((await(await get("/blog/")).text()).includes('href="/blog/subscribe/">Follow via RSS'),"Live RSS subscription link");
 const missing=await request("/__portfolio_release_check_missing__/");assert.equal(missing.status,404);const missingHtml=await missing.text();assert.ok(missingHtml.includes("Page not found")&&missingHtml.includes('name="robots" content="noindex'),"Missing 404 content or robots exclusion");
 const indexManifest=await get("/indexnow-manifest.json");noindex(indexManifest);noStore(indexManifest);const manifest=await indexManifest.json();assert.deepEqual(Object.keys(manifest.pages).sort(),expectedUrls.slice().sort(),"IndexNow coverage");
 assert.equal((await fetchMarker()).commit,expected,"Deployment changed during static verification");
 report.staticChecksPassed=true;report.indexablePages=urls.length;
 const contact=await request("/api/contact");report.contactHttpStatus=contact.status;
 report.contactContentType=contact.headers.get("content-type")||"not reported";
 console.log(JSON.stringify({staticChecksPassed:true,indexablePages:report.indexablePages,contactHttpStatus:report.contactHttpStatus,contactContentType:report.contactContentType}));
 assert.equal(contact.status,200,"Contact readiness HTTP status: "+contact.status);
 noindex(contact);noStore(contact);assert.match(report.contactContentType,/application\/json/i);const readiness=await contact.json();assert.equal(typeof readiness.ready,"boolean");report.contactConfigurationReady=readiness.ready;console.log(JSON.stringify({contactConfigurationReady:readiness.ready}));assert.equal(readiness.ready,true,"Contact configuration is not ready");

 assert.equal((await fetchMarker()).commit,expected,"Deployment changed during verification");
 report.indexablePages=urls.length;report.result="pass";
 console.log(JSON.stringify(report,null,2));
}catch(error){report.error=String(error.message||error);console.error(report.error);process.exitCode=1;}
finally{if(process.env.RELEASE_REPORT)await writeFile(process.env.RELEASE_REPORT,JSON.stringify(report,null,2)+"\n");}
