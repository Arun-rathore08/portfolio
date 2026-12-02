"use strict";
const research=require("../content/research.json");
module.exports=function({page,origin,person,e,projects,posts,ppath,bpath}){
 const collections={project:{items:projects,path:ppath},article:{items:posts,path:bpath}};
 const entries=[],seen=new Set(),groupIds=new Set();
 const groups=research.groups.map(group=>{
  if(!/^[a-z0-9-]+$/.test(group.id)||groupIds.has(group.id)||!group.label||!group.heading||!group.description||!group.items?.length)throw Error("Invalid research group: "+group.id);
  groupIds.add(group.id);
  const cards=group.items.map(item=>{
   if(!Object.hasOwn(collections,item.kind)||!item.title||!item.summary)throw Error("Invalid research entry: "+item.slug);
   const {items,path}=collections[item.kind],target=items.find(record=>record.slug===item.slug);
   if(!target)throw Error("Missing research entry: "+item.slug);
   const href=path(target);
   if(seen.has(href))throw Error("Duplicate research entry: "+href);
   seen.add(href);
   entries.push({"@type":"ListItem",position:entries.length+1,name:item.title,url:origin+href});
   return `<article class="card"><h3><a href="${e(href)}">${e(item.title)}</a></h3><p>${e(item.summary)}</p></article>`;
  }).join("");
  return `<section class="service-section" id="${e(group.id)}" aria-labelledby="${e(group.id)}-title"><div class="sectionhead"><div><p class="eyebrow">${e(group.label)}</p><h2 id="${e(group.id)}-title">${e(group.heading)}</h2></div></div><p class="lead narrow">${e(group.description)}</p><div class="editorial-list research-index">${cards}</div></section>`;
 }).join("");
 const jumps=research.groups.map(group=>`<a href="#${e(group.id)}">${e(group.label)}</a>`).join("");
 page("/research/",research.seoTitle,research.description,
  `<section class="intro inner-index"><p class="eyebrow">HOW I WORK</p><h1>${e(research.title)}</h1><p class="lead">${e(research.intro)}</p><nav class="research-jump" aria-label="Research sections">${jumps}</nav></section>${groups}<section class="contact" aria-labelledby="research-contact-title"><h2 id="research-contact-title">Have a problem worth investigating?</h2><p class="lead">Share what you are trying to build and what you would need to learn before committing to an approach.</p><div class="actions"><a class="button" href="/contact/#portfolio-contact-form">Discuss an idea</a><a class="button secondary" href="/projects/">Browse all projects</a></div></section>`,
  {"@type":"CollectionPage",name:research.title,description:research.description,about:{"@id":person["@id"]},mainEntity:{"@type":"ItemList",itemListElement:entries}});
};
