"use strict";
// Deliberately reviewed PostgreSQL-only articles. New posts are never auto-syndicated.
const allowedSlugs=["postgres-advisory-lock","postgresql-explain-analyze","postgresql-keyset-pagination"];
const feedPath="/feed-postgresql.xml", creator="Arun Rathore", disclosure="AI-assisted editorial.";
function postgresqlFeed({origin,posts,e,bpath}){
 const selected=allowedSlugs.map(slug=>{
  const matches=posts.filter(p=>p.slug===slug);
  if(matches.length!==1)throw Error("Expected exactly one reviewed PostgreSQL feed article: "+slug);
  const post=matches[0],firstParagraph=post.sections?.[0]?.paragraphs?.[0];
  const fields=[post.title,post.description,firstParagraph];
  if(fields.some(v=>typeof v!=="string"||!v.trim()||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/u.test(v)))throw Error("Invalid PostgreSQL feed text: "+slug);
  const date=new Date(post.date+"T00:00:00+05:30");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(post.date)||!Number.isFinite(date.getTime())||new Date(date.getTime()+330*60*1000).toISOString().slice(0,10)!==post.date)throw Error("Invalid PostgreSQL feed publication date: "+slug);
  return {post,firstParagraph,date};
 }).sort((a,b)=>b.post.date.localeCompare(a.post.date)||a.post.slug.localeCompare(b.post.slug));
 const items=selected.map(({post,firstParagraph,date})=>{
  const url=e(origin+bpath(post));
  return `<item><title>${e(post.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><dc:creator>${creator}</dc:creator><description>${e(post.description+"\n\n"+firstParagraph+"\n\n"+disclosure)}</description><pubDate>${date.toUTCString()}</pubDate></item>`;
 }).join("");
 return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Arun Rathore | PostgreSQL technical articles</title><link>${e(origin+"/blog/")}</link><atom:link href="${e(origin+feedPath)}" rel="self" type="application/rss+xml"/><description>Technical articles by Arun Rathore about PostgreSQL. AI-assisted editorial.</description><language>en</language>${items}</channel></rss>`;
}
module.exports=function({origin,posts,assets,e,bpath,out,routes,lastmods}){
out["robots.txt"]="User-agent: *\nAllow: /\nSitemap: "+origin+"/sitemap.xml\n";
out["sitemap.xml"]=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(r=>`<url><loc>${e(origin+r)}</loc>${lastmods[r]?`<lastmod>${e(lastmods[r])}</lastmod>`:""}</url>`).join("")}</urlset>`;
out["feed.xml"]=`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Arun Rathore | AI engineering blog</title><link>${origin}/blog/</link><description>Practical articles on AI, Python, machine learning, data science and software engineering</description>${posts.map(p=>`<item><title>${e(p.title)}</title><link>${origin+bpath(p)}</link><guid>${origin+bpath(p)}</guid><description>${e(p.description)}</description><pubDate>${new Date(p.date+"T00:00:00+05:30").toUTCString()}</pubDate></item>`).join("")}</channel></rss>`;
out["feed-postgresql.xml"]=postgresqlFeed({origin,posts,e,bpath});
out["_redirects"]="/work /projects/ 301\n/work/ /projects/ 301\n/blog/how-to-evaluate-a-rag-pipeline-before-changing-the-llm /blog/evaluate-rag-before-changing-models/ 301\n/blog/how-to-evaluate-a-rag-pipeline-before-changing-the-llm/ /blog/evaluate-rag-before-changing-models/ 301\n";
const configured=require("../config/site.json");
const downloadPaths=Object.values(require("../content/downloads.json")).map(d=>"/downloads/"+d.file);
if(origin===configured.origin&&configured.previousOrigin){
 const redirects=require("./domain-redirects.cjs")({origin,previousOrigin:configured.previousOrigin,out});
 out["_redirects"]=redirects+out["_redirects"];
}
out["_headers"]="/deployment.json\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n/indexnow-manifest.json\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n/push-content.json\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n/push-sw.js\n  Cache-Control: no-cache\n  X-Robots-Tag: noindex\n/\n  X-Content-Type-Options: nosniff\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n/styles.css\n  Cache-Control: public, max-age=3600\n/fonts/*.ttf\n  Cache-Control: public, max-age=31536000, immutable\n"+[assets.css,assets.js,assets.analytics].filter(f=>f&&/\.[a-f0-9]{12}\./.test(f)).map(f=>"/"+f+"\n  Cache-Control: public, max-age=31536000, immutable\n").join("");
for(const [file,html] of Object.entries(out)){if(!file.endsWith(".html"))continue;if((html.match(/<h1(?=[\s>])[^>]*>/gi)||[]).length!==1||!html.includes('rel="canonical"')||!html.includes('name="description"'))throw Error("Invalid page "+file);for(const m of html.matchAll(/href="(\/[^"#?]*)(?:#[^"]*)?"/g)){const u=m[1];if(["/"+assets.css,"/favicon.ico","/ar-icon.svg","/ar-icon-96.png","/apple-touch-icon.png","/rainprint-privacy.html","/fonts/jost.cdf8630280e3.ttf","/fonts/instrument-sans.3589b81b22d3.ttf",...downloadPaths].includes(u))continue;const target=u==="/"? "index.html":u.endsWith("/")?u.slice(1)+"index.html":u.slice(1);if(!(target in out))throw Error("Broken link "+file+" "+u);}}
return out;

};
