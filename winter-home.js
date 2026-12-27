// Casa ícaro • a dependency-free Home Assistant dashboard card
// Keep sample data separate from the live entity map.
const example = {
  weather: ['sunny', { temperature: 32, temperature_unit: '°F' }],
  solar: ['4.52', {unit_of_measurement:'kW'}],
  consumption: ['3.17', {unit_of_measurement:'kW'}],
  battery: ['74', {unit_of_measurement:'%'}],
  imported: ['6.4', {unit_of_measurement:'kWh'}],
  exported: ['9.2', {unit_of_measurement:'kWh'}],
  tv: ['playing',{media_title:'Winter wildlife',app_name:'Documentaries'}],
  music: ['paused',{media_title:'Sunday morning',media_artist:'Acoustic radio'}],
  car: ['82',{unit_of_measurement:'%'}], second_car:['68',{unit_of_measurement:'%'}],
  upstairs:['docked'], downstairs:['charging'], laundry:['Finished'], tasks:['4']
};
const scenes = ['Leave','Return','Cook','Eat','Relax','TV time','Bedtime','All off'];
const apps = ['Live TV','Movies','Sports','Music'];
const lightNames = ['Kitchen','Living room','Dining','Hall','Bedroom','Office'];
const safe = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => Number(n.toFixed(2)).toLocaleString('en-US');
const pages = ['Home','Lights','Garage','Calendar','Energy','TV & sound','Cleaning','House'];

function netEnergy(read, day) {
  function meter(key) {
    const {state,attributes:a} = read(key);
    const factor = {Wh:0.001,kWh:1,MWh:1000}[a.unit_of_measurement];
    if (!factor || !String(state).trim() || !(Number(state)>=0)) return NaN;
    if (a.last_reset && day(new Date(a.last_reset))!==day(new Date())) return NaN;
    return Number(state)*factor;
  }
  const n = Math.round((meter('imported')-meter('exported'))*1e6)/1e6;
  if (!Number.isFinite(n)) return 'Grid today unavailable';
  if (!n) return 'Balanced today · 0 kWh';
  return 'Net '+(n>0?'import':'export')+' today · '+(Math.abs(n)<0.01?'&lt;0.01':fmt(Math.abs(n)))+' kWh';
}

