// Rediger meny, bilder og bakegrenser her. Prisene er hele kroner.
const rules = {
  closed: false,                               // hele bakeriet tar pause
  horizon: 90,                                // antall dager frem i tid
  pickupDays: [1, 2, 3, 4, 5, 6, 0],         // 0 er søndag
  deliveryDays: [6, 0],
  closedDates: [],                            // f.eks. ['2026-12-24']
  orderHour: 12,                              // referansetid i Oslo, ikke lovet hentetid
  discountPerPair: 5,
  batches: { brod: 1, bolle: 1, kjeks: 1, rug: 1, ciabatta: 1, sjokolade: 1, fro: 1, baguette: 1, pistasj: 1, fougasse: 1, brioche: 1 },   // antall deiger per bakedag
  reserved: {},                               // f.eks. {'2026-12-19': {brod: 4}}
  specials: {},                               // dagsgrenser, f.eks. {'2026-12-20': {bolle: 0}}
  zones: [
    { name: 'Grønn', distance: 'Inntil 500 m', fee: 0 },
    { name: 'Gul', distance: '500 m–1 km', fee: 30, freeFrom: 150 },
    { name: 'Rosa', distance: '1–1,5 km', fee: 50 }
  ]
};

const profile = 'https://www.instagram.com/bokkabageri/';
const products = [
  {
    id:'surdeigsbrod', field:'antall_klassisk_surdeigsbrod', name:'Surdeigsbrød', category:'brod', group:'brod', batch:6,
    price:50, notice:72, enabled:true, pair:false, icon:'bokka-1.svg',
    short:'Sprø skorpe og saftig krumme.',
    text:'Et klassisk surdeigsbrød med god tid til å heve. Skjær deg en tykk skive mens skorpen fortsatt knaser.',
    ingredients:'Hvetemel, vann, surdeigsstarter og salt.',
    allergens:'Hvete (gluten). Innholdet i starteren må bekreftes før salg.',
    photo:'surdeigsbrod.webp', cloth:'salvie', alt:'Rundt brød med et stort snitt i den gylne skorpen', focus:'50% 50%'
  },
  {
    id:'kanelbolle', field:'antall_kanelbolle', name:'Kanelbolle', category:'sott', group:'bolle', batch:12,
    price:30, notice:48, enabled:true, pair:true, icon:'bokka-3.svg',
    short:'Ceylonkanel og 100 % surdeig.',
    text:'En håndknyttet kanelbolle hevet med 100 % surdeig. Vi baker med Søtbokka og fyller svingene med ceylonkanel, smør og brunt sukker.',
    ingredients:'Siktet hvetemel, melk, surdeig av hvete (hvetemel, vann og litt sukker), smør, sukker, egg, brunt sukker, ceylonkanel, kardemomme, salt og vanilje. Melet inneholder askorbinsyre som melbehandlingsmiddel.',
    allergens:'Hvete (gluten), melk og egg.',
    photo:'kanelbolle.webp', cloth:'smor', focus:'50% 50%', alt:'Håndknyttet kanelbolle med mørke lag av ceylonkanel'
  },
  {
    id:'biscoff', field:'antall_biscoff_cookies', name:'Biscoff-cookie', category:'sott', group:'kjeks', batch:12,
    price:35, notice:24, enabled:true, pair:true, icon:'bokka-2.svg',
    short:'Brunet smør, melkesjokolade og Biscoff.',
    text:'En stor cookie med sprø kant og myk kjerne. Vi blander brunet smør og surdeig med biter av Biscoff-kjeks og melkesjokolade.',
    ingredients:'Siktet hvetemel, meierismør, brunt sukker, hvitt sukker, egg, surdeig av hvete, Freia Biscoff-melkesjokolade, Lotus Biscoff-kjeks, maisstivelse, vaniljesukker, bakepulver, natron og salt.',
    allergens:'Hvete (gluten), melk, egg og soya. Sjokoladen kan inneholde spor av nøtter.',
    photo:'biscoff.webp', cloth:'fersken', alt:'Tykk cookie med to Biscoff-kjeks på toppen', focus:'50% 50%'
  },
  // Prisforslag og tidligere priser må sjekkes før salg.
  {
    id:'valnottbrod', field:'antall_valnottbrod', name:'Valnøttbrød', category:'brod', group:'rug', batch:4,
    price:60, notice:72, enabled:true, pair:false, icon:'valnott.svg',
    short:'100 % rug og ristede valnøtter.',
    text:'Et mørkt brød bakt med 100 % rugmel, ristede valnøtter og litt honning. Prøv en tynn skive med smør og ost.',
    photo:'valnottbrod.webp', cloth:'lyng', focus:'50% 50%', alt:'Melstrødd valnøttbrød av 100 % rug med to skiver foran'
  },
  {
    id:'ciabatta', field:'antall_ciabatta', name:'Ciabatta', category:'brod', group:'ciabatta', batch:10,
    price:12, bundle:{size:10,price:100}, notice:48, enabled:true, pair:false, icon:'ciabatta.svg',
    short:'Tynn skorpe og store luftlommer.',
    text:'Del den på langs til en god lunsj, eller riv av biter og dypp dem i olivenolje.',
    photo:'ciabatta.webp', cloth:'himmel', focus:'50% 50%', alt:'Liten, melstrødd ciabatta med gyllen skorpe',
    inside:{photo:'ciabatta-inni.webp',cloth:'himmel',alt:'Åpnet ciabatta med store og små luftlommer i krummen'}
  },
  {
    id:'sjokoladecookie', field:'antall_sjokoladecookie', name:'Sjokoladecookie', category:'sott', group:'sjokolade', batch:12,
    price:30, notice:24, enabled:false, pair:true, draft:true, icon:'sjokolade.svg', pattern:'rose',
    short:'Myk kjerne og mørk sjokolade.',
    text:'En surdeigscookie med brunet smør, sprø kant og store biter mørk sjokolade.',
    photo:null, alt:'Tegning av en gyllen cookie med mørke sjokoladebiter'
  },
  // Tidligere oppføringer fra den opprinnelige menyen.
  {
    id:'bokkabrod', field:'antall_bokka_brod', name:'Bokkabrød med frø', category:'brod', group:'fro', batch:6,
    price:55, notice:72, enabled:true, pair:false, icon:'bokka-1.svg',
    short:'Sprø frøskorpe og saftig kjerne.',
    text:'Husets surdeigsbrød med frø i deigen og et godt lag frø rundt hele skorpen.',
    photo:'bokkabrod.webp', cloth:'havre', focus:'50% 50%', alt:'Ovalt Bokkabrød med frø og en stor åpning i skorpen'
  },
  {
    id:'baguette', field:'antall_baguette', name:'Baguette', category:'brod', group:'baguette', batch:8,
    price:35, notice:48, enabled:true, pair:false, icon:'baguette.svg',
    short:'Sprø skorpe og luftig innside.',
    text:'Langtidshevet baguette med Manitoba-hvete og rug. Sprø på utsiden og luftig inni.',
    ingredients:'Hvetemel (Manitoba), vann, surdeig (hvetemel, vann), rugmel og salt.',
    allergens:'Hvete og rug (gluten).',
    photo:'baguette.webp', cloth:'dis', focus:'50% 50%', alt:'En enkelt lang baguette med dype, sprø snitt'
  },
  {
    id:'brioche', field:'antall_brioche', name:'Brioche', category:'sott', group:'brioche', batch:4,
    price:75, notice:72, enabled:true, pair:false, draft:true, icon:'brioche.svg',
    short:'Flettet og hevet på 100 % surdeig.',
    text:'En myk, gyllen brioche med blank skorpe. Bakt med 100 % surdeig. Riv av en bit, eller skjær en tykk skive til frokosten.',
    photo:'brioche.webp', cloth:'rose', focus:'50% 50%', alt:'Gyllen, flettet brioche med blank, mørk skorpe'
  },
  {
    id:'pistasjsnurr', field:'antall_kokos_pistasj_snurr', name:'Pistasjsnurr', category:'sott', group:'pistasj', batch:12,
    price:40, notice:48, enabled:false, pair:false, icon:'pistasj.svg', pattern:'rose',
    short:'Pistasj, mandler og kokosmelk.',
    text:'Myk surdeigssnurr bakt med kokosmelk og tangzhong. I svingene finner du en krem av pistasj, mandel, smør og vanilje.',
    ingredients:'Hvetemel, kokosmelk, surdeig (hvetemel, rugmel, vann), egg, sukker, smør, mandelmel, pistasj, vanilje og salt.',
    allergens:'Hvete og rug (gluten), egg, melk, mandler og pistasjnøtter.',
    photo:null, alt:'Illustrasjon av en pistasjsnurr'
  },
  {
    id:'fougasse', field:'antall_fougasse', name:'Fougasse', category:'brod', group:'fougasse', batch:4,
    price:60, notice:48, enabled:true, pair:false, icon:'fougasse.svg',
    short:'Friske urter og olivenolje.',
    text:'Et stort, bladformet flatbrød på surdeig fra Provence. Riv det i biter og del rundt bordet.',
    photo:'fougasse.webp', cloth:'mynte', focus:'50% 50%', alt:'Gyllen fougasse med åpninger som danner et bladmønster'
  },
  {
    id:'vaniljebolle', field:'antall_kanelbolle_vaniljekrem', name:'Vaniljebolle', category:'sott', group:'bolle', batch:12,
    price:35, notice:48, enabled:false, pair:false, icon:'vanilje.svg', pattern:'himmel',
    short:'Kanelbolle med vaniljekrem.',
    text:'En myk kanelbolle bakt med søt surdeig, med hjemmelaget vaniljekrem i midten.',
    photo:null, alt:'Illustrasjon av en kanelbolle med vaniljekrem'
  }
];

