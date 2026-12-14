from pathlib import Path
from shutil import copytree
src=Path('../provebutikk/dist')
dst=Path('dist')
import hashlib
for name,digest in {'index.html': 'e02cb27dde85b8d616fdd572378de7248f3551e1a36f4a260ab08be308d430e5', 'levering.html': '5c31c9fa69ca742b64094bbb86de5e6bc880e67323e3ae7291c2db9f28eea4f4', 'butikk.js': 'fc2cabafb8edfa60835d2caa84aed8a602c78b2b9a8eb8d5e51794c0fc4a991a', 'meny.js': '794f92c83e3f6c885dc2e5b61e079c870fbb8ba5a6d197728f284b3fea666c80', 'bakst.js': '36338990bf2cae5f83639e61e15a15dfcb7525a56e486a787d7f3c476620ca36'}.items():
 if hashlib.sha256((src/name).read_bytes()).hexdigest()!=digest: raise ValueError('Kontroller mal før bygg: '+name)
copytree(src,dst,dirs_exist_ok=True)
(dst/'prove.js').unlink()
def lines(name,skip):
 return ''.join(v for i,v in enumerate((src/name).read_text().splitlines(True),1) if i not in skip)
for name in ['index.html','levering.html']:
 h=lines(name,[18,71] if name=='index.html' else []).replace("connect-src 'none'","connect-src https://script.google.com https://script.googleusercontent.com").replace('Prøvebutikk · Ingen bestillinger','Leveringsområder')
 (dst/name).write_text(h)
menu=lines('meny.js',[2])+"""
"""
(dst/'meny.js').write_text(menu)
js=lines('butikk.js',{3,*range(83,102),265,302,*range(323,341),355,356,357,362,363,364,*range(405,409)})
js=js.replace('state.requestId=crypto.randomUUID();','')
js=js.replace('failed=false','sending=false').replace('function submit(){',"""async function submit(){
 if(sending)return;
 sending=true;
 sheet.inert=true;
 const done=document.querySelector('[data-act="submit"]');
 done.textContent='Sender …';""")
js=js.replace("const entry=addRequest(state,!failed&&new URLSearchParams(location.search).get('test')==='feil');","const entry=await sendRequest(state,total(state.cart).amount);")
js=js.replace('Dette er en prøvebutikk. Bruk gjerne testdata. Ingenting blir sendt eller lagret når du lukker fanen.','Vi lagrer kontaktopplysningene dine i et privat Google-ark for å følge opp forespørselen.').replace('Forespørsel i demoen','Takk!').replace('Ønsket ligger i bakeplanen','Vi har fått ønsket ditt').replace('Demo – ingenting er sendt eller reservert.','Dette er en forespørsel. Ingenting er reservert ennå.').replace('I den ferdige butikken får du svar fra Bokka før bestillingen er bekreftet.','Vi svarer på SMS og avtaler tidspunkt og endelig pris.').replace("${go('plan','Se bakeplanen')}",'').replace('failed=true;','').replace("if(screen==='choices')plan();else ","").replace(' }\n}\nfunction info',' }finally{sending=false;sheet.inert=false;done.textContent="Send forespørsel"}\n}\nfunction info').replace('function closePanel(){','function closePanel(){if(sending)return;')
assert 'finally' in js
(dst/'butikk.js').write_text("import {sendRequest} from './send.js';\n"+js)
(dst/'send.js').write_text(Path('send.js').read_text())
logic=menu+'\n'+lines('bakst.js',[1])
Path('Bokka.gs').write_text(logic.replace('export ','')+'\n'+Path('intake.js').read_text())
def edit(name,changes):
 path=dst/name
 s=path.read_text()
 for a,b in changes:
  assert a in s,a
  s=s.replace(a,b)
 path.write_text(s)
edit('butikk.js',[
 ('p.ingredients&&p.allergens','p.ingredients&&p.allergens&&!p.allergens.includes("bekreftes")'),
 ('<b>Prøveprodukt</b><br>Ingredienser og allergener må bekreftes før salg.','<b>Allergener</b><br>Vi sender deg skriftlig informasjon om allergener på SMS før du tar stilling til kjøp.'),
 ('Bestillingen er først bekreftet når du får svar fra oss.</b> Du betaler med Vipps når du får baksten.','Dette er en uforpliktende forespørsel.</b> Vi sender allergener, pris og tidspunkt på SMS. Du bestemmer etterpå om du vil bestille.'),
 ('Vi svarer på SMS og avtaler tidspunkt og endelig pris.','Du får allergeninformasjon, pris og tidspunkt på SMS før du velger om du vil bestille.'),
 ('Bakst i alt','Anslått pris for baksten')])
edit('index.html',[
 ('  <meta name="robots" content="noindex,nofollow">',''),
 ('Vi baker på bestilling. Velg en dag som passer, eller bli med på neste bakst.','Velg en dag som passer, eller bli med på neste bakst. Send oss et uforpliktende ønske.'),
 ('Trykk på bildet for å se ingredienser og allergener.','Trykk på bildet for å lese mer om baksten.'),
 ('Vi bekrefter på SMS når vi har plass. Du betaler med Vipps ved henting eller levering.','Du får allergener, pris og tidspunkt på SMS. Deretter velger du om du vil bestille.'),
 (' · Lenker til dagens nettside åpnes i en ny fane.','')])
edit('levering.html',[('<meta name="robots" content="noindex,nofollow">','')])
