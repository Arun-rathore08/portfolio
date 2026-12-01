"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../integrations/contact/Code.gs"),"utf8");
const secret="a".repeat(64),sample={requestId:"123e4567-e89b-42d3-a456-426614174000",fullName:"Test Person",email:"test@example.test",reason:"General enquiry",message:"Synthetic contact message.",website:"",secret};
function harness({recipient="owner@example.test",quota=100,mailFailure=false,storageFailure=false,busy=false,headerMismatch=false,mailAccessFailure=false}={}){
 const props=new Map([["CONTACT_SHARED_SECRET",secret],["CONTACT_SHEET_ID","private-sheet"],["CONTACT_NOTIFICATION_EMAIL",recipient]]),rows=[],sent=[],warnings=[];let locked=false;
 const properties={getProperty:k=>props.get(k)||null,setProperty:(k,v)=>props.set(k,v)};
 const headers=["Received (UTC)","Request ID","Full name","Email","Reason to connect","Message","Status"];
 if(headerMismatch)headers[6]="Unexpected";
 const sheet={getLastRow:()=>rows.length+1,getRange:(row,col,count,width)=>({getValues:()=>{assert.equal(row,1,"Preflight must not read contact records");assert.equal(col,1);assert.equal(count,1);assert.equal(width,7);return [headers]},createTextFinder:id=>({matchEntireCell:()=>({findNext:()=>rows.some(r=>r[1]===id)?{}:null})}),setNumberFormat:()=>({setValues:values=>{if(storageFailure)throw Error("storage failed");rows.push(...values)}})})};
 const context={PropertiesService:{getScriptProperties:()=>properties},ContentService:{MimeType:{JSON:"json"},createTextOutput:s=>({setMimeType:()=>({body:s})})},LockService:{getScriptLock:()=>({tryLock:()=>{if(busy)return false;locked=true;return true},releaseLock:()=>{locked=false}})},SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush(){}},Utilities:{formatDate:date=>date.toISOString().slice(0,10)},MailApp:{getRemainingDailyQuota:()=>{if(mailAccessFailure)throw Error("Missing mail authorization");return quota},sendEmail:mail=>{assert.equal(locked,false,"Mail outside storage lock");assert.ok(rows.length>0,"Mail only after save");if(mailFailure)throw Error("mail failed");sent.push(mail)}},console:{warn:s=>warnings.push(s),log(){}}};
 const run=vm.runInNewContext(source+"\n;({doPost,checkContactNotificationSetup,checkContactDeploymentSetup})",context);
 return {rows,sent,warnings,props,post:data=>JSON.parse(run.doPost({postData:{contents:JSON.stringify(data)}}).body),check:run.checkContactNotificationSetup,preflight:run.checkContactDeploymentSetup};
}
const good=harness();
const readiness=good.preflight();
assert.equal(readiness.secretConfigured,true);assert.equal(readiness.storageReady,true);assert.equal(readiness.notificationConfigured,true);assert.equal(readiness.notificationReady,true);assert.equal(readiness.remainingMailQuota,100);
assert.equal(good.rows.length,0);assert.equal(good.sent.length,0);
assert.ok(!JSON.stringify(readiness).includes(secret));assert.ok(!JSON.stringify(readiness).includes("owner@example.test"));
assert.equal(harness({headerMismatch:true}).preflight().storageReady,false);
assert.equal(harness({recipient:""}).preflight().notificationConfigured,false);
assert.equal(harness({recipient:"invalid"}).preflight().notificationReady,false);
assert.equal(harness({quota:0}).preflight().notificationReady,false);
assert.equal(harness({mailAccessFailure:true}).preflight().notificationReady,false);
const unconfigured=harness();unconfigured.props.delete("CONTACT_SHARED_SECRET");unconfigured.props.delete("CONTACT_SHEET_ID");
assert.equal(unconfigured.preflight().secretConfigured,false);assert.equal(unconfigured.preflight().storageReady,false);
good.check();assert.equal(good.sent.length,0,"Authorization check must not send");
assert.equal(good.post(sample).ok,true);assert.equal(good.rows.length,1);assert.equal(good.sent.length,1);
assert.equal(good.post(sample).duplicate,true);assert.equal(good.rows.length,1);assert.equal(good.sent.length,1);
assert.equal(good.sent[0].to,"owner@example.test");
for(const value of [sample.fullName,sample.email,sample.message,sample.requestId,secret])assert.ok(!JSON.stringify(good.sent[0]).includes(value),"Sensitive value in notification");
assert.equal(good.post({...sample,secret:"wrong"}).code,"denied");
assert.equal(good.post({...sample,website:"spam"}).code,"invalid");
for(const options of [{recipient:""},{recipient:"a@example.test,b@example.test"},{quota:0},{mailFailure:true}]){
 const test=harness(options);assert.equal(test.post(sample).ok,true);assert.equal(test.rows.length,1);assert.equal(test.sent.length,0);assert.equal(test.post(sample).duplicate,true);assert.equal(test.sent.length,0);
}
const broken=harness({storageFailure:true});assert.equal(broken.post(sample).code,"storage");assert.equal(broken.sent.length,0);
const busy=harness({busy:true});assert.equal(busy.post(sample).code,"busy");assert.equal(busy.sent.length,0);
const limit=harness();limit.props.set("CONTACT_DAILY_COUNT",new Date().toISOString().slice(0,10)+":100");assert.equal(limit.post(sample).code,"limit");assert.equal(limit.sent.length,0);
const formula=harness();assert.equal(formula.post({...sample,message:"=HYPERLINK(\"example\")"}).ok,true);assert.ok(formula.rows[0][5].startsWith("'"));
console.log("Apps Script storage, duplicate prevention, quota and notification failure tests passed");
