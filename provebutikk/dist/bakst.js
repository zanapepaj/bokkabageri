import { products, rules } from './meny.js';

const civil = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Oslo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const oslo = d => Object.fromEntries(civil.formatToParts(d).map(p=>[p.type,p.value]));
export function today(now=new Date()){
  const x=oslo(now);
  return x.year+'-'+x.month+'-'+x.day;
}
function asDate(day){ return new Date(day+'T12:00:00Z'); }
export function shift(day,n){
  const date=asDate(day);
  date.setUTCDate(date.getUTCDate()+n);
  return date.toISOString().slice(0,10);
}
export function label(day,long=false){
  return asDate(day).toLocaleDateString('nb-NO',{timeZone:'UTC',weekday:long?'long':'short',day:'numeric',month:long?'long':'short',...(long?{year:'numeric'}:{})});
}
export function weekend(now=new Date()){
  const day=today(now), wd=asDate(day).getUTCDay();
  const sat=shift(day,(6-wd+7)%7);
  return [sat,shift(sat,1)];
}
export function nextWeekend(days,now=new Date()){
  const first=weekend(now);
  for(let i=0;i<=14;i++){
    const pair=first.map(day=>shift(day,7*i));
    if(pair.some(day=>days.includes(day)))return pair;
  }
  return first;
}
function handoverTime(day,hour){
  // Finn UTC for lokal tid. Avtaletid midt på dagen er entydig ved sommertidsskifte.
  const utc=Date.parse(day+'T'+String(hour).padStart(2,'0')+':00:00Z');
  const offset=Number(oslo(new Date(utc)).hour)-hour;
  return utc-offset*3600000;
}
export function total(cart){
  const items=products.filter(p=>cart[p.id]>0).map(p=>({...p,qty:cart[p.id]}));
  let units=0,subtotal=0,eligible=0,notice=0;
  for(const i of items){
    units+=i.qty; subtotal+=i.qty*i.price;
    if(i.pair)eligible+=i.qty;
    notice=Math.max(notice,i.notice);
  }
  const pairDiscount=Math.floor(eligible/2)*rules.discountPerPair;
  const bundleDiscount=items.reduce((sum,p)=>sum+(p.bundle?Math.floor(p.qty/p.bundle.size)*(p.price*p.bundle.size-p.bundle.price):0),0);
  const discount=pairDiscount+bundleDiscount;
  return {items,units,subtotal,discount,pairDiscount,bundleDiscount,amount:subtotal-discount,notice};
}
export function capacity(product,day,settings=rules){
  return settings.specials[day]?.[product.group] ?? settings.batches[product.group]*product.batch;
}
export function problem(day,cart,method,now=new Date(),settings=rules){
  if(settings.closed)return 'Vi har en liten bakepause.';
  if(!day||!/^\d{4}-\d{2}-\d{2}$/.test(day)||isNaN(+asDate(day))||shift(day,0)!==day)return 'Velg en gyldig dato.';
  if(day<today(now))return 'Denne dagen er forbi.';
  if(day>shift(today(now),settings.horizon))return 'Velg en dag innen '+settings.horizon+' dager.';
  const wd=asDate(day).getUTCDay();
  if(settings.closedDates.includes(day)||!settings.pickupDays.includes(wd))return 'Vi baker ikke denne dagen.';
  if(method==='delivery'&&!settings.deliveryDays.includes(wd))return 'Kun henting denne dagen. Velg henting eller en annen dato.';
  const t=total(cart);
  if(handoverTime(day,settings.orderHour)<+now+t.notice*3600000)return 'Vi trenger minst '+t.notice+' timer til denne baksten.';
  const loads={};
  for(const p of t.items){
    loads[p.group]=(loads[p.group]||0)+p.qty;
    const left=capacity(p,day,settings)-(settings.reserved[day]?.[p.group]||0);
    if(loads[p.group]>left)return 'For liten kapasitet til '+p.name.toLowerCase()+' denne dagen.';
  }
  return '';
}
export function available(cart,method,now=new Date(),settings=rules){
  const start=today(now), dates=[];
  for(let i=0;i<=settings.horizon;i++){
    const day=shift(start,i);
    if(!problem(day,cart,method,now,settings))dates.push(day);
  }
  return dates;
}
export function validate(data,now=new Date(),settings=rules){
  const {cart,mode,day,alternative,method}=data;
  if(settings.closed)return 'Vi har en liten bakepause.';
  if(!cart || !Object.keys(cart).length)return 'Vogna er tom.';
  if(!['pickup','delivery'].includes(method))return 'Velg henting eller levering.';
  for(const [id,q] of Object.entries(cart)){
    const p=products.find(v=>v.id===id&&v.enabled);
    if(!p||!Number.isInteger(q)||q<1||q>10)return 'Sjekk varene i vogna.';
  }
  if(!['weekend','date','flex'].includes(mode))return 'Velg når det passer.';
  if(mode==='flex'){
    if(day||alternative)return 'Fleksibel henting har ingen bestemt dato.';
    if(!available(cart,method,now,settings).length)return 'Vi har ikke plass til hele vogna nå. Prøv færre varer eller en annen hentemåte.';
    return '';
  }
  if(mode==='weekend'&&(!day||![0,6].includes(asDate(day).getUTCDay())))return 'Velg lørdag eller søndag.';
  const error=problem(day,cart,method,now,settings);
  if(error)return error;
  if(alternative){
    if(alternative===day)return 'Velg to ulike datoer.';
    return problem(alternative,cart,method,now,settings);
  }
  return '';
}
export function fee(zone,amount){
  return zone.freeFrom!=null&&amount>=zone.freeFrom ? 0 : zone.fee;
}
export function summarize(requests){
  const groups=new Map();
  for(const r of requests){
    if(r.status!=='pending')continue;
    const key=r.day||'flex';
    if(!groups.has(key))groups.set(key,{day:key,count:0,cart:{}});
    const group=groups.get(key);group.count++;
    for(const [id,qty] of Object.entries(r.cart))group.cart[id]=(group.cart[id]||0)+qty;
  }
  return [...groups.values()].sort((a,b)=>a.day.localeCompare(b.day));
}
