import test from "node:test";
import assert from "node:assert/strict";
import {createECDH,randomBytes} from "node:crypto";
import {validateSubscription,ORIGIN,digest,settings} from "../netlify/push/shared.mjs";
import {makeHandler} from "../netlify/functions/push-subscription.mjs";
import {makePublisher} from "../netlify/functions/push-publish.mjs";
const curve=createECDH("prime256v1");curve.generateKeys();
const sub={endpoint:"https://fcm.googleapis.com/fcm/send/synthetic-test",keys:{p256dh:curve.getPublicKey().toString("base64url"),auth:randomBytes(16).toString("base64url")}};
const map=()=>{const m=new Map();return {m,get:async k=>m.get(k)??null,setJSON:async(k,v,o={})=>{if(o.onlyIfNew&&m.has(k))return {modified:false};m.set(k,v);return {modified:true}},delete:async k=>m.delete(k),list:async()=>({blobs:[...m.keys()].map(key=>({key}))})}};
const cfg=()=>({ready:true,secret:"a".repeat(64),subject:"mailto:arun@arunlabs.co.in",publicKey:"fake",privateKey:"fake"});
const request=(path,method,v,headers={})=>new Request(ORIGIN+path,{method,headers:{"Content-Type":"application/json","Origin":ORIGIN,...headers},...(v?{body:JSON.stringify(v)}:{})});
test("reject arbitrary push endpoints and malformed keys",()=>{assert.ok(validateSubscription(sub));for(const endpoint of ["https://127.0.0.1/x","https://fcm.googleapis.com.evil.test/x","http://fcm.googleapis.com/x","https://user@fcm.googleapis.com/x","https://fcm.googleapis.com:444/x"])assert.equal(validateSubscription({...sub,endpoint}),null);assert.equal(validateSubscription({...sub,keys:{...sub.keys,auth:"short"}}),null)});
test("subscribe, protect deletion, and unsubscribe without analytics",async()=>{const s=map(),handler=makeHandler({store:()=>s,configuration:cfg,now:()=>1000});assert.equal((await handler(request("/api/push-subscription","POST",sub,{Origin:"https://evil.test"}))).status,403);assert.equal((await handler(request("/api/push-subscription","POST",sub))).status,200);assert.ok(s.m.has(digest(sub.endpoint)));assert.equal((await handler(request("/api/push-subscription","DELETE",{...sub,keys:{...sub.keys,auth:randomBytes(16).toString("base64url")}}))).status,403);assert.equal((await handler(request("/api/push-subscription","DELETE",sub))).status,200);assert.equal(s.m.size,0)});
test("verified-release baseline, send only new content, duplicate protection",async()=>{const s=map(),l=map();await s.setJSON(digest(sub.endpoint),{subscription:sub,createdAt:1000});let items=[{id:"blog:first",path:"/blog/first/",title:"First",label:"New technical article"}],sent=[];const sha="a".repeat(40);const h=makePublisher({subs:()=>s,ledger:()=>l,configuration:cfg,now:()=>1000,read:async p=>p==="/deployment.json"?{commit:sha}:{version:1,items},send:async(s,p)=>sent.push(JSON.parse(p))});const call=async(auth="Bearer "+"a".repeat(64),commit=sha)=>h(request("/api/push-publish","POST",{commit},{Authorization:auth}));assert.equal((await call("bad")).status,401);assert.equal((await call(undefined,"b".repeat(40))).status,409);assert.equal((await (await call()).json()).baseline,true);assert.equal(sent.length,0);items.push({id:"project:next",path:"/projects/next/",title:"Next",label:"New project"});assert.equal((await (await call()).json()).sent,1);assert.equal(sent[0].path,"/projects/next/");assert.equal((await (await call()).json()).sent,0);assert.equal(sent.length,1)});

test("runtime configuration derives public key without committing credentials",()=>{
 const publicKey=curve.getPublicKey().toString("base64url");
 // Generate a canonical 32-byte key even if OpenSSL omits a leading zero.
 const scalar=curve.getPrivateKey();const normalized=Buffer.concat([Buffer.alloc(32-scalar.length),scalar]).toString("base64url");
 const env={PUSH_ENABLED:"true",PUSH_VAPID_PRIVATE_KEY:normalized,PUSH_SEND_SECRET:randomBytes(32).toString("hex")};
 const c=settings(env);assert.equal(c.ready,true);assert.equal(c.publicKey,publicKey);
 assert.equal(settings({...env,PUSH_SEND_SECRET:publicKey}).ready,false);
 assert.equal(settings({...env,PUSH_VAPID_PUBLIC_KEY:"wrong"}).ready,false);
 assert.equal(settings({...env,PUSH_VAPID_PUBLIC_KEY:publicKey}).ready,true);
 assert.equal(settings({...env,PUSH_VAPID_PRIVATE_KEY:"placeholder"}).ready,false);
 assert.equal(settings({...env,PUSH_ENABLED:"false"}).ready,false);
});
test("readiness exposes only the public key, never private credentials",async()=>{
 const secret=randomBytes(32).toString("hex"),publicKey=curve.getPublicKey().toString("base64url"),privateKey=curve.getPrivateKey().toString("base64url");
 const handler=makeHandler({configuration:()=>({ready:true,publicKey,privateKey,secret})});
 const r=await handler(request("/api/push-subscription","GET"));assert.deepEqual(await r.json(),{ready:true,publicKey});
 const disabled=makeHandler({configuration:()=>({ready:false,publicKey,privateKey,secret})});assert.deepEqual(await (await disabled(request("/api/push-subscription","GET"))).json(),{ready:false});
});
