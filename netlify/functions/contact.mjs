const ORIGIN="https://arunrathore.netlify.app";
const reasons=new Set(["","AI development project","Job or career opportunity","Freelance or consulting","Product or research collaboration","General enquiry"]);
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"}});
export function validate(data){
 if(!data||typeof data!=="object"||Array.isArray(data))return null;
 const keys=["requestId","fullName","email","reason","message","website"];
 if(keys.some(k=>typeof data[k]!=="string"))return null;
 const p=Object.fromEntries(keys.map(k=>[k,data[k].trim()]));
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(p.requestId)||p.fullName.length<2||p.fullName.length>120||p.email.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)||!reasons.has(p.reason)||p.message.length<10||p.message.length>3000||p.website)return null;
 return p;
}
export default async function handler(req){
 const url=process.env.CONTACT_SCRIPT_URL||"",secret=process.env.CONTACT_SHARED_SECRET||"";
 const ready=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)&&/^[a-f0-9]{64}$/i.test(secret);
 if(req.method==="GET")return reply({ready});
 if(req.method!=="POST")return reply({ok:false},405);
 if(!ready)return reply({ok:false},503);
 if(req.headers.get("origin")!==ORIGIN||!/^application\/json(?:;|$)/i.test(req.headers.get("content-type")||""))return reply({ok:false},403);
 if(Number(req.headers.get("content-length")||0)>16000)return reply({ok:false},413);
 let p;try{const raw=await req.text();if(raw.length>16000)return reply({ok:false},413);p=validate(JSON.parse(raw));}catch{return reply({ok:false},400)}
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
