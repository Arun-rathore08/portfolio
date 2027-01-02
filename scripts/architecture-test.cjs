"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),render=require("../lib/render-site.cjs");
const projects=read("content/projects.json"),services=read("content/services.json"),seo=read("content/seo-topics.json"),posts=fs.readdirSync(path.join(root,"content/posts")).filter(f=>f.endsWith(".json")).map(f=>read("content/posts/"+f));
const assets={css:"styles.123456789abc.css",js:"enhance.123456789abc.js",analytics:"analytics.123456789abc.js",siteOrigin:read("config/site.json").origin,profileResponsive:true};
const cloned=x=>JSON.parse(JSON.stringify(x));
const generate=(items,settings=assets)=>render(cloned(projects),cloned(items),cloned(services),settings,cloned(seo));
const normal=generate(posts),repeat=generate(posts);
assert.deepEqual(normal,repeat,"Rendering must be deterministic");
const rainprintFile="projects/rainprint-puzzles/index.html",rainprint=projects.find(p=>p.slug==="rainprint-puzzles"),rainprintHtml=normal[rainprintFile];
assert.ok(rainprintHtml.includes('<h2>Play the browser preview</h2>')&&rainprintHtml.includes('href="https://rainprint.arunlabs.co.in/">Play Rainprint Puzzles in your browser</a>'),"Rainprint web preview CTA missing");
assert.ok(rainprintHtml.includes('href="'+rainprint.publicBeta.url+'">'+rainprint.publicBeta.label+'</a>')&&rainprintHtml.includes('href="/rainprint-privacy.html"'),"Android beta and privacy links must remain");
assert.ok(rainprintHtml.includes('15 free browser puzzle levels, five per mode')&&rainprintHtml.includes('separate from the 150-level Android closed test'),"Web and Android scope must remain distinct");
for(const [file,html] of Object.entries(normal))if(file.endsWith(".html")&&file!==rainprintFile)assert.ok(!html.includes('href="https://rainprint.arunlabs.co.in/"'),"Web preview must be restricted to the Rainprint case study");
const withoutPreview=cloned(projects);delete withoutPreview.find(p=>p.slug==="rainprint-puzzles").webPreview;
const optional=render(withoutPreview,cloned(posts),cloned(services),assets,cloned(seo));
assert.ok(!optional[rainprintFile].includes('Play the browser preview')&&optional[rainprintFile].includes(rainprint.publicBeta.url),"Web preview field must be optional");
for(const [file,html] of Object.entries(normal))if(file.endsWith(".html")&&file!==rainprintFile)assert.equal(html,optional[file],"Optional web preview must not change unrelated HTML: "+file);
const invalidPreview=cloned(projects);invalidPreview.find(p=>p.slug==="rainprint-puzzles").webPreview.url="http://rainprint.arunlabs.co.in/";
assert.throws(()=>render(invalidPreview,cloned(posts),cloned(services),assets,cloned(seo)),/Invalid project web preview CTA/);
const verifyDirectory=output=>{
 for(const [file,html] of Object.entries(output)){if(!file.endsWith(".html"))continue;assert.ok(!html.includes("data-push-key="),"VAPID keys must not be embedded in generated HTML");assert.ok(html.includes("data-push-opt-in hidden"),"Push opt-in must be hidden by default");}
  const html=output["index.html"],section=html.split('<section id="portfolio-directory"')[1]?.split("</section>")[0];
  assert.ok(section,"Homepage directory missing");
  const links=[...section.matchAll(/<a href="([^"]+)">/g)].map(m=>m[1]);
  const expected=[...output["sitemap.xml"].matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].slice(assets.siteOrigin.length)).filter(route=>route!=="/");
  assert.deepEqual(links.slice().sort(),expected.slice().sort(),"Directory must link every indexable destination exactly once");
  assert.equal((section.match(/<details class="portfolio-directory-group">/g)||[]).length,(section.match(/<summary>/g)||[]).length,"Native disclosure structure");
  assert.ok(!section.includes(' hidden')&&!section.includes('aria-hidden="true"'),"Directory must remain available to visitors");
  assert.ok(!links.includes("/404/")&&!links.includes("/blog/subscribe/"),"Excluded routes should not enter the directory");
};
verifyDirectory(normal);
const verifyCuration=output=>{const home=output["index.html"],blog=output["blog/index.html"];const section=(html,id)=>html.split('<section id="'+id+'"')[1]?.split("</section>")[0]||"";const urls=(html,kind)=>[...html.matchAll(new RegExp('href="/'+kind+'/([a-z0-9-]+)/"', "g"))].map(m=>m[1]);assert.deepEqual(urls(section(home,"work"),"projects"),seo.homepage.flagshipProjects,"Homepage project curation");assert.deepEqual(urls(section(home,"featured-writing"),"blog"),seo.homepage.featuredArticles,"Homepage article curation");assert.deepEqual(urls(section(blog,"blog-featured"),"blog"),seo.homepage.featuredArticles,"Blog article curation");assert.deepEqual(urls(section(home,"research-highlights"),"projects"),seo.homepage.researchProjects,"Research curation");assert.ok(home.indexOf('<section id="work"')<home.indexOf('class="portfolio-proof home-proof-compact"'),"Work before statistics");assert.ok(!output["blog/page/2/index.html"]?.includes('id="blog-featured"'),"Featured reading only on main archive");};
verifyCuration(normal);
for(const [slug,id] of [["evaluate-rag-before-changing-models","rag-retrieval"],["real-time-ai-voice-agent","voice-latency"],["inventory-forecasting-stockouts","reorder-point"],["moq-vs-case-pack","case-pack"],["inventory-fill-rate-vs-cycle-service-level","inventory-service"]]){const html=normal["blog/"+slug+"/index.html"];assert.ok(html&&html.includes('data-article-utility="'+id+'" hidden')&&html.includes('data-utility-result')&&html.includes("<noscript>"),"Optional calculator and fallback "+slug);}

 // Rehearse a hostname move in memory only; never change the production config.
 const rehearsalOrigin=read("config/site.json").previousOrigin||"https://arunrathore.arunlabs.co.in";
 const migrated=generate(posts,{...assets,siteOrigin:rehearsalOrigin});
 const pathsOf=(output,origin)=>[...output["sitemap.xml"].matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>{const u=new URL(url);assert.equal(u.origin,origin);return u.pathname;}).sort();
 assert.deepEqual(Object.keys(migrated).sort(),Object.keys(normal).sort(),"Domain migration must preserve route set");
 assert.deepEqual(pathsOf(migrated,rehearsalOrigin),pathsOf(normal,assets.siteOrigin),"Sitemap paths must survive a hostname move");
 for(const [file,html] of Object.entries(migrated)){
  if(!file.endsWith(".html"))continue;
  const originalCanonical=normal[file].match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(originalCanonical,"Original canonical missing "+file);
  const canonical=rehearsalOrigin+new URL(originalCanonical).pathname;
  assert.ok(html.includes('<link rel="canonical" href="'+canonical+'">'),"Migrated canonical "+file);
  assert.ok(html.includes('property="og:url" content="'+canonical+'"'),"Migrated OG URL "+file);
  assert.ok(html.includes('data-site-origin="'+rehearsalOrigin+'"'),"Migrated analytics origin "+file);
  assert.equal(html.match(/<meta name="robots" content="([^"]+)"/)?.[1],normal[file].match(/<meta name="robots" content="([^"]+)"/)?.[1],"Robots policy changed "+file);
  const json=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if(json){JSON.parse(json);if(assets.siteOrigin!==rehearsalOrigin)assert.ok(!json.includes(assets.siteOrigin+"/"),"Old structured-data host "+file);}
 }
 assert.ok(migrated["robots.txt"].includes("Sitemap: "+rehearsalOrigin+"/sitemap.xml"));
 for(const p of posts)assert.ok(migrated["feed.xml"].includes(rehearsalOrigin+"/blog/"+p.slug+"/"),"Migrated RSS URL "+p.slug);

