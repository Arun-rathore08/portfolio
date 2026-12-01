(()=>{
"use strict";
const ID="G-PSCKNXMB4E",CONTAINER="GTM-M6NPMK34",HOST="arunrathore.netlify.app",KEY="portfolio-analytics-consent-v2",TTL=180*86400000;
const banner=document.getElementById("analytics-consent"),settings=[...document.querySelectorAll("[data-privacy-settings]")];
if(!banner)return;
const production=location.protocol==="https:"&&location.hostname===HOST;
const denied={analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
let active=false,loaded=false,choice=null,returnFocus=null,readTimer=null;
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
 if(active||!production||loaded||choice!=="granted")return;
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
const updateConsentSpace=()=>{document.documentElement.style.setProperty("--consent-space",banner.hidden?"0px":Math.ceil(banner.getBoundingClientRect().height+24)+"px");};
const keepFocusVisible=target=>{if(banner.hidden||!(target instanceof HTMLElement)||banner.contains(target))return;const rect=target.getBoundingClientRect(),panel=banner.getBoundingClientRect();if(rect.bottom>panel.top&&rect.top<panel.bottom&&rect.right>panel.left&&rect.left<panel.right)window.scrollBy(0,Math.max(0,rect.bottom-panel.top+12));};
if(typeof ResizeObserver==="function")new ResizeObserver(updateConsentSpace).observe(banner);
window.addEventListener("resize",updateConsentSpace);
document.addEventListener("focusin",ev=>keepFocusVisible(ev.target));
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&!banner.hidden){ev.preventDefault();if(choice===null)choose("denied");else hide();}});
function show(trigger){returnFocus=trigger||null;banner.hidden=false;updateConsentSpace();if(trigger)banner.querySelector('button').focus();else keepFocusVisible(document.activeElement)}
function hide(){const inside=banner.contains(document.activeElement);banner.hidden=true;updateConsentSpace();if(returnFocus){returnFocus.focus();returnFocus=null}else if(inside)document.getElementById("main")?.focus({preventScroll:true})}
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
window.addEventListener("storage",ev=>{if(ev.key!==KEY&&ev.key!==null)return;const next=readChoice();if(next===choice)return;choice=next;if(next==="granted"){hide();start()}else{const wasLoaded=loaded;disable();if(wasLoaded)location.reload();else if(next===null)show();else hide()}});
try{localStorage.removeItem("portfolio-analytics-consent-v1")}catch{}
choice=readChoice();
if(choice==="granted")start();else{disable();if(choice===null)show()}
})();