class WinterHome extends HTMLElement {
  constructor(){
    super();
    this.attachShadow({mode:'open'});
    this.page='Home';
    this.hiddenCals=new Set();
    this.levels=[70,35,0,10,0,50];
    this.events=[];
    this.shadowRoot.addEventListener('click',e=>{
      const btn=e.target.closest('button');
      if(btn)this.act(btn.dataset.key);
    });
    this.shadowRoot.addEventListener('pointerdown',e=>{
      if(e.target.matches('input'))this.dragging=true;
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture']){
      this.shadowRoot.addEventListener(event,()=>{this.dragging=false});
    }
    this.shadowRoot.addEventListener('change',e=>{
      const index=Number(e.target.dataset.light);
      if(Number.isInteger(index))this.light(index,Number(e.target.value));
    });
  }
  setConfig(cfg){
    this.cfg=cfg;
    this.demo=cfg.demo!==false;
    this.lights=this.demo?lightNames.map(name=>({name})):cfg.lights||[];
    this.cals=this.demo?['Personal','Family','Community','Fitness'].map(name=>({name})):cfg.calendars||[];
    this.hiddenCals=new Set(this.cals.flatMap((c,i)=>c.hidden?[i]:[]));
    this.groups={routines:this.demo?scenes.map(name=>({name})):cfg.routines||[],
      apps:this.demo?apps.map(name=>({name})):cfg.apps||[]};
    this.loaded=0;this.events=[];this.failed=[];this.epoch=(this.epoch||0)+1;
    this.refresh();
  }
  set hass(hass){
    this.ha=hass;
    if(this.frame)return;
    this.frame=requestAnimationFrame(()=>{this.frame=null;this.refresh()});
  }
  connectedCallback(){this.refresh();this.timer=setInterval(()=>this.refresh(),30000)}
  disconnectedCallback(){clearInterval(this.timer);clearTimeout(this.idle)}
  getCardSize(){return 13}
  read(key){
    const v=this.demo?example[key]:null;
    const obj=v?{state:v[0],attributes:v[1]}:this.ha?.states?.[this.cfg.entities?.[key]];
    return {state:obj?.state??'—',attributes:obj?.attributes||{}};
  }
  date(d,opt,locale='en-US'){
    const timeZone=this.ha?.config?.time_zone;
    this.formats??=new Map();
    const key=JSON.stringify([locale,timeZone,opt]);
    if(!this.formats.has(key))this.formats.set(key,new Intl.DateTimeFormat(locale,{timeZone,...opt}));
    return this.formats.get(key).format(d);
  }
  isoDay(d){return this.date(d,{year:'numeric',month:'2-digit',day:'2-digit'},'sv-SE')}
  indexEvents(){
    if(this.indexed===this.events&&this.zone===this.ha?.config?.time_zone)return;
    this.zone=this.ha?.config?.time_zone;
    this.indexed=this.events;
    this.byDay=new Map();this.eventRows=[];
    for(const ev of this.events){
      if(!Number.isFinite(+ev.at))continue;
      const day=ev.dateOnly||this.isoDay(ev.at);
      if(!this.byDay.has(day))this.byDay.set(day,[]);
      ev.row=this.eventRows.push(ev)-1;
      ev.key=JSON.stringify([ev.title,ev.dateOnly||+ev.at]);
      this.byDay.get(day).push(ev);
    }
  }
  day(d){return this.date(d,{day:'numeric',month:'short',year:'numeric'})}
  refresh(){
    if(!this.cfg||!this.isConnected||(!this.demo&&!this.ha))return;
    if(Date.now()-(this.loaded||0)>180000)this.fetchEvents();
    if(!this.dragging&&!this.shadowRoot.activeElement?.matches('input'))this.draw();
  }
  async fetchEvents(){
    this.loaded=Date.now();
    const now=new Date();
    if(this.demo){
      this.events=['Library visit','Skating lesson','Trail walk','Book club','Family dinner','Winter market','Yoga','Ski school'].map((title,i)=>
        ({title,location:['Maple Library','Winter Park rink','Birch Trail','Maple Library','The Lodge','Town green','Studio A','Nordic Center'][i],
        description:['Return books and pick out a new story. Meet by the reading room.','Bring skates, gloves and a helmet.','Meet at the trailhead for a short loop.','Bring a favorite winter read.','Table for four.','Pick up fresh bread.','Bring a mat.','Collect rental gear before class.'][i],
        end:new Date(+now+3600000*[2,4,6,25,48,68,99,132][i]),owner:[0,1,2,0,1,2,3,1][i],at:new Date(+now+3600000*[1,3,5,24,46,66,98,130][i])}));
      return;
    }
    const epoch=this.epoch;
    const rows=await Promise.allSettled(this.cals.map(async({entity},owner)=>{
      const r=await this.ha.callWS({type:'call_service',domain:'calendar',service:'get_events',
        service_data:{entity_id:entity,start_date_time:new Date(+now-86400000).toISOString(),
          end_date_time:new Date(+now+8*86400000).toISOString()},return_response:true});
      return r.response[entity].events.filter(ev=>typeof ev?.start==='string').map(ev=>({owner,title:ev.summary||'Event',
        location:ev.location,description:ev.description,
        end:ev.end?new Date(ev.end.length===10?ev.end+'T12:00:00Z':ev.end):null,
        dateOnly:ev.start.length===10?ev.start:null,all:ev.start.length===10,at:new Date(ev.start.length===10?ev.start+'T12:00:00Z':ev.start)}));
    }));
    if(epoch!==this.epoch)return;
    this.failed=rows.flatMap((r,i)=>r.status==='rejected'?[this.cals[i].name]:[]);
    this.events=rows.flatMap(r=>r.value||[]).sort((a,b)=>a.at-b.at);
    if(!this.dragging&&!this.shadowRoot.activeElement?.matches('input'))this.draw();
  }
  resetTimer(){
    clearTimeout(this.idle);
    if(this.cfg.return_seconds>0)this.idle=setTimeout(()=>{this.page='Home';this.note='';this.draw()},this.cfg.return_seconds*1000);
  }
  async call(domain,service,data){
    if(this.demo){this.note='Preview only · No command sent';this.draw();return}
    try{await this.ha.callService(domain,service,data);this.note='Command sent'}
    catch{this.note='Command failed. Check the entity and permissions.'}
    this.draw();
  }
  light(i,level){
    this.dragging=false;
    this.resetTimer();
    if(this.demo){this.levels[i]=level;this.draw();return}
    const entity_id=this.lights[i]?.entity;
    if(!/^light\.\w+$/.test(entity_id))return;
    this.call('light',level?'turn_on':'turn_off',{entity_id,...(level?{brightness_pct:level}:{})});
  }
  act(key){
    this.resetTimer();this.note='';
    const [type,i,val]=key.split(':');
    if(type==='event'){
      const ev=this.eventRows[+i];if(!ev)return;
      const modal=this.shadowRoot.querySelector('dialog');
      const stamp=d=>this.date(d,{weekday:'short',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
      const end=ev.end&&Number.isFinite(+ev.end)&&ev.end>ev.at?ev.end:null;
      const allEnd=end?new Date(+end-86400000).toISOString().slice(0,10):'';
      const time=ev.all?ev.dateOnly+(allEnd&&allEnd!==ev.dateOnly?' – '+allEnd:'')+' · All day':stamp(ev.at)+(end?' – '+stamp(end):'');
      modal.innerHTML='<form method="dialog"><button>Close</button></form><h2>'+safe(ev.title)+'</h2><b>'+safe(this.cals[ev.owner].name)+'</b><p>'+safe(time)+'</p>'+
        (ev.location?'<p><b>Location</b><br>'+safe(ev.location)+'</p>':'')+
        (ev.description?'<p class="notes"><b>Notes</b><br>'+safe(ev.description)+'</p>':'');
      modal.showModal();return;
    }
    if(pages.includes(key))this.page=key;
    if(type==='theme')this.dark=!this.isDark();
    if(type==='filter'){
      if(this.hiddenCals.has(+i))this.hiddenCals.delete(+i);else this.hiddenCals.add(+i);
    }
    if(type==='light')return this.light(+i,+val);
    if(type==='apps'||type==='routines'){
      const entity_id=this.groups[type][+i]?.script;
      if(this.demo||/^script\.\w+$/.test(entity_id))return this.call('script','turn_on',{entity_id});
      this.note='Set a script entity in the card configuration.';
    }
    if(type==='info'){
      const entityId=this.cfg.entities?.[i];
      if(!this.demo&&entityId)this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId},bubbles:true,composed:true}));
      else this.note=this.demo?'Preview only · Connect an entity to open its controls.':'No entity configured.';
    }
    this.draw();
  }
  isDark(){return this.dark??(this.cfg.theme?this.cfg.theme==='night':this.ha?.states?.['sun.sun']?.state==='below_horizon')}
  draw(){
    if(this.shadowRoot.querySelector?.('dialog[open]'))return;
    const now=new Date(),night=this.isDark(),page=this.page;
    const button=(key,title,active=false)=>'<button data-key="'+safe(key)+'" class="'+(active?'active':'')+'">'+safe(title)+'</button>';
    const value=k=>{const v=this.read(k);return safe(v.state)+' '+safe(v.attributes.unit_of_measurement)};
    const net=netEnergy(k=>this.read(k),d=>this.day(d));
    const stamp=i=>'<i style="background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%"></i>';
    const panel=(name,body,art,cls='')=>'<section class="'+cls+'">'+(art==null?'':stamp(art))+
      (pages.includes(name)&&page!==name?'<button class="title" data-key="'+safe(name)+'">'+safe(name)+' ›</button>':'<h2>'+safe(name)+'</h2>')+body+'</section>';
    const line=(name,text)=>'<div class="line"><span>'+safe(name)+'</span><b>'+text+'</b></div>';
    const buttons=group=>'<div class="grid">'+this.groups[group].map((v,i)=>button(group+':'+i,v.name)).join('')+'</div>';
    this.indexEvents();
    const today=this.isoDay(now);
    const visible=(day,future=false,limit=Infinity)=>{
      const seen=new Set(),items=[];
      for(const ev of this.byDay.get(day)||[]){
        if(this.hiddenCals.has(ev.owner)||seen.has(ev.key)||(future&&!ev.all&&ev.at<now))continue;
        seen.add(ev.key);items.push(ev);
        if(items.length>=limit)break;
      }
      return items;
    };
    const event=e=>'<button data-key="event:'+e.row+'" class="event" style="border-color:'+['#4396ba','#309777','#d28953','#a37cc8'][e.owner%4]+'"><b>'+safe(e.title)+'</b><small>'+
      (e.all?'All day':this.date(e.at,{hour:'numeric',minute:'2-digit'}))+' · '+safe(this.cals[e.owner].name)+'</small></button>';
    const next=[];
    if(page==='Home')for(const day of [...this.byDay.keys()].sort()){
      if(day>=today)next.push(...visible(day,true,3-next.length));
      if(next.length===3)break;
    }
    const weather=this.read('weather'),temp=weather.attributes.temperature;
    const energy=panel('Energy',line('Solar',value('solar'))+line('Home',value('consumption'))+'<p><b>'+net+'</b></p>'+line('Battery',value('battery')),0,'sky');
    const media=panel('TV & sound','<p>'+safe(this.read('tv').attributes.media_title||this.read('tv').state)+'</p>'+buttons('apps'),1,'peach');
    const clean=panel('Cleaning',line('Upstairs',value('upstairs'))+line('Downstairs',value('downstairs'))+'<div class="grid">'+button('info:upstairs','Upstairs')+button('info:downstairs','Downstairs')+'</div>',2,'mint');
    const routines=panel('Routines',buttons('routines'));
    const detail=(name,k,art)=>panel(name,'<p>'+value(k)+'</p>'+button('info:'+k,'Controls'),art);
    const lights=this.lights.map(({name,entity},i)=>{
      const s=this.ha?.states?.[entity],level=this.demo?this.levels[i]:s?.state==='on'?Math.round((s.attributes.brightness??255)*100/255):0;
      if(!this.demo&&!['on','off'].includes(s?.state))return panel(name,'Unavailable');
      return panel(name,'<input aria-label="'+safe(name)+' brightness" type="range" data-light="'+i+'" value="'+level+'"><div class="row">'+[0,10,50,100].map(v=>button('light:'+i+':'+v,v?v+'%':'Off',level===v)).join('')+'</div>',null,level?'lit':'');
    }).join('');
    const week=page!=='Calendar'?'':Array.from({length:7},(_,i)=>{
      const day=new Date(+now+86400000*i);
      return panel(this.date(day,{weekday:'short',day:'numeric',month:'short'}),visible(this.isoDay(day)).map(event).join('')||'—');
    }).join('');
    const home='<section class="hero"><div class="picture"></div><footer>'+this.date(now,{hour:'numeric',minute:'2-digit'})+'<small>'+safe(temp==null?'':temp+(weather.attributes.temperature_unit||'°'))+' '+safe(weather.state)+'</small></footer></section>'+
      panel('Calendar',next.map(e=>'<div class="appointment"><span>'+((e.dateOnly||this.isoDay(e.at))===today?'Today':this.date(e.at,{weekday:'short'}))+'</span>'+event(e)+'</div>').join('')||'No upcoming events')+
      routines+energy+media+clean;
    const panels={'Home':home,'Lights':lights,'Energy':energy+panel('Grid today',line('Imported',value('imported'))+line('Exported',value('exported'))+'<p>'+net+'</p>'),
      'Calendar':week,'TV & sound':media+panel('Music','<p>'+safe(this.read('music').attributes.media_title)+'<br>'+safe(this.read('music').attributes.media_artist)+'</p>'+button('info:music','Music controls')+button('info:tv','TV controls')),
      'Garage':detail('First car','car',7)+detail('Second car','second_car',8),
      'Cleaning':clean+detail('Laundry','laundry',6),'House':routines+detail('Tasks','tasks',4)+detail('Laundry','laundry',6)};
    const filters=page==='Calendar'?'<div class="row">'+this.cals.map((c,i)=>button('filter:'+i,(this.hiddenCals.has(i)?'○ ':'✓ ')+c.name,!this.hiddenCals.has(i))).join('')+'</div>':'';
    this.shadowRoot.innerHTML='<style>'+css+'</style><article class="'+(night?'dark':'')+'"><nav>'+pages.map(n=>button(n,n,n===page)).join('')+'</nav><header>'+this.date(now,{weekday:'long',month:'long',day:'numeric'})+button('theme',night?'☀ Day':'☾ Night')+'</header>'+filters+
      '<div role="status">'+safe(this.note||((this.failed||[]).length?'Calendar unavailable · '+this.failed.join(', '):''))+'</div><main>'+(panels[page]||'Add entities in the card settings.')+'</main><dialog aria-label="Event details"></dialog></article>';
  }
}
const css=`
:host{display:block;container-type:inline-size}
*{box-sizing:border-box}
article{--paper:#f3efe5;--card:#fffcf4;--fg:#1d313c;--line:#829495;--btn:#e5eff1;--accent:#bfe3d7;--sky:#c9e4f5;--peach:#ffe4cb;--mint:#d8ebe0;color:var(--fg);background:var(--paper);padding:16px;border-radius:16px;font:16px/1.4 system-ui,sans-serif}
.dark{--paper:#101e29;--card:#203546;--fg:#fff7e8;--line:#738b9a;--btn:#30485a;--accent:#16645a;--sky:#234961;--peach:#563c36;--mint:#204946;color-scheme:dark}
button,input{cursor:pointer;font:inherit;font-weight:600;color:inherit;min-height:46px;min-width:0}
button{touch-action:manipulation;background:var(--btn);border:1px solid var(--line);border-radius:10px;padding:7px}
button{color:var(--fg)}button:hover{outline:2px solid var(--line)}button.active{background:var(--accent)}
input{width:100%;accent-color:#177868}
main:has(>section:last-child:nth-child(2)){grid-template-columns:repeat(2,minmax(0,1fr))}main,.grid,nav{display:grid;gap:12px;grid-template-columns:repeat(3,minmax(0,1fr))}
nav{grid-template-columns:repeat(8,1fr);gap:6px}nav button{background:var(--card)}
header,footer,.line,.row,.appointment{display:flex;justify-content:space-between;align-items:center;gap:8px}
header,footer{font-size:20px;font-weight:700;padding:12px 0}
section{overflow:hidden;border-radius:15px;border:1px solid var(--line);background:var(--card);padding:16px;min-width:0;overflow-wrap:anywhere}
.hero{padding:0;display:flex;flex-direction:column}
.picture{background:url('./winter-family-pencil.webp') center top/100% 203%;aspect-ratio:2.15;flex:1;min-height:170px}
.dark .picture{background-position:center bottom}
footer{padding:9px 14px;font-size:23px}footer small{font-size:16px}
.title,h2{color:inherit;display:block;font:italic bold 22px Georgia,serif;margin:0 0 12px;padding:0;border:none;background:none;text-align:left;min-height:32px}
.line{margin:8px 0}.grid{grid-template-columns:1fr 1fr;clear:both;gap:7px}.row{flex-wrap:wrap;margin-bottom:10px}.row button{flex:1}
dialog{background:var(--card);color:var(--fg);width:min(490px,92vw);max-height:80vh;border:1px solid var(--line);border-radius:16px;padding:22px;overflow-wrap:anywhere}
dialog::backdrop{background:#081c2a99}dialog form{float:right;margin-left:8px}.notes{white-space:pre-wrap}
.event{display:block;background:transparent;text-align:left;border:0;border-radius:0;color:inherit;width:100%;border-left:4px solid;padding:0 10px;margin:5px 0;flex:1}.event small{display:block}
i{display:block;float:right;width:32%;max-width:130px;aspect-ratio:1;background:url('./winter-almanac.webp') no-repeat;background-size:300% 300%}
.sky{background:linear-gradient(var(--sky) 58%,var(--card) 58%)}
.peach{background:var(--peach)}.mint{background:var(--mint)}.lit{background:#ffe2a6;color:#28363c}
@container(max-width:980px){main{grid-template-columns:1fr 1fr}nav{grid-template-columns:repeat(4,1fr)}}
@container(max-width:650px){main,main:has(>section:last-child:nth-child(2)){grid-template-columns:1fr}article{padding:8px}nav button{font-size:13px;padding:3px}nav{gap:4px}header{font-size:16px}.picture{min-height:0;flex:auto}}
`.replaceAll("url('./","url('"+new URL('.',import.meta.url).href);
if(!customElements.get('winter-home'))customElements.define('winter-home',WinterHome);
