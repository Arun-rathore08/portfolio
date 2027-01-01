"use strict";
// Public examples only. No model, customer data or project services are invoked.
const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const {join} = require("node:path");
const projects = require("../content/projects.json");
const project = slug => projects.find(p => p.slug === slug);
const rows = slug => project(slug).evidence.table.rows;
const example = slug => project(slug).flagship.example.rows;

// A grand total alone cannot detect two offsetting regional errors.
const source = JSON.parse(execFileSync(process.execPath,
  [join(__dirname, "project-analytics-routing-fixture.cjs")], {encoding:"utf8"}));
const aggregate = list => {
  const result = new Map();
  for(const {region,revenue} of list) {
    if(!Number.isFinite(revenue)) throw new TypeError("Expected a finite revenue");
    result.set(region, (result.get(region) ?? 0) + revenue);
  }
  return Object.fromEntries(result);
};
const expected = Object.fromEntries(example("supergpt").slice(0,2).map(([name,,n]) => [name,Number(n)]));
assert.deepEqual(aggregate(source.rows),expected);
assert.deepEqual(aggregate([...source.rows].reverse()),expected);
const changed = source.rows.map((r,i)=>({...r,revenue:r.revenue+(i===0?-20:i===2?20:0)}));
const swapped = aggregate(changed);
assert.deepEqual(swapped,{North:180,South:140});
assert.equal(swapped.North+swapped.South,source.grandTotal);
assert.throws(()=>aggregate([{region:"North",revenue:null}]),TypeError);

// Literal span checks cannot tell whether a qualification is negated.
const cv = example("ai-cv-ranking");
const claims = [cv[1][1], "No experience with Kubernetes.", "Deployed on Kubernetes."];
const mentions = claims.map(text=>text.includes(cv[2][1]));
assert.deepEqual(mentions,[false,true,true]);

// The released native-text sample documents separate scope and policy outcomes.
const pdf = Object.fromEntries(rows("pdf-proof"));
assert.equal(pdf["Native text"],"Completed");
const omitted = ["Object fields","OCR","Overlay assessment","Accessibility"].filter(k=>pdf[k].startsWith("Skipped"));
assert.equal(omitted.length,4);

// This is a model of a revision pointer, not an integration test.
const revisions = new Map([[1,"Review only"],[2,"Review and export"]]);
const handoff = {revision:1};
assert.equal(revisions.get(handoff.revision),"Review only");
assert.notEqual(revisions.get(handoff.revision),revisions.get(Math.max(...revisions.keys())));

// Compare the same three simulated holdouts in integer pence.
const pence = value => {
  assert.match(value,/^\d{1,3}(,\d{3})*\.\d{2}$/);
  return Number(value.replace(/[,.]/g,""));
};
const differences = rows("stockzero").map(([, ,costAware,model])=>pence(costAware)-pence(model));
assert.deepEqual(differences,[285123,-31060,404631]);
assert.equal(differences.reduce((sum,n)=>sum+n,0),658694);

// Coverage differences do not identify overlap between evaluation sets.
const sizes = example("eyewear-classification").map(([,n])=>Number(n.replaceAll(",","")));
assert.equal(sizes[3]-sizes[0],2174);
console.log(JSON.stringify({expected,swapped,mentions,omitted,revision:handoff.revision,differences,sizes},null,2));