const categories = [
  {id:'alle', name:'Alt'},
  {id:'brod', name:'Brød'},
  {id:'sott', name:'Søtt'}
];
function menuItems(category='alle'){
  return products.filter(p=>p.enabled && (category==='alle'||p.category===category))
    .sort((a,b)=>Number(!a.photo)-Number(!b.photo));
}
function setSelection(ids,cart={}){
  const selected=new Set(ids);
  if(!selected.size || [...selected].some(id=>!products.some(p=>p.id===id)))return 'Velg minst én vare fra listen.';
  if(Object.keys(cart).some(id=>cart[id]>0&&!selected.has(id)))return 'Ta varen ut av vogna før du skjuler den.';
  for(const p of products)p.enabled=selected.has(p.id);
  return '';
}

// Lokale bilder. Legg til postUrl bare når den tilhørende Instagram-lenken er kjent.
// For en film, sett video til filnavnet på en lokal MP4 og bruk photo som plakat.
const moments = [
  {product:'ciabatta', inside:true, caption:'Se inni ciabattaen', postUrl:null},
  {product:'valnottbrod', caption:'100 % rug og valnøtter', postUrl:null},
  {product:'kanelbolle', caption:'Snurrer med ceylonkanel', postUrl:null}
];

for(const p of products) p.enabled=Boolean(p.enabled && !p.draft && p.ingredients && p.allergens && !p.allergens.includes('bekreftes'));


