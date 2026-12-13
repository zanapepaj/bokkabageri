// Kun en lokal demonstrasjon. Ingen nettverkskall, cookies eller lagring på enheten.
import {validate,total} from './bakst.js';
const queue = new Map();
export function requests(){ return [...queue.values()]; }
export function addRequest(payload,simulateFailure=false){
  const error=validate(payload);
  if(error)throw new Error(error);
  if(!payload.requestId)throw new Error('Forespørselen mangler referanse.');
  if(queue.has(payload.requestId))return queue.get(payload.requestId);
  if(simulateFailure)throw new Error('Testfeil. Ingenting ble sendt. Vogna er bevart, så du kan prøve igjen.');
  // Behold bare anonyme opplysninger til bakeplanen mens fanen er åpen.
  const {requestId,method,day,mode,alternative,cart}=payload;
  const entry={requestId,method,day,mode,alternative,cart:{...cart},status:'pending',amount:total(cart).amount};
  queue.set(requestId,entry);
  return entry;
}
