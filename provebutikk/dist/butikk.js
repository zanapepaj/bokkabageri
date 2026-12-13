import {products, rules, moments, profile, categories, menuItems, setSelection} from './meny.js';
import {total,available,weekend,nextWeekend,validate,shift,label,today,summarize,fee} from './bakst.js';
import {addRequest,requests} from './prove.js';

const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const sheet=$('#sheet'), view=$('#view'), dock=$('#dock');
let items=menuItems(),activeCategory='alle';
const find=id=>items.find(p=>p.id===id);
const money=amount=>amount+' kr';
const formState=()=>({cart:{},method:'pickup',mode:'flex',day:'',alternative:'',backup:false,first:'',mobile:'',email:'',street:'',requestId:crypto.randomUUID()});
let state=formState(), screen='', failed=false;
let historyOfAdds=[];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(act,name,cls='primary',attrs='')=>`<button type="button" class="${cls}" data-act="${act}" ${attrs}>${name}</button>`;
const go=(act,name,disabled=false)=>`<div class="foot">${button(act,name,'primary',disabled?'disabled':'')}</div>`;
const mark=(act,option,name,desc,selected,disabled=false)=>button(act,`${name}${desc?`<small>${desc}</small>`:''}`,'option',`data-value="${option}" aria-pressed="${selected}" ${disabled?'disabled':''}`);
const dateText=()=>state.mode==='flex'?'Neste gang dere baker':label(state.day,true)+(state.alternative?' eller '+label(state.alternative,true):'');
const pickText=()=>state.method==='delivery'?'Hjemlevering':'Henting hos Bokka';
const announce=message=>{$('#live').textContent=message};
const plusIcon='<span class="peek" aria-hidden="true"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none"><circle cx="10" cy="10" r="6.8"/><path d="M15 15L21 21M7.3 10H13M10 7.3V13"/></svg></span>';
const badge=p=>`<img src="assets/brand/${p.icon}" alt="" aria-hidden="true">`;

function visual(p,m=null,showFilm=false){
  if(m?.inside&&p.inside)m=p.inside;
  const source=m?.photo||p.photo,alt=esc(m?.alt||p.alt);
  const img=source?'assets/images/produkter/'+source:'';
  if(showFilm&&m?.video)return `<div class="visual"><video controls playsinline preload="metadata" poster="${img}" src="assets/images/produkter/${m.video}" aria-label="${alt}"></video></div>`;
  if(!source&&p.character)return `<span class="visual cinna"><span class="medal"><img src="assets/brand/bobler.png" alt="${alt}"></span></span>`;
  if(!source&&p.pattern)return `<span class="visual packshot drawing ${p.pattern}"><img src="assets/brand/${p.icon}" alt="${alt}"></span>`;
  const cloth=m?.photo?m.cloth:p.cloth;
  return `<span class="visual${img&&cloth?' packshot '+cloth:''}"><img style="object-position:${m?.focus||p.focus||'50% 50%'}" class="${img?'':'fallback'}" src="${img||'assets/brand/'+p.icon}" alt="${alt}" data-fallback="${p.icon}"></span>`;
}
document.addEventListener('error',e=>{
  const img=e.target;
  if(!img.dataset?.fallback)return;
  img.src='assets/brand/'+img.dataset.fallback;
  delete img.dataset.fallback;
  img.alt='Illustrasjon av baksten';img.classList.add('fallback');
},true);

