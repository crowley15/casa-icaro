import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=readFileSync(new URL('casa.js',import.meta.url),'utf8')
assert.doesNotMatch(code,/fetch\(|WebSocket|https?:|callService|callWS|\.icloud\./)
const stub=()=>({dataset:{},classList:{toggle(){}},close(){this.open=false},showModal(){this.open=true}})
const nodes={'#shell':stub(),main:stub(),nav:stub(),dialog:stub(),output:stub(),'#layout':stub()}
const doc={querySelector:k=>nodes[k],body:stub()}
const demo=new Function('document','window','setTimeout','setInterval',code+';return {act,views,go,draw,hidden,levels,chosen,events}')(doc,{addEventListener(){},scrollTo(){}},()=>{},()=>{})
for(const w of [380,1280]){
 nodes['#shell'].clientWidth=w
 for(const key of Object.keys(demo.views)){
  demo.go(key)
  assert.doesNotMatch(nodes.main.innerHTML,/undefined|NaN/)
  for(const [,k] of nodes.main.innerHTML.matchAll(/data-k="([^"]+)"/g)){demo.go(key);demo.act(k)}
 }
}
demo.go('Calendar');demo.act('event:84');assert.match(nodes.dialog.innerHTML,/Maple Library/);demo.act('close')
demo.go('Lights');demo.act('level:3:50');assert.equal(demo.levels[3],50)
demo.go('Cleaning');demo.act('room:0:1');demo.act('room:0:3');demo.act('clean:0')
console.log(Object.keys(demo.views).length,'views tested in both layouts')
