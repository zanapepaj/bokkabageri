// Kartet, soneoversikten og avstandsberegningen deler de samme grensene.
export const origin=[58.95927700958366,5.7170834085190885];
export const rings=[
 {radius:500,label:'500 m',color:'#106043',tint:'#50ad70',dash:null,width:3.5,bearing:45},
 {radius:1000,label:'1 km',color:'#955500',tint:'#fdba20',dash:'12 8',width:3.8,bearing:135},
 {radius:1500,label:'1,5 km',color:'#af2f5b',tint:'#f56f95',dash:'1 9',width:4.3,bearing:316}
];
const round=m=>Math.round(m/10)*10;
export function zoneIndex(meters){
 if(!Number.isFinite(meters)||meters<0)return -1;
 return rings.findIndex(r=>round(meters)<=r.radius);
}
export function distanceLabel(meters){
 const m=round(meters);
 return m<1000?m+' m':String(m/1000).replace('.',',')+' km';
}
export function rim(base,meters,angle){
 const rad=Math.PI/180,lat=base[0]*rad,lng=base[1]*rad,d=meters/6371000,a=angle*rad;
 const endLat=Math.asin(Math.sin(lat)*Math.cos(d)+Math.cos(lat)*Math.sin(d)*Math.cos(a));
 const endLng=lng+Math.atan2(Math.sin(a)*Math.sin(d)*Math.cos(lat),Math.cos(d)-Math.sin(lat)*Math.sin(endLat));
 return [endLat/rad,endLng/rad];
}
export function drawZones(L,map,base=origin){
 const edges=rings.map(z=>Array.from({length:360},(_,i)=>rim(base,z.radius,i)));
 const common={interactive:false,bubblingMouseEvents:false,smoothFactor:0};
 // Fargene overlapper ikke. Gatenavnene forblir lesbare.
 rings.forEach((z,i)=>L.polygon(i?[edges[i],edges[i-1]]:[edges[0]],{
    ...common,stroke:false,fillColor:z.tint,fillRule:'evenodd',fillOpacity:.115
 }).addTo(map));
 const layers=rings.map((z,i)=>{
   const style={...common,radius:z.radius,fill:false,lineJoin:'round',lineCap:'round'};
   const edge=L.circle(base,{...style,color:'#fffef8',weight:z.width+3.8,opacity:.96}).addTo(map);
   const ink=L.circle(base,{...style,color:z.color,weight:z.width,dashArray:z.dash,opacity:1}).addTo(map);
   L.tooltip({permanent:true,direction:'center',className:'bokka-boundary boundary-'+i,interactive:false})
     .setLatLng(rim(base,z.radius,z.bearing)).setContent(z.label).addTo(map);
   return {ink,edge};
 });
 return function highlight(index=-1){
   layers.forEach(({ink,edge},i)=>{
     const width=rings[i].width+(index===i?1.7:0);
     ink.setStyle({weight:width,opacity:index<0||i===index?1:.72});
     edge.setStyle({weight:width+3.8});
   });
 };
}
