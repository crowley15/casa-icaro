// casa ícaro · independent fictional demo. No Home Assistant or network calls.
const $=q=>document.querySelector(q), shell=$('#shell'), main=$('main'), modal=$('dialog')
const pages=['Home','Lights','Garage','Recipes','Map','Cameras','House','More']
const paths=['M3 11 12 3 21 11V21H15V14H9V21H3Z','M9 17C9 13 5 14 5 9A7 7 0 1 1 19 9C19 14 15 13 15 17ZM10 21H14','M3 11 6 5H18L21 11V19H3ZM3 11H21M6 15H8M16 15H18','M3 4Q8 3 12 6Q16 3 21 4V19Q16 18 12 21Q8 18 3 19ZM12 6V21','M3 6 9 3 15 6 21 3V18L15 21 9 18 3 21ZM9 3V18M15 6V21','M3 5H16V19H3ZM16 10 22 6V18L16 14','M12 21C-6 10 7 -1 12 7C17 -1 30 10 12 21Z','M4 12H5M11 12H12M18 12H19']
const icon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`
const b=(name,k=name,c='')=>`<button class="${c}" data-k="${k}">${name}</button>`
const grid=(a,n=3,c='')=>`<div class="grid ${c}" style="--n:${n}">${a.join('')}</div>`
const tiles=(a,n=2,c='')=>`<div class="tiles ${c}" style="--n:${n}">${a.join('')}</div>`
const stack=(...a)=>`<div class="stack">${a.join('')}</div>`
const card=(name,body,c='')=>`<section class="${c}">${name?'<h2>'+name+'</h2>':''}${body}</section>`
const art=i=>`<span class="art pic${i}" style="--x:${i%3*50}%;--y:${Math.floor(i/3)*50}%"></span>`
const title=(n,k=n)=>b(n,k,'title')
const band=(n,i,body,t='blue',key='')=>`<div class="band" style="--tone:var(--${t})"><div>${key?title(n,key):'<h2>'+n+'</h2>'}${body}</div>${art(i)}</div>`
const line=(n,v)=>`<div class="line"><span>${n}</span><b>${v}</b></div>`
const stat=(n,v,t='soft')=>`<div class="statbox" style="background:var(--${t})">${n}<strong class="stat">${v}</strong></div>`
const tile=(n,i,sub,t,key=n)=>b(art(i)+`<span>${n}<small>${sub}</small></span>`,key,'tile').replace('class="tile"',`class="tile" style="--tone:var(--${t})"`)
const actions=(a,p='')=>a.map(n=>b(n,p+n))
const now=new Date(),date=(d,opt={weekday:'short',month:'short',day:'numeric'})=>d.toLocaleDateString('en-US',opt)
const day=i=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+i),clock=d=>d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
const owners=['Alex','Family','Sam','Fitness'],colors=['#499bd0','#36a78b','#dc8848','#a277c4'],hidden=new Set([3])
const samples=[['Library visit','Maple Library','Collect the books on hold at the front desk.',0],['Skating lesson','Winter Park rink','Bring skates and gloves. Meet by the east entrance.',1],['Trail walk','Pine trail','Take the short loop before dinner.',2],['Body pump','Recreation center','Bring a water bottle and a towel.',3],['Family dinner','Oak House','Table reserved for four.',1],['Choir','Arts center','Rehearsal in studio B.',2],['Team meeting','Studio','Review the garden sketches.',0],['Swim class','Community pool','Meet by lane three.',3],['Ski school','North lodge','Arrive early for equipment fitting.',1]]
const events=[]
for(let i=-28;i<=35;i++)for(let j=0;j<3;j++){
 const start=day(i);start.setHours([9,14,18][j],j*15)
 const [name,place,notes,owner]=samples[((i+35)*4+j+i%2+4)%samples.length]
 events.push({start,i,name,place,notes,owner,id:events.length})
}
for(let j=0;j<3;j++)Object.assign(events[84+j],{name:samples[j][0],place:samples[j][1],notes:samples[j][2],owner:j})
let page='Home',night=false,week=0,sel=now.getDay(),scene='',sleep=false,alarm=false,alert=true,vol=20,app='YouTube TV',tv=true,playing=true,song=0,music=false,volume=35,speaker='Everywhere',charging=false,fan=false,guest=false,limit=80,mode='Vacuum',timer=0,idle,toast
let levels=[0,100,0,75,10,0,100,50,50,0,0,50]
const rooms=['Nursery','Living room','Dining','Kitchen','Primary','Closet','Bath','Powder room','Office','Hall','Basement','Porch']
const scenes=['Leave','Return','Good morning','Nursery lamp','Cook','Eat','Relax','TV','Bedtime','All off']
const apps=['Gramaton','YouTube TV','SmartTube','Disney+','Peacock','Paramount+','ESPN','HBO Max']
const tracks=['Acoustic mornings','Winter jazz radio','Mountain drive','Evening piano','Sunday vinyl'],tasks=['Return library books','Pick up skates','Water the plants','Charge the car'],done=new Set()
const floors=[['Living','Kitchen','Dining','Hall','Office','Nursery','Bedroom','Bath'],['Utilities','Bar','Laundry','Parlor','Bedroom','Workshop']],chosen=[new Set(), new Set()],bots=['Docked','Charging']
const seen=e=>!hidden.has(e.owner)
const agenda=()=>card('',title('Family calendar','Calendar')+events.filter(e=>seen(e)&&e.start>new Date()).slice(0,3).map(e=>b(`<span>${e.i?date(e.start,{weekday:'short',day:'numeric'}):'Today'}</span><span style="--t:${colors[e.owner]}"><b>${e.name}</b><small>${clock(e.start)} · ${owners[e.owner]}</small></span>`,'event:'+e.id,'entry flat')).join('')+ (hidden.size===4?'<p>All calendars hidden</p>':'')+b('▦  This week  ›','Calendar','all'),'agenda')
const sceneBtns=a=>a.map(n=>b(n,'scene:'+n,scene===n?'on':''))
const appBtns=a=>a.map(n=>b(n,'app:'+n,tv&&app===n?'on':''))
const top=()=>`<aside>${b(alert?'♢  1':'♢  Alerts','Alerts',alert?'warn':'')}<strong>${date(now,shell.clientWidth<790?{weekday:'short',day:'numeric',month:'short'}:{weekday:'long',month:'long',day:'numeric'})}</strong><span class="push"></span>${b('Timers')+b(sleep?'Sleep on':'Sleep mode','sleep','desk')+b(alarm?'Armed':'Disarmed','Security','on')+b(night?'☀ Day':'☾ Night','theme')}</aside>`
const pad=s=>'<div class="pad">'+s+'</div>'
const home=()=>{
 const hero=b(`<span class="scene"></span><span class="split"><strong class="time" id="time">${clock(new Date())}</strong><span>${night?'☾ 23° Clear':'☀ 32° Sunny'}<br><small>H 34°　L 18°</small></span></span>`,'Weather','hero')
 const routines=card('',title('Routines','House')+tiles(sceneBtns(scenes.slice(0,2)))+tiles(sceneBtns(scenes.slice(4)),3),'flex')
 const energy=card('',band('Energy',0,'Solar <b>4.52 kW</b><br>Home <b>3.17 kW</b><br>Net export today <b>2.8 kWh</b>','blue','Energy')+pad(tiles([stat('Solar estimate',night?'29 kWh':'32 kWh','card'),stat('Powerwall','74%','card')])),'tight')
 const media=card('',band('TV & sound',1,tv?app+' · '+(playing?'Playing':'Paused')+'<br>'+tvTitle():'Display off','peach','TV & sound')+pad(tiles(appBtns(apps.slice(0,4)))),'tight')
 const clean=card('',band('Vacuums',2,'Upstairs · '+bots[0]+' · 100%<br>Downstairs · '+bots[1]+' · 90%','green','Cleaning')+pad(tiles([b('Choose rooms','Cleaning','on'),b('Shortcuts','Presets'),b('Upstairs','bot:0'),b('Downstairs','bot:1')])),'tight')
 if(shell.clientWidth<790)return stack(top(),hero,tiles(sceneBtns(scenes.slice(0,2))),agenda(),tiles([b('Front door','cam:0'),b('Tasks'),b('TV','TV & sound'),b('Music'),b('Energy · 2.8 kWh','Energy'),b('Vacuums','Cleaning'),b('Map'),b('Cameras')],4),tiles(actions(['Bedside','Recipes'])))
 return stack(top(),grid([hero,agenda(),routines,energy,media,clean]),grid([tile('Front Door',3,'Open camera','green','cam:0'),tile('Tasks',4,(4-done.size)+' · Todoist','card'),tile('Music',5,tracks[song],'peach'),tile('Laundry',6,'Washer finished · Dryer off','blue')],4,'four'))
}
const calendar=()=>{
 const start=week*7-now.getDay(),days=Array.from({length:7},(_,i)=>start+i)
 const rows=i=>events.filter(e=>e.i===i&&seen(e))
 const item=e=>b(`<small>${clock(e.start)}</small><br>${e.name}`,'event:'+e.id,'flat').replace('class="flat"',`class="flat" style="--t:${colors[e.owner]}"`)
 return stack(`<aside class="wrap">${b('‹ Week','prev')}<b>${date(day(start))} – ${date(day(start+6))}</b>${b('Week ›','next')+b('Today','today')}<span class="push"></span>${owners.map((n,i)=>b((hidden.has(i)?'○ ':'✓ ')+n,'filter:'+i,hidden.has(i)?'':'on')).join('')}</aside>`,
 shell.clientWidth<790?tiles(days.map((i,j)=>b(date(day(i),{weekday:'short'})+'<br>'+day(i).getDate(),'day:'+j,j===sel?'on':'')),7,'dates'):'<div class="week">'+days.map((i,j)=>`<div class="day ${j===sel?'active':''}">${b(date(day(i),{weekday:'short',day:'numeric'}),'day:'+j,'flat')}${rows(i).map(item).join('')}</div>`).join('')+'</div>',
 card(date(day(start+sel)),rows(start+sel).map(e=>b(clock(e.start)+' · '+e.name+'   /   '+e.place+'  ›','event:'+e.id,'flat')).join('')||'No visible events'))
}
const lights=()=>grid(['Living spaces','Bed & bath','Office & utility'].map((n,i)=>stack('<h2>'+n+'</h2>',...rooms.slice(i*4,i*4+4).map((r,j)=>{
 let x=i*4+j,v=levels[x];return card('',`<div class="split"><b>${r}</b><b>${v}%</b></div><input type="range" aria-label="${r} brightness" value="${v}" data-light="${x}">${tiles([0,10,50,75,100].map(p=>b(p?p+'%':'Off','level:'+x+':'+p,v===p?'primary':'')),5)}`,'lamp '+(v?'bright':''))
}))))
const energy=()=>grid([card('Power now','<div class="flow"><span></span>'+stat('Solar ↓','4.52 kW','gold')+'<span></span>'+stat('Charging ←','0.60 kW')+art(0)+stat('→ Export','0.75 kW')+'<span></span>'+stat('↓ Home','3.17 kW')+'</div>'),stack(card('Powerwall',line('Battery charge','74%')+'<progress max="100" value="74"></progress>'+line('Capacity','13.5 kWh'),'on'),card('Solar',line('Generated today','25.6 kWh')+line('Estimate today','32 kWh')+line('Tomorrow','29 kWh')+b('Forecast','Solar forecast')),card('Grid today',line('Imported','6.4 kWh')+line('Exported','9.2 kWh')+line('Net export today','2.8 kWh')+b('History & sources','History')))],2)
const garage=()=>grid(['Forest SUV','Midnight EV'].map((n,i)=>stack(band(n,7+i,`<strong class="stat">${i?43:82}%</strong>${i?95:246} mi · ${!i?'Unplugged':charging?'Charging':'Plugged in'}`,i?'green':'blue'),card(i?'Vehicle':'Charger',i?line('Cabin','65°F')+line('Outside','32°F')+line('Odometer','12,872 mi')+line('Plug','Connected'):line('Session','9.4 kWh')+line('Charging power',charging?'7.2 kW':'0 kW')+line('Session cost','$1.41')+line('Charge limit',limit+'%')),tiles([b('Vehicle details','car:'+i),i?b('Charge limit','limit'):b(charging?'Stop charging':'Start charging','charge')]))),2)
let selectedShow='',guide=5,team18=0
const categories=['Premier League','Champions League','Top 25 + favorites','Harry Potter','Automations','Favorites','College Football Playoff']
const listings=[
 [['City vs. Forest','YouTube TV','Live · USA Network'],['Albion vs. Wanderers','Peacock','Tomorrow · 10 AM']],
 [['Athletic vs. Sporting','Paramount+','Tuesday · 1 PM'],['Dynamo vs. United','Paramount+','Wednesday · 1 PM']],
 [['#8 Wolves vs. #15 Hawks','YouTube TV','Live · ESPN'],['#21 Bears vs. Tigers','YouTube TV','Friday · 5 PM']],
 [['Harry Potter · Episode 1','HBO Max','Available'],['Harry Potter · Episode 2','HBO Max','Available'],['Harry Potter · Episode 3','HBO Max','Sunday · 6 PM']]
]
const teams18=['All','City','Wolves','Tigers','Rams','Knights']
listings[2].push(['Rams vs. Knights','YouTube TV','Saturday · 2 PM'])
listings[6]=[['#3 Hawks vs. #6 Bears','YouTube TV','Quarterfinal · ESPN']]
listings[2].push(...listings[6])
const schedules=()=>{
listings[5]=[listings[0][0],...listings[2].slice(0,3)]
const league=[0,1,2,6].includes(guide)
return stack(tiles([5,0,3,4].map(i=>b(i===0?'Leagues':categories[i],'guide:'+i,(i===0?league:i===guide)?'on':'')),shell.clientWidth<790?2:4),guide===5?tiles(teams18.map((n,i)=>b(n,'club:'+i,i===team18?'on':'')),shell.clientWidth<790?3:6):league?tiles([0,1,2,6].map(i=>b(i===6?'CFP':i===2?'College football':categories[i],'guide:'+i,i===guide?'on':'')),shell.clientWidth<790?2:4):'',guide===4?card('Scheduled routines',line('Good morning','Weekdays · 7 AM')+line('Match day','Automatic tuning')+line('Night vacuum','9 PM')):card(categories[guide],stack(...listings[guide].map(([n,service,time],i)=>guide===5&&team18&&!n.includes(teams18[team18])?'':b('<span>'+time+' · '+n+'</span><span>'+service+' ›</span>','show:'+guide+':'+i,'split')),'<small>Sample listings · Choose a title to try the TV controls.</small>')),b('TV & sound'))}
const tvTitle=()=>selectedShow||['The long trail','Winter wildlife · Nature TV','Cabin workshop','Snow day','Saturday match','Stargazing','Game highlights','Mountain stories'][apps.indexOf(app)]
const tvView=()=>grid([stack(band('Living room · Google TV',1,tv?`<strong class="stat">${playing?'Playing':'Paused'}</strong>${app} · ${tvTitle()}`:'Display off','peach'),tiles([b(tv?'TV off':'TV on','power'),b('Mute','mute'),b('Volume '+vol,'vol')],3),card('Google TV apps',tiles(appBtns(apps),4)),tiles(actions(['Music','Schedules']))),card('Google TV remote',tiles(actions(['Back','↑','Home screen','←','Select','→','Previous','↓','Next'],'remote:'),3)+'<br>'+tiles([b('Volume −','minus'),b(playing?'Pause':'Play','play'),b('Volume +','plus')],3)+'<br><h3>Volume presets · by count</h3>'+tiles([10,15,20,25,30].map(v=>b(v,'vol:'+v,v===vol?'on':'')),5))],2)
const musicView=()=>grid([stack(band('Spotify',5,`<h2>${tracks[song]}</h2>${music?'Playing':'Paused'} · ${speaker}`,'peach'),tiles([b('Previous','skip:4'),b(music?'Pause':'Play','music'),b('Next','skip:1')],3),card('Recently played',tracks.map((n,i)=>b(n+' · '+['Playlist','Radio','Playlist','Mix','Playlist'][i]+'   ▷','track:'+i,'flat')).join(''))),card('Speakers',`<label>Volume · <b>${volume}%</b><input type="range" data-music="1" value="${volume}"></label>`+tiles(['Everywhere','Living room','Kitchen','Office'].map(n=>b(n,'speaker:'+n,n===speaker?'on':'')))+'<br>'+b('TV & sound'))],2)
const cleaning=()=>stack(`<div class="split"><h2>Clean by room</h2>${b('Presets & controls','Presets','on')}</div>`,grid(floors.map((a,i)=>card(i?'Downstairs':'Upstairs',stack(line(bots[i],i?'90%':'100%'),'<div class="plan">'+a.map((n,j)=>b(n,'room:'+i+':'+j,chosen[i].has(j)?'on':'').replace('<button',`<button style="grid-column:span ${(i?[3,3,3,3,3,3]:[4,2,2,2,2,2,2,2])[j]};${chosen[i].has(j)?'':'background:var(--'+['peach','green','blue','gold'][j%4]+')'}"`)).join('')+'</div>',tiles(['Vacuum','Mop','Both'].map(n=>b(n,'mode:'+n,n===mode?'on':'')),3),b('Clean '+(chosen[i].size?chosen[i].size+' selected rooms':'entire floor'),'clean:'+i,'primary'),tiles([b('Dock','dock:'+i),b('Controls','bot:'+i)])))) ,2))
const directory=a=>a.map(n=>b(n+'   ›','go:'+n,'flat')).join('')
const more=()=>grid([stack(card('Household',directory(['Calendar','Tasks','Cleaning','Laundry','Schedules']))),stack(card('Kitchen',directory(['Recipes','Timers'])),card('Entertainment',directory(['TV & sound','Music']))),stack(card('Outdoors & energy',directory(['Energy','Map','Weather','Garage'])),card('Entry & security',directory(['Security','Cameras','Alerts'])))])
const house=()=>grid([stack(band('Routines',3,'Home & away','green'),tiles(sceneBtns(scenes)),b('Lights')),card('Comfort', [['Sleep mode',sleep,'sleep'],['Attic fan',fan,'fan'],['Guest mode',guest,'guest']].map(([n,v,k])=>'<h3>'+n+'</h3>'+tiles([b('On',k+':1',v?'on':''),b('Off',k+':0',!v?'on':'')])+'<br>').join('')),card('Around the house',directory(['Tasks','Schedules','Cleaning','Laundry','Timers','Security']))])
const cameras=['Front door','Nursery','Sunroom']
const weather19=[[34,18,'Sunny',0,0],[37,22,'Partly cloudy',10,0],[31,17,'Snowy',65,4],[28,11,'Snowy',90,7],[30,12,'Snowy',60,3],[35,15,'Cloudy',10,0],[42,24,'Rain',50,0]]
const wxdate19=i=>date(day(i),{weekday:'short',month:'short',day:'numeric'})
const forecast=()=>stack(band('Weather',0,night?'Clear · 23°F':'Sunny · 32°F','blue'),grid([b('Next snowfall · '+wxdate19(2)+' – '+wxdate19(4)+' · 14″ total','snow19'),b('Next rain · '+wxdate19(6)+' · 0.12″','wx19:6')],2),card('7-day forecast',grid(weather19.map(([v,l,c,ch],i)=>b('<b>'+date(day(i),{weekday:'short'})+'</b><br>'+v+'° / '+l+'°<br>'+c+'<br>'+ch+'%','wx19:'+i)),shell.clientWidth<790?2:7)))
const views={Home:home,Calendar:calendar,Lights:lights,Energy:energy,Garage:garage,'TV & sound':tvView,Music:musicView,Cleaning:cleaning,House:house,More:more,Weather:forecast,
 'Tasks':()=>card('Todoist · '+(4-done.size)+' remaining',tasks.map((n,i)=>b((done.has(i)?'✓  ':'○  ')+n,'task:'+i,'flat')).join('')),
 'Map':()=>grid(['<div class="map">'+b('Alex','person:0').replace('<button','<button style="top:36%;left:23%"')+b('Sam','person:1').replace('<button','<button style="top:57%;left:63%"')+'</div>',card('Family map',line('Alex','At the library')+line('Sam','Home')+'<p>Illustrative map · Fictional positions</p>'+b('Family calendar','Calendar'))],2),
 Cameras:()=>grid(cameras.map((n,i)=>tile(n,[3,4,0][i],'Illustrated preview','blue','cam:'+i))),
 Laundry:()=>grid([band('Washer',6,'Cycle complete','blue'),card('Dryer',line('Power','Off')+line('Cycle','Idle'))],2),
 Schedules:schedules,
 Security:()=>card('Security',line('Alarm',alarm?'Armed':'Disarmed')+line('Front door','Closed')+line('Garage','Closed')+tiles([b(alarm?'Disarm':'Arm away','alarm'),b('Cameras')])),
 Bedside:()=>card('Bedside',tiles([b(sleep?'Wake up':'Sleep mode','sleep'),b('Nursery lamp','scene:Nursery lamp'),b('Music'),b('Lights')])),
 Timers:()=>card('Timers','<h2 id="timer">'+timerText()+'</h2>'+tiles([5,10,15,30].map(n=>b(n+' min','timer:'+n)).concat(b('Cancel','timer:0')))),
 Recipes:()=>grid(['Winter soup','Oat pancakes','Roasted carrots'].map((n,i)=>tile(n,4,'Mealie · Open recipe','peach','recipe:'+i))),
 Alerts:()=>card('Notifications',alert?line('Midnight EV · 95 miles',b('Dismiss','dismiss')):'No new notifications')}
const timerText=()=>{let n=Math.max(0,Math.ceil((timer-Date.now())/1000));return n?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'No active timer'}
function draw(){
 document.body.classList.toggle('dark',night)
 $('nav').innerHTML=pages.map((n,i)=>b(icon(i)+n,n,(pages.includes(page)?page:'More')===n?'on':'')).join('')
 main.dataset.page=page;main.innerHTML=(page==='Home'?'':`<aside>${b('‹ Home','Home')}<strong>${page}</strong><span class="push"></span>${b(night?'☀ Day':'☾ Night','theme')}</aside>`)+views[page]()
}
function pop(n,s){
 modal.innerHTML=`<div class="split"><h2 id="heading">${n}</h2>${b('Close','close')}</div>`+s
 if(!modal.open)modal.showModal()
}
function note(n){clearTimeout(toast);$('output').textContent=n;$('output').hidden=false;toast=setTimeout(()=>$('output').hidden=true,2300)}
function go(n){page=n;draw();window.scrollTo(0,0)}
function reset(){clearTimeout(idle);idle=setTimeout(()=>{modal.close();go('Home')},30000)}
function act(k){
 if(!k)return
 const [a,x,y]=k.split(':'),i=Number(x)
 modal.close();reset()
 if(views[k])return go(k)
 if(a==='go')return go(x)
 switch(a){
 case 'close':return
 case 'theme':night=!night;break
 case 'wx19':{const [hi,lo,sky,ch,snow]=weather19[i];return pop(wxdate19(i),line('Conditions',sky)+line('High / low',hi+'° / '+lo+'°')+line('Precipitation',ch+'%')+line('Snowfall',snow+'″')+line('Rain',i===6?'0.12″':'0″')+line('Wind',8+i+' mph')+line('Humidity',45+5*i+'%'))}
 case 'snow19':return pop('Next snowfall',[2,3,4].map(i=>line(wxdate19(i),weather19[i][4]+'″')).join('')+line('Total','14″'))
 case 'event':{const e=events[i];return pop(e.name,'<b>'+owners[e.owner]+'</b><p>'+date(e.start)+' · '+clock(e.start)+' – '+clock(new Date(+e.start+3600000))+'</p><h3>Location</h3><p>'+e.place+'</p><h3>Notes</h3><p>'+e.notes+'</p>'+line('Drive time','12 min')+line('Leave reminder',clock(new Date(+e.start-27*60000)))+b('This week','Calendar'))}
 case 'filter':hidden.has(i)?hidden.delete(i):hidden.add(i);break
 case 'prev':week=Math.max(-4,week-1);break
 case 'next':week=Math.min(4,week+1);break
 case 'today':week=0;sel=now.getDay();break
 case 'day':sel=i;break
 case 'scene':scene=x;if(x==='Leave'||x==='Return')alarm=x==='Leave'
 if(x==='Nursery lamp')levels[0]=levels[0]?0:10
 else levels.fill([0,60,70,10,100,75,30,10,5,0][scenes.indexOf(x)])
 if(x==='Bedtime')sleep=true;if(x==='Good morning')sleep=false;note(x+' · Sample routine run');break
 case 'level':levels[i]=+y;break
 case 'sleep':sleep=x==null?!sleep:!!i;break
 case 'fan':fan=!!i;break
 case 'guest':guest=!!i;break
 case 'alarm':alarm=!alarm;break
 case 'dismiss':alert=false;break
 case 'task':done.has(i)?done.delete(i):done.add(i);break
 case 'charge':charging=!charging;break
 case 'limit':if(!x)return pop('Charge limit',tiles([60,70,80,90,100].map(n=>b(n+'%','limit:'+n,limit===n?'on':''))));limit=i;note('Charge limit · '+i+'%');break
 case 'car':return pop(i?'Midnight EV':'Forest SUV',line('Range',i?'95 miles':'246 miles')+line('Battery',i?'43%':'82%')+line('Doors','Locked')+line('Location','Home'))
 case 'club':team18=i;break
 case 'guide':guide=i;break
 case 'show':{const [n,service,time]=listings[i][+y];selectedShow=n;app=service;tv=true;playing=/Live|Available/.test(time);if(!playing)selectedShow+=' · '+time;return go('TV & sound')}
 case 'app':selectedShow='';app=x;playing=tv=true;note(app+' · Sample playback');break
 case 'play':playing=tv?!playing:true;tv=true;break
 case 'power':tv=!tv;break
 case 'mute':vol=vol?0:20;break
 case 'vol':if(!x)return pop('Volume by count',tiles([10,15,20,25,30].map(n=>b(n,'vol:'+n))));vol=i;break
 case 'minus':vol=Math.max(0,vol-1);break
 case 'plus':vol=Math.min(100,vol+1);break
 case 'remote':note('Google TV · '+x);break
 case 'skip':song=(song+i)%5;music=true;break
 case 'music':music=!music;break
 case 'track':song=i;music=true;break
 case 'speaker':speaker=x;break
 case 'room':chosen[i].has(y)?chosen[i].delete(y):chosen[i].add(y);break
 case 'mode':mode=x;break
 case 'clean':bots[i]=mode;note(mode+' · '+(chosen[i].size||floors[i].length)+' rooms');break
 case 'dock':bots[i]='Docked';break
 case 'bot':return pop(i?'Downstairs':'Upstairs',line('Status',bots[i])+tiles([b('Choose rooms','Cleaning'),b('Return to dock','dock:'+i)]))
 case 'Presets':return pop('Presets & controls',tiles(actions(['Day Mop','Kitchen','Night Mop','Night Vacuum','Full Clean','Dock all'],'preset:')))
 case 'preset':bots[0]=x==='Dock all'?'Docked':x;if(x==='Dock all')bots[1]='Docked';note(x);break
 case 'cam':return pop(cameras[i],'<div style="max-width:320px;margin:auto">'+art([3,4,0][i])+'</div>'+'<p>Illustration · No live camera connection</p>')
 case 'person':return pop(i?'Sam':'Alex',line('Location',i?'Home':'Maple Library')+line('Updated','Just now'))
 case 'timer':timer=i?Date.now()+60000*i:0;break
 case 'recipe':return pop(['Winter soup','Oat pancakes','Roasted carrots'][i],'<p>'+['Simmer diced squash, carrots and stock until tender. Blend and season.','Mix oats, milk and egg. Cook in a buttered pan until golden on both sides.','Toss carrots with olive oil and thyme. Roast at 425°F for 25 minutes.'][i]+'</p>'+b('Set a timer','Timers'))
 case 'Solar forecast':return pop(k,line('Today','32 kWh')+line('Tomorrow','29 kWh')+line('Next day','31 kWh'))
 case 'History':return pop('Grid history',line('Today','2.8 kWh exported')+line('Yesterday','4.1 kWh imported')+line('This month','52 kWh imported')+'<p>Daily import minus daily export, measured since midnight.</p>')
 }
 draw()
}
shell.onclick=e=>act(e.target.closest('button')?.dataset.k)
shell.oninput=e=>{let t=e.target;if(t.type!=='range')return;reset();if(t.dataset.music)volume=+t.value;else levels[t.dataset.light]=+t.value;t.closest('section').querySelector('.split b:last-child,label b').textContent=t.value+'%'}
shell.onchange=e=>{if(e.target.type==='range')draw()}
$('#layout').onclick=e=>{e.target.textContent=shell.classList.toggle('phone')?'Tablet layout':'Phone layout';draw();reset()}
window.addEventListener('resize',draw)
for(const type of ['pointerdown','keydown','scroll'])window.addEventListener(type,reset,{passive:true})
setInterval(()=>{if($('#time'))$('#time').textContent=clock(new Date());if($('#timer'))$('#timer').textContent=timerText()},1000)
draw()
