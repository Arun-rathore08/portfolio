import site from "../config/site.cjs";
const commit=process.env.EXPECTED_COMMIT,secret=process.env.PUSH_SEND_SECRET;
if(!/^[a-f0-9]{40}$/.test(commit||"")||! /^[a-f0-9]{64}$/i.test(secret||""))throw Error("Push configuration missing");
const r=await fetch(site.origin+"/api/push-publish",{method:"POST",redirect:"error",headers:{"Content-Type":"application/json","Authorization":"Bearer "+secret},body:JSON.stringify({commit}),signal:AbortSignal.timeout(65000)});
const result=await r.json();console.log(JSON.stringify({status:r.status,ok:result.ok,baseline:result.baseline,newItems:result.newItems,sent:result.sent,expired:result.expired,failed:result.failed,reason:result.reason}));if(!r.ok||!result.ok)process.exitCode=1;
