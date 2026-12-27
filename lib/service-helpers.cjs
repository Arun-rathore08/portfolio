"use strict";
const {e,spath}=require("./render-helpers.cjs");
module.exports=function(services,posts,mail){
const serviceLinks=(items,heading="Related development services")=>items.length?`<div class="related service-links"><h2>${e(heading)}</h2><ul>${items.map(s=>`<li><a href="${spath(s)}">${e(s.title)}</a>: ${e(s.summary||s.description)}</li>`).join("")}</ul></div>`:"";
const serviceFaq=items=>`<div class="service-faq">${items.map(([q,a])=>`<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join("")}</div>`;
const serviceCTA=(title="Have a project in mind?",copy="Share your goals, current systems and the outcomes you want to measure. I can help clarify the scope, assess technical feasibility and identify next steps.",label="Discuss your project")=>`<section class="service-cta"><h2>${e(title)}</h2><p>${e(copy)}</p><div class="actions"><a class="button" href="/contact/#portfolio-contact-form">${e(label)}</a><a class="button secondary" href="mailto:${mail}">Email me</a></div></section>`;
const serviceCards=(items,level=2)=>`<div class="grid service-grid">${items.map(s=>`<article class="card"><h${level}><a href="${spath(s)}">${e(s.heading||s.title)}</a></h${level}><p>${e(s.summary||s.description)}</p></article>`).join("")}</div>`;
const byProject=p=>services.filter(s=>s.projects.includes(p.slug));
const byArticle=p=>services.filter(s=>(s.articles||[]).includes(p.slug)||(Array.isArray(p.services)&&p.services.includes(s.slug)));
const articlesForService=s=>[...posts].filter(p=>byArticle(p).includes(s)).sort((a,b)=>{const pos=p=>{const i=(s.articles||[]).indexOf(p.slug);return i<0?100:i};return pos(a)-pos(b)||b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug)}).slice(0,8);
return {serviceLinks,serviceFaq,serviceCTA,serviceCards,byProject,byArticle,articlesForService};
};
