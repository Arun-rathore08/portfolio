import assert from "node:assert/strict";
import test from "node:test";
import {createReleaseRequester} from "../lib/release-request.mjs";

function fixture(outcomes){
 const calls=[],waits=[],logs=[];
 const request=createReleaseRequester({origin:"https://example.test",headers:{"User-Agent":"release-test"},fetchImpl:async(url,options)=>{
  calls.push({url,options});const outcome=outcomes.shift();if(outcome instanceof Error)throw outcome;return outcome;
 },wait:async ms=>waits.push(ms),log:line=>logs.push(line)});
 return {request,calls,waits,logs};
}

test("network error and transient HTTP status are retried",async()=>{
 const f=fixture([new TypeError("fetch failed"),new Response("unavailable",{status:503}),new Response("ready",{headers:{"cache-control":"no-store"}})]);
 const r=await f.request("/deployment.json");assert.equal(await r.text(),"ready");assert.equal(r.headers.get("cache-control"),"no-store");assert.equal(f.calls.length,3);assert.deepEqual(f.waits,[1000,2000]);assert.equal(f.logs.length,2);assert.equal(f.calls[0].options.redirect,"manual");assert.equal(f.calls[0].options.cache,"no-store");
});
test("body transport failure is retried",async()=>{
 const stream=new ReadableStream({start(controller){controller.error(new TypeError("terminated"));}});
 const f=fixture([new Response(stream),new Response("complete")]);assert.equal(await(await f.request("/sitemap.xml")).text(),"complete");assert.equal(f.calls.length,2);
});
test("permanent HTTP status and redirects remain visible",async()=>{
 const f=fixture([new Response("missing",{status:404}),new Response(null,{status:301,headers:{location:"/new/"}})]);
 assert.equal((await f.request("/missing/")).status,404);const r=await f.request("/old/");assert.equal(r.status,301);assert.equal(r.headers.get("location"),"/new/");assert.equal(f.calls.length,2);assert.deepEqual(f.waits,[]);
});
test("exhausted transport retries fail with request path and cause",async()=>{
 const error=new TypeError("fetch failed",{cause:Object.assign(new Error("reset"),{code:"ECONNRESET"})});const f=fixture([error,error,error]);await assert.rejects(f.request("/feed.xml"),/\/feed\.xml: fetch failed: ECONNRESET/);assert.equal(f.calls.length,3);assert.deepEqual(f.waits,[1000,2000]);
});
test("exhausted transient HTTP status is returned for strict validation",async()=>{
 const f=fixture([503,503,503].map(status=>new Response("unavailable",{status})));assert.equal((await f.request("/api/contact")).status,503);assert.equal(f.calls.length,3);
});
test("deployment polling can use a single request attempt",async()=>{
 const f=fixture([new TypeError("fetch failed")]);await assert.rejects(f.request("/deployment.json",{attempts:1}),/fetch failed/);assert.equal(f.calls.length,1);assert.deepEqual(f.waits,[]);
});
