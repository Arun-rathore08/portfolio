"use strict";
const crypto=require("node:crypto");
// Report-only policy: no report collector or third-party report endpoint is configured.
// Inspect DevTools violations before enforcing this candidate.
module.exports=function securityHeaders(output){
 const hashes=new Set();
 for(const [file,html] of Object.entries(output)){
  if(!file.endsWith(".html"))continue;
  for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
   if(/\bsrc\s*=/.test(m[1])||/type="application\/ld\+json"/.test(m[1])||!m[2].trim())continue;
   hashes.add("'sha256-"+crypto.createHash("sha256").update(m[2]).digest("base64")+"'");
  }
 }
 const csp=["default-src 'self'","base-uri 'self'","object-src 'none'","frame-ancestors 'none'","form-action 'self'","script-src 'self' "+[...hashes].sort().join(" ")+" https://www.googletagmanager.com https://*.clarity.ms","style-src 'self' 'unsafe-inline'","img-src 'self' data: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.google.com https://*.clarity.ms https://*.bing.com","connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.google.com https://*.clarity.ms https://*.bing.com","font-src 'self'","frame-src 'self' https://www.googletagmanager.com","worker-src 'self' blob:"].join("; ");
 const headers=output["_headers"],marker="  X-Frame-Options: DENY\n";
 if(!headers.includes(marker)||!hashes.size)throw Error("Missing global header block or inline script");
 const downloadHeaders=Object.values(require("../content/downloads.json")).map(d=>`/downloads/${d.file}\n  X-Robots-Tag: noindex\n  Content-Type: ${d.contentType}\n  Content-Disposition: attachment; filename="${d.file}"\n`).join("\n");
 return headers.replace(marker,marker+"  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()\n  Content-Security-Policy-Report-Only: "+csp+"\n")+"\n"+downloadHeaders;
};
