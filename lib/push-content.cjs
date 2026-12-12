"use strict";
const research=require("../content/research.json");
module.exports=function(posts,projects,routes){
 const valid=new Set(routes),labels=new Map();
 for(const group of research.groups)for(const x of group.items)if(x.kind==="project")labels.set(x.slug,group.id==="research-notes"?"New research":"New case study");
 const items=[...posts.map(p=>({id:"blog:"+p.slug,path:"/blog/"+p.slug+"/",title:p.title,label:"New technical article",date:p.date})),...projects.map(p=>({id:"project:"+p.slug,path:"/projects/"+p.slug+"/",title:p.title,label:labels.get(p.slug)||"New project",date:p.modified||null}))];
 const ids=new Set();for(const p of items){if(ids.has(p.id)||!valid.has(p.path)||!p.title)throw Error("Invalid push content "+p.id);ids.add(p.id)}
 return {version:1,items:items.sort((a,b)=>a.id.localeCompare(b.id))};
};
