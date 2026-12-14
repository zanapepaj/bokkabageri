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
 sheet.getRange(row,1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Venter','Allergener sendt','Godkjent','Avslått'],true).setAllowInvalid(false).build());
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
