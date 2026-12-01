import assert from "node:assert/strict";
import {createRequire} from "node:module";
const origin=createRequire(import.meta.url)("../config/site.json").origin;
import handler,{validate} from "../netlify/functions/contact.mjs";
const sample={requestId:"123e4567-e89b-42d3-a456-426614174000",fullName:"Test Person",email:"test@example.com",reason:"General enquiry",message:"This is a test message.",website:""};
assert.ok(validate(sample));
for(const bad of [{email:"invalid"},{message:"hi"},{website:"spam"},{reason:"other"},{fullName:"a"},{requestId:"bad"}])assert.equal(validate({...sample,...bad}),null);
process.env.CONTACT_SCRIPT_URL="https://script.google.com/macros/s/test/exec";process.env.CONTACT_SHARED_SECRET="a".repeat(64);
const req=(data,requestOrigin=origin)=>new Request(origin+"/api/contact",{method:"POST",headers:{"Content-Type":"application/json",origin:requestOrigin},body:JSON.stringify(data)});
const oldFetch=globalThis.fetch;
try{
 globalThis.fetch=async(_url,opt)=>{const data=JSON.parse(opt.body);assert.equal(data.secret,"a".repeat(64));return new Response(JSON.stringify({ok:true,requestId:data.requestId,duplicate:false}))};
 assert.equal((await handler(req(sample,"https://other.example"))).status,403);
 assert.equal((await handler(req({...sample,email:"bad"}))).status,400);
 assert.equal((await handler(req({...sample,fullName:"Test\u0000Person"}))).status,400);
 assert.equal((await handler(req({...sample,message:"x".repeat(17000)}))).status,413);
 assert.equal((await handler(req({...sample,message:"a".repeat(3000),extra:"界".repeat(5000)}))).status,413);
 assert.equal((await handler(new Request(origin+"/api/contact",{method:"POST",headers:{"Content-Type":"text/plain",origin},body:"{}"}))).status,403);
 assert.deepEqual(await(await handler(req(sample))).json(),{ok:true,duplicate:false});
 globalThis.fetch=async()=>new Response(JSON.stringify({ok:false,code:"limit"}));
 assert.equal((await handler(req(sample))).status,429);
 globalThis.fetch=async()=>new Response(JSON.stringify({ok:true,requestId:"wrong"}));
 assert.equal((await handler(req(sample))).status,503);
 delete process.env.CONTACT_SHARED_SECRET;
 assert.equal((await(await handler(new Request(origin+"/api/contact"))).json()).ready,false);
 assert.equal((await handler(req(sample))).status,503);
}finally{globalThis.fetch=oldFetch}
console.log("Contact validation and handler tests passed");
