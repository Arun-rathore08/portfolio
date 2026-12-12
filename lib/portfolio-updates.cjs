"use strict";
// Updates describe published content records, never repository creation or build dates.
const research=require("../content/research.json");
module.exports=function portfolioUpdates(posts,projects){
  const valid=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;
  const labels=new Map();
  for(const group of research.groups)for(const item of group.items)if(item.kind==="project")labels.set(item.slug,group.id==="research-notes"?"Research update":"Case study update");
  const byDate=(a,b)=>b.date.localeCompare(a.date)||a.path.localeCompare(b.path);
  const articles=posts.filter(p=>valid(p.date)).map(p=>({path:"/blog/"+p.slug+"/",title:p.title,date:p.date,label:"New article",key:"article:"+p.slug+":"+p.date})).sort(byDate).slice(0,12);
  const cases=projects.filter(p=>valid(p.modified)).map(p=>({path:"/projects/"+p.slug+"/",title:p.title,date:p.modified,label:labels.get(p.slug)||"Project update",key:"project:"+p.slug+":"+p.modified})).sort((a,b)=>b.date.localeCompare(a.date)||Number(b.label!=="Project update")-Number(a.label!=="Project update")||a.path.localeCompare(b.path)).slice(0,12);
  return [...articles,...cases].sort(byDate);
};