const fallback=generate(posts,{...assets,profileResponsive:false});
assert.deepEqual(Object.keys(normal),Object.keys(fallback));assert.equal(normal["sitemap.xml"],fallback["sitemap.xml"]);
for(const key of Object.keys(normal).filter(k=>k!=="index.html"&&k!=="about/index.html"))assert.equal(normal[key],fallback[key],"Profile variant must not change "+key);
const fixtures=Array.from({length:Math.max(1,13-posts.length)},(_,i)=>({...cloned(posts[0]),slug:"internal-render-test-fixture-"+i,title:"Internal render test fixture "+i,seoTitle:"Internal render test fixture "+i,description:"Synthetic internal fixture "+i}));
const expanded=generate(posts.concat(fixtures));
verifyDirectory(expanded);verifyCuration(expanded);assert.ok(expanded["blog/page/2/index.html"],"Pagination regression");
const archiveDescription=expanded["blog/page/2/index.html"].match(/<meta name="description" content="([^"]+)"/)?.[1];assert.ok(archiveDescription&&archiveDescription.length>=110&&archiveDescription.length<=160,"Paginated archive must satisfy SEO description policy");
assert.ok(expanded["sitemap.xml"].includes("/blog/page/2/"));assert.ok(expanded["feed.xml"].includes(fixtures[0].slug));
assert.ok(!normal["sitemap.xml"].includes("internal-render-test-fixture-"),"Fixtures are never published");
const planMove=require("./plan-domain-move.cjs");
const previousOrigin=read("config/site.json").previousOrigin;
if(previousOrigin){
 const rules=normal["_redirects"].trim().split("\n").filter(line=>line.startsWith(previousOrigin+"/"));
 const map=new Map(rules.map(line=>{const [from,to,code]=line.split(/\s+/);assert.equal(code,"301!");return [from,to]}));
 assert.equal(map.size,rules.length,"Duplicate old host redirects");
 const publishedIndexFiles=Object.keys(normal).filter(file=>file.endsWith("index.html"));
 const allRules=normal["_redirects"].trim().split("\n").map(line=>line.split(/\s+/));
 const currentRules=allRules.filter(([from])=>from.startsWith(assets.siteOrigin+"/"));
 const currentMap=new Map(currentRules.map(([from,to,code])=>{assert.equal(code,"301!");return [from,to]}));
 assert.equal(currentMap.size,currentRules.length,"Duplicate current host redirects");
 assert.equal(currentMap.size,publishedIndexFiles.length,"Only generated index filenames can redirect on the current host");
 for(const file of publishedIndexFiles){
  const route="/"+file.slice(0,-"index.html".length),target=assets.siteOrigin+route;
  assert.equal(map.get(previousOrigin+"/"+file),target,"Missing old index filename redirect "+file);
  assert.equal(currentMap.get(assets.siteOrigin+"/"+file),target,"Missing current index filename redirect "+file);
  assert.ok(!currentMap.has(target),"Pretty current route must not redirect "+route);
 }
 for(const route of pathsOf(normal,assets.siteOrigin)){
  assert.equal(map.get(previousOrigin+route),assets.siteOrigin+route,"Missing migration redirect "+route);
  if(route!=="/")assert.equal(map.get(previousOrigin+route.slice(0,-1)),assets.siteOrigin+route,"Missing slashless redirect "+route);
 }
 for(const route of ["/sitemap.xml","/robots.txt","/feed.xml","/blog/subscribe/"])assert.equal(map.get(previousOrigin+route),assets.siteOrigin+route);
 assert.equal(map.get(previousOrigin+"/work"),assets.siteOrigin+"/projects/");
 assert.equal(map.get(previousOrigin+"/blog/how-to-evaluate-a-rag-pipeline-before-changing-the-llm/"),assets.siteOrigin+"/blog/evaluate-rag-before-changing-models/");
 assert.ok(rules.every(rule=>!rule.includes("*")&&!rule.includes("/api/")&&!rule.includes("/404.html")));
 for(const fixture of fixtures)assert.ok(expanded["_redirects"].includes(previousOrigin+"/blog/"+fixture.slug+"/ "+assets.siteOrigin+"/blog/"+fixture.slug+"/ 301!"),"Missing redirect for new article");
 const relativeOnly={...normal,_redirects:normal["_redirects"].split("\n").filter(line=>line.startsWith("/")).join("\n")};
 const future=planMove({origin:assets.siteOrigin,output:relativeOnly},"https://future.example.test");
 assert.equal(future.indexablePages,pathsOf(normal,assets.siteOrigin).length);
 assert.throws(()=>planMove({origin:assets.siteOrigin,output:relativeOnly},assets.siteOrigin));
 console.log(JSON.stringify({migrationRedirects:rules.length,canonicalPages:pathsOf(normal,assets.siteOrigin).length,newArticleCoverage:"pass"}));
}

