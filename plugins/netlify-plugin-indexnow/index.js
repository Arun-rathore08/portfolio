'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const {origin,key,endpoint}=require('../../site/indexnow.json');
const stateFile='.indexnow-state.json',manifestPath='/indexnow-manifest.json';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let previous=null;

function validManifest(value){
  if(!value||value.version!==1||!value.pages||Array.isArray(value.pages)||typeof value.pages!=='object')return null;
  const entries=Object.entries(value.pages);
  if(entries.length>100000)return null;
  for(const [url,hash] of entries){
    let u;try{u=new URL(url)}catch{return null;}
    if(u.origin!==origin||u.href!==url||u.search||u.hash||!u.pathname.endsWith('/')||typeof hash!=='string'||!/^[a-f0-9]{64}$/.test(hash))return null;
  }
  return value;
}
function diff(before,after){
  const old=before?.pages||{},now=after.pages;
  return [...new Set([...Object.keys(now).filter(u=>old[u]!==now[u]),...Object.keys(old).filter(u=>!Object.hasOwn(now,u))])].sort();
}
function equal(a,b){return !!a&&!!b&&diff(a,b).length===0;}
function production(){return process.env.CONTEXT==='production'&&process.env.NETLIFY==='true'&&process.env.INDEXNOW_DISABLED!=='true';}
async function getText(url){
  const r=await fetch(url,{signal:AbortSignal.timeout(8000),cache:'no-store',redirect:'error',headers:{'Cache-Control':'no-cache'}});
  if(!r.ok)throw Error('HTTP '+r.status);
  return r.text();
}
async function liveManifest(){return validManifest(JSON.parse(await getText(origin+manifestPath)));}
async function readManifest(file){return validManifest(JSON.parse(await fs.readFile(file,'utf8')));}
async function waitForProduction(expected){
  for(let attempt=0;attempt<3;attempt++){
    try{
      const actual=await liveManifest(),publicKey=await getText(origin+'/'+key+'.txt');
      if(equal(actual,expected)&&publicKey.trim()===key)return true;
    }catch(err){console.log('[IndexNow] Public verification attempt '+(attempt+1)+': '+err.message);}
    if(attempt<2)await sleep(2000*(attempt+1));
  }
  return false;
}
async function submit(urls,{request=fetch,pause=sleep}={}){
  const payload={host:new URL(origin).host,key,keyLocation:origin+'/'+key+'.txt',urlList:urls};
  for(let attempt=0;attempt<3;attempt++){
    let r;
    try{r=await request(endpoint,{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify(payload),signal:AbortSignal.timeout(12000),redirect:'error'});}
    catch(err){if(attempt===2)throw err;console.warn('[IndexNow] Transient request failure; retry '+(attempt+1));await pause(1000*2**attempt);continue;}
    if(r.status===200||r.status===202){
      const reference=r.headers?.get('x-msedge-ref');
      console.log('[IndexNow] '+urls.length+' URL(s) accepted, HTTP '+r.status+(r.status===202?' (key validation pending)':'')+(reference?' ref='+reference:'')+'. Acceptance is not indexing.');
      return r.status;
    }
    const transient=r.status===408||r.status===429||r.status>=500&&r.status<=599;
    if(!transient||attempt===2)throw Error('IndexNow returned HTTP '+r.status+'; consult https://www.indexnow.org/documentation');
    const retryAfter=r.headers?.get('retry-after'),seconds=retryAfter!==null&&retryAfter!==undefined&&/^\d+$/.test(retryAfter)?Number(retryAfter):null;
    const wait=seconds!==null?seconds*1000:retryAfter?Math.max(0,Date.parse(retryAfter)-Date.now()):1000*2**attempt;
    if(Number.isFinite(wait)&&wait>15000)throw Error('IndexNow retry deferred: HTTP '+r.status+' Retry-After exceeds build budget');
    console.warn('[IndexNow] HTTP '+r.status+'; retry '+(attempt+1));await pause(Number.isFinite(wait)?Math.max(wait,1000*2**attempt):1000*2**attempt);
  }
}
async function remember(utils,manifest){
  try{await fs.writeFile(stateFile,JSON.stringify(manifest));await utils.cache.save(stateFile);}
  catch(err){console.warn('[IndexNow] Submission state cache unavailable: '+err.message);}
}
async function onPreBuild({utils}){
  previous=null;
  if(!production())return;
  try{if(await utils.cache.restore(stateFile))previous=await readManifest(stateFile);}
  catch(err){console.warn('[IndexNow] Could not restore submission state: '+err.message);}
  if(!previous){try{previous=await liveManifest();}catch(err){console.log('[IndexNow] No previous live manifest; initial discovery will submit current URLs.');}}
}
async function onSuccess({constants,utils}){
  if(!production()){console.log('[IndexNow] Skipped non-production or disabled deploy.');return;}
  try{
    const current=await readManifest(path.join(constants.PUBLISH_DIR,'indexnow-manifest.json'));
    if(!current)throw Error('Missing or invalid local manifest');
    if(!await waitForProduction(current))throw Error('Canonical production site is not serving this deploy manifest and key; no submission sent');
    const urls=diff(previous,current);
    if(!urls.length){console.log('[IndexNow] No new, updated or removed URLs.');return;}
    await remember(utils,previous||{version:1,pages:{}});
    const accepted={version:1,pages:{...(previous?.pages||{})}};
    for(let i=0;i<urls.length;i+=10000){const batch=urls.slice(i,i+10000);await submit(batch);for(const url of batch){if(Object.hasOwn(current.pages,url))accepted.pages[url]=current.pages[url];else delete accepted.pages[url];}await remember(utils,accepted);}
    await remember(utils,current);
  }catch(err){console.warn('[IndexNow] Notification not completed: '+err.message);}
}
module.exports={onPreBuild,onSuccess};
// Non-enumerable test hooks keep the Netlify lifecycle export surface unchanged.
Object.defineProperty(module.exports,"_test",{value:{submit,diff,validManifest}});
