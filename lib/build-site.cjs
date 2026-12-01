"use strict";
const fs=require("node:fs"),path=require("node:path");
const render=require("./render-site.cjs"),prepareAssets=require("./build-assets.cjs"),publishAssets=require("./publish-assets.cjs"),writeRelease=require("./release-manifest.cjs"),securityHeaders=require("./security-headers.cjs");
module.exports=function(root){
const projects=JSON.parse(fs.readFileSync(path.join(root,'content/projects.json'),'utf8'));const dir=path.join(root,'content/posts');const posts=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')));const services=JSON.parse(fs.readFileSync(path.join(root,"content/services.json"),"utf8"));
const {assets,profileDir,profileNames,profileManifest}=prepareAssets(root);
const seo=JSON.parse(fs.readFileSync(path.join(root,"content/seo-topics.json"),"utf8"));const output=render(projects,posts,services,assets,seo);output["_headers"]=securityHeaders(output);
const dist=path.join(root,'dist');fs.rmSync(dist,{recursive:true,force:true});for(const [file,body] of Object.entries(output)){const dest=path.join(dist,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,body);}
publishAssets({root,dist,assets,profileDir,profileNames,profileManifest,posts,projects});
writeRelease({dist,output,posts,profileManifest,profileNames});
console.log('Generated and validated '+Object.keys(output).length+' files.');
};
