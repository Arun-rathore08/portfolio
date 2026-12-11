"use strict";
const {e,safeUrl,wordCount,minutes,categorySlug,categoryPath,spath,ppath,bpath,displayDate,latestContentDate,filterBar,blogCard}=require("./render-helpers.cjs");
const {validateEditorial,validateRecords}=require("./content-validation.cjs");
const createRelated=require("./related-content.cjs"),createPage=require("../templates/layout.cjs"),createProjectCards=require("./project-cards.cjs"),createServiceHelpers=require("./service-helpers.cjs"),finalize=require("./search-output.cjs");
const profile=require("../content/profile.json");
const renderHome=require("../templates/home.cjs"),renderProjects=require("../templates/projects.cjs"),renderAbout=require("../templates/about.cjs"),renderContact=require("../templates/contact.cjs"),renderServices=require("../templates/services.cjs"),renderBlog=require("../templates/blog.cjs"),renderResearch=require("../templates/research.cjs"),renderSystemPages=require("../templates/system-pages.cjs");
module.exports=function render(projects,posts,services,assets={css:"styles.css",js:"enhance.js"},seo){
validateEditorial(projects,posts,services);
const origin=assets.siteOrigin;if(!/^https:\/\/[a-z0-9.-]+$/.test(origin||""))throw Error("Invalid configured canonical HTTPS origin");
const {name,github,githubProjects,linkedin,mail,description,professionalHeadline}=profile;
const person={"@type":"Person","@id":origin+"/#person",name,url:origin+"/about/",jobTitle:"AI Engineer",address:{"@type":"PostalAddress",addressLocality:"Indore",addressRegion:"Madhya Pradesh",addressCountry:"IN"},description,image:origin+"/arun-rathore-ai-engineer.jpeg",sameAs:[github,githubProjects,linkedin],knowsAbout:["Generative AI","AI agents","Retrieval-augmented generation","Large language models","Voice AI","Python","Machine learning","Computer vision","Data engineering","Django","FastAPI","Workflow automation"]};
const out={}, routes=[], lastmods={};const website={"@type":"WebSite","@id":origin+"/#website",url:origin+"/",name:"Arun Rathore",alternateName:"Arun Rathore AI Engineer",publisher:{"@id":person["@id"]}};
const categories=[...new Set(posts.map(p=>p.category))].sort();const categoryNames=new Set(categories.map(categorySlug));if(categoryNames.size!==categories.length||categories.some(c=>!categorySlug(c)))throw Error("Category slug collision");
const {related,articleProjectIds}=createRelated(projects,posts,services,seo);
const page=createPage({origin,name,posts,projects,services,e,lastmods,person,website,assets,out,routes,github,githubProjects,linkedin});
const {projectGroups,projectFilters,projectDate,projectCard}=createProjectCards(projects);
posts=posts.slice().sort((a,b)=>b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug));
validateRecords(projects,posts,services);
const {serviceLinks,serviceFaq,serviceCTA,serviceCards,byProject,byArticle,articlesForService}=createServiceHelpers(services,posts,mail);
const profilePhoto=(about=false)=>{const cls=about?"profile-photo about-photo":"profile-photo",size=about?160:240,sizes=about?"160px":"(max-width: 320px) 224px, 240px",priority=about?' loading="lazy"':"";const fallback=`<img class="${cls}" src="/arun-rathore-ai-engineer.jpeg" alt="Arun Rathore, AI engineer" width="${size}" height="${size}"${priority} decoding="async"${assets.profileResponsive?` srcset="/arun-rathore-ai-engineer-240.jpeg 240w, /arun-rathore-ai-engineer.jpeg 480w" sizes="${sizes}"`:""}>`;return assets.profileResponsive?`<picture class="profile-picture"><source type="image/webp" srcset="/arun-rathore-ai-engineer-240.webp 240w, /arun-rathore-ai-engineer-480.webp 480w" sizes="${sizes}">${fallback}</picture>`:fallback;};
const ctx={page,origin,name,github,githubProjects,linkedin,mail,description,professionalHeadline,person,e,safeUrl,projects,posts,services,seo,assets,out,wordCount,minutes,categorySlug,categories,categoryPath,spath,ppath,bpath,displayDate,latestContentDate,filterBar,blogCard,related,articleProjectIds,projectGroups,projectFilters,projectDate,projectCard,serviceLinks,serviceFaq,serviceCTA,serviceCards,byProject,byArticle,articlesForService,profilePhoto};
// Use actual generated, indexable routes for the homepage directory.
for(const template of [renderProjects,renderAbout,renderContact,renderServices,renderBlog,renderResearch,renderSystemPages])template(ctx);
renderHome({...ctx,directoryRoutes:routes.slice()});
if(routes.pop()!=="/")throw Error("Homepage route missing");
routes.unshift("/");
return finalize({origin,posts,assets,e,bpath,out,routes,lastmods});
};
