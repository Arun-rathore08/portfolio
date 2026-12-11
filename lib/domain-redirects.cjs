"use strict";
// Generate explicit old-host redirects for published HTML routes and public discovery files.
// Unknown routes and API endpoints are deliberately not redirected.
module.exports=function domainRedirects({origin,previousOrigin,out}){
 if(!previousOrigin||origin===previousOrigin)return "";
 for(const host of [origin,previousOrigin])if(new URL(host).origin!==host||!host.startsWith("https://"))throw Error("Invalid redirect host");
 const aliases=out["_redirects"].trim().split(/\r?\n/).filter(Boolean).map(line=>line.split(/\s+/));
 const paths=new Map();
 for(const file of Object.keys(out)){
  if(file==="404.html"||!file.endsWith("index.html"))continue;
  const route="/"+file.slice(0,-"index.html".length);
  paths.set(route,route);
  if(route!=="/")paths.set(route.slice(0,-1),route);
 }
 for(const [source,target,code] of aliases){if(code!=="301"||!paths.has(target))throw Error("Invalid legacy redirect: "+source);paths.set(source,target);}
 for(const route of ["/sitemap.xml","/robots.txt","/feed.xml"])paths.set(route,route);
 return [...paths].sort(([a],[b])=>a.localeCompare(b)).map(([source,target])=>previousOrigin+source+" "+origin+target+" 301!\n").join("");
};
