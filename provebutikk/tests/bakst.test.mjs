import {rings,zoneIndex,distanceLabel,rim,origin,drawZones} from '../dist/soner.js';
import {readFileSync, existsSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {total,today,available,validate,fee,weekend,nextWeekend,problem,shift,summarize} from '../dist/bakst.js';
import {products,rules,menuItems,setSelection} from '../dist/meny.js';
import {addRequest,requests} from '../dist/prove.js';
const now=new Date('2026-12-13T15:00:00Z');
const mixed={surdeigsbrod:1,kanelbolle:1,biscoff:1};
const pending={requestId:'demo',mode:'flex',method:'pickup',cart:mixed,day:'',alternative:''};
test('tom vogn kan ikke sendes',()=>assert.match(validate({...pending,cart:{}},now),/tom/));
test('pris, parrabatt og lengste varsel',()=>{
  assert.equal(total(mixed).amount,110);
  assert.equal(total(mixed).notice,72);
  assert.equal(total({kanelbolle:1,biscoff:1}).amount,60);
  assert.equal(total({biscoff:2}).amount,65);
  assert.equal(total({kanelbolle:4,biscoff:1}).amount,145);
  assert.equal(total({surdeigsbrod:2}).discount,0);
});
test('rask endring av antall beholder riktig totalsum',()=>{
  for(let n=0;n<=10;n++)assert.equal(total({biscoff:n}).amount,n*35-5*Math.floor(n/2));
});
test('soner og grensen ved 150 kr',()=>{
  const [green,yellow,pink]=rules.zones;
  assert.equal(fee(green,55),0);assert.equal(fee(yellow,149),30);
  assert.equal(fee(yellow,150),0);assert.equal(fee(pink,180),50);
});
test('søndag viser helgen som kommer',()=>assert.deepEqual(weekend(now),['2026-12-19','2026-12-20']));
test('Oslo-dato ved nyttår og ved sommertid',()=>{
  assert.equal(today(new Date('2026-12-31T23:02:00Z')),'2027-01-01');
  assert.equal(today(new Date('2026-07-04T22:05:00Z')),'2026-07-05');
  assert.equal(shift('2028-02-28',1),'2028-02-29');
});
test('72 faktiske timer gjennom sommertid og vintertid',()=>{
  assert.match(problem('2026-03-29',mixed,'pickup',new Date('2026-03-26T10:01:00Z')),/72/);
  assert.equal(problem('2026-03-29',mixed,'pickup',new Date('2026-03-26T10:00:00Z')),'');
  assert.equal(problem('2026-10-25',mixed,'pickup',new Date('2026-10-22T11:00:00Z')),'');
});
test('hverdager, helgelevering, avvikende dato og varsel',()=>{
  assert.equal(available(mixed,'pickup',now)[0],'2026-12-17');
  assert.equal(available(mixed,'delivery',now)[0],'2026-12-19');
  assert.match(problem('2026-12-17',mixed,'delivery',now),/henting/);
  assert.match(problem('2026-02-31',mixed,'pickup',now),/gyldig/);
  assert.match(problem('2026-12-16',mixed,'pickup',now),/72/);
});
test('full helg gir neste helg uten å endre kundens ønske',()=>{
  const full={...rules,closedDates:['2026-12-19'],reserved:{'2026-12-20':{brod:6}}};
  const choices=available(mixed,'pickup',now,full);
  assert.deepEqual(nextWeekend(choices,now),['2026-12-26','2026-12-27']);
  assert.match(validate({...pending,mode:'weekend',day:'2026-12-20'},now,full),/kapasitet/);
  assert.match(validate(pending,now,{...rules,closed:true}),/pause/);
  assert.match(validate({...pending,cart:{surdeigsbrod:7}},now),/plass/);
});
test('alternative dager og fleksible ønsker',()=>{
  assert.equal(validate(pending,now),'');
  const fixed={...pending,mode:'date',day:'2026-12-17'};
  assert.equal(validate({...fixed,alternative:'2026-12-18'},now),'');
  assert.match(validate({...fixed,alternative:fixed.day},now),/ulike/);
  assert.match(validate({...pending,day:fixed.day},now),/ingen/);
  assert.match(validate({...fixed,alternative:'2026-12-16'},now),/72/);
});
test('beskytter mot ugyldig antall og ukjente produkter',()=>{
  for(const cart of [{biscoff:0},{biscoff:2.4},{biscoff:11},{biscoff:-1},{ikkeIMeny:1}])
    assert.ok(validate({...pending,cart},now));
});
test('simulert feil, ny innsending og ingen kontaktdata i oversikten',()=>{
  assert.throws(()=>addRequest(pending,true),/Testfeil/);
  assert.equal(requests().length,0);
  addRequest({...pending,first:'Test',mobile:'00000000',email:'test@example.com',street:'Testgata 1'});
  addRequest(pending);
  assert.equal(requests().length,1);
  for(const key of ['first','mobile','street','email'])assert.equal(key in requests()[0],false);
});
test('tre kunder gir seks boller, separat fra datofestet bakst',()=>{
 const r={cart:{kanelbolle:2},day:'',status:'pending'};
 const list=summarize([r,r,r,{...r,day:'2026-12-20'},{...r,status:'cancelled'}]);
 assert.deepEqual(list.map(v=>[v.day,v.cart.kanelbolle]),[['2026-12-20',2],['flex',6]]);
});
test('produktbilder med vektorbakgrunn har en alfakanal',()=>{
 const cutouts=menuItems().flatMap(p=>p.inside?[p,p.inside]:[p]);
 assert.equal(cutouts.length,10);
 for(const product of cutouts){
   const file=readFileSync(new URL('../dist/assets/images/produkter/'+product.photo,import.meta.url));
   assert.equal(file.toString('ascii',8,16),'WEBPVP8X');
   assert.ok(file[20]&0x10,'Bildet mangler gjennomsiktighet');
   assert.ok(product.alt.trim());
   const cloth=readFileSync(new URL('../dist/assets/brand/'+product.cloth+'.svg',import.meta.url),'utf8');
   assert.ok(cloth.includes('<pattern')&&!cloth.includes('<image'));
 }
});
test('lokale bilder, skrifter og vektorbakgrunner finnes i prøvebutikken',()=>{
 const css=readFileSync(new URL('../dist/bokka.css',import.meta.url),'utf8');
 const paths=Array.from(css.matchAll(/url\((assets\/[^)]+)\)/g),match=>match[1]);
 for(const p of products){
   paths.push('assets/brand/'+p.icon);
   if(p.cloth)assert.ok(paths.includes('assets/brand/'+p.cloth+'.svg'));
   if(p.photo)paths.push('assets/images/produkter/'+p.photo);
 }
 for(const path of paths)assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)),path);
});

