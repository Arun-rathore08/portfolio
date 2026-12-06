"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8")),render=require("../lib/render-site.cjs");
const projects=read("content/projects.json"),services=read("content/services.json"),seo=read("content/seo-topics.json"),posts=fs.readdirSync(path.join(root,"content/posts")).filter(f=>f.endsWith(".json")).map(f=>read("content/posts/"+f));
const assets={css:"styles.123456789abc.css",js:"enhance.123456789abc.js",analytics:"analytics.123456789abc.js",siteOrigin:read("config/site.json").origin,profileResponsive:true};
const cloned=x=>JSON.parse(JSON.stringify(x));
const generate=(items,settings=assets)=>render(cloned(projects),cloned(items),cloned(services),settings,cloned(seo));
const normal=generate(posts),repeat=generate(posts);
assert.deepEqual(normal,repeat,"Rendering must be deterministic");
const verifyDirectory=output=>{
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
const fallback=generate(posts,{...assets,profileResponsive:false});
assert.deepEqual(Object.keys(normal),Object.keys(fallback));assert.equal(normal["sitemap.xml"],fallback["sitemap.xml"]);
for(const key of Object.keys(normal).filter(k=>k!=="index.html"&&k!=="about/index.html"))assert.equal(normal[key],fallback[key],"Profile variant must not change "+key);
const fixtures=Array.from({length:Math.max(1,13-posts.length)},(_,i)=>({...cloned(posts[0]),slug:"internal-render-test-fixture-"+i,title:"Internal render test fixture "+i,seoTitle:"Internal render test fixture "+i,description:"Synthetic internal fixture "+i}));
const expanded=generate(posts.concat(fixtures));
verifyDirectory(expanded);assert.ok(expanded["blog/page/2/index.html"],"Pagination regression");
const archiveDescription=expanded["blog/page/2/index.html"].match(/<meta name="description" content="([^"]+)"/)?.[1];assert.ok(archiveDescription&&archiveDescription.length>=110&&archiveDescription.length<=160,"Paginated archive must satisfy SEO description policy");
assert.ok(expanded["sitemap.xml"].includes("/blog/page/2/"));assert.ok(expanded["feed.xml"].includes(fixtures[0].slug));
assert.ok(!normal["sitemap.xml"].includes("internal-render-test-fixture-"),"Fixtures are never published");
const updatedProjects=cloned(projects);
updatedProjects[0].modified="2027-01-01";
const updated=render(updatedProjects,cloned(posts),cloned(services),assets,cloned(seo));
for(const route of ["/","/projects/","/projects/"+updatedProjects[0].slug+"/"]){
  assert.ok(updated["sitemap.xml"].includes("<loc>"+assets.siteOrigin+route+"</loc><lastmod>2027-01-01</lastmod>"),"Sitemap did not pick up the changed project date for "+route);
}
assert.ok(updated["sitemap.xml"].includes("<loc>"+assets.siteOrigin+"/about/</loc></url>"),"About should omit an unknown lastmod");
assert.throws(()=>generate(posts.concat([cloned(posts[0])])),/duplicate slug/i);
assert.throws(()=>render(cloned(projects),cloned(posts),cloned(services),assets,{...cloned(seo),clusters:[]}),/missing topic cluster/i);
console.log(JSON.stringify({renderer:"deterministic",html:Object.keys(normal).filter(x=>x.endsWith(".html")).length,pagination:"pass",invalidContent:"rejected"}));
