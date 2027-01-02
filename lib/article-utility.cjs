"use strict";
const configs={
 "inventory-service":{
  label:"Compare unit fill rate and cycle service level",
  description:"Use one item and the same completed cycles for all four counts. Include only cycles with demand of at least one unit. Change the number of cycles with shortages from 1 to 5 to see which percentage changes.",
  fields:[["demand","Units demanded",1000,100000000,1],["filled","Units filled immediately",980,100000000],["cycles","Completed cycles",10,100000000,1],["short","Cycles with shortages",1,100000000]],
  example:"Filling 980 of 1,000 units gives a 98% fill rate. With shortages in 1 of 10 cycles, cycle service is 90%. Spread the same 20 missing units over 5 cycles and service falls to 50%."
 },
 "case-pack":{
  label:"Check a full-carton order against your receiving limit",
  description:"Use whole units throughout. This assumes the supplier sells full cartons only. Enter zero for no minimum. A receiving limit of zero means no space is available.",
  fields:[["need","Net requirement (units)",70,100000000],["minimum","Minimum order (units)",100,100000000],["pack","Units per carton (at least 1)",24,100000000,1],["capacity","Receiving limit (units)",110,100000000]],
  example:"For 70 units, a minimum of 100 and cartons of 24, the smallest order is 120 units. That exceeds a limit of 110 by 10 units."
 },
 "rag-retrieval":{label:"Try a retrieval precision and recall calculation",description:"Enter counts of unique passages for one query. A zero denominator makes the corresponding metric undefined. No model calls or data upload.",fields:[["relevant","Labeled relevant passages",2,100000],["returned","Unique returned passages",3,100000],["matches","Relevant passages returned",1,100000]],example:"Example: 2 labeled relevant passages, 3 returned and 1 match give recall 50.0% and precision 33.3%."},
 "voice-latency":{label:"Try a sequential voice latency estimate",description:"Enter non-overlapping stage durations in milliseconds. This is an illustrative sum, not actual caller-side latency; streaming stages can overlap.",fields:[["speech","Speech recognition and endpointing (ms)",300,60000],["model","Model response (ms)",450,60000],["audio","Speech synthesis (ms)",200,60000],["transport","Transport and overhead (ms)",150,60000]],example:"Example: 300 + 450 + 200 + 150 ms = 1.100 seconds."},
 "reorder-point":{label:"Try a simple reorder point calculation",description:"Continuous-review illustration only. Enter whole units per day, lead time in days and safety stock. This is not the order quantity, a forecast or a StockZero planning result.",fields:[["demand","Expected daily demand (units)",20,1000000],["lead","Lead time (days)",7,3650],["safety","Safety stock (units)",30,100000000]],example:"Example: 20 units/day × 7 days + 30 units = 170 units."}
};
module.exports=function articleUtility(id,index,e){
 if(!id)return "";const c=configs[id];if(!c)throw Error("Invalid article utility "+id);const prefix="article-utility-"+index;
 return `<div class="service-faq"><details><summary>${e(c.label)}</summary><p>${e(c.description)}</p><p>${e(c.example)}</p><div data-article-utility="${e(id)}" hidden>${c.fields.map(([name,label,value,max,min=0])=>`<div class="contact-field"><label for="${prefix}-${name}">${e(label)}</label><input id="${prefix}-${name}" type="number" min="${min}" max="${max}" step="1" value="${value}" data-utility-field="${name}"></div>`).join("")}<p><output aria-live="polite" data-utility-result></output></p></div><noscript><p>Use the example above or enable JavaScript for the local calculator.</p></noscript></details></div>`;
};
