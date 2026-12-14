import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {sendRequest} from './dist/send.js'
const rows=[]
const range={setNumberFormat(){},setDataValidation(){},setValues([r]){rows.push(r)},getValues(){return rows.map(r=>r.slice(12))}}
const sheet={getLastRow:()=>rows.length+1,getRange:()=>range}
const ctx={Utilities:{Charset:{},DigestAlgorithm:{},computeDigest:(_,s)=>s,base64Encode:s=>Buffer.from(s).toString('base64')},SpreadsheetApp:{flush(){},newDataValidation:()=>({requireValueInList(){return this},setAllowInvalid(){return this},build(){}})}}
vm.runInNewContext(fs.readFileSync('Bokka.gs','utf8'),ctx)
const url='https://script.google.com/macros/s/mock/exec'
const d={first:'=unsafe',requestId:crypto.randomUUID(),mobile:'00000000',email:'',street:'',day:'',alternative:'',cart:{kanelbolle:2},method:'pickup',mode:'flex'}
globalThis.fetch=async(_,opts)=>({ok:true,json:()=>ctx.receive(JSON.parse(opts.body.get('payload')),sheet)})
await assert.rejects(sendRequest(d,55,""))
await assert.rejects(sendRequest(d,1,url))
await assert.rejects(sendRequest({...d,cart:{pistasjsnurr:1}},75,url))
await assert.rejects(sendRequest({...d,method:'delivery'},55,url))
assert.equal(rows.length,0)
for(let i=0;i<2;i++)assert.equal((await sendRequest(d,55,url)).status,'pending')
await assert.rejects(sendRequest({...d,first:'Changed'},55,url),/tidligere/)
assert.equal(rows.length,1)
assert.equal(rows[0][7],"'=unsafe")
globalThis.fetch=async()=>({ok:true,json:()=>({ok:true})})
await assert.rejects(sendRequest(d,55,url))
console.log('Mock intake checks passed')
