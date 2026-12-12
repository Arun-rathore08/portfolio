import {createHash,timingSafeEqual,createECDH,ECDH} from "node:crypto";
import site from "../../config/site.cjs";
export const ORIGIN=site.origin, MAX_SUBSCRIBERS=50, TTL_MS=180*86400000;
export const digest=value=>createHash("sha256").update(value).digest("hex");
export const same=(a,b)=>typeof a==="string"&&typeof b==="string"&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
export const reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex","X-Content-Type-Options":"nosniff"}});
export const isProduction=req=>new URL(req.url).origin===ORIGIN;
// Derive the public key at runtime: no deployed or committed secret values in static assets.
export function settings(env=process.env){
 const privateKey=env.PUSH_VAPID_PRIVATE_KEY||"",secret=env.PUSH_SEND_SECRET||"";
 let publicKey="";
 if(/^[A-Za-z0-9_-]{43}$/.test(privateKey)){
  try{const key=Buffer.from(privateKey,"base64url");if(key.length===32&&key.toString("base64url")===privateKey){const curve=createECDH("prime256v1");curve.setPrivateKey(key);publicKey=curve.getPublicKey().toString("base64url")}}catch{}
 }
 const configuredPublic=env.PUSH_VAPID_PUBLIC_KEY||"";
 const ready=env.PUSH_ENABLED==="true"&&!!publicKey&&(!configuredPublic||same(publicKey,configuredPublic))&&/^[a-f0-9]{64}$/i.test(secret);
 return {ready,publicKey,privateKey,secret,subject:"mailto:arun@arunlabs.co.in"};
}
export function validateSubscription(v){
 if(!v||typeof v.endpoint!=="string"||v.endpoint.length>2048||!v.keys)return null;
 let u;try{u=new URL(v.endpoint)}catch{return null}
 const host=u.hostname;const allowed=host==="fcm.googleapis.com"||host==="updates.push.services.mozilla.com"||host==="web.push.apple.com"||host.endsWith(".push.apple.com")||host.endsWith(".notify.windows.com");
 if(u.protocol!=="https:"||u.username||u.password||u.port||u.hash||!allowed||u.pathname==="/")return null;
 const {p256dh,auth}=v.keys;
 if(typeof p256dh!=="string"||typeof auth!=="string"||!/^[-_A-Za-z0-9]{87}$/.test(p256dh)||!/^[-_A-Za-z0-9]{22}$/.test(auth)||Buffer.from(p256dh,"base64url")[0]!==4)return null;
 try{ECDH.convertKey(Buffer.from(p256dh,"base64url"),"prime256v1")}catch{return null}
 return {endpoint:u.href,keys:{p256dh,auth}};
}
export async function body(req){const reader=req.body?.getReader();if(!reader)throw Error("missing body");let n=0,parts=[];try{for(;;){const {value,done}=await reader.read();if(done)break;n+=value.byteLength;if(n>4096){await reader.cancel();throw Error("too large")}parts.push(Buffer.from(value))}return JSON.parse(Buffer.concat(parts).toString("utf8"))}finally{reader.releaseLock()}}