const updatedProjects=cloned(projects);
// Keep the simulated edit newer than every published page, including new posts.
const latestDate=[...normal["sitemap.xml"].matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)].map(match=>match[1]).sort().at(-1);
const editDate=new Date(Date.parse(latestDate)+86400000).toISOString().slice(0,10);
updatedProjects[0].modified=editDate;
const updated=render(updatedProjects,cloned(posts),cloned(services),assets,cloned(seo));
for(const route of ["/","/projects/","/projects/"+updatedProjects[0].slug+"/"]){
  assert.ok(updated["sitemap.xml"].includes("<loc>"+assets.siteOrigin+route+"</loc><lastmod>"+editDate+"</lastmod>"),"Sitemap did not pick up the changed project date for "+route);
}
assert.ok(updated["sitemap.xml"].includes("<loc>"+assets.siteOrigin+"/about/</loc></url>"),"About should omit an unknown lastmod");
assert.throws(()=>generate(posts.concat([cloned(posts[0])])),/duplicate slug/i);
assert.throws(()=>render(cloned(projects),cloned(posts),cloned(services),assets,{...cloned(seo),clusters:[]}),/missing topic cluster/i);
console.log(JSON.stringify({renderer:"deterministic",html:Object.keys(normal).filter(x=>x.endsWith(".html")).length,pagination:"pass",invalidContent:"rejected"}));

