import {getStore} from "@netlify/blobs";
import {ORIGIN,MAX_SUBSCRIBERS,settings,isProduction,validateSubscription,digest,same,reply,body} from "../push/shared.mjs";
export function makeHandler({store=()=>getStore({name:"portfolio-push-subscriptions",consistency:"strong"}),configuration=settings,now=Date.now}={}){
 return async req=>{
  if(!isProduction(req))return reply({ready:false},403);
  const cfg=configuration(),ready=cfg.ready;
  if(req.method==="GET")return reply(ready?{ready:true,publicKey:cfg.publicKey}:{ready:false});
  if(!["POST","DELETE"].includes(req.method))return reply({ok:false},405);
  if(req.headers.get("origin")!==ORIGIN||!/^application\/json(?:;|$)/i.test(req.headers.get("content-type")||""))return reply({ok:false},403);
  if(!ready&&req.method==="POST")return reply({ok:false},503);
  let sub;try{sub=validateSubscription(await body(req))}catch{return reply({ok:false},400)}if(!sub)return reply({ok:false},400);
  try{const s=store(),id=digest(sub.endpoint),old=await s.get(id,{type:"json"});
   if(old&&(!same(old.subscription.keys.auth,sub.keys.auth)||!same(old.subscription.keys.p256dh,sub.keys.p256dh)))return reply({ok:false},403);
   if(req.method==="DELETE"){if(old)await s.delete(id);return reply({ok:true})}
   if(!old&&(await s.list()).blobs.length>=MAX_SUBSCRIBERS)return reply({ok:false},429);
   const result=await s.setJSON(id,{subscription:sub,createdAt:now()},old?{}:{onlyIfNew:true});if(!old&&!result.modified)return reply({ok:false},409);
   return reply({ok:true});
  }catch{return reply({ok:false},503)}
 };
}
export default makeHandler();
export const config={path:"/api/push-subscription",rateLimit:{action:"rate_limit",aggregateBy:["ip"],windowLimit:8,windowSize:60}};
