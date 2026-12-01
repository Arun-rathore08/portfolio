// Separate standalone Google Apps Script. Do not replace your analytics project.
const CONTACT_HEADERS=["Received (UTC)","Request ID","Full name","Email","Reason to connect","Message","Status"];
const CONTACT_REASONS=["","AI development project","Job or career opportunity","Freelance or consulting","Product or research collaboration","General enquiry"];
function setupContactForm(){
 const lock=LockService.getScriptLock();lock.waitLock(15000);
 try{
  const props=PropertiesService.getScriptProperties();
  let id=props.getProperty("CONTACT_SHEET_ID"),ss;
  if(id){ss=SpreadsheetApp.openById(id)}else{
   ss=SpreadsheetApp.create("Portfolio Contact Enquiries");id=ss.getId();
   const sh=ss.getSheets()[0];sh.setName("Enquiries");sh.getRange(1,1,1,CONTACT_HEADERS.length).setValues([CONTACT_HEADERS]).setFontWeight("bold").setBackground("#174c39").setFontColor("#ffffff");sh.setFrozenRows(1);
   [185,270,180,260,220,480,120].forEach((w,i)=>sh.setColumnWidth(i+1,w));sh.getRange("F:F").setWrap(true);sh.getRange("B:G").setNumberFormat("@");
   props.setProperty("CONTACT_SHEET_ID",id);
  }
  if(!props.getProperty("CONTACT_SHARED_SECRET"))props.setProperty("CONTACT_SHARED_SECRET",(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,"").toLowerCase());
  console.log("Private spreadsheet: "+ss.getUrl());
  console.log("Copy CONTACT_SHARED_SECRET from Project Settings > Script Properties. Do not share it in chat or source code.");
 }finally{lock.releaseLock()}
}
function contactReply_(body){return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON)}
function equalContactSecret_(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length||!a.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0}
function cleanContact_(data){
 if(!data||typeof data!=="object"||Array.isArray(data))return null;
 const keys=["requestId","fullName","email","reason","message","website"];
 if(keys.some(k=>typeof data[k]!=="string"))return null;
 const p={};keys.forEach(k=>p[k]=data[k].trim());
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(p.requestId)||p.fullName.length<2||p.fullName.length>120||p.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)||!CONTACT_REASONS.includes(p.reason)||p.message.length<10||p.message.length>3000||p.website||/[\u0000-\u001f\u007f]/.test(p.fullName)||/[\u0000-\u001f\u007f]/.test(p.email)||/\u0000/.test(p.message))return null;
 return p;
}
// Escape potentially executable spreadsheet formulas, including leading whitespace/control characters.
function safeContactCell_(s){return /^[\s\u0000-\u001f]*[=+\-@]/.test(s)?"'"+s:s}
// Optional owner notification. No sender address, message, name or request identifier in the email.
function notifyContact_(props){
 try{
  const recipient=(props.getProperty("CONTACT_NOTIFICATION_EMAIL")||"").trim();
  if(!recipient)return;
  if(recipient.length>254||! /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(recipient)){console.warn("Contact notification: invalid recipient configuration");return}
  if(MailApp.getRemainingDailyQuota()<1){console.warn("Contact notification: mail quota unavailable");return}
  MailApp.sendEmail({to:recipient,subject:"New portfolio enquiry saved",body:"A new enquiry has been saved in your private Portfolio Contact Enquiries spreadsheet. Open the spreadsheet to review the message and respond."});
 }catch{console.warn("Contact notification: send failed; saved enquiry retained")}
}
// Run manually after setting CONTACT_NOTIFICATION_EMAIL to authorize MailApp without sending a message.
function checkContactNotificationSetup(){
 const recipient=(PropertiesService.getScriptProperties().getProperty("CONTACT_NOTIFICATION_EMAIL")||"").trim();
 if(!recipient||recipient.length>254||! /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(recipient))throw Error("Set one valid CONTACT_NOTIFICATION_EMAIL in Script Properties.");
 console.log("Notification recipient configured; remaining email recipient quota: "+MailApp.getRemainingDailyQuota());
}
// Owner-only editor preflight; not exposed through the public web app.
// No row data is read, no records are written, and no email is sent.
function checkContactDeploymentSetup(){
 const props=PropertiesService.getScriptProperties();
 const result={secretConfigured:/^[a-f0-9]{64}$/i.test(props.getProperty("CONTACT_SHARED_SECRET")||""),storageReady:false,notificationConfigured:false,notificationReady:false,remainingMailQuota:null};
 try{
  const id=props.getProperty("CONTACT_SHEET_ID");
  if(id){
   const sh=SpreadsheetApp.openById(id).getSheetByName("Enquiries");
   if(sh){const header=sh.getRange(1,1,1,CONTACT_HEADERS.length).getValues()[0];result.storageReady=CONTACT_HEADERS.every((v,i)=>header[i]===v);}
  }
 }catch{result.storageReady=false;}
 const recipient=(props.getProperty("CONTACT_NOTIFICATION_EMAIL")||"").trim();
 result.notificationConfigured=Boolean(recipient);
 if(recipient&&recipient.length<=254&&/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(recipient)){
  try{const quota=MailApp.getRemainingDailyQuota();result.remainingMailQuota=quota;result.notificationReady=Number.isFinite(quota)&&quota>0;}catch{}
 }
 console.log(JSON.stringify(result));
 return result;
}
function doGet(){return contactReply_({ok:false})}
function doPost(e){
 const props=PropertiesService.getScriptProperties(),expected=props.getProperty("CONTACT_SHARED_SECRET");
 let data;try{const raw=e&&e.postData&&e.postData.contents;if(typeof raw!=="string"||raw.length>16500)return contactReply_({ok:false,code:"invalid"});data=JSON.parse(raw)}catch{return contactReply_({ok:false,code:"invalid"})}
 if(!equalContactSecret_(data&&data.secret,expected))return contactReply_({ok:false,code:"denied"});
 const p=cleanContact_(data);if(!p)return contactReply_({ok:false,code:"invalid"});
 const lock=LockService.getScriptLock();
 if(!lock.tryLock(8000))return contactReply_({ok:false,code:"busy"});
 try{
  const id=props.getProperty("CONTACT_SHEET_ID");if(!id)return contactReply_({ok:false,code:"not_configured"});
  const sh=SpreadsheetApp.openById(id).getSheetByName("Enquiries");if(!sh)return contactReply_({ok:false,code:"not_configured"});
  const last=sh.getLastRow();if(last>1&&sh.getRange(2,2,last-1,1).createTextFinder(p.requestId).matchEntireCell(true).findNext())return contactReply_({ok:true,requestId:p.requestId,duplicate:true});
  const now=new Date(),day=Utilities.formatDate(now,"UTC","yyyy-MM-dd");
  const old=props.getProperty("CONTACT_DAILY_COUNT")||"",parts=old.split(":");const count=parts[0]===day?Number(parts[1])||0:0;
  if(count>=100)return contactReply_({ok:false,code:"limit"});
  // Count first, fail closed if a storage write fails. No PII in script properties.
  props.setProperty("CONTACT_DAILY_COUNT",day+":"+(count+1));
  const row=[now.toISOString(),p.requestId,p.fullName,p.email,p.reason,p.message,"New"].map(safeContactCell_);
  sh.getRange(last+1,1,1,row.length).setNumberFormat("@").setValues([row]);SpreadsheetApp.flush();
 }catch{return contactReply_({ok:false,code:"storage"})}finally{lock.releaseLock()}
 // Only the request that successfully inserted the row reaches this point.
 // Notification is deliberately best-effort and never retried on duplicate submissions.
 notifyContact_(props);
 return contactReply_({ok:true,requestId:p.requestId,duplicate:false});
}
