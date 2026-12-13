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
  assert.equal(total(mixed).amount,115);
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
 const cutouts=products.filter(p=>p.cloth);
 assert.ok(cutouts.length>=2);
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

test('startsiden viser seks varer, fordelt på brød og søtt',()=>{
 assert.equal(menuItems().length,6);
 assert.deepEqual(menuItems('brod').map(p=>p.id),['surdeigsbrod','valnottbrod','ciabatta']);
 assert.deepEqual(menuItems('sott').map(p=>p.id),['biscoff','kanelbolle','sjokoladecookie']);
 assert.equal(new Set(products.map(p=>p.field)).size,products.length);
 for(const p of products){
   assert.ok(rules.batches[p.group]>0);
   assert.ok(p.alt&&p.icon&&p.short&&p.text);
   assert.ok(p.price>0&&p.batch>0&&p.notice>0);
 }
});
test('de nye varene virker sammen i vogna, med lengste varsel og riktig rabatt',()=>{
 const cart={valnottbrod:1,ciabatta:2,sjokoladecookie:1,biscoff:1};
 assert.equal(total(cart).units,5);
 assert.equal(total(cart).notice,72);
 assert.equal(total(cart).discount,5);
 assert.equal(total(cart).amount,215);
 assert.equal(validate({...pending,cart},now),'');
 assert.match(validate({...pending,cart:{valnottbrod:5}},now),/plass/);
 assert.equal(total({sjokoladecookie:2}).amount,55);
 assert.equal(total({ciabatta:1,valnottbrod:1}).discount,0);
});
test('velg utvalg kan vise skjulte varer uten å miste innholdet i vogna',()=>{
 const initial=menuItems().map(p=>p.id);
 try{
   assert.equal(products.length-initial.length,5);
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
