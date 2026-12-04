// Retry transient transport failures without masking permanent HTTP or content errors.
import {setTimeout as delay} from "node:timers/promises";
const transientStatuses=new Set([408,425,429,500,502,503,504]);
const transientError=error=>error instanceof TypeError||["AbortError","TimeoutError"].includes(error?.name);
const detail=error=>[error?.message||String(error),error?.cause?.code||error?.cause?.message].filter(Boolean).join(": ");

export function createReleaseRequester({origin,headers,fetchImpl=fetch,wait=delay,log=console.log,timeoutMs=20000}){
 return async function request(path,{attempts=3}={}){
  for(let attempt=1;attempt<=attempts;attempt++){
   let reason;
   try{
    const response=await fetchImpl(origin+path,{redirect:"manual",cache:"no-store",signal:AbortSignal.timeout(timeoutMs),headers});
    if(transientStatuses.has(response.status)&&attempt<attempts){
     reason="HTTP "+response.status;
     await response.body?.cancel().catch(()=>{});
    }else{
     // Read the body inside the retry boundary: a connection can also fail after headers arrive.
     const bytes=await response.arrayBuffer();
     const body=[204,205,304].includes(response.status)?null:bytes;
     return new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
    }
   }catch(error){
    if(!transientError(error)||attempt===attempts)throw new Error(path+": "+detail(error),{cause:error});
    reason=detail(error);
   }
   log("Retrying "+path+" after "+reason+" (attempt "+attempt+"/"+attempts+")");
   await wait(1000*2**(attempt-1));
  }
 }
}
