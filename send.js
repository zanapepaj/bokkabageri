const endpoint='https://script.google.com/macros/s/AKfycbyMpwTmHE42LnHroMv0y5eMOnh-y4FwHSVkURXINQQz08wWNS5_bqFR28IPMQmtyOw/exec';
export async function sendRequest(data,amount,url=endpoint){
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url))throw Error('Nettbestilling er ikke åpen ennå. Kontakt oss på Instagram.');
 try{
  const response=await fetch(url,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(30000),
   body:new URLSearchParams({form_type:'bake_request_v1',payload:JSON.stringify({...data,amount})})});
  if(response.ok){
   const r=await response.json();
   if(r.ok===true&&r.status==='pending'&&r.requestId===data.requestId&&r.amount===amount)return r;
   if(r.code==='changed')return Promise.reject(Error('Vi har allerede mottatt en tidligere versjon. Kontakt oss før du endrer ønsket.'));
  }
 }catch{}
 throw Error('Vi kunne ikke bekrefte mottak. Prøv igjen med samme vogn, eller kontakt oss på Instagram.');
}
