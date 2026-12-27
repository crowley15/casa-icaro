// Run with Node 20+. No browser or Home Assistant credentials required.
import assert from 'node:assert/strict';
let Card;
globalThis.customElements={get:()=>null,define:(name,c)=>{Card=c}};
globalThis.HTMLElement=class {
  isConnected=true;
  attachShadow(){this.shadowRoot={addEventListener(){}}}
};
globalThis.requestAnimationFrame=f=>{f();return null};
await import('./winter-home.js');
const card=new Card(),calls=[];
card.hass={config:{time_zone:'UTC'},states:{},callService:(...args)=>calls.push(args)};
card.setConfig({demo:true});
const html=()=>card.shadowRoot.innerHTML.split('</style>')[1];
for(const k of ['Home','Lights','Garage','Calendar','Energy','TV & sound','Cleaning','House']){
  card.act(k);
  assert.ok(html().includes('<section'));
  assert.doesNotMatch(html(),/undefined|NaN/);
}
card.act('Calendar');
assert.match(html(),/Library visit/);
card.act('filter:0');
assert.doesNotMatch(html(),/Library visit/);
card.act('Home');
card.act('theme');
assert.match(html(),/class="dark"/);
assert.match(html(),/Net export today · 2.8 kWh/);
card.act('apps:0');card.act('routines:1');card.light(0,50);
assert.equal(calls.length,0);
const meter=(state,unit_of_measurement)=>({state,attributes:{unit_of_measurement}});
card.ha.states={'sensor.in':meter('8700','Wh'),'sensor.out':meter('2','kWh'),'light.test':{state:'off',attributes:{}}};
card.setConfig({demo:false,entities:{imported:'sensor.in',exported:'sensor.out'},lights:[{entity:'light.test',name:'Desk'}]});
assert.match(html(),/Net import today · 6.7 kWh/);
card.ha.states['sensor.in'].state='unavailable';
card.refresh();assert.match(html(),/Grid today unavailable/);
card.act('Lights');card.light(0,50);
assert.deepEqual(calls,[['light','turn_on',{entity_id:'light.test',brightness_pct:50}]]);
console.log('Eight views, calendar visibility, theme, demo isolation, energy and dimming passed.');
