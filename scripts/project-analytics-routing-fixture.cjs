"use strict";
// Standalone synthetic reference fixture. Does not execute SuperGPT or any CRM/n8n workflow.
// Run: node scripts/project-analytics-routing-fixture.cjs
// No network, credentials, external calls or real customer data.
function fixture(){
 const rows=[{month:"2026-10",region:"North",revenue:120},{month:"2026-10",region:"North",revenue:80},{month:"2026-10",region:"South",revenue:50},{month:"2026-10",region:"South",revenue:70}];
 const totals={};for(const row of rows){if(typeof row.revenue!=="number"||!Number.isFinite(row.revenue))throw Error("Invalid revenue");totals[row.region]=(totals[row.region]??0)+row.revenue}
 if(totals.North!==200||totals.South!==120||Object.values(totals).reduce((a,b)=>a+b,0)!==320)throw Error("Incorrect aggregation");
 const events=[{id:"demo-1",kind:"buyer",contact:"buyer@example.invalid"},{id:"demo-2",kind:"seller",contact:"seller@example.invalid"},{id:"demo-1",kind:"buyer",contact:"buyer@example.invalid"},{id:"demo-3",kind:"unknown",contact:"demo@example.invalid"},{id:"demo-4",kind:"seller",contact:""}];
 const accepted=new Map(),outcomes=events.map(e=>{if(!e.contact||!["buyer","seller"].includes(e.kind))return {id:e.id,outcome:"review"};if(accepted.has(e.id))return {id:e.id,outcome:"duplicate"};const route=e.kind+" group";accepted.set(e.id,route);return {id:e.id,outcome:route}});
 if(outcomes.map(e=>e.outcome).join("|")!=="buyer group|seller group|duplicate|review|review"||accepted.size!==2)throw Error("Routing fixture mismatch");
 return {rows,totals,grandTotal:320,events,outcomes,accepted:accepted.size};
}
console.log(JSON.stringify(fixture(),null,2));
