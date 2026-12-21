(()=>{
"use strict";
const ID="G-PSCKNXMB4E",CONTAINER="GTM-M6NPMK34",SITE_ORIGIN=document.body.dataset.siteOrigin||"",HOST=SITE_ORIGIN.replace(/^https:\/\//,""),KEY="portfolio-analytics-consent-v2",TTL=180*86400000,EXCLUDE_KEY="portfolio-analytics-excluded-v1";
const banner=document.getElementById("analytics-consent"),settings=[...document.querySelectorAll("[data-privacy-settings]")];
if(!banner)return;
const production=/^https:\/\/[a-z0-9.-]+$/.test(SITE_ORIGIN)&&location.origin===SITE_ORIGIN;
const denied={analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
let active=false,loaded=false,choice=null,returnFocus=null,readTimer=null;
const readExcluded=()=>{try{return localStorage.getItem(EXCLUDE_KEY)==="1"}catch{return false}};
let excluded=readExcluded();
const readChoice=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"null");if(v&&["granted","denied"].includes(v.choice)&&Number.isFinite(v.expires)&&v.expires>Date.now())return v.choice}catch{}return null};
const saveChoice=value=>{try{localStorage.setItem(KEY,JSON.stringify({choice:value,expires:Date.now()+TTL}))}catch{}};
const clearCookies=()=>{try{for(const item of document.cookie.split(";")){const key=item.trim().split("=")[0];if(!/^(?:_ga(?:_|$)|_clck$|_clsk$)/.test(key))continue;for(const domain of ["","; Domain="+HOST,"; Domain=."+HOST])document.cookie=key+"=; Max-Age=0; Path=/"+domain+"; SameSite=Lax; Secure"}}catch{}};
const disable=()=>{active=false;window["ga-disable-"+ID]=true;if(loaded&&typeof window.gtag==="function")window.gtag("consent","update",denied);if(loaded&&typeof window.clarity==="function"){try{window.clarity("consentv2",{analytics_Storage:"denied",ad_Storage:"denied"})}catch{}}if(readTimer!==null){clearInterval(readTimer);readTimer=null}clearCookies()};
const canonical=document.querySelector('link[rel="canonical"]');
const pageLocation=(()=>{try{const u=new URL(canonical?.href||"");return u.origin==="https://"+HOST?u.origin+u.pathname:"https://"+HOST+"/"}catch{return "https://"+HOST+"/"}})();
const pageReferrer=()=>{try{const u=new URL(document.referrer);return /^https?:$/.test(u.protocol)?u.origin+"/":""}catch{return ""}};
const kind=document.body.dataset.analyticsKind||"page",slug=document.body.dataset.analyticsSlug||"";
const allowedEvents=new Set(["project_view","service_view","github_click","linkedin_click","contact_click","contact_submit","blog_read"]);
const event=(name,params={})=>{if(!active||!production||!allowedEvents.has(name)||!Array.isArray(window.dataLayer))return;window.dataLayer.push({event:name,content_type:params.content_type||kind,content_slug:params.content_slug||null,contact_method:params.contact_method||null,page_location:pageLocation,page_referrer:pageReferrer()})};
function observeReading(){
 const article=document.querySelector("main article.reading");if(!article)return;
 let seconds=0,farthest=0,last=Date.now();
 const sample=()=>{const now=Date.now(),elapsed=Math.min(2,Math.max(0,(now-last)/1000));last=now;if(!active||document.visibilityState!=="visible")return;
 const rect=article.getBoundingClientRect();if(rect.height<=0||rect.bottom<=0||rect.top>=window.innerHeight)return;
 seconds+=elapsed;farthest=Math.max(farthest,Math.min(1,Math.max(0,(window.innerHeight-rect.top)/rect.height)));
 if(seconds>=45&&farthest>=.75){clearInterval(readTimer);readTimer=null;event("blog_read",{content_slug:slug,content_type:"blog"})}};
 document.addEventListener("visibilitychange",()=>{last=Date.now()});readTimer=setInterval(sample,1000);sample()
}
function start(){
 if(active||!production||loaded||excluded||choice!=="granted")return;
 active=true;loaded=true;window["ga-disable-"+ID]=false;
 window.dataLayer=window.dataLayer||[];
 window.gtag=function(){window.dataLayer.push(arguments)};
 // The first-party banner establishes consent before loading the container.
 window.gtag("consent","default",denied);
 window.gtag("consent","update",{...denied,analytics_storage:"granted"});
 window.dataLayer.push({page_location:pageLocation,page_referrer:pageReferrer(),content_type:kind,content_slug:slug||null,contact_method:null});
 window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});
 window.dataLayer.push({event:"analytics_consent_granted"});
 if(location.pathname.replace(/\/$/,"")!=="/contact")window.dataLayer.push({event:"clarity_consent_granted"});
 const script=document.createElement("script");script.async=true;script.src="https://www.googletagmanager.com/gtm.js?id="+CONTAINER;script.referrerPolicy="strict-origin";document.head.appendChild(script);
 if(kind==="project")event("project_view",{content_slug:slug,content_type:kind});
 if(kind==="service")event("service_view",{content_slug:slug,content_type:kind});
 if(kind==="blog")observeReading()
}
// Browser-local testing exclusion is independent of analytics consent and never sends a marker to either provider.
function applyExclusion(next){
 if(next===excluded)return;
 excluded=next;
 if(excluded){const wasLoaded=loaded;disable();if(wasLoaded)location.reload()}
 else start()
}
function exclusionCommand(){
 if(!production)return;
 const hash=location.hash;
 if(hash!=="#analytics-exclude"&&hash!=="#analytics-restore")return;
 const next=hash==="#analytics-exclude";
 // Strip the command before handling it so refreshing or sharing the page does not repeat it.
 try{window.history.replaceState(window.history.state,"",location.pathname+location.search)}catch{window.alert("Could not clear the analytics command. No preference was changed.");return}
 if(!window.confirm(next?"Exclude analytics for this browser?":"Remove analytics exclusion for this browser? Your privacy choice still applies."))return;
 try{
  if(next)localStorage.setItem(EXCLUDE_KEY,"1");else localStorage.removeItem(EXCLUDE_KEY);
  if(readExcluded()!==next)throw new Error("Preference not saved");
 }catch{window.alert("Could not save the browser preference. No persistent exclusion was confirmed.");return}
 applyExclusion(next);
 window.alert(next?"Analytics excluded for this browser.":"Browser exclusion removed. Your privacy choice still applies.")
}
window.addEventListener("hashchange",exclusionCommand);
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&!banner.hidden){ev.preventDefault();if(choice===null)choose("denied");else hide();}});
function show(trigger){returnFocus=trigger||null;banner.hidden=false;if(trigger)banner.querySelector('button').focus()}
function hide(){const inside=banner.contains(document.activeElement);banner.hidden=true;if(returnFocus){returnFocus.focus();returnFocus=null}else if(inside)document.getElementById("main")?.focus({preventScroll:true})}
function choose(value){
 choice=value;saveChoice(value);hide();
 if(value==="granted"){start();return}
 const wasLoaded=loaded;disable();if(wasLoaded)location.reload()
}
for(const button of settings){button.hidden=false;button.addEventListener("click",()=>show(button))}
for(const button of banner.querySelectorAll("[data-consent-choice]"))button.addEventListener("click",()=>choose(button.dataset.consentChoice));
document.addEventListener("portfolio-contact-saved",()=>{if(location.pathname.replace(/\/$/,"")==="/contact")event("contact_submit",{contact_method:"form"})});
document.addEventListener("click",ev=>{
 if(!active||!(ev.target instanceof Element))return;
 const a=ev.target.closest("a[href]");if(!a)return;
 try{const u=new URL(a.href,location.href);
 const context={content_type:kind,...(slug?{content_slug:slug}:{})};
 if(u.protocol==="mailto:"){event("contact_click",{...context,contact_method:"email"});return}
 if(u.hostname==="github.com"&&u.protocol==="https:"){event("github_click",context);return}
 if((u.hostname==="linkedin.com"||u.hostname.endsWith(".linkedin.com"))&&u.protocol==="https:"){event("linkedin_click",context);return}
 if(u.origin===location.origin&&u.pathname.replace(/\/$/,"")==="/contact")event("contact_click",{...context,contact_method:"contact_page"})
 }catch{}
},true);
window.addEventListener("storage",ev=>{if(ev.key!==KEY&&ev.key!==EXCLUDE_KEY&&ev.key!==null)return;const next=readChoice(),changed=next!==choice;choice=next;if(ev.key===EXCLUDE_KEY||ev.key===null)applyExclusion(readExcluded());if(!changed)return;if(next==="granted"){hide();start()}else{const wasLoaded=loaded;disable();if(wasLoaded)location.reload();else if(next===null)show();else hide()}});
try{localStorage.removeItem("portfolio-analytics-consent-v1")}catch{}
choice=readChoice();
exclusionCommand();
if(excluded){disable();if(choice===null)show()}else if(choice==="granted")start();else{disable();if(choice===null)show()}
})();
