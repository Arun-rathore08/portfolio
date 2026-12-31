'use strict';
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.join(__dirname,"..","dist"),origin=require("../config/site.json").origin;
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)]);
const files=walk(root).filter(f=>f.endsWith("index.html"));
const pages=new Map(files.map(f=>{const rel=path.relative(root,f).split(path.sep).join("/");return [rel==="index.html"?"/":"/"+rel.replace(/index\.html$/,""),fs.readFileSync(f,"utf8")]}));
const sitemap=fs.readFileSync(path.join(root,"sitemap.xml"),"utf8"),urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert.equal(new Set(urls).size,urls.length,"Duplicate sitemap URL");
for(const url of urls){assert.ok(url.startsWith(origin+"/")&&pages.has(url.slice(origin.length)),"Missing sitemap page "+url);}
const headers=fs.readFileSync(path.join(root,"_headers"),"utf8");assert.ok(headers.includes("Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()"),"Missing permissions policy");assert.ok(headers.includes("Content-Security-Policy-Report-Only:")&&headers.includes("object-src 'none'")&&headers.includes("form-action 'self'")&&!headers.includes("\n  Content-Security-Policy:"),"Candidate CSP must remain report-only");assert.ok(!headers.includes("report-uri")&&!headers.includes("report-to"),"Unexpected CSP report collector");
const textLength=value=>[...value.replace(/&(?:amp|lt|gt|quot|#39);/g,"_")].length;
const included=new Set(urls),titles=new Set(),descriptions=new Set(),inbound=new Map([...pages.keys()].map(x=>[x,new Set()]));
for(const [route,h] of pages){
  const title=h.match(/<title>([^<]+)<\/title>/)?.[1],desc=h.match(/<meta name="description" content="([^"]+)"/)?.[1],canonical=h.match(/<link rel="canonical" href="([^"]+)"/)?.[1],robots=h.match(/<meta name="robots" content="([^"]+)"/)?.[1];
  assert.ok(title&&desc&&robots,"Missing metadata "+route);assert.ok(h.includes('data-site-origin="'+origin+'"'),"Configured origin mismatch "+route);assert.equal(canonical,origin+route,"Canonical "+route);assert.equal(h.match(/<meta property="og:url" content="([^"]+)"/)?.[1],canonical,"Open Graph URL "+route);assert.equal(h.match(/<meta property="og:description" content="([^"]+)"/)?.[1],desc,"Open Graph description "+route);assert.equal(h.match(/<meta property="og:title" content="([^"]+)"/)?.[1],title,"Open Graph title "+route);
  assert.equal((h.match(/<h1(?=[\s>])[^>]*>/gi)||[]).length,1,"H1 "+route);assert.ok(!titles.has(title),"Duplicate title "+route);titles.add(title);
  assert.ok(!descriptions.has(desc),"Duplicate description "+route);descriptions.add(desc);
  assert.equal(included.has(canonical),!robots.includes("noindex"),"Sitemap/robots mismatch "+route);
  if(included.has(canonical)){
    assert.ok(textLength(title)<=60,"Title exceeds the portfolio editorial limit of 60 characters: "+route);
    const descriptionLength=textLength(desc);
    assert.ok(descriptionLength>=110&&descriptionLength<=160,"Description is outside the portfolio editorial range of 110–160 characters: "+route);
  }
  for(const m of h.matchAll(/<link rel="preload" as="font" type="font\/ttf" href="(\/fonts\/[a-z0-9.-]+\.ttf)" crossorigin>/g)){assert.ok(fs.statSync(path.join(root,m[1])).size>0,"Missing local preloaded font "+m[1]);}
  for(const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(m[1]);
  for(const m of h.matchAll(/<a\b[^>]*href="(\/[^"#?]*)"/g)){const target=m[1];if(target.endsWith("/")){assert.ok(pages.has(target),"Broken route "+route+" -> "+target);if(route!==target)inbound.get(target).add(route)}else assert.ok(fs.existsSync(path.join(root,target)),"Broken file "+target);}
  assert.ok(!h.includes("googletagmanager.com/gtm.js")&&!h.includes("clarity.ms/tag/"),"Direct tracking script "+route);
}
for(const [route,sources] of inbound)if(route!=="/"&&included.has(origin+route))assert.ok(sources.size,"Orphan "+route);
assert.ok(pages.has("/resume/")&&included.has(origin+"/resume/"),"Public resume must be indexable");
const serviceRoutes=[...pages.keys()].filter(x=>/^\/services\/[^/]+\/$/.test(x));assert.equal(serviceRoutes.length,5);
for(const route of serviceRoutes){assert.ok(inbound.get(route).size>=3,"Insufficient service links "+route);assert.ok((pages.get(route).match(/<details>/g)||[]).length>=4,"Missing service FAQs "+route);}
const projectRecords=JSON.parse(fs.readFileSync(path.join(__dirname,"..","content","projects.json"),"utf8"));
for(const p of projectRecords){
  const route="/projects/"+p.slug+"/",h=pages.get(route);
  assert.ok(h,"Missing project "+route);
  assert.ok(!("outcome" in p),"Legacy outcome field "+route);
  if(p.sources!==undefined){assert.ok(Array.isArray(p.sources)&&p.sources.length&&p.sources.every(s=>s.title&&/^https:\/\/[^\s]+$/.test(s.url)),"Invalid research references "+route);assert.ok(h.includes('id="research-references"'),"Missing research reference section "+route);for(const s of p.sources)assert.ok(h.includes(s.url.replace(/&/g,"&amp;")),"Missing research reference "+route);}
  if(p.slug==="stemcut-stereo"){assert.ok(!h.includes("https://share.gemini.google/")&&!h.includes("Watch the concept video on Gemini"),"StemCut concept video must not be replaced with an external share link");}
  if(p.slug==="stemcut-stereo"){assert.ok(p.category==="Independent research concept"&&!p.metrics&&!p.achievement&&!p.url,"Research concept must not imply a completed product");assert.ok(h.includes('href="/blog/run-local-llm-without-gpu/"'),"Missing related local inference article");}
  assert.ok(p.projectStatus&&h.includes("<h2>Current development status</h2>"),"Missing project status "+route);
  assert.ok(p.limitations&&h.includes("<h2>Limitations and future considerations</h2>"),"Missing limitations "+route);
  assert.equal(h.includes("<h2>Evaluation results</h2>"),Boolean(p.metrics?.length),"Unexpected results section "+route);
  assert.equal(h.includes("<h2>Technical achievements</h2>"),Boolean(p.achievement),"Unexpected achievement section "+route);
  if(p.metrics?.length)assert.ok(p.metricsNote,"Metrics require evaluation context "+route);
  if(p.cardMetric)assert.ok(p.metrics?.length&&p.metricsNote,"Card metric requires contextual results "+route);
}
const visuals=require("../content/evidence-visuals.json");for(const [slug,v] of Object.entries(visuals)){const page=pages.get("/projects/"+slug+"/");assert.ok(page&&page.includes('src="/evidence/'+v.file+'"')&&page.includes('width="'+v.width+'" height="'+v.height+'"')&&page.includes('loading="lazy"')&&(v.privateRepository===true?v.source===undefined&&page.includes(v.sourceLabel+" (private repository)"):page.includes(v.source)),"Evidence image and source "+slug);const file=path.join(root,"evidence",v.file),svg=fs.readFileSync(file,"utf8");assert.ok(fs.statSync(file).size<30000&&svg.includes('viewBox="0 0 '+v.width+' '+v.height+'"')&&!/<script|<foreignObject|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(svg),"Evidence asset must be small and self-contained "+slug);}
for(const p of projectRecords){const figures=p.figures||[],h=pages.get("/projects/"+p.slug+"/");assert.equal(new Set(figures.map(v=>v.file)).size,figures.length,"Duplicate project figure "+p.slug);for(const v of figures){assert.ok(h.includes('src="/evidence/'+v.file+'"')&&h.includes('width="'+v.width+'" height="'+v.height+'"')&&h.includes('loading="lazy"')&&h.includes('alt="')&&h.includes(v.caption),"Project figure markup "+p.slug);const file=path.join(root,"evidence",v.file);if(v.file.endsWith(".webp")){const bytes=fs.readFileSync(file);assert.ok(bytes.length<=100000&&bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP","Invalid raster project figure "+v.file);assert.deepEqual(bytes,fs.readFileSync(path.join(__dirname,"..","site","evidence",v.file)));continue;}const svg=fs.readFileSync(file,"utf8");assert.ok(fs.statSync(file).size<30000&&svg.includes('viewBox="0 0 '+v.width+' '+v.height+'"')&&!/<script|<foreignObject|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(svg),"Invalid project figure "+v.file);}}
for(const p of projectRecords){const v=p.conceptVisual;if(!v)continue;const h=pages.get("/projects/"+p.slug+"/");const file=path.join(root,"illustrations",v.file),bytes=fs.readFileSync(file);assert.ok(h.includes('src="/illustrations/'+v.file+'"')&&h.includes('width="'+v.width+'" height="'+v.height+'"')&&h.includes(v.caption)&&h.includes(v.alt),"Concept illustration markup "+p.slug);assert.ok(bytes.length<100000&&bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP","Concept illustration format and size "+p.slug);}
for(const p of projectRecords){const v=p.conceptVideo;if(!v)continue;const h=pages.get("/projects/"+p.slug+"/"),bytes=fs.readFileSync(path.join(root,"videos",p.slug+".mp4"));assert.ok(h.includes('<video controls playsinline preload="none"')&&h.includes('src="/videos/'+p.slug+'.mp4" type="video/mp4"')&&h.includes(v.description)&&h.includes('poster="/illustrations/'+p.conceptVisual.file+'"'),"Native concept video "+p.slug);assert.ok(bytes.length>16&&bytes.length<=10*1024*1024&&bytes.toString("ascii",4,8)==="ftyp","Published MP4 integrity "+p.slug);assert.deepEqual(bytes,fs.readFileSync(path.join(__dirname,"..","site","videos",v.file)),"Published video must contain original uploaded media");}
const researchOnly=new Set(require("../content/research.json").researchOnlyProjects||[]);
const catalogue=pages.get("/projects/");
assert.ok(catalogue&&catalogue.includes('data-filter-grid class="project-catalogue"'),"Project catalogue missing");
assert.equal((catalogue.match(/data-project-group>/g)||[]).length,4,"Project groups missing");
assert.equal((catalogue.match(/<article class="card" data-filter=/g)||[]).length,projectRecords.filter(p=>!researchOnly.has(p.slug)).length,"Project card coverage");
for(const p of projectRecords){
  const link='href="/projects/'+p.slug+'/"';
  assert.equal(catalogue.includes(link),!researchOnly.has(p.slug),"Project catalogue classification "+p.slug);
  if(p.flow?.length&&!p.evidence?.steps?.length&&!p.flagship){
    const page=pages.get("/projects/"+p.slug+"/");
    assert.ok(page.includes('<ol class="flow-diagram">'),"Semantic architecture list missing "+p.slug);
    assert.ok(!page.includes('class="flow-number"'),"Duplicate workflow numbering "+p.slug);
  }
}
for(const id of ["featured","independent","professional","earlier"]){
  assert.ok(catalogue.includes('href="#'+id+'"')&&catalogue.includes('id="'+id+'" class="project-group"'),"Missing group navigation "+id);
}
assert.ok(catalogue.includes('id="projects-query"')&&!catalogue.includes("data-project-filter="),"Use one project search, not dropdown filters");
assert.ok(pages.get("/blog/").includes('<details class="topic-disclosure">'),"Blog topics should be compact and crawlable");
const rssPage=pages.get("/blog/subscribe/");
assert.ok(rssPage?.includes('<h1>Follow the blog</h1>')&&rssPage.includes('href="https://feedly.com/i/subscription/feed/'+encodeURIComponent(origin+"/feed.xml")+'"')&&rssPage.includes('data-rss-copy')&&rssPage.includes('value="'+origin+'/feed.xml" readonly')&&rssPage.includes('href="/blog/#blog-query"')&&rssPage.includes('href="/blog/">Explore more articles')&&!/<a\b[^>]*href="\/feed\.xml"/.test(rssPage),"RSS reader chooser or actions missing");
assert.ok(pages.get("/blog/").includes('href="/blog/subscribe/">Follow via RSS')&&!included.has(origin+"/blog/subscribe/"),"RSS subscription page routing or noindex");
assert.ok(pages.get("/blog/").includes('rel="alternate" type="application/rss+xml"')&&fs.readFileSync(path.join(root,"feed.xml"),"utf8").includes('<rss version="2.0">'),"RSS autodiscovery or feed missing");
const home=pages.get("/"),about=pages.get("/about/"),resume=pages.get("/resume/");
const role="AI Engineer | Generative AI, AI Agents &amp; Python Backend Development";
for(const [route,h] of [["/",home],["/about/",about],["/resume/",resume]]){
  assert.ok(h.includes(role),"Inconsistent professional positioning "+route);
  assert.ok(h.includes("https://github.com/Arun-rathore08")&&h.includes("https://github.com/08arunrathore-debug"),"Missing GitHub profile "+route);
}
assert.equal((about.match(/class="expertise-card"/g)||[]).length,6,"Expertise grouping");
assert.ok(home.includes('class="hero-role"'),"Missing homepage role");
assert.ok(home.includes('class="portfolio-stats"')&&home.includes('href="/resume/">View web resume'),"Missing portfolio overview or web resume");
assert.ok(home.includes("<dt>Projects &amp; research</dt><dd>"+projectRecords.length+"</dd>"),"Project count must be derived from content");
for(const p of projectRecords.filter(p=>Boolean(p.flagship))){const h=pages.get("/projects/"+p.slug+"/");assert.ok(p.flagship&&h.includes('class="flagship-overview"')&&h.includes('id="flagship-architecture"')&&h.includes('id="flagship-example"')&&h.includes('id="flagship-validation"')&&h.includes('class="flow-diagram flagship-flow"'),"Incomplete flagship showcase "+p.slug);assert.ok(h.includes("not claims that new tests have been completed"),"Missing evaluation disclosure "+p.slug);assert.ok(h.includes('href="#flagship-architecture"')&&h.includes('href="#flagship-example"'),"Missing case study section navigation "+p.slug);}
for(const h of [home,about]){
  const schema=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const person=schema["@graph"].find(x=>x["@type"]==="Person");
  assert.ok(person&&person.jobTitle==="AI Engineer"&&person.sameAs.includes("https://github.com/08arunrathore-debug"),"Incomplete Person profile");
}
for(const p of projectRecords){
  const route="/projects/"+p.slug+"/",h=pages.get(route);
  assert.equal(h.includes('class="implementation-evidence"'),Boolean(p.evidence),"Evidence section mismatch "+route);
  if(!p.evidence)continue;
  const v=p.evidence;
  assert.ok(v.heading&&v.intro&&v.note&&v.sources?.length,"Missing evidence context "+route);
  for(const s of v.sources){
    if(s.privateRepository===true){assert.ok(s.url===undefined&&h.includes(require("../lib/render-helpers.cjs").e(s.title)+" (private repository)"),"Missing private source title "+route);continue;}
    assert.ok(/^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[a-f0-9]{40}\//.test(s.url),"Evidence link must pin a public revision "+route);
    assert.ok(h.includes(s.url),"Missing source link "+route);
  }
  if(v.steps?.length)assert.ok(h.includes('class="evidence-steps"'),"Missing source-informed workflow "+route);
  if(v.table)assert.ok(v.table.rows.every(row=>row.length===v.table.columns.length)&&h.includes('class="evidence-table"'),"Evidence table mismatch "+route);
}
// Crawl the generated HTML from the homepage, not just individual inbound counts.
const depth=new Map([["/",0]]),queue=["/"];
while(queue.length){const route=queue.shift(),h=pages.get(route)||"";for(const m of h.matchAll(/<a\b[^>]*href="(\/[^"#?]*)"/g)){const target=m[1];if(pages.has(target)&&!depth.has(target)){depth.set(target,depth.get(route)+1);queue.push(target);}}}
for(const url of included)assert.ok(depth.has(url.slice(origin.length)),"Indexable page unreachable from homepage "+url);
const seoTopics=JSON.parse(fs.readFileSync(path.join(__dirname,"..","content","seo-topics.json"),"utf8"));
// Private source records must remain identifiable without publishing unusable hyperlinks.
for(const [route,h] of pages)assert.ok(!/https:\/\/(?:www\.)?github\.com\/08arunrathore-debug\/(?:heat-ops|stemcut-stereo)(?:[\/?"#]|$)/i.test(h),"Private repository URL exposed "+route);
for(const p of projectRecords)if(p.privateRepository===true){assert.equal(p.url,undefined);assert.ok(pages.get("/projects/"+p.slug+"/").includes("Source repository is private."));}
const blogRecords=fs.readdirSync(path.join(__dirname,"..","content","posts")).filter(f=>f.endsWith(".json")).map(f=>JSON.parse(fs.readFileSync(path.join(__dirname,"..","content","posts",f),"utf8")));
for(const p of blogRecords)for(const s of p.sources)if(s.privateRepository===true){assert.equal(s.url,undefined);assert.ok(pages.get("/blog/"+p.slug+"/").includes(require("../lib/render-helpers.cjs").e(s.title)+" (private repository)"),"Missing private blog reference "+p.slug);}
const articleRoutes=blogRecords.map(p=>"/blog/"+p.slug+"/");
// Fail on unexpected exclusion even if both the sitemap and HTML agree.
const {categorySlug}=require("../lib/render-helpers.cjs");
const categoryCounts=new Map();for(const p of blogRecords)categoryCounts.set(p.category,(categoryCounts.get(p.category)||0)+1);
const curatedTopicSlugs=new Set(["ai-agents-mcp","rag-llm-engineering","document-engineering-privacy","ai-engineering"]);
const expectedNoindex=new Set(["/blog/subscribe/",...[...categoryCounts].filter(([category,count])=>!curatedTopicSlugs.has(categorySlug(category))&&count<2).map(([category])=>"/blog/category/"+categorySlug(category)+"/")]);
for(const category of categoryCounts.keys()){const slug=categorySlug(category),route="/blog/category/"+slug+"/";if(curatedTopicSlugs.has(slug)){assert.ok(included.has(origin+route)&&pages.get(route)?.includes('class="reading topic-context"'),"Curated topic must be indexable with useful context: "+route);}}
const actualNoindex=[...pages].filter(([,html])=>/<meta name="robots" content="[^"]*\bnoindex\b/.test(html)).map(([route])=>route);
assert.deepEqual(actualNoindex.sort(),[...expectedNoindex].sort(),"Unexpected HTML indexing exclusions");
for(const route of ["/","/about/","/contact/","/projects/","/blog/","/services/","/research/","/privacy/","/resume/",...serviceRoutes,...articleRoutes])assert.ok(included.has(origin+route),"Important page missing from sitemap: "+route);
const noindex404=fs.readFileSync(path.join(root,"404.html"),"utf8");
assert.ok(noindex404.includes('name="robots" content="noindex'),"404 must remain excluded");
console.log("Intentional HTML noindex routes: "+[...expectedNoindex,"/404.html"].join(", "));
assert.ok(pages.get("/blog/").includes('class="related topic-hub"'),"Missing topic hub");
for(const p of blogRecords){
  const route="/blog/"+p.slug+"/",h=pages.get(route);
  assert.ok(h&&included.has(origin+route),"Article missing or not indexable "+route);
  const expected=seoTopics.articleProjects[p.slug]??p.projects;
  if(expected)for(const id of expected.slice(0,3))assert.ok(h.includes('href="/projects/'+id+'/"'),"Missing curated article project link "+route+" "+id);
}
for(const p of projectRecords)assert.ok(included.has(origin+"/projects/"+p.slug+"/"),"Project not indexable "+p.slug);
const servicesRecords=JSON.parse(fs.readFileSync(path.join(__dirname,"..","content","services.json"),"utf8"));
for(const s of servicesRecords){const h=pages.get("/services/"+s.slug+"/");for(const id of s.projects)assert.ok(h.includes('href="/projects/'+id+'/"'),"Missing service case study "+s.slug+" "+id);}
for(const s of servicesRecords){
  const route="/services/"+s.slug+"/",h=pages.get(route);
  assert.ok(s.deliverables.length>=5&&s.engagement.checks.length>=3&&s.engagement.brief.length>=3,"Incomplete concrete service scope "+route);
  for(const text of ['<h2>Who this service is for</h2>','<h2 id="service-deliverables">What you receive</h2>','<h3>Example acceptance criteria</h3>','<h2 id="service-brief">Prepare your project brief</h2>','<h2>Scope, cost and delivery</h2>','href="/contact/#portfolio-contact-form"'])assert.ok(h.includes(text),"Missing service conversion content "+route+" "+text);
  assert.ok(pages.get("/contact/").includes('href="'+route+'#service-brief"'),"Missing service brief link on contact "+route);
}
const contact=pages.get("/contact/");
assert.ok(contact.includes('src="/arun-contact-portrait.webp" width="760" height="711"')&&fs.statSync(path.join(root,"arun-contact-portrait.webp")).size<=100000,"Contact portrait missing or oversized");
assert.ok(contact.includes('id="portfolio-contact-form"')&&contact.includes('method="post" action="/api/contact"')&&contact.includes('id="contact-message-hint"'),"Contact form integration or guidance missing");
for(const h of pages.values())for(const m of h.matchAll(/href="(\/[^"#?]*?)#(service-brief|portfolio-contact-form)"/g)){assert.ok(pages.get(m[1])?.includes('id="'+m[2]+'"'),"Broken service enquiry anchor "+m[0]);}
for(const [route,h] of pages){
  assert.ok(h.includes('<main id="main" class="wrap" tabindex="-1">')&&h.includes('href="#main"'),"Missing accessible skip target "+route);
  assert.ok(h.includes('id="analytics-consent" role="region" aria-labelledby="analytics-consent-title"'),"Consent region label "+route);
  for(const img of h.matchAll(/<img\b[^>]*>/g)){
    assert.ok(/\balt="[^"]*"/.test(img[0]),"Missing image alt "+route);
    assert.ok(/\bwidth="\d+"/.test(img[0])&&/\bheight="\d+"/.test(img[0]),"Missing intrinsic image size "+route);
  }
}
assert.ok(pages.get("/contact/").includes('class="contact-trap" hidden aria-hidden="true"'),"Honeypot exposed");
const topicLabels=new Set([...catalogue.matchAll(/<article class="card" data-filter="([^"]+)"/g)].map(m=>m[1]));
assert.equal(topicLabels.size,6,"Project topic count");
for(const p of projectRecords){
 const h=pages.get("/projects/"+p.slug+"/");
 const escaped=p.title.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
 assert.ok(h.includes("<h1>"+escaped+"</h1>"),"Project visible name mismatch "+p.slug);
}
for(const h of pages.values())assert.ok(h.indexOf('id="analytics-consent"')<h.indexOf('<header'),"Consent panel must precede primary navigation");
assert.ok(home.includes('href="/projects/"')&&home.includes(">Projects</a>"),"Project navigation label");
const portraitEnabled=require("../config/site.json").portraitEnabled!==false;
if(portraitEnabled)assert.ok(about.includes('loading="lazy"'),"About portrait lazy loading");
const socialImages=new Set();
for(const [route,h] of pages){
 const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]||"{}")["@graph"]||[];
 const article=graph.find(x=>x["@type"]==="BlogPosting"),social=h.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
 assert.ok(social&&social.startsWith(origin+"/"),"Invalid social image "+route);
 assert.ok(fs.existsSync(path.join(root,social.slice(origin.length+1))),"Missing social image "+route);
 if(article){assert.equal(article.author?.["@id"],origin+"/#person","Missing article attribution "+route);assert.equal(article.author?.url,origin+"/about/","Article attribution URL "+route);assert.ok(h.includes("AI-assisted editorial")&&h.includes("Published by"),"Missing disclosure "+route);assert.equal(article.image?.[0],social,"Article image mismatch "+route);assert.ok(!socialImages.has(social)&&social.includes("/social/article-"),"Repeated article image "+route);socialImages.add(social);}
 if(route==="/")assert.ok(graph.some(x=>x["@type"]==="WebPage")&&!graph.some(x=>x["@type"]==="ProfilePage"),"Homepage schema");
}
for(const p of projectRecords.filter((p,i)=>i<6||p.socialCard)){const h=pages.get("/projects/"+p.slug+"/");assert.ok(h.includes("/social/project-"+p.slug+".png"),"Missing project social image "+p.slug);}
for(const m of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g))assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(m[1])&&Number.isFinite(Date.parse(m[1])),"Invalid sitemap lastmod");
for(const p of projectRecords){assert.ok(p.detailSections.length>=4,"Missing Phase 12 project-specific detail "+p.slug);}
for(const p of blogRecords){const h=pages.get("/blog/"+p.slug+"/");for(const s of p.sections){if(s.table){assert.ok(h.includes('class="evidence-table"'),"Article technical table not rendered "+p.slug);assert.ok(s.table.rows.every(row=>row.length===s.table.columns.length),"Invalid article table "+p.slug);}}}
const release=JSON.parse(fs.readFileSync(path.join(root,"deployment.json"),"utf8"));
assert.equal(release.indexablePages,urls.length,"Deployment marker count");
assert.ok(release.commit===null||/^[a-f0-9]{40}$/.test(release.commit),"Invalid deployment marker SHA");
assert.ok(Number.isFinite(Date.parse(release.builtAt)),"Invalid deployment timestamp");
const pinnedNode=fs.readFileSync(path.join(__dirname,"..",".nvmrc"),"utf8").trim();
assert.equal(release.nodeVersion,process.versions.node,"Build runtime marker");
assert.equal(process.versions.node,pinnedNode,"Use the pinned Node.js release before running npm test");
if(portraitEnabled){
for(const h of [home,about]){
 assert.ok(h.includes('src="/arun-rathore-ai-engineer.jpeg"')&&h.includes('alt="Arun Rathore, AI engineer"'),"Stable portrait fallback missing");
 assert.equal(h.includes('type="image/webp" srcset='),Boolean(release.profileImage?.optimized),"Portrait markup mismatch");
}
if(process.env.REQUIRE_PROFILE_OPTIMIZATION==="1")assert.ok(release.profileImage?.optimized,"Production portrait optimization missing");
if(release.profileImage?.optimized){
 for(const [name,size] of Object.entries(release.profileImage.variants)){
  assert.ok(/^[a-z0-9.-]+$/.test(name)&&size>0&&size<=150000&&size<release.profileImage.originalBytes,"Invalid portrait asset "+name);
  assert.equal(fs.statSync(path.join(root,name)).size,size,"Portrait file size "+name);
  assert.ok(home.includes("/"+name)&&about.includes("/"+name),"Portrait variant not referenced "+name);
 }
 assert.equal(Object.keys(release.profileImage.variants).length,4,"Portrait variant coverage");
}
}else{
 assert.equal(release.profileImage?.optimized,false,"Disabled portrait release");
 for(const name of ["arun-rathore-ai-engineer.jpeg","arun-rathore-ai-engineer-240.jpeg","arun-rathore-ai-engineer-240.webp","arun-rathore-ai-engineer-480.webp"])assert.ok(!fs.existsSync(path.join(root,name)),"Old portrait must not be published: "+name);
 for(const h of [home,about])assert.ok(!h.includes("arun-rathore-ai-engineer")&&!h.includes('class="profile-photo')&&h.includes("without-portrait"),"Disabled portrait markup");
}
console.log(JSON.stringify({pages:pages.size,indexable:urls.length,serviceLinks:Object.fromEntries(serviceRoutes.map(r=>[r,inbound.get(r).size])),maximumCrawlDepth:Math.max(...[...included].map(url=>depth.get(url.slice(origin.length)))),result:"pass"},null,2));

// Contextual links must be crawlable in the intended section, not just in related reading.
for(const p of blogRecords){const html=pages.get("/blog/"+p.slug+"/");for(const [i,s] of p.sections.entries()){const block=html.split('<section class="article-section" id="section-'+(i+1)+'">')[1]?.split("</section>")[0];for(const link of s.reading||[]){const collection={project:"projects",service:"services",article:"blog"}[link.kind??"article"];assert.ok(block?.includes('href="/'+collection+'/'+link.slug+'/"'),"Missing section-level link "+p.slug+" -> "+link.slug);}}}
for(const slug of ["unified-ai-system","realtime-lms","shuledirect","stockzero","hr-data-migration","pdf-proof","heatops","automated-presentations"]){assert.ok(home.includes('href="/projects/'+slug+'/"'),"Missing homepage capability link "+slug);}

const researchHub=pages.get("/research/");
assert.ok(researchHub&&included.has(origin+"/research/")&&researchHub.includes('rel="canonical" href="'+origin+'/research/"'),"Research hub must be indexable at its canonical URL");
assert.ok(researchHub.includes('id="research-notes"')&&researchHub.includes('id="case-studies"')&&researchHub.includes('"@type":"CollectionPage"')&&researchHub.includes('"@type":"ItemList"'),"Research hub structure");
for(const group of require("../content/research.json").groups)for(const {kind,slug} of group.items){const url=(kind==="project"?"/projects/":"/blog/")+slug+"/";assert.ok(pages.has(url)&&researchHub.includes('href="'+url+'"'),"Research entry missing: "+url);}
for(const slug of researchOnly){const route="/projects/"+slug+"/",detail=pages.get(route);assert.ok(detail&&researchHub.includes('href="'+route+'"')&&included.has(origin+route),"Research-only page missing or excluded "+slug);assert.ok(detail.includes('class="more" href="/research/"'),"Research back link "+slug);}
const curated=require("../content/seo-topics.json");
for(const slug of curated.homepage.researchProjects)assert.ok(home.includes('href="/projects/'+slug+'/"'),"Research project missing from homepage: "+slug);
for(const slug of curated.homepage.featuredArticles)assert.ok(home.includes('href="/blog/'+slug+'/"'),"Featured article missing from homepage: "+slug);
for(const [source,targets] of Object.entries(curated.projectRelated))for(const slug of targets)assert.ok(pages.get("/projects/"+source+"/").includes('href="/projects/'+slug+'/"'),"Curated project link missing: "+source+" -> "+slug);

// Phase 4: curated relationships must be visible, not merely present in JSON.
for(const p of blogRecords){
 const html=pages.get("/blog/"+p.slug+"/"),block=html.split('<div class="related contextual-links">')[1]?.split("</div>")[0]||"";
 for(const id of (curated.articleProjects[p.slug]??p.projects??[]).slice(0,3))assert.ok(block.includes('href="/projects/'+id+'/"'),"Curated article project not rendered "+p.slug+" -> "+id);
 for(const id of (curated.articleRelated[p.slug]??[]).slice(0,3))assert.ok(block.includes('href="/blog/'+id+'/"'),"Curated article relation not rendered "+p.slug+" -> "+id);
}
for(const p of projectRecords){
 if(!Object.hasOwn(curated.projectRelated,p.slug))continue;
 const html=pages.get("/projects/"+p.slug+"/"),block=html.split('<div class="related contextual-links">')[1]?.split("</div>")[0]||"";
 const actual=[...block.matchAll(/href="\/projects\/([^/"]+)\/"/g)].map(m=>m[1]);
 assert.deepEqual(actual,curated.projectRelated[p.slug],"Unexpected related project fallback "+p.slug);
}
const contextInbound=new Map([...projectRecords.map(p=>"/projects/"+p.slug+"/"),...articleRoutes].map(r=>[r,new Set()]));
for(const [route,html] of pages){if(!/^\/(projects|blog)\/[^/]+\/$/.test(route)&&!/^\/services\/[^/]+\/$/.test(route)&&route!=="/research/"&&route!=="/")continue;const main=html.split('<main id="main"')[1]?.split("</main>")[0]||"";for(const m of main.matchAll(/href="(\/[^"#?]*)"/g)){if(route!==m[1]&&contextInbound.has(m[1]))contextInbound.get(m[1]).add(route);}}
console.log(JSON.stringify({contextualContentPages:contextInbound.size,withoutDetailOrResearchInbound:[...contextInbound].filter(([,s])=>!s.size).map(([r])=>r),curatedArticleProjectMaps:Object.keys(curated.articleProjects).length,curatedArticleRelations:Object.keys(curated.articleRelated).length,curatedProjectRelations:Object.keys(curated.projectRelated).length}));

// Keep benchmark provenance on the evidence page; metadata should link to it and state its narrower limits.
const redactionPage=pages.get("/blog/how-to-redact-a-pdf-permanently/");
const metadataPage=pages.get("/blog/how-to-check-pdf-metadata/");
const benchmarkRevision="a8dab11878254368d9a83d62bfa63f2ba99cdca3";
assert.ok(redactionPage.includes(benchmarkRevision)&&redactionPage.includes("All nine seeded corpus cases passed")&&redactionPage.includes("Full inspection remained explicitly partial"),"Redaction evidence lost its benchmark provenance or limits");
assert.ok(!metadataPage.includes("A subsequent CI run tested PDF Proof itself")&&metadataPage.includes("the seeded Info and XMP markers")&&metadataPage.includes("the run still reported partial inspection"),"Metadata article must give a scoped summary, not repeat the full benchmark");

const pythonServiceReading=pages.get("/services/python-backend-development/").split("<h2>Related technical reading</h2><ul>")[1]?.split("</ul>")[0]||"";
const pythonServiceArticles=[...pythonServiceReading.matchAll(/href="\/blog\/([^/"]+)\/"/g)].map(m=>m[1]);
assert.deepEqual(pythonServiceArticles.slice(0,4),["fastapi-ai-api","fastapi-dependency-overrides","postgresql-keyset-pagination","sqlalchemy-connection-pool"],"Python backend reading must prioritize relevant API testing and database guides");
for(const slug of pythonServiceArticles.slice(1,4)){
 const guide=pages.get("/blog/"+slug+"/");
 assert.ok([...guide.matchAll(/<section class="article-section"[^>]+>([\s\S]*?)<\/section>/g)].some(([,section])=>section.includes('href="/services/python-backend-development/"')),"Missing contextual Python backend service backlink from "+slug);
}
