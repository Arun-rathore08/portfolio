"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const source=fs.readFileSync(path.join(__dirname,"../site/analytics.js"),"utf8"),enhance=fs.readFileSync(path.join(__dirname,"../site/enhance.js"),"utf8");
const origin=require("../config/site.json").origin,host=new URL(origin).hostname,key="portfolio-analytics-consent-v2";
function harness({route="/projects/ai-cv-ranking/",kind="project",slug="ai-cv-ranking",choice=null,production=true,expired=false,excluded=false,hash="",confirm=true,storageFails=false}={}){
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
 const store=new Map(),excludeKey="portfolio-analytics-excluded-v1";if(excluded)store.set(excludeKey,"1");if(choice)store.set(key,JSON.stringify({choice,expires:Date.now()+(expired?-1:86400000)}));
 const localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>{if(storageFails&&k===excludeKey)throw Error("blocked");store.set(k,v)},removeItem:k=>store.delete(k)};
 const root=new Target(),doc=new Target(),scripts=[];
 Object.assign(doc,{getElementById:id=>id==="analytics-consent"?banner:id==="main"?main:null,querySelectorAll:()=>[settings],querySelector:q=>q.includes("canonical")?{href:origin+route}:null,documentElement:root,body:{dataset:{siteOrigin:origin,analyticsKind:kind,analyticsSlug:slug}},referrer:"https://example.test/path?private=synthetic",cookie:"",activeElement:main,head:{appendChild:s=>scripts.push(s)},createElement:()=>({}),visibilityState:"visible"});
 const location={protocol:production?"https:":"http:",hostname:production?host:"localhost",pathname:route,search:"?private=synthetic",hash,origin:production?origin:"http://localhost",href:(production?origin:"http://localhost")+route+"?private=synthetic",reload(){location.reloaded=true}};
 const window=new Target();const alerts=[];Object.assign(window,{scrollBy(){},innerHeight:800,confirm:()=>confirm,alert:message=>alerts.push(message),history:{state:null,replaceState(){location.hash=""}}});
 vm.runInNewContext(source,{document:doc,window,location,localStorage,URL,Date,JSON,HTMLElement:Target,Element:Target,setInterval:()=>1,clearInterval:()=>{},ResizeObserver:class{observe(){}}});
 const events=n=>(window.dataLayer||[]).filter(x=>x.event===n);
 const click=href=>{const target=new Target();target.closest=()=>({href});doc.fire("click",{target})};
 return {banner,reject,allow,settings,doc,window,location,scripts,store,events,click,alerts,excludeKey};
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
// The exclusion is opt-in, persistent and independent of consent.
const blocked=harness({choice:"granted",excluded:true});
assert.equal(blocked.scripts.length,0);assert.equal(blocked.events("project_view").length,0);assert.equal(blocked.window["ga-disable-G-PSCKNXMB4E"],true);
blocked.allow.fire("click");assert.equal(blocked.scripts.length,0);
const enrolled=harness({choice:"granted",hash:"#analytics-exclude"});
assert.equal(enrolled.store.get(enrolled.excludeKey),"1");assert.equal(enrolled.scripts.length,0);assert.equal(enrolled.location.hash,"");assert.equal(enrolled.alerts.length,1);assert.equal(JSON.parse(enrolled.store.get(key)).choice,"granted");
const cancelled=harness({choice:"granted",hash:"#analytics-exclude",confirm:false});assert.equal(cancelled.scripts.length,1);assert.equal(cancelled.store.has(cancelled.excludeKey),false);
const fail=harness({choice:"granted",hash:"#analytics-exclude",storageFails:true});assert.equal(fail.scripts.length,1);assert.match(fail.alerts[0],/not|Could not/);
const restored=harness({choice:"granted",excluded:true,hash:"#analytics-restore"});assert.equal(restored.scripts.length,1);assert.equal(restored.store.has(restored.excludeKey),false);
const deniedRestore=harness({choice:"denied",excluded:true,hash:"#analytics-restore"});assert.equal(deniedRestore.scripts.length,0);assert.equal(JSON.parse(deniedRestore.store.get(key)).choice,"denied");
const unknownRestore=harness({excluded:true,hash:"#analytics-restore"});assert.equal(unknownRestore.scripts.length,0);assert.equal(unknownRestore.banner.hidden,false);
const preview=harness({production:false,choice:"granted",hash:"#analytics-exclude"});assert.equal(preview.scripts.length,0);assert.equal(preview.store.has(preview.excludeKey),false);
const anchor=harness({choice:"granted",hash:"#main"});assert.equal(anchor.scripts.length,1);assert.equal(anchor.location.hash,"#main");
const live=harness({choice:"granted"});live.location.hash="#analytics-exclude";live.window.fire("hashchange");assert.equal(live.location.reloaded,true);assert.equal(live.window["ga-disable-G-PSCKNXMB4E"],true);live.click(origin+"/contact/");assert.equal(live.events("contact_click").length,0);
const cross=harness({choice:"granted"});cross.store.set(cross.excludeKey,"1");cross.window.fire("storage",{key:cross.excludeKey});assert.equal(cross.location.reloaded,true);assert.equal(cross.window["ga-disable-G-PSCKNXMB4E"],true);
const cleared=harness({choice:"granted",excluded:true});cleared.store.clear();cleared.window.fire("storage",{key:null});assert.equal(cleared.scripts.length,0);assert.equal(cleared.banner.hidden,false);
console.log("Analytics consent, event routing and first-party payload checks passed");
