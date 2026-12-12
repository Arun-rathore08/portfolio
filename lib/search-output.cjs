"use strict";
module.exports=function({origin,posts,assets,e,bpath,out,routes,lastmods}){
out["robots.txt"]="User-agent: *\nAllow: /\nSitemap: "+origin+"/sitemap.xml\n";
out["sitemap.xml"]=`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(r=>`<url><loc>${e(origin+r)}</loc>${lastmods[r]?`<lastmod>${e(lastmods[r])}</lastmod>`:""}</url>`).join("")}</urlset>`;
out["feed.xml"]=`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Arun Rathore | AI engineering blog</title><link>${origin}/blog/</link><description>Practical articles on AI, Python, machine learning, data science and software engineering</description>${posts.map(p=>`<item><title>${e(p.title)}</title><link>${origin+bpath(p)}</link><guid>${origin+bpath(p)}</guid><description>${e(p.description)}</description><pubDate>${new Date(p.date+"T00:00:00+05:30").toUTCString()}</pubDate></item>`).join("")}</channel></rss>`;
out["_redirects"]="/work /projects/ 301\n/work/ /projects/ 301\n/blog/how-to-evaluate-a-rag-pipeline-before-changing-the-llm /blog/evaluate-rag-before-changing-models/ 301\n/blog/how-to-evaluate-a-rag-pipeline-before-changing-the-llm/ /blog/evaluate-rag-before-changing-models/ 301\n";
const configured=require("../config/site.json");
const downloadPaths=Object.values(require("../content/downloads.json")).map(d=>"/downloads/"+d.file);
if(origin===configured.origin&&configured.previousOrigin){
 const redirects=require("./domain-redirects.cjs")({origin,previousOrigin:configured.previousOrigin,out});
 out["_redirects"]=redirects+out["_redirects"];
}
out["_headers"]="/deployment.json\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n/indexnow-manifest.json\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n/push-content.json\n  Cache-Control: no-store\n  X-Robots-Tag: noindex\n/push-sw.js\n  Cache-Control: no-cache\n  X-Robots-Tag: noindex\n/\n  X-Content-Type-Options: nosniff\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n/styles.css\n  Cache-Control: public, max-age=3600\n/fonts/*.ttf\n  Cache-Control: public, max-age=31536000, immutable\n"+[assets.css,assets.js,assets.analytics].filter(f=>f&&/\.[a-f0-9]{12}\./.test(f)).map(f=>"/"+f+"\n  Cache-Control: public, max-age=31536000, immutable\n").join("");
for(const [file,html] of Object.entries(out)){if(!file.endsWith(".html"))continue;if((html.match(/<h1(?=[\s>])[^>]*>/gi)||[]).length!==1||!html.includes('rel="canonical"')||!html.includes('name="description"'))throw Error("Invalid page "+file);for(const m of html.matchAll(/href="(\/[^"#?]*)(?:#[^"]*)?"/g)){const u=m[1];if(["/"+assets.css,"/favicon.ico","/ar-icon.svg","/ar-icon-96.png","/apple-touch-icon.png","/fonts/jost.cdf8630280e3.ttf","/fonts/instrument-sans.3589b81b22d3.ttf",...downloadPaths].includes(u))continue;const target=u==="/"? "index.html":u.endsWith("/")?u.slice(1)+"index.html":u.slice(1);if(!(target in out))throw Error("Broken link "+file+" "+u);}}
return out;

};