function bundleButton(p){
  return p.bundle?button('bundle',p.bundle.size+' for '+money(p.bundle.price),'bundle',`data-id="${p.id}" aria-label="Velg ${p.bundle.size} ciabatta for ${money(p.bundle.price)}"`):'';
}
function qty(p){
  const unit=p.name.includes('brød')?'ett':'én';
  return `<div class="qty" data-qty="${p.id}" role="group" aria-label="Antall ${p.name.toLowerCase()}">${button('less','−','less',`aria-label="Ta bort ${unit} ${p.name.toLowerCase()}"`)}<output aria-label="Antall">0</output>${button('add','+','add',`aria-label="Legg til ${unit} ${p.name.toLowerCase()}"`)}</div>`;
}
function menu(){
  all('a[href*="instagram.com/bokkabageri"]').forEach(link=>link.href=profile);
  items=menuItems();
  if(!menuItems(activeCategory).length)activeCategory='alle';
  const ordered=menuItems(activeCategory);
  const options=categories.filter(c=>menuItems(c.id).length);
  $('#filters').hidden=options.length<3;
  $('#filters').innerHTML=options.map(c=>button('filter',c.name,'filter',`data-value="${c.id}" aria-pressed="${c.id===activeCategory}"`)).join('');
  $('#news').hidden=true;
  $('#catalog').innerHTML=ordered.map((p,i)=>`<article class="product ${ordered.length%2 && i===ordered.length-1?'single':''}" data-slug="${p.id}">
   ${button('detail',visual(p)+plusIcon,'photo',`data-id="${p.id}" aria-label="Se ${p.name.toLowerCase()}, ingredienser og allergener"`)}
   ${p.inside?button('flip','Se innsiden','flip',`data-id="${p.id}" aria-pressed="false"`):''}
   <div class="copy"><h3>${button('detail',p.name,'',`data-id="${p.id}"`)}</h3><p>${p.short}</p>${bundleButton(p)}
   <div class="price"><span class="price-tag">${money(p.price)} ${p.draft?'<small class="example-price">forslag</small>':'<small>per stk.</small>'}</span>${qty(p)}</div></div>
  </article>`).join('');
  $('#moments').innerHTML=moments.map((m,i)=>{
    const p=find(m.product);if(!p)return '';
    const original=m.postUrl&&/^https:\/\/(www\.)?instagram\.com\/(p|reel)\//.test(m.postUrl)?`<a href="${esc(m.postUrl)}" target="_blank" rel="noreferrer">Se på Instagram</a>`:'';
    return `<figure>${button('detail',visual(p,m)+plusIcon,'media-open',`data-id="${p.id}" data-moment="${i}" aria-label="${m.caption} – se ${p.name.toLowerCase()}"`)}<figcaption>${m.caption}</figcaption>${original}</figure>`;
  }).join('');
  $('#glimt').hidden=!$('#moments').children.length;
  $('#glimt').classList.toggle('one', $('#moments').children.length===1);
  const pair=ordered.find(p=>p.pair);
  $('.pair').hidden=!pair;
  if(pair){
    const badges=items.filter(p=>p.pair);
    all('.pair img').forEach((img,i)=>img.src='assets/brand/'+(badges[i]||badges[0]).icon);
  }
  if(!items.length) notice('Vi har ingen varer på menyen akkurat nå.');
  if(rules.closed)notice('Vi tar en liten bakepause. Du kan fortsatt se hva vi baker.');
  all('.wagon').forEach(w=>w.innerHTML='<span class="handle"></span><span class="goods"></span><span class="bed">Bokka</span><span class="wheel"></span><span class="wheel end"></span>');
  $('.steps .goods').innerHTML=items.slice(0,3).map(badge).join('');
  refresh();
}
function choices(){
 const staged=products.map(p=>{
   const inCart=!!state.cart[p.id];
   return `<label class="choose-row"><input type="checkbox" name="show" value="${p.id}" ${p.enabled?'checked':''} ${inCart?'disabled':''}>
    <img alt="" src="assets/brand/${p.icon}"><span>${p.name}<small>${inCart?'I vogna · fjern der først':p.draft?'Prisforslag':p.notice+' t i forveien'}</small></span><b>${money(p.price)}</b></label>`;
 }).join('');
 panel('choices','Velg utvalg',`<p>Hva vil du bake? Kryss av for varene du vil vise i prøvebutikken.</p>
   <p class="tiny">Valget gjelder bare i denne fanen og nullstilles når du laster siden på nytt. Tidligere ønsker blir i bakeplanen.</p>
   <div id="selection">${staged}</div><p id="selectionError" class="bad" role="alert" hidden></p>
   ${go('saveSelection','Vis menyen')}`,true);
}
function saveSelection(){
 const selected=all('#selection input:checked').map(el=>el.value);
 const err=setSelection(selected,state.cart);
 if(err){const msg=$('#selectionError');msg.textContent=err;msg.hidden=false;msg.scrollIntoView({block:'center'});return}
 activeCategory='alle';closePanel();menu();
 $('#bakst').scrollIntoView({block:'start'});
 announce(items.length+' varer i prøvebutikken.');
}
function notice(text){$('#news').hidden=false;$('#news').textContent=text}
function refresh(){
  const t=total(state.cart);
  all('[data-qty]').forEach(el=>{
    const n=state.cart[el.dataset.qty]||0;
    el.querySelector('output').textContent=n;
    el.querySelector('output').hidden=el.querySelector('.less').hidden=!n;
    const plus=el.querySelector('.add');
    plus.classList.toggle('start',!n);
    plus.disabled=n>=10||rules.closed;
  });
  all('[data-act=bundle]').forEach(el=>{
    const p=find(el.dataset.id),full=state.cart[p.id]===p.bundle.size;
    el.disabled=full||rules.closed;
    el.textContent=p.bundle.size+' for '+money(p.bundle.price)+(full?' ✓':'');
    el.setAttribute('aria-label',(full?'I vogna · ':'Velg ')+p.bundle.size+' ciabatta for '+money(p.bundle.price));
  });
  all('[data-count]').forEach(el=>el.textContent=t.units);
  $('#units').textContent=t.units===1?'1 vare':t.units+' varer';
  $('#amount').textContent=money(t.amount);
  dock.hidden=!t.units;
  all('.basket .goods,.take .goods').forEach(w=>w.innerHTML=historyOfAdds.slice(-3).map(id=>badge(find(id))).join(''));
  $('.basket').setAttribute('aria-label','Se vogna, '+$('#units').textContent+', '+money(t.amount));
  const eligible=items.filter(p=>p.pair);
  const names=eligible.map(p=>p.name.toLowerCase());
  const offer=eligible.length===1?'Gjelder '+names[0]+'.':'Gjelder '+new Intl.ListFormat('nb-NO',{type:'conjunction'}).format(names)+'.';
  $('#deal').innerHTML=t.pairDiscount?`<b>Du sparer ${money(t.pairDiscount)}.</b> Rabatt på boller og cookies er trukket fra.`:`<b>Spar ${rules.discountPerPair} kr per par.</b> ${offer}`;
}
function fly(rect,p){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate)return;
  const target=$('#dock .wagon');
  const dest=target.getBoundingClientRect();
  const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
  const dx=dest.left+dest.width*.4-x,dy=dest.top+dest.height*.38-y;
  const img=new Image();img.src='assets/brand/'+p.icon;img.className='fly';img.alt='';
  img.style.left=(x-27)+'px';img.style.top=(y-23)+'px';
  document.body.appendChild(img);
  const animation=img.animate([{transform:'scale(.4)',opacity:.3},
   {transform:`translate(${dx*.36}px,${Math.min(dy*.4-50,-35)}px) rotate(-14deg) scale(1.3)`,opacity:1,offset:.4},
   {transform:`translate(${dx}px,${dy}px) rotate(12deg) scale(.56)`,opacity:.9}],{duration:370,easing:'ease-in-out'});
  animation.onfinish=()=>{
    img.remove();
    if(!sheet.open)target.animate([{transform:'none'},{transform:'translate(4px,1px) rotate(4deg)'},{transform:'translate(-1px,-2px) rotate(-2deg)'},{transform:'none'}],{duration:255});
  };
}
function modify(id,delta,el){
  const p=find(id), n=(state.cart[id]||0)+delta;
  if(!p||n<0||n>10||rules.closed)return;
  const rect=el.getBoundingClientRect();
  if(n)state.cart[id]=n;else delete state.cart[id];
  if(delta>0)historyOfAdds.push(...Array(delta).fill(id));else historyOfAdds.splice(historyOfAdds.lastIndexOf(id),1);
  state.requestId=crypto.randomUUID();
  const from=el.closest('[data-qty]');
  if(sheet.open&&screen==='cart'){
    const old=sheet.scrollTop;
    cartView();sheet.scrollTop=old;
    const current=view.querySelector('[data-qty="'+id+'"]');
    (current?.querySelector(n===10?'.less':'.'+(delta>0?'add':'less'))||$('.close')).focus({preventScroll:true});
  }else{
    refresh();
    if(screen==='detail')detailActions();
    if(!n&&from)from.querySelector('.add').focus({preventScroll:true});
    if(n===10)from?.querySelector('.less').focus({preventScroll:true});
  }
  if(delta>0&&!sheet.open)fly(rect,p);
  const msg=p.name+', '+n+' i vogna. Totalt '+money(total(state.cart).amount)+'.';
  if(sheet.open)$('#feedback').textContent=msg;else announce(msg);
}
function panel(id,title,html,back=false){
  screen=id;
  $('#sheetTitle').textContent=title;
  $('#previous').hidden=!back;
  view.innerHTML=html+'<span id="feedback" role="status" class="sr"></span>';
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
  $('.close').focus({preventScroll:true});
  refresh();
}
function closePanel(){
  sheet.close(); screen='';view.replaceChildren();
  const url=new URL(location.href);
  if(url.searchParams.has('bakst')){url.searchParams.delete('bakst');history.replaceState(null,'',url);}
}
function detail(p,m){
  const switcher=p.inside?`<div class="filters switcher" role="group" aria-label="Velg bilde">
     ${['Utside','Inni'].map((name,i)=>button('picture',name,'filter',`data-id="${p.id}" data-value="${i}" aria-pressed="${i===Number(!!m?.inside)}"`)).join('')}</div>`:'';
  panel('detail',p.name,`<div id="product-photo">${visual(p,m,true)}</div>${switcher}
    <div class="between"><strong>${money(p.price)} per stk.${p.draft?' · prisforslag':''}</strong><span class="tiny">Minst ${p.notice} t i forveien</span></div>
    ${bundleButton(p)}<p>${p.text}</p>
    ${p.pair?`<p class="tiny">To for ${money(2*p.price-rules.discountPerPair)}. ${items.filter(i=>i.pair).length>1?'Du kan også blande varer som har parrabatt.':''}</p>`:''}
    ${p.ingredients&&p.allergens?`<h3>Ingredienser</h3><p>${p.ingredients}</p>
    <p><b>Allergener</b><br>${p.allergens}</p>`:'<p class="tip"><b>Prøveprodukt</b><br>Ingredienser og allergener må bekreftes før salg.</p>'}
    <p class="tiny">Vi bruker blant annet hvete, rug, melk, egg og nøtter på samme kjøkken. Ta kontakt hvis du er usikker.</p>
    <div class="foot">${qty(p)}${button('cart','Se vogna','primary','id="toCart"')}</div>`);
  detailActions();
}
function detailActions(){
  const t=total(state.cart);
  $('#toCart').textContent=t.units?'Se vogna · '+money(t.amount):'Se mer bakst';
  $('#toCart').dataset.act=t.units?'cart':'close';
}
function summary(editable=false){
 const t=total(state.cart);
 return t.items.map(p=>editable?`<div class="line">${visual(p)}
  <div class="descr"><strong>${p.name}</strong><span>${money(p.price*p.qty)} · ${money(p.price)}/stk.</span></div>${qty(p)}</div>`:
  `<div class="sum"><span>${p.qty} × ${p.name}</span><b>${money(p.price*p.qty)}</b></div>`).join('')+
  (t.bundleDiscount?`<div class="sum"><span>Rabatt på 10 ciabatta</span><b>−${money(t.bundleDiscount)}</b></div>`:'')+
  (t.pairDiscount?`<div class="sum"><span>Rabatt på boller og cookies</span><b>−${money(t.pairDiscount)}</b></div>`:'')+
  `<div class="sum final"><span>Bakst i alt</span><b>${money(t.amount)}</b></div>`;
}
function cartView(){
  const t=total(state.cart);
  if(!t.units){
    panel('cart','Bokka-vogna',`<div class="center"><span class="wagon" aria-hidden="true">${$('.basket .wagon').innerHTML}</span>
      <h3>Vogna er tom</h3><p>Hva skal vi bake til deg?</p>${go('close','Velg bakst')}</div>`);return;
  }
  panel('cart','Bokka-vogna',summary(true)+`<p class="tiny">Minst ${t.notice} timer i forveien for denne baksten. Henting er gratis.</p>
    <p>${button('close','Legg til mer bakst','textbtn')}</p>
    ${rules.closed?'<p class="warn">Vi tar en liten pause fra bestillinger.</p>':go('dates','Velg dag og hentemåte')}`);
}
function zones(){
 return `<div class="soft"><b>Levering i nabolaget</b>
  ${rules.zones.map(z=>`<div class="sum"><span>${z.name} · ${z.distance}</span><b>${money(fee(z,total(state.cart).amount))}</b></div>`).join('')}
  <p class="tiny">Gul sone er gratis fra ${rules.zones[1].freeFrom} kr. Bor du mer enn 1,5 km unna, kan du hente hos oss.</p>
  <a href="levering.html" class="textbtn" target="_blank" rel="noreferrer">Se kartet i en ny fane</a></div>`;
}
function dates(){
 const now=new Date(),days=available(state.cart,state.method,now),week=nextWeekend(days,now),free=week.filter(d=>days.includes(d));
 const shipping=rules.deliveryDays.length>0;
 const missing=state.mode!=='flex'&&!state.day;
 const err=missing?'':validate(state,now);
 const earliest=days[0];
 const dateField=(id,name,value)=>`<label class="field">${name}<input type="date" id="${id}" value="${value}" min="${today(now)}" max="${shift(today(now),rules.horizon)}"></label>`;
 const alternate=state.mode!=='flex'&&state.day?`<label class="check"><input type="checkbox" id="backup" ${state.backup?'checked':''}>En annen dag kan også passe</label>
  ${state.backup?dateField('alternative','Alternativ dato',state.alternative):''}`:'';
 panel('dates','Når passer det?',`
   <fieldset><legend>Henting eller levering</legend><div class="picks">
   ${mark('method','pickup','Hent hos Bokka','Gratis',state.method==='pickup')}
   ${shipping?mark('method','delivery','Hjemlevering','I helgene · 0–50 kr',state.method==='delivery'):''}</div>
   ${state.method==='delivery'?zones():''}</fieldset>
   <fieldset><legend>Hvilken dag ønsker du?</legend>
   <div class="options">
    ${mark('mode','weekend',week[0]===weekend(now)[0]?'Til helgen':'Neste ledige helg',free.length?free.map(d=>label(d)).join(' eller '):'Ingen ledige helger nå',state.mode==='weekend',!free.length)}
    ${state.mode==='weekend'?`<div class="picks">${week.map(d=>mark('weekday',d,label(d),free.includes(d)?'':'Ikke mulig',state.day===d,!free.includes(d))).join('')}</div>`:''}
    ${mark('mode','date','Velg en dato',earliest?'Tidligst '+label(earliest):'Ingen ledige dager',state.mode==='date',!earliest)}
    ${state.mode==='date'?dateField('day','Ønsket dato',state.day):''}
    ${mark('mode','flex','Neste gang dere baker','Jeg kan vente til flere ønsker seg det samme.',state.mode==='flex')}
   </div>
   ${alternate}
   </fieldset>
   ${err?`<p role="alert" class="warn">${err}</p>`:''}
   ${(missing||err)&&earliest?button('earliest','Velg '+label(earliest),'outline'):''}
   <p class="tiny">Dette er et ønske. Vi avtaler dag og klokkeslett på SMS før vi baker.</p>
   ${go('contact','Fortsett',missing||Boolean(err)||(state.backup&&!state.alternative))}`,true);
}
function refreshDates(selector){
  const y=sheet.scrollTop;dates();sheet.scrollTop=y;
  if(selector)view.querySelector(selector)?.focus({preventScroll:true});
}
function contact(){
 const delivery=state.method==='delivery';
 const input=(id,name,type,other,required=true)=>`<label class="field">${name}<input id="${id}" type="${type}" value="${esc(state[id])}" autocomplete="off" ${required?'required':''} ${other}></label>`;
 panel('contact','Kontaktinfo',`<p class="tip">Dette er en prøvebutikk. Bruk gjerne testdata. Ingenting blir sendt eller lagret når du lukker fanen.</p>
 ${button('fill','Fyll inn testdata','outline')}
 <form id="customer" autocomplete="off">
 ${input('first','Fornavn','text','maxlength="60"')}
 ${input('mobile','Mobilnummer','tel','inputmode="tel" maxlength="18" placeholder="8 siffer"')}
 ${input('email','E-post (valgfritt)','email','maxlength="125"',false)}
 ${delivery?input('street','Gate og husnummer','text','maxlength="160"'):''}
 <p class="tiny">${delivery?'Vi sjekker leveringssonen og avtaler totalpris med deg før vi bekrefter.':'Du får henteadressen når vi bekrefter.'}</p>
 <div class="foot"><button type="submit" class="primary">Se over forespørselen</button></div>
 </form>`,true);
 $('#customer').onsubmit=e=>{
  e.preventDefault();
  for(const id of ['first','mobile','street','email']){
    const el=$('#'+id);
    if(!el)continue;
    state[id]=el.value.trim();
    const valid=id==='mobile'?/^(?:\+47|0047)?[0-9]{8}$/.test(state.mobile.replace(/[\s-]/g,'')):(!el.required||state[id].length>0);
    if(!valid){
      el.setCustomValidity(id==='mobile'?'Oppgi et norsk mobilnummer med åtte siffer.':'Fyll ut feltet.');
      el.reportValidity();return;
    }
  }
  review();
 };
 $('#customer').oninput=e=>{
   e.target.setCustomValidity('');
   state[e.target.id]=e.target.value;
 };
}
function review(){
 const err=validate(state);
 if(err){dates();return}
 panel('review','Sjekk forespørselen',`${summary()}
 <p>${state.method==='delivery'?'Levering kommer i tillegg. Vi avklarer prisen (0–50 kr) før bekreftelse.':'Gratis henting ved Bokkaskogen.'}</p>
 <div class="soft"><b>${pickText()}</b><p>${dateText()}</p>
 <p>${esc(state.first)} · ${esc(state.mobile)}${state.email?'<br>'+esc(state.email):''}${state.method==='delivery'?'<br>'+esc(state.street):''}</p>
 ${button('dates','Endre dag eller hentemåte','textbtn')}</div>
 <p><b>Bestillingen er først bekreftet når du får svar fra oss.</b> Du betaler med Vipps når du får baksten.</p>
 <p class="tip">Demo · Ingenting blir sendt. Du kan se ønsket i bakeplanen på denne enheten.</p>
 <div id="submitError" role="alert" class="bad" hidden></div>
 ${go('submit','Send forespørsel')}`,true);
}
function submit(){
 const result=$('#submitError');
 try{
   const entry=addRequest(state,!failed&&new URLSearchParams(location.search).get('test')==='feil');
   const summaryText=esc(dateText());
   state=formState();historyOfAdds=[];
   panel('success','Forespørsel i demoen',`<div class="center success"><img src="assets/brand/logo.webp" alt="">
     <h3>Ønsket ligger i bakeplanen</h3>
     <p>${summaryText} · ${money(entry.amount)} i bakst</p>
     <p class="tip">Demo – ingenting er sendt eller reservert.</p>
     <p>I den ferdige butikken får du svar fra Bokka før bestillingen er bekreftet.</p>
     ${go('plan','Se bakeplanen')}${button('close','Tilbake til baksten','textbtn')}</div>`);
 }catch(error){
    failed=true;result.textContent=error.message;
    result.hidden=false;result.scrollIntoView({block:'center',behavior:'instant'});
 }
}
function plan(){
 const rows=requests(),groups=summarize(rows);
 const demoAllowed=find('kanelbolle')&&!rules.closed&&!validate({...formState(),cart:{kanelbolle:2}});
 panel('plan','Min bakeplan',`
   <p>Her kan du se hvilke ønsker som kan bakes sammen.</p>
   ${button('choices','Velg utvalg · '+items.length+' varer','outline')}
   <p class="tiny">Kun for demoen. Tallene gjelder denne fanen og forsvinner når siden lastes på nytt.</p>
   ${!groups.length?`<div class="soft"><h3>Ingen ønsker ennå</h3><p>Legg varer i vogna og prøv en forespørsel.</p>${demoAllowed?button('example','Prøv tre bolleønsker','outline'):''}</div>`:''}
   ${groups.map(g=>{
      const t=total(g.cart);
      return `<div class="soft"><h3>${g.day==='flex'?'Neste gang vi baker':label(g.day,true)}</h3>
         <p class="tiny">${g.count} ${g.count===1?'forespørsel':'forespørsler'} · Venter på svar</p>
         ${t.items.map(p=>`<div class="sum"><span>${p.name}</span><b>${p.qty} stk.</b></div>`).join('')}
         <details><summary>Se enkeltønsker</summary>
         ${rows.map((r,i)=>[r,i]).filter(([r])=>(r.day||'flex')===g.day).map(([r,i])=>`<p><b>Ønske ${i+1}</b> · ${r.method==='pickup'?'Henting':'Levering'}<br>${total(r.cart).items.map(v=>v.qty+' × '+v.name).join(', ')}${r.alternative?'<br>Alternativt '+label(r.alternative):''}</p>`).join('')}</details></div>`;
   }).join('')}
   ${go('close','Tilbake til baksten')}`);
}
function info(act){
 if(act==='starters')panel('starters','Bokka-boblene',`<img src="assets/brand/bobler.png" alt="Rugbokka, Hvetebokka og Søtbokka, de tre surdeigsstarterne våre"><p>Rugbokka gir fylde til rugbrød, Hvetebokka får hvetedeigen til å vokse, og Søtbokka er med når vi lager kanelboller.</p>${go('close','Tilbake til baksten')}`);
 else panel('zones','Levering og henting',`<p>Hent gratis hos oss ved Bokkaskogen i Stavanger. Vi avtaler tidspunkt når vi bekrefter.</p>${zones()}<p>I helgene kan du også spørre om levering med Bokka-vogna. Vi måler i luftlinje og bekrefter pris og tid med deg.</p>${go('close','Tilbake til baksten')}`);
}
function nav(open){
 $('#mobileNav').hidden=!open;$('.hamb').setAttribute('aria-expanded',open);
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]'),act=el?.dataset.act;
  if(act!=='menu')nav(false);
  if(!el||el.disabled)return;
  const value=el.dataset.value;
  switch(act){
    case 'menu':nav($('#mobileNav').hidden);break;
    case 'plan':plan();break;
    case 'choices':choices();break;
    case 'saveSelection':saveSelection();break;
    case 'filter':
      activeCategory=value;menu();
      $('#filters [aria-pressed="true"]')?.focus({preventScroll:true});
      announce(menuItems(activeCategory).length+' varer vises.');break;
    case 'example':
      for(let i=0;i<3;i++)addRequest({...formState(),cart:{kanelbolle:2}});
      plan();break;
    case 'bundle':{
      const p=find(el.dataset.id),delta=p.bundle.size-(state.cart[p.id]||0);
      if(delta>0)modify(p.id,delta,el);
      break;
    }
    case 'flip':{
      const p=find(el.dataset.id),inside=el.getAttribute('aria-pressed')!=='true';
      el.closest('article').querySelector('.photo .visual').outerHTML=visual(p,inside?p.inside:null);
      el.setAttribute('aria-pressed',String(inside));
      el.textContent=inside?'Se utsiden':'Se innsiden';
      announce(inside?p.inside.alt:p.alt);break;
    }
    case 'picture':{
      const p=find(el.dataset.id);
      $('#product-photo').innerHTML=visual(p,value==='1'?p.inside:null);
      all('.switcher button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
      $('#feedback').textContent=value==='1'?p.inside.alt:p.alt;
      break;
    }
    case 'detail':detail(find(el.dataset.id),moments[el.dataset.moment]);break;
    case 'add':case 'less':modify(el.closest('[data-qty]').dataset.qty,act==='add'?1:-1,el);break;
    case 'close':closePanel();break;
    case 'cart':cartView();break;
    case 'zones':case 'starters':info(act);break;
    case 'dates':dates();break;
    case 'method':
      state.method=value;
      refreshDates('[data-act=method][data-value="'+value+'"]');break;
    case 'mode':
      if(state.mode!==value){
        state.mode=value;state.backup=false;state.alternative='';
        const days=available(state.cart,state.method);
        state.day=value==='weekend'?nextWeekend(days).find(d=>days.includes(d))||'':'';
      }
      refreshDates(value==='date'?'#day':'[data-act=mode][data-value="'+value+'"]');break;
    case 'weekday':state.day=value;refreshDates('[data-act=weekday][data-value="'+value+'"]');break;
    case 'earliest':
      state.mode='date';state.day=available(state.cart,state.method)[0]||'';
      state.alternative='';state.backup=false;refreshDates('#day');break;
    case 'contact':if(!validate(state))contact();else dates();break;
    case 'fill':
      Object.assign(state,{first:'Testkunde',mobile:'00000000',email:'test@example.com',street:state.method==='delivery'?'Eksempelveien 1':''});
      for(const id of ['first','mobile','email','street'])if($('#'+id)){$('#'+id).value=state[id];$('#'+id).setCustomValidity('')}
      break;
    case 'back':
      if(screen==='choices')plan();else if(screen==='dates')cartView();else if(screen==='contact')dates();else if(screen==='review')contact();
      break;
    case 'submit':submit();break;
  }
});
sheet.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='backup'){state.backup=el.checked;if(!el.checked)state.alternative='';refreshDates('#backup')}
  if(['day','alternative'].includes(el.id)){
    state[el.id]=el.value;refreshDates('#'+el.id);
  }
});
sheet.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
sheet.addEventListener('click',e=>{
 if(e.target!==sheet)return;
 const r=sheet.getBoundingClientRect();
 if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)closePanel();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#mobileNav').hidden){nav(false);$('.hamb').focus()}});
menu();
const slug=new URLSearchParams(location.search).get('bakst');
if(slug){
  if(find(slug))detail(find(slug));
  else notice('Denne baksten er ikke på menyen nå. Se hva du kan ønske deg i stedet.');
}
