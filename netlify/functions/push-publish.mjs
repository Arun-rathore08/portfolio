import {getStore} from "@netlify/blobs";
import webpush from "web-push";
import {ORIGIN,MAX_SUBSCRIBERS,TTL_MS,settings,isProduction,digest,same,reply,body,validateSubscription} from "../push/shared.mjs";
const itemValid=x=>x&&typeof x.id==="string"&&/^(blog|project):[a-z0-9-]+$/.test(x.id)&&typeof x.path==="string"&&x.path==="/"+(x.id.startsWith("blog:")?"blog":"projects")+"/"+x.id.split(":")[1]+"/"&&typeof x.title==="string"&&x.title.length<=300&&["New technical article","New project","New research","New case study"].includes(x.label);
const readLive=async path=>{const r=await fetch(ORIGIN+path,{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error("live release unavailable");return r.json()};
export function makePublisher({subs=()=>getStore({name:"portfolio-push-subscriptions",consistency:"strong"}),ledger=()=>getStore({name:"portfolio-push-publications",consistency:"strong"}),configuration=settings,read=readLive,send=(subscription,payload,vapid)=>webpush.sendNotification(subscription,payload,{vapidDetails:vapid,TTL:86400,timeout:4000,urgency:"normal"}),now=Date.now}={}){
 return async req=>{
  if(!isProduction(req)||req.method!=="POST")return reply({ok:false},403);
  const cfg=configuration();if(!cfg.ready)return reply({ok:false,disabled:true},503);
  if(!same(req.headers.get("authorization"),"Bearer "+cfg.secret))return reply({ok:false},401);
  let sha;try{sha=(await body(req)).commit}catch{return reply({ok:false},400)}if(!/^[a-f0-9]{40}$/.test(sha||""))return reply({ok:false},400);
  try{
   const release=await read("/deployment.json"),manifest=await read("/push-content.json");
   if(release.commit!==sha||manifest.version!==1||!Array.isArray(manifest.items)||manifest.items.length>2000||manifest.items.some(x=>!itemValid(x))||new Set(manifest.items.map(x=>x.id)).size!==manifest.items.length)return reply({ok:false,reason:"release_mismatch"},409);
   const l=ledger(),s=subs(),items=manifest.items;
   const ids=items.map(x=>x.id),baseline=await l.get("baseline",{type:"json"});
   if(!baseline){const claim=await l.setJSON("baseline",ids,{onlyIfNew:true});return reply({ok:true,baseline:claim.modified, sent:0})}
   const entries=(await s.list()).blobs;if(entries.length>MAX_SUBSCRIBERS)return reply({ok:false,reason:"subscriber_cap"},409);
   const claimed=[];for(const item of items){if(baseline.includes(item.id))continue;const mark=await l.setJSON("publication-"+digest(item.id),{commit:sha,date:now()},{onlyIfNew:true});if(mark.modified)claimed.push(item)}
   if(!claimed.length)return reply({ok:true,newItems:0,sent:0});
   const first=claimed[0],payload=JSON.stringify({title:claimed.length===1?first.label:"New portfolio publications",body:claimed.length===1?first.title:claimed.length+" new articles, projects or research entries.",path:claimed.length===1?first.path:"/",tag:digest(claimed.map(x=>x.id).sort().join("|")).slice(0,32)});
   let sent=0,expired=0,failed=0,index=0;
   await Promise.all(Array.from({length:10},async()=>{for(;;){const i=index++;if(i>=entries.length)return;const k=entries[i].key;try{const record=await s.get(k,{type:"json"});if(!record)continue;const sub=validateSubscription(record.subscription);if(!sub||!Number.isFinite(record.createdAt)||record.createdAt+TTL_MS<now()){await s.delete(k);expired++;continue}await send(sub,payload,{subject:cfg.subject,publicKey:cfg.publicKey,privateKey:cfg.privateKey});sent++}catch(e){if([404,410].includes(e.statusCode)){try{await s.delete(k);expired++}catch{failed++}}else failed++}}}));
   return reply({ok:failed===0,newItems:claimed.length,sent,expired,failed},failed?502:200);
  }catch{return reply({ok:false,reason:"delivery_failed"},503)}
 };
}
export default makePublisher();
export const config={path:"/api/push-publish",rateLimit:{action:"rate_limit",aggregateBy:["ip"],windowLimit:4,windowSize:60}};
