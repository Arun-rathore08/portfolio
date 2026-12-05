"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
module.exports=function({dist,output,posts,profileManifest,profileNames}){
const indexnow=require("../site/indexnow.json");
const indexnowUrls=[...output["sitemap.xml"].matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const indexnowPages=Object.fromEntries(indexnowUrls.map(url=>{const parsed=new URL(url);if(parsed.origin!==indexnow.origin||!parsed.pathname.endsWith("/"))throw Error("Invalid IndexNow sitemap URL: "+url);const file=parsed.pathname==="/"? "index.html":parsed.pathname.slice(1)+"index.html";if(!output[file])throw Error("Missing IndexNow page "+file);return [url,crypto.createHash("sha256").update(output[file]).digest("hex")];}).sort((a,b)=>a[0].localeCompare(b[0])));
fs.writeFileSync(path.join(dist,indexnow.key+".txt"),indexnow.key);
fs.writeFileSync(path.join(dist,"indexnow-manifest.json"),JSON.stringify({version:1,pages:indexnowPages})+"\n");
// Public deployment evidence. Never expose arbitrary environment values or build credentials.
const commit=/^[a-f0-9]{40}$/i.test(process.env.COMMIT_REF||"")?process.env.COMMIT_REF.toLowerCase():null;
const release={schemaVersion:1,commit,nodeVersion:process.versions.node,builtAt:new Date().toISOString(),indexablePages:indexnowUrls.length,htmlPages:Object.keys(output).filter(f=>f.endsWith(".html")).length,articles:posts.length,profileImage:profileManifest?{optimized:true,originalBytes:profileManifest.sourceBytes,variants:Object.fromEntries(profileNames.map(name=>[name,profileManifest.files[name].bytes]))}:{optimized:false}};
fs.writeFileSync(path.join(dist,"deployment.json"),JSON.stringify(release,null,2)+"\n");
};
