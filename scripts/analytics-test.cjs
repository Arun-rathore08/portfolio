"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../site/analytics.js"),"utf8"),enhance=fs.readFileSync(path.join(__dirname,"../site/enhance.js"),"utf8");
const origin=require("../config/site.json").origin,host=new URL(origin).hostname,key="portfolio-analytics-consent-v2";
function harness({route="/projects/ai-cv-ranking/",kind="project",slug="ai-cv-ranking",choice=null,production=true,expired=false}={}){
 class Target{
  constructor(dataset={}){this.dataset=dataset;this.handlers={};this.hidden=true;this.style={setProperty(){}};}
  addEventListener(n,f){(this.handlers[n]??=[]).push(f)}
  fire(n,event={}){for(const f of this.handlers[n]||[])f({target:this,preventDefault(){},...event})}
  focus(){doc.activeElement=this}
  getBoundingClientRect(){return {top:0,bottom:10,left:0,right:10,height:10}}
  contains(t){return t===this||t===reject||t===allow}
  querySelector(){return reject}
  querySelectorAll(){return [reject,allow]}
 }
 const banner=new Target(),reject=new Target({consentChoice:"denied"}),allow=new Target({consentChoice:"granted"}),settings=new Target(),main=new Target();
 const store=new Map();if(choice)store.set(key,JSON.stringify({choice,expires:Date.now()+(expired?-1:86400000)}));
 const localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const root=new Target(),doc=new Target(),scripts=[];
 Object.assign(doc,{getElementById:id=>id==="analytics-consent"?banner:id==="main"?main:null,querySelectorAll:()=>[settings],querySelector:q=>q.includes("canonical")?{href:origin+route}:null,documentElement:root,body:{dataset:{siteOrigin:origin,analyticsKind:kind,analyticsSlug:slug}},referrer:"https://example.test/path?private=synthetic",cookie:"",activeElement:main,head:{appendChild:s=>scripts.push(s)},createElement:()=>({}),visibilityState:"visible"});
 const location={protocol:production?"https:":"http:",hostname:production?host:"localhost",pathname:route,origin:production?origin:"http://localhost",href:(production?origin:"http://localhost")+route+"?private=synthetic",reload(){location.reloaded=true}};
 const window=new Target();Object.assign(window,{scrollBy(){},innerHeight:800});
 vm.runInNewContext(source,{document:doc,window,location,localStorage,URL,Date,JSON,HTMLElement:Target,Element:Target,setInterval:()=>1,clearInterval:()=>{},ResizeObserver:class{observe(){}}});
 const events=n=>(window.dataLayer||[]).filter(x=>x.event===n);
 const click=href=>{const target=new Target();target.closest=()=>({href});doc.fire("click",{target})};
 return {banner,reject,allow,settings,doc,window,location,scripts,store,events,click};
}
const undecided=harness();
assert.equal(undecided.banner.hidden,false);assert.equal(undecided.scripts.length,0);
undecided.click(origin+"/contact/");assert.equal(undecided.events("contact_click").length,0);
undecided.reject.fire("click");assert.equal(undecided.banner.hidden,true);assert.equal(undecided.scripts.length,0);assert.equal(JSON.parse(undecided.store.get(key)).choice,"denied");
const expired=harness({choice:"granted",expired:true});assert.equal(expired.scripts.length,0);assert.equal(expired.banner.hidden,false);
assert.equal(harness({choice:"granted",production:false}).scripts.length,0);
const project=harness({choice:"granted"});assert.equal(project.scripts.length,1);assert.equal(project.events("project_view").length,1);assert.equal(project.events("clarity_consent_granted").length,1);
const consent=project.window.dataLayer.filter(x=>x[0]==="consent");assert.equal(consent[0][2].analytics_storage,"denied");assert.equal(consent[1][2].analytics_storage,"granted");
for(const c of consent){assert.equal(c[2].ad_storage,"denied");assert.equal(c[2].ad_user_data,"denied");assert.equal(c[2].ad_personalization,"denied");}
project.click(origin+"/contact/#portfolio-contact-form");project.click("mailto:test@example.test");project.click("https://github.com/example");project.click("https://www.linkedin.com/in/example");
assert.equal(project.events("contact_click").length,2);assert.equal(project.events("contact_click")[0].contact_method,"contact_page");assert.equal(project.events("contact_click")[1].contact_method,"email");
assert.equal(project.events("github_click").length,1);assert.equal(project.events("linkedin_click").length,1);assert.equal(project.events("contact_submit").length,0);
for(const ev of project.events("contact_click")){assert.equal(ev.content_slug,"ai-cv-ranking");assert.equal(ev.page_location,origin+"/projects/ai-cv-ranking/");assert.equal(ev.page_referrer,"https://example.test/");}
assert.ok(!JSON.stringify(project.window.dataLayer).includes("private=synthetic"));assert.ok(!JSON.stringify(project.window.dataLayer).includes("test@example.test"));
const service=harness({route:"/services/ai-agent-development/",kind:"service",slug:"ai-agent-development",choice:"granted"});assert.equal(service.events("service_view").length,1);
const contact=harness({route:"/contact/",kind:"page",slug:"",choice:"granted"});assert.equal(contact.events("clarity_consent_granted").length,0);assert.equal(contact.events("contact_submit").length,0);
contact.doc.fire("portfolio-contact-saved",{detail:{fullName:"Synthetic Person",email:"synthetic@example.test",message:"Synthetic private message"}});
assert.equal(contact.events("contact_submit").length,1);assert.equal(contact.events("contact_submit")[0].contact_method,"form");
assert.ok(!JSON.stringify(contact.window.dataLayer).includes("Synthetic"));assert.ok(!JSON.stringify(contact.window.dataLayer).includes("synthetic@example.test"));
assert.ok(enhance.includes('if(!data.duplicate)document.dispatchEvent(new Event("portfolio-contact-saved"))'));
project.settings.fire("click");project.reject.fire("click");assert.equal(project.location.reloaded,true);assert.equal(project.window["ga-disable-G-PSCKNXMB4E"],true);assert.equal(JSON.parse(project.store.get(key)).choice,"denied");
const before=project.events("contact_click").length;project.click(origin+"/contact/");assert.equal(project.events("contact_click").length,before);
console.log("Analytics consent, event routing and first-party payload checks passed");
