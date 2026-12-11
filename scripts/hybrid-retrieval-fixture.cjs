"use strict";
// Deterministic synthetic retrieval fixture, not a learned-embedding or production benchmark.
// Run: node scripts/hybrid-retrieval-fixture.cjs
// BM25 k1=1.2, b=0.75; cosine over hand-authored vectors; RRF constant=60.
// Three candidates per branch, two context slots, ties by chunk ID. Query labels and vectors are deliberately constructed.
function benchmark(){
 const docs=[
 {id:"A",text:"ZQ-417 display controller fault reset firmware version four",v:[1,0,0]},
 {id:"B",text:"monitor update display enters standby",v:[0,1,0]},
 {id:"C",text:"firmware update reset restart display guide",v:[0.8,0.6,0]},
 {id:"D",text:"ZX-200 battery charging cable replacement",v:[0,0,1]},
 {id:"E",text:"ZQ-417 firmware version three archived display controller",v:[1,0,0],eligible:false},
 {id:"F",text:"monitor sleep power saving mode",v:[0,0.8,0.6]},
 {id:"G",text:"battery power supply adapter troubleshooting",v:[0,0.1,0.9]}];
 const queries=[
 {id:"q1",type:"exact",text:"ZQ-417",v:[0.7,0.7,0],gold:["A"],exact:"A"},
 {id:"q2",type:"paraphrase",text:"screen goes dark after upgrade",v:[0,1,0],gold:["B"]},
 {id:"q3",type:"mixed",text:"ZX-200 power adapter",v:[0,0,1],gold:["D","G"],exact:"D"},
 {id:"q4",type:"exact",text:"ZX-200",v:[0.8,0,0.6],gold:["D"],exact:"D"},
 {id:"q5",type:"paraphrase",text:"reduce electricity when idle",v:[0,0.8,0.6],gold:["F"]},
 {id:"q6",type:"mixed",text:"display firmware reset",v:[0.8,0.6,0],gold:["A","C"]}];
 const tok=s=>s.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g)||[];
 const eligible=docs.filter(d=>d.eligible!==false), avg=eligible.reduce((a,d)=>a+tok(d.text).length,0)/eligible.length;
 function bm(q,d){const t=tok(d.text);return [...new Set(tok(q.text))].reduce((sum,term)=>{const f=t.filter(x=>x===term).length,df=eligible.filter(x=>tok(x.text).includes(term)).length;return sum+Math.log(1+(eligible.length-df+0.5)/(df+0.5))*(f*2.2)/(f+1.2*(.25+.75*t.length/avg));},0);}
 function cosine(a,b){return a.reduce((s,x,i)=>s+x*b[i],0)/(Math.hypot(...a)*Math.hypot(...b));}
 const rank=(q,fn)=>eligible.map(d=>[d.id,fn(q,d)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3).map(x=>x[0]);
 const fuse=(a,b)=>[...new Set([...a,...b])].map(id=>[id,(a.includes(id)?1/(60+a.indexOf(id)+1):0)+(b.includes(id)?1/(60+b.indexOf(id)+1):0)]).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])).map(x=>x[0]);
 const rows=queries.map(q=>{const a=rank(q,bm),b=rank(q,(q,d)=>cosine(q.v,d.v)),f=fuse(a,b),p=q.exact&&a.includes(q.exact)?[q.exact,...f.filter(x=>x!==q.exact)]:f;return {id:q.id,type:q.type,gold:q.gold,bm25:a,vector:b,rrf:f,protected:p};});
 const metrics=Object.fromEntries(["bm25","vector","rrf","protected"].map(method=>{const recall=rows.map(r=>r[method].slice(0,2).filter(id=>r.gold.includes(id)).length/r.gold.length),rr=rows.map(r=>{const i=r[method].slice(0,2).findIndex(id=>r.gold.includes(id));return i<0?0:1/(i+1)});return [method,{recallAt2:recall.reduce((a,b)=>a+b,0)/rows.length,mrrAt2:rr.reduce((a,b)=>a+b,0)/rows.length}]}));
 if(rows.some(r=>["bm25","vector","rrf","protected"].some(m=>r[m].includes("E"))))throw Error("Excluded chunk leaked");
 if(fuse(["A","B","D"],["B","C","D"]).join(",")!=="B,D,A,C")throw Error("RRF fixture mismatch");
 return {docs,queries,rows,metrics};
}
const result=benchmark();
console.log(JSON.stringify(result,null,2));
