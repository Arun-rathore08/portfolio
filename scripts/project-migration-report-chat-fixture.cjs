"use strict";
// Standalone synthetic reference checks, not executions of private projects.
// Run: node scripts/project-migration-report-chat-fixture.cjs
function runFixture(){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const source=[{id:"company-1",type:"company"},{id:"contact-1",type:"contact",parent:"company-1"},{id:"contact-2",type:"contact",parent:"company-1"}];
 const mapping=new Map(),created=[];
 function migrate(failId){for(const item of source){if(mapping.has(item.id))continue;if(item.parent&&!mapping.has(item.parent))continue;if(item.id===failId)continue;const target={id:"dest-"+(created.length+1),source:item.id,parent:item.parent?mapping.get(item.parent):null};created.push(target);mapping.set(item.id,target.id)}}
 migrate("contact-2");assert(created.length===2,"first pass");migrate(null);migrate(null);assert(created.length===3&&created.slice(1).every(x=>x.parent===mapping.get("company-1")),"resumption or relation failure");
 const attachments=[{id:"file-1",owner:"contact-1",uploaded:true},{id:"file-2",owner:"contact-2",uploaded:false}];
 const pending=attachments.filter(x=>!x.uploaded||!mapping.has(x.owner));assert(pending.length===1,"attachment reconciliation");
 const split=(count,cap)=>Array.from({length:Math.ceil(count/cap)},(_,i)=>Math.min(cap,count-i*cap));
 const tier1=split(12,5),tier2=split(29,14);assert(tier1.join(",")==="5,5,2"&&tier2.join(",")==="14,14,1"&&split(0,14).length===0,"pagination failure");
 const stored=[{id:"m1",seq:1},{id:"m2",seq:2},{id:"m3",seq:3}];const visible=new Map([[stored[0].id,stored[0]],[stored[2].id,stored[2]]]);for(const m of stored.filter(m=>m.seq>1))visible.set(m.id,m);const reconciled=[...visible.values()].sort((a,b)=>a.seq-b.seq).map(m=>m.id);assert(reconciled.join(",")==="m1,m2,m3","reconnect fixture");
 return {migration:{firstPass:2,afterResume:3,afterReplay:created.length,parentLinks:2,pendingAttachments:pending.length},pagination:{tier1,tier2,emptyTier2:split(0,14)},chat:{reconciled,uniqueMessages:visible.size}};
}
console.log(JSON.stringify(runFixture(),null,2));
