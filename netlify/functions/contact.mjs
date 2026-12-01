// Static import lets the deployment bundler resolve the shared canonical origin.
import site from "../../config/site.cjs";
const ORIGIN=site.origin;
const reasons=new Set(["","AI development project","Job or career opportunity","Freelance or consulting","Product or research collaboration","General enquiry"]);
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"}});
const MAX_BODY_BYTES=16000;
async function readBody(req){
 const reader=req.body?.getReader();if(!reader)throw Error("missing_body");
 const decoder=new TextDecoder("utf-8",{fatal:true});let raw="",bytes=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>MAX_BODY_BYTES){await reader.cancel().catch(()=>{});throw Error("too_large")}raw+=decoder.decode(value,{stream:true});}return raw+decoder.decode();}finally{reader.releaseLock()}
}
export function validate(data){
 if(!data||typeof data!=="object"||Array.isArray(data))return null;
 const keys=["requestId","fullName","email","reason","message","website"];
 if(keys.some(k=>typeof data[k]!=="string"))return null;
 const p=Object.fromEntries(keys.map(k=>[k,data[k].trim()]));
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(p.requestId)||p.fullName.length<2||p.fullName.length>120||p.email.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)||!reasons.has(p.reason)||p.message.length<10||p.message.length>3000||p.website||/[\u0000-\u001f\u007f]/.test(p.fullName)||/[\u0000-\u001f\u007f]/.test(p.email)||/\u0000/.test(p.message))return null;
 return p;
}
export default async function handler(req){
 const url=process.env.CONTACT_SCRIPT_URL||"",secret=process.env.CONTACT_SHARED_SECRET||"";
 const ready=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)&&/^[a-f0-9]{64}$/i.test(secret);
 if(req.method==="GET")return reply({ready});
 if(req.method!=="POST")return reply({ok:false},405);
 if(!ready)return reply({ok:false},503);
 if(req.headers.get("origin")!==ORIGIN||!/^application\/json(?:;|$)/i.test(req.headers.get("content-type")||""))return reply({ok:false},403);
 if(Number(req.headers.get("content-length")||0)>MAX_BODY_BYTES)return reply({ok:false},413);
 let p;try{p=validate(JSON.parse(await readBody(req)));}catch(error){return reply({ok:false},error.message==="too_large"?413:400)}
 if(!p)return reply({ok:false},400);
 try{
  const upstream=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...p,secret}),redirect:"follow",signal:AbortSignal.timeout(18000)});
  if(!upstream.ok)return reply({ok:false},502);
  const data=await upstream.json();
  if(data?.ok===true&&data.requestId===p.requestId)return reply({ok:true,duplicate:data.duplicate===true});
  return reply({ok:false},data?.code==="limit"?429:data?.code==="invalid"?400:503);
 }catch{return reply({ok:false},502)}
}
export const config={path:"/api/contact",rateLimit:{action:"rate_limit",aggregateBy:["ip"],windowLimit:12,windowSize:60}};
