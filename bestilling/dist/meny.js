// Rediger meny, bilder og bakegrenser her. Prisene er hele kroner.
export const rules = {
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

export const profile = 'https://www.instagram.com/bokkabageri/';
export const products = [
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

export const categories = [
  {id:'alle', name:'Alt'},
  {id:'brod', name:'Brød'},
  {id:'sott', name:'Søtt'}
];
export function menuItems(category='alle'){
  return products.filter(p=>p.enabled && (category==='alle'||p.category===category))
    .sort((a,b)=>Number(!a.photo)-Number(!b.photo));
}
export function setSelection(ids,cart={}){
  const selected=new Set(ids);
  if(!selected.size || [...selected].some(id=>!products.some(p=>p.id===id)))return 'Velg minst én vare fra listen.';
  if(Object.keys(cart).some(id=>cart[id]>0&&!selected.has(id)))return 'Ta varen ut av vogna før du skjuler den.';
  for(const p of products)p.enabled=selected.has(p.id);
  return '';
}

// Lokale bilder. Legg til postUrl bare når den tilhørende Instagram-lenken er kjent.
// For en film, sett video til filnavnet på en lokal MP4 og bruk photo som plakat.
export const moments = [
  {product:'ciabatta', inside:true, caption:'Se inni ciabattaen', postUrl:null},
  {product:'valnottbrod', caption:'100 % rug og valnøtter', postUrl:null},
  {product:'kanelbolle', caption:'Snurrer med ceylonkanel', postUrl:null}
];

for(const p of products) p.enabled=Boolean(p.enabled && !p.draft && p.ingredients && p.allergens && !p.allergens.includes('bekreftes'));
