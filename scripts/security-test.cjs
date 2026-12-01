"use strict";const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),generate=require("../lib/security-headers.cjs");
const script="document.documentElement.dataset.js='';";
const result=generate({"index.html":'<script>'+script+'</script><script type="application/ld+json">{}</script><script src="/app.js"></script>',"_headers":"/*\n  X-Frame-Options: DENY\n"});
assert.ok(result.includes("'sha256-"+crypto.createHash("sha256").update(script).digest("base64")+"'"));
assert.ok(result.includes("Content-Security-Policy-Report-Only:")&&!result.includes("\n  Content-Security-Policy:"));
assert.ok(result.includes("Permissions-Policy:")&&!result.includes("report-uri")&&!result.includes("report-to"));
const html=fs.readFileSync(path.join(__dirname,"../dist/index.html"),"utf8"),headers=fs.readFileSync(path.join(__dirname,"../dist/_headers"),"utf8");
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(!/\bsrc\s*=/.test(m[1])&&!/type="application\/ld\+json"/.test(m[1])&&m[2].trim())assert.ok(headers.includes("'sha256-"+crypto.createHash("sha256").update(m[2]).digest("base64")+"'"),"Missing deployed inline script hash");}
console.log("Candidate CSP and permissions policy tests passed");
