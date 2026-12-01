"use strict";
const fs=require("node:fs"),path=require("node:path"),render=require("./render-site.cjs");
module.exports=function(){
 const root=path.join(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
 const posts=fs.readdirSync(path.join(root,"content/posts")).filter(f=>f.endsWith(".json")).map(f=>read("content/posts/"+f));
 const origin=read("config/site.json").origin;
 const output=render(read("content/projects.json"),posts,read("content/services.json"),{css:"styles.123456789abc.css",js:"enhance.123456789abc.js",analytics:"analytics.123456789abc.js",siteOrigin:origin,profileResponsive:true},read("content/seo-topics.json"));
 return {origin,output,posts};
};