test('startsiden viser ni varer, fordelt på brød og søtt',()=>{
 assert.equal(menuItems().length,9);
 assert.deepEqual(menuItems('brod').map(p=>p.id),['surdeigsbrod','valnottbrod','ciabatta','bokkabrod','baguette','fougasse']);
 assert.deepEqual(menuItems('sott').map(p=>p.id),['kanelbolle','biscoff','brioche']);
 assert.equal(new Set(products.map(p=>p.field)).size,products.length);
 for(const p of products){
   assert.ok(rules.batches[p.group]>0);
   assert.ok(p.alt&&p.icon&&p.short&&p.text);
   assert.ok(p.price>0&&p.batch>0&&p.notice>0);
 }
});
test('de nye varene virker sammen i vogna, med lengste varsel og riktig rabatt',()=>{
 const cart={valnottbrod:1,ciabatta:2,kanelbolle:1,biscoff:1};
 assert.equal(total(cart).units,5);
 assert.equal(total(cart).notice,72);
 assert.equal(total(cart).discount,5);
 assert.equal(total(cart).amount,144);
 assert.equal(validate({...pending,cart},now),'');
 assert.match(validate({...pending,cart:{valnottbrod:5}},now),/plass/);
 assert.equal(total({sjokoladecookie:2}).amount,55);
 assert.equal(total({ciabatta:1,valnottbrod:1}).discount,0);
});
test('velg utvalg kan vise skjulte varer uten å miste innholdet i vogna',()=>{
 const initial=menuItems().map(p=>p.id);
 try{
   assert.equal(products.length-initial.length,3);
   assert.ok(setSelection([]));
   assert.ok(setSelection(['ukjent']));
   assert.match(setSelection(['baguette'],{ciabatta:1}),/vogna/);
   assert.deepEqual(menuItems().map(p=>p.id),initial);
   assert.equal(setSelection(['baguette','ciabatta'],{ciabatta:1}),'');
   assert.equal(menuItems().length,2);
   assert.equal(menuItems('sott').length,0);
   assert.ok(validate({...pending,cart:{sjokoladecookie:1}},now));
   assert.equal(validate({...pending,cart:{baguette:2}},now),'');
   assert.equal(total({sjokoladecookie:2}).units,2);
 }finally{setSelection(initial)}
});
test('kanelboller med og uten vaniljekrem deler deig og kapasitet',()=>{
 const initial=menuItems().map(p=>p.id);
 try{
   setSelection(['kanelbolle','vaniljebolle']);
   assert.equal(validate({...pending,cart:{kanelbolle:6,vaniljebolle:6}},now),'');
   assert.match(validate({...pending,cart:{kanelbolle:7,vaniljebolle:6}},now),/plass/);
   assert.equal(total({kanelbolle:1,vaniljebolle:1}).amount,65);
 }finally{setSelection(initial)}
});

