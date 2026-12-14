import {rules} from './meny.js';
import {origin,rings,drawZones,zoneIndex,distanceLabel} from './soner.js';
const $=id=>document.getElementById(id);
const {zones}=rules;
const result=$('answer'), locate=$('locate'), overview=$('overview');
const fee=z=>z.fee?z.fee+' kr':'Gratis';
const extra=z=>z.freeFrom?'Gratis fra '+z.freeFrom+' kr':'';
$('rates').innerHTML=zones.map((zone,i)=>{
 const z=rings[i];
 return `<div class="zone-row"><svg viewBox="0 0 46 14" aria-hidden="true"><path d="M3 7H43" stroke="${z.color}" stroke-width="${z.width}" stroke-linecap="round" stroke-dasharray="${z.dash||'none'}"/></svg>
 <div><b>${zone.name} sone</b><small>${zone.distance}</small><small>${extra(zone)}</small></div><strong>${fee(zone)}</strong></div>`;
}).join('');
const rows=Array.from($('rates').children);
const initial=result.textContent;
function enableMap(){
 const L=window.L;
 if(!L||!document.querySelector('link[href*="leaflet.css"]')?.sheet){
   result.textContent='Gatekartet kunne ikke lastes. Skissen viser grensene målt fra Bokka.';return;
 }
 $('lev-map').replaceChildren();
 const map=L.map('lev-map',{scrollWheelZoom:false,zoomSnap:.25,minZoom:11,maxZoom:19,zoomControl:false});
 L.control.zoom({position:'topright',zoomInTitle:'Zoom inn',zoomOutTitle:'Zoom ut'}).addTo(map);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
 let ready=false,marker=null,request=0;
 tiles.on('tileload',()=>{ready=true});
 tiles.on('load',()=>{if(!ready&&!marker)result.textContent='Gatekartet kunne ikke lastes. Ringene viser avstandene fra bakeriet.'});
 tiles.addTo(map);
 const fit=()=>map.fitBounds(L.latLng(origin).toBounds(3400),{animate:false});
 fit();
 const highlight=drawZones(L,map);
 L.circleMarker(origin,{interactive:false,color:'#fff',weight:3,radius:6,fillColor:'#173f31',fillOpacity:1}).addTo(map);
 const select=i=>{highlight(i);rows.forEach((row,n)=>row.classList.toggle('active',i===n))};
 function show(point){
   const m=map.distance(origin,point),i=zoneIndex(m),z=zones[i];
   const note=z?z.name+' sone · '+(z.fee?fee(z)+' i levering':'gratis levering')+'. '+extra(z):'Utenfor sonene. Du kan hente gratis hos oss.';
   result.textContent=distanceLabel(m)+' unna · '+note;
   select(i);
   if(marker)marker.remove();
   marker=null;
   if(m<=3500)marker=L.circleMarker(point,{radius:8,weight:3,color:'#fff',fillColor:'#192e40',fillOpacity:1,interactive:false}).addTo(map);
 }
 const cancel=()=>{request++;locate.disabled=false};
 map.on('click',e=>{cancel();show(e.latlng)});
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
     if(map.distance(origin,point)<=3500)map.panTo(point,{animate:false});
     else fit();
   },()=>{if(current!==request)return;locate.disabled=false;result.textContent='Fant ikke posisjonen. Trykk der du bor i kartet i stedet.'},{timeout:10000,maximumAge:300000});
 };
}
if(document.readyState==='complete')enableMap();else window.addEventListener('DOMContentLoaded',enableMap,{once:true});
