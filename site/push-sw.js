"use strict";
function safePath(path){return typeof path==="string"&&(/^\/(?:blog|projects)\/[a-z0-9-]+\/$/.test(path)||["/blog/","/projects/","/research/","/"].includes(path))?path:"/"}
self.addEventListener("push",event=>{
 let data={};try{data=event.data?.json()||{}}catch{}
 const title=typeof data.title==="string"?data.title.slice(0,120):"New portfolio content",body=typeof data.body==="string"?data.body.slice(0,180):"Visit the portfolio for recent publications.";
 event.waitUntil(self.registration.showNotification(title,{body,icon:"/ar-icon-96.png",badge:"/ar-icon-96.png",tag:typeof data.tag==="string"?data.tag.slice(0,100):"portfolio-update",data:{path:safePath(data.path)}}));
});
self.addEventListener("notificationclick",event=>{event.notification.close();event.waitUntil((async()=>{const url=new URL(safePath(event.notification.data?.path),self.location.origin).href;const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});const existing=windows.find(w=>w.url===url);if(existing)return existing.focus();return self.clients.openWindow(url)})())});