test('ciabatta har egne bilder av skorpe og krumme til samme vare',()=>{
 const c=menuItems().find(p=>p.id==='ciabatta');
 assert.ok(c.inside.photo&&c.inside.alt);
 assert.notEqual(c.inside.photo,c.photo);
 assert.equal(c.inside.cloth,c.cloth);
 assert.equal(total({ciabatta:1}).units,1);
});
test('kartet bevarer alle sonegrenser og avrunding til nærmeste ti meter',()=>{
 assert.deepEqual(rings.map(z=>z.radius),[500,1000,1500]);
 assert.deepEqual([0,500,504,505,1000,1004.9,1005,1500,1505,NaN,-2].map(zoneIndex),[0,0,0,1,1,1,2,2,-1,-1,-1]);
 assert.equal(distanceLabel(1500),'1,5 km');
 assert.equal(distanceLabel(504),'500 m');
 assert.equal(new Set(rings.map(z=>z.dash)).size,3);
});
test('alle kartpunkter og avstandsmerker ligger på riktig radius i Stavanger',()=>{
 const rad=Math.PI/180, a=origin[0]*rad;
 for(const z of rings)for(const angle of [0,45,90,180,270,z.bearing]){
   const [b,lng]=rim(origin,z.radius,angle).map(v=>v*rad);
   const distance=6371000*Math.acos(Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos(lng-origin[1]*rad));
   assert.ok(Math.abs(distance-z.radius)<.001);
 }
});
test('tre separate fargefelt, hvite kanter og markering av valgt sone',()=>{
 const lines=[],areas=[],labels=[];
 const L={circle(_base,style){const line={style,addTo(){lines.push(this);return this},setStyle(update){Object.assign(this.style,update)}};return line},
   polygon(shape){return {addTo(){areas.push(shape.length)}}},tooltip(){return {setLatLng(){return this},setContent(label){labels.push(label);return this},addTo(){return this}}}};
 const set=drawZones(L,{});
 assert.deepEqual(areas,[1,2,2]);
 assert.deepEqual(labels,['500 m','1 km','1,5 km']);
 assert.equal(lines.length,6);
 for(let i=0;i<6;i+=2)assert.ok(lines[i].style.weight>lines[i+1].style.weight);
 set(1);assert.ok(lines[3].style.weight>rings[1].width);
 set(-1);assert.equal(lines[3].style.weight,rings[1].width);
});
test('alle kartlenkene bruker kartet i prøvebutikken',()=>{
 for(const f of ['index.html','butikk.js']){
   const content=readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
   assert.ok(content.includes('href="levering.html"'));
   assert.ok(!content.includes('bokkabageri.no/levering.html'));
 }
});

test('brødpriser og ti ciabatta som faktisk kan bestilles',()=>{
 assert.equal(total({bokkabrod:1}).amount,55);
 assert.equal(total({surdeigsbrod:1}).amount,50);
 assert.equal(total({valnottbrod:1}).amount,60);
 for(let n=1;n<=10;n++)assert.equal(total({ciabatta:n}).amount,n===10?100:12*n);
 assert.equal(validate({...pending,cart:{ciabatta:10}},now),'');
 assert.equal(total({ciabatta:9}).bundleDiscount,0);
 const t=total({ciabatta:10,biscoff:1,kanelbolle:1});
 assert.deepEqual([t.amount,t.pairDiscount,t.bundleDiscount],[160,5,20]);
 assert.equal(fee(rules.zones[1],total({ciabatta:10,surdeigsbrod:1}).amount),0);
});