const civil = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Oslo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const oslo = d => Object.fromEntries(civil.formatToParts(d).map(p=>[p.type,p.value]));
function today(now=new Date()){
  const x=oslo(now);
  return x.year+'-'+x.month+'-'+x.day;
}
function asDate(day){ return new Date(day+'T12:00:00Z'); }
function shift(day,n){
  const date=asDate(day);
  date.setUTCDate(date.getUTCDate()+n);
  return date.toISOString().slice(0,10);
}
function label(day,long=false){
  return asDate(day).toLocaleDateString('nb-NO',{timeZone:'UTC',weekday:long?'long':'short',day:'numeric',month:long?'long':'short',...(long?{year:'numeric'}:{})});
}
function weekend(now=new Date()){
  const day=today(now), wd=asDate(day).getUTCDay();
  const sat=shift(day,(6-wd+7)%7);
  return [sat,shift(sat,1)];
}
function nextWeekend(days,now=new Date()){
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
function total(cart){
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
function capacity(product,day,settings=rules){
  return settings.specials[day]?.[product.group] ?? settings.batches[product.group]*product.batch;
}
function problem(day,cart,method,now=new Date(),settings=rules){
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
function available(cart,method,now=new Date(),settings=rules){
  const start=today(now), dates=[];
  for(let i=0;i<=settings.horizon;i++){
    const day=shift(start,i);
    if(!problem(day,cart,method,now,settings))dates.push(day);
  }
  return dates;
}
function validate(data,now=new Date(),settings=rules){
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
function fee(zone,amount){
  return zone.freeFrom!=null&&amount>=zone.freeFrom ? 0 : zone.fee;
}
function summarize(requests){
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

// Run setup once from a private spreadsheet-bound project. Never publish the sheet.
function setup(){
 const book=SpreadsheetApp.getActiveSpreadsheet();
 if(book.getSheetByName('Bakeplan'))throw Error('Bakeplan finnes allerede');
 const sheet=book.insertSheet('Bakeplan');
 sheet.appendRow(['Status','Avtalt dato','Ønsket dato','Alternativ','Bakst','Varer kr','Måte','Navn','Mobil','Adresse','E-post','Mottatt','Referanse','Kontroll']);
 sheet.setFrozenRows(1);
 sheet.getRange('A1:N1').setBackground('#313e32').setFontColor('#ffffff').setFontWeight('bold');
 sheet.setColumnWidth(5,340);
 sheet.setColumnWidths(2,3,130);
 sheet.hideColumns(14);
 PropertiesService.getScriptProperties().setProperty('BOOK',book.getId());
}
function cleanCell(value){
 return /^[\s]*[=+@-]/.test(value)?"'"+value:value;
}
function receive(d,sheet){
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(d.requestId)||typeof d.requestId!=='string')throw Error();
 for(const key of ['first','street','email','mobile','day','alternative']){
  if(typeof d[key]!=='string'||d[key].length>180||/[\x00-\x1f]/.test(d[key]))throw Error();
 }
 if(!d.first.trim()||! /^(?:\+47|0047)?\d{8}$/.test(d.mobile.replace(/[ -]/g,''))||
 (d.method==='delivery'&&!d.street.trim())||(d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))||
 !d.cart||typeof d.cart!=='object'||Array.isArray(d.cart))throw Error();
 const hash=Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(d),Utilities.Charset.UTF_8));
 const receipt={ok:true,status:'pending',requestId:d.requestId,amount:d.amount};
 const last=sheet.getLastRow();
 if(last>1){
  const prior=sheet.getRange(2,13,last-1,2).getValues().find(row=>row[0]===d.requestId);
  if(prior)return prior[1]===hash?receipt:{ok:false,code:'changed'};
 }
 if(validate(d))throw Error();
 const t=total(d.cart);
 if(t.amount!==d.amount)throw Error();
 const row=last+1;
 sheet.getRange(row,1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Venter','Godkjent','Avslått'],true).setAllowInvalid(false).build());
 sheet.getRange(row,8,1,4).setNumberFormat('@');
 sheet.getRange(row,1,1,14).setValues([['Venter','',d.day||'Neste bakst',d.alternative,
 t.items.map(i=>i.qty+' × '+i.name).join(', '),t.amount,d.method==='pickup'?'Henting':'Levering',
 ...[d.first,d.mobile,d.method==='delivery'?d.street:'',d.email].map(cleanCell),new Date(),d.requestId,hash]]);
 SpreadsheetApp.flush();
 return receipt;
}
function doPost(e){
 const reply=obj=>ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
 const lock=LockService.getScriptLock();
 try{
  if(e.parameter.form_type!=='bake_request_v1'||e.parameter.payload.length>4096)throw Error();
  const d=JSON.parse(e.parameter.payload);
  lock.waitLock(10000);
  const book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('BOOK'));
  return reply(receive(d,book.getSheetByName('Bakeplan')));
 }catch(err){return reply({ok:false})}
 finally{if(lock.hasLock())lock.releaseLock()}
}