// Explicit reviewed PostgreSQL RSS is independent of the mixed general feed.
const pgSlugs=["postgres-advisory-lock","postgresql-explain-analyze","postgresql-keyset-pagination"];
const pgFeed=normal["feed-postgresql.xml"];
const pgItems=xml=>[...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m=>m[1]);
const pgLinks=xml=>pgItems(xml).map(item=>item.match(/<link>([^<]+)<\/link>/)?.[1]);
const {e:xmlEscape,bpath:blogPath}=require("../lib/render-helpers.cjs");
assert.deepEqual(pgLinks(pgFeed),pgSlugs.map(s=>assets.siteOrigin+"/blog/"+s+"/"));
assert.ok(pgFeed.includes('xmlns:dc="http://purl.org/dc/elements/1.1/"')&&pgFeed.includes('<language>en</language>'));
assert.ok(pgFeed.includes('<title>Arun Rathore | PostgreSQL technical articles</title>')&&pgFeed.includes('<atom:link href="'+assets.siteOrigin+'/feed-postgresql.xml" rel="self" type="application/rss+xml"/>'));
for(const [i,slug] of pgSlugs.entries()){
 const p=posts.find(x=>x.slug===slug),url=assets.siteOrigin+blogPath(p),item=pgItems(pgFeed)[i];
 assert.ok(item.includes("<title>"+xmlEscape(p.title)+"</title>"));
 assert.ok(item.includes('<guid isPermaLink="true">'+url+'</guid>')&&item.includes("<dc:creator>Arun Rathore</dc:creator>"));
 assert.ok(item.includes("<pubDate>"+new Date(p.date+"T00:00:00+05:30").toUTCString()+"</pubDate>"));
 assert.ok(item.includes("<description>"+xmlEscape(p.description+"\n\n"+p.sections[0].paragraphs[0]+"\n\nAI-assisted editorial.")+"</description>"));
 const html=normal["blog/"+slug+"/index.html"];
 assert.ok(html.includes('<link rel="canonical" href="'+url+'">')&&html.includes('Published by <a href="/about/">Arun Rathore</a> · AI-assisted editorial'));
 assert.ok(normal["feed.xml"].includes(url)&&normal["sitemap.xml"].includes(url));
}
assert.ok(!/\/services\/|\/projects\/|<a[ >]|<content:encoded>|<enclosure>|<author>/i.test(pgFeed),"No promotional links, markup or email required in curated feed");
assert.ok(!normal["sitemap.xml"].includes("/feed-postgresql.xml")&&!normal["index.html"].includes("/feed-postgresql.xml")&&!normal["_redirects"].includes("/feed-postgresql.xml"));
assert.deepEqual(pgLinks(migrated["feed-postgresql.xml"]),pgSlugs.map(s=>rehearsalOrigin+"/blog/"+s+"/"));
assert.equal(expanded["feed-postgresql.xml"],pgFeed,"New posts must not be auto-syndicated");
const finalizePg=require("../lib/search-output.cjs");
const isolatedFeed=items=>finalizePg({origin:"https://feed.example.test",posts:items,assets:{},e:xmlEscape,bpath:blogPath,out:{},routes:[],lastmods:{}})["feed-postgresql.xml"];
const selectedPg=cloned(posts.filter(p=>pgSlugs.includes(p.slug)));
const tagProbe=cloned(selectedPg);tagProbe[0].title="A & B < C > D \"E\" 'F'";tagProbe[0].description="Literal </description> & text";tagProbe[0].sections[0].paragraphs[0]="<script>literal only</script> 💡";
const escapedFeed=isolatedFeed(tagProbe);
assert.ok(escapedFeed.includes("A &amp; B &lt; C &gt; D &quot;E&quot; &#39;F&#39;")&&escapedFeed.includes("Literal &lt;/description&gt; &amp; text")&&escapedFeed.includes("&lt;script&gt;literal only&lt;/script&gt; 💡"));
assert.ok(!escapedFeed.includes("<script>"));
assert.throws(()=>isolatedFeed(selectedPg.slice(1)),/exactly one reviewed PostgreSQL feed article/);
assert.throws(()=>isolatedFeed(selectedPg.concat([cloned(selectedPg[0])])),/exactly one reviewed PostgreSQL feed article/);
const invalidPg=cloned(selectedPg);invalidPg[0].description="bad\u0000xml";assert.throws(()=>isolatedFeed(invalidPg),/Invalid PostgreSQL feed text/);
const invalidDatePg=cloned(selectedPg);invalidDatePg[0].date="2026-02-30";assert.throws(()=>isolatedFeed(invalidDatePg),/Invalid PostgreSQL feed publication date/);
const unreviewedPg={...cloned(selectedPg[0]),slug:"postgresql-unreviewed-test",title:"PostgreSQL unreviewed title"};
assert.equal(isolatedFeed(selectedPg.concat([unreviewedPg])),isolatedFeed(selectedPg));
console.log(JSON.stringify({postgresqlFeed:"pass",reviewedItems:pgItems(pgFeed).length,ordinaryFeedUnchangedForPromotionScope:true}));
