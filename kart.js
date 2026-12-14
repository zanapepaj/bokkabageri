import {rules} from './meny.js?v=grense1';
import {origin,rings,drawZones,zoneIndex,boundaries} from './soner.js?v=grense1';
const $=id=>document.getElementById(id);
const {zones}=rules;
const result=$('answer'), locate=$('locate'), overview=$('overview');
const fee=z=>z.fee?z.fee+' kr':'Gratis';
const extra=z=>z.freeFrom?'Gratis fra '+z.freeFrom+' kr':'';
$('rates').innerHTML=zones.map((zone,i)=>{
 const z=rings[i];
 return `<div class="zone-row"><svg viewBox="0 0 46 14" aria-hidden="true"><path d="M3 7H43" stroke="${z.color}" stroke-width="${z.width}" stroke-linecap="round" stroke-dasharray="${z.dash||'none'}"/></svg>
 <div><b>${zone.name} sone</b><small>${extra(zone)}</small></div><strong>${fee(zone)}</strong></div>`;
}).join('');
const rows=Array.from($('rates').children);
const initial=result.textContent;
function enableMap(){
 const L=window.L;
 if(!L||!document.querySelector('link[href*="leaflet.css"]')?.sheet){
   result.textContent='Gatekartet kunne ikke lastes. Skissen viser sonene.';return;
 }
 $('lev-map').replaceChildren();
 const map=L.map('lev-map',{scrollWheelZoom:false,zoomSnap:.25,minZoom:11,maxZoom:19,zoomControl:false});
 L.control.zoom({position:'topright',zoomInTitle:'Zoom inn',zoomOutTitle:'Zoom ut'}).addTo(map);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
 let ready=false,marker=null,request=0;
 tiles.on('tileload',()=>{ready=true});
 tiles.on('load',()=>{if(!ready&&!marker)result.textContent='Gatekartet kunne ikke lastes. Sonegrensene vises uten gatenavn.'});
 tiles.addTo(map);
 const fit=()=>map.fitBounds(L.latLngBounds(boundaries[2]),{animate:false,padding:[18,18]});
 fit();
 const highlight=drawZones(L,map);
 L.circleMarker(origin,{interactive:false,color:'#fff',weight:3,radius:6,fillColor:'#173f31',fillOpacity:1}).addTo(map);
 const select=i=>{highlight(i);rows.forEach((row,n)=>row.classList.toggle('active',i===n))};
 function show(point){
   const i=zoneIndex([point.lat,point.lng]),z=zones[i];
   const note=z?z.name+' sone · '+(z.fee?fee(z)+' i levering':'gratis levering')+'. '+extra(z):'Utenfor sonene. Du kan hente gratis hos oss.';
   result.textContent=note;
   select(i);
   if(marker)marker.remove();
   marker=null;
   marker=L.circleMarker(point,{radius:8,weight:3,color:'#fff',fillColor:'#192e40',fillOpacity:1,interactive:false}).addTo(map).bindPopup(note,{closeButton:false}).openPopup();
 }
 const cancel=()=>{request++;locate.disabled=false;$('hits').replaceChildren()};
 map.on('click',e=>{cancel();show(e.latlng)});
 const form=$('streetSearch'),hits=$('hits');
 form.hidden=false;
 form.onsubmit=async e=>{
   e.preventDefault();cancel();const id=request;
   hits.textContent='Søker …';
   try{
    const url='https://ws.geonorge.no/adresser/v1/sok?kommunenummer=1103&treffPerSide=5&sok='+encodeURIComponent(form.querySelector('input').value.trim());
    const {adresser}=await (await fetch(url,{referrerPolicy:'no-referrer'})).json();
    if(id!==request)return;
    hits.textContent=adresser.length?'':'Ingen treff. Trykk på kartet i stedet.';
    for(const a of adresser){
     const b=document.createElement('button');b.type='button';b.textContent=a.adressetekst+', '+a.poststed;
     b.onclick=()=>{cancel();hits.replaceChildren();form.querySelector('input').value=a.adressetekst;
      const p=L.latLng(a.representasjonspunkt.lat,a.representasjonspunkt.lon);
      map.setView(p,16);show(p)};
     hits.append(b)
    }
   }catch{if(id===request)hits.textContent='Søk er utilgjengelig. Trykk på kartet i stedet.'}
 };
 form.oninput=()=>{cancel();hits.replaceChildren()};
 overview.disabled=false;
 overview.onclick=()=>{cancel();if(marker)marker.remove();marker=null;select(-1);fit();result.textContent=initial};
 locate.disabled=false;
 locate.onclick=()=>{
   if(!navigator.geolocation){result.textContent='Trykk på kartet for å velge posisjon.';return}
   const current=++request;locate.disabled=true;result.textContent='Finner posisjonen din …';
   navigator.geolocation.getCurrentPosition(p=>{
     if(current!==request)return;
     locate.disabled=false;
     const point=L.latLng(p.coords.latitude,p.coords.longitude);
     show(point);
     map.panTo(point,{animate:false});
   },()=>{if(current!==request)return;locate.disabled=false;result.textContent='Fant ikke posisjonen. Trykk der du bor i kartet i stedet.'},{timeout:10000,maximumAge:300000});
 };
}
if(document.readyState==='complete')enableMap();else window.addEventListener('DOMContentLoaded',enableMap,{once:true});
