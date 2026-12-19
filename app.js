
'use strict'
const $=s=>document.querySelector(s), main=$('main'), box=$('dialog')
const paths={
 Today:'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 14h8m-8 3h6',
 Drills:'M13 8h8V4H7a8 8 0 1 0 8 8l6-4M7 12a2 2 0 1 0 .01 0M4 5 2 3',
 Playbook:'M8 4H4v18h16V4h-4M9 2h6v4H9zM7 10l3 3m-3 0 3-3m4 6 3 3m0-3-3 3M7 18q8-1 9-9l-3 1m3-1 2 3',
 Progress:'M3 14h4v7H3zM10 8h4v13h-4zM17 3h4v18h-4z',
 gear:'M10 2h4l.7 2.7 2.4 1.4 2.6-.7 2 3.4-2 2v2.4l2 2-2 3.4-2.6-.7-2.4 1.4L14 22h-4l-.7-2.7-2.4-1.4-2.6.7-2-3.4 2-2v-2.4l-2-2 2-3.4 2.6.7 2.4-1.4ZM16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
 clock:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 6v6l4 2',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 play:'M6 3l15 9-15 9z',pause:'M6 4h3v16H6zm9 0h3v16h-3z',close:'M5 5l14 14M5 19 19 5',plus:'M12 3v18M3 12h18',check:'M4 12l5 5L20 6',next:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6-6-6 6 6 6',sound:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q7 7 0 14'
}
const icon=n=>`<svg aria-hidden="true" class="i" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="${['play','pause'].includes(n)?'currentColor':'none'}"><path d="${paths[n]}"/></svg>`
const btn=(a,t,c='secondary',extra='')=>`<button type="button" class="${c}" data-action="${a}" ${extra}>${t}</button>`
const logo=`<svg aria-hidden="true" viewBox="0 0 100 44" fill="currentColor"><path d="M0 20 59 13 13 9 79 4 53 21 4 31 49 27 58 35 18 41 74 40 77 15Z"/><g transform="rotate(-13 74 22)"><rect x="49" y="12" width="49" height="28" rx="13"/><ellipse cx="73" cy="15" rx="23" ry="11" stroke="white" stroke-width="2"/><path d="M57 16q6-10 26-7-16 0-20 8zM85 29l9-4v4l-9 4z" fill="white"/></g></svg>`
const esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
const pad=n=>String(n).padStart(2,'0'), day=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`
const clock=s=>`${pad(Math.floor(s/60))}:${pad(s%60)}`
const lengthText=s=>[s>=60?Math.floor(s/60)+' min':'',s%60?s%60+' sec':''].filter(Boolean).join(' ')||'0 min'
const key='puckClub.1', types=['SuperDeker','Dryland','Playbook','Team practice','Game','Skating','Stickhandling','Fitness','Other']
let db={entries:[],sounds:true,favourites:[]},storageOK=true
try{Object.assign(db,JSON.parse(localStorage.getItem(key)));localStorage.setItem(key,JSON.stringify(db))}catch{storageOK=false}
function persist(){try{localStorage.setItem(key,JSON.stringify(db));storageOK=true}catch{storageOK=false}}
let page='Today',category='All',filter='7',noticeId,interval,anim,activity,run,queued=false,awake,sound,videoAccess=false
function notice(t){$('#notice').textContent=t;clearTimeout(noticeId);noticeId=setTimeout(()=>$('#notice').textContent='',3700)}
function halt(){clearInterval(interval);cancelAnimationFrame(anim);if(window.speechSynthesis) speechSynthesis.cancel();awake?.release().catch(()=>{});awake=null}
function close(){if(run?.start)stopTimer();halt();box.close();box.innerHTML='';run=null;queued=false;render()}
function modal(title,body,wide=false){
 halt();box.className=wide?'wide':''
 box.innerHTML=`<div class="top"><h2 id="title">${title}</h2>${btn('close',icon('close'),'icon','aria-label="Close"')}</div>${body}`
 if(!box.open)box.showModal()
 box.scrollTop=0
}
box.oncancel=e=>{e.preventDefault();close()}
const logBtn=btn('log',icon('plus')+' Log activity','textbtn')
const playToday=()=>db.entries.filter(e=>e.date<day()&&e.type==='Playbook').length%plays.length
const lineup=()=>[['SuperDeker challenge','Puck control','puck','SuperDeker'],['Speed & balance','Dryland','cones','Dryland'],[plays[playToday()][0],'Playbook','board','Playbook']]
const done=i=>db.entries.some(e=>e.date===day()&&e.type===lineup()[i][3]&&(i!==2||e.title===lineup()[2][0]))
const next=()=>lineup().findIndex((_,i)=>!done(i))
function today(){
 const n=next()
 return `<div class="hero"><h1>Quick hands<br><em>Fast feet</em></h1><div class="meta">${icon('clock')} 15 min <i></i>${icon('layers')} 3 activities</div>${btn('start',icon('play')+(n===-1?'Practice again':[0,1,2].some(done)?'Continue practice':'Start practice'),'primary')}</div>
 <div class="today"><div class="section"><h2>Today’s lineup</h2>${logBtn}</div>
 ${lineup().map(([title,sub,img],i)=>btn('train:'+i,`<img src="${img}.webp" alt=""><span class="info"><strong>${title}</strong><span class="label" data-min="5 min">${sub}${done(i)?' · Done':''}</span></span><span class="duration">${icon('clock')} 5 min</span><span class="circle">${icon(done(i)?'check':'play')}</span>`,'row '+(done(i)?'done':''))).join('')}
 ${n===-1?'<div class="tip center"><b>Lineup complete!</b>Tell someone one move you want to try next game.</div>':''}</div>`
}
function render(){
 $('header').innerHTML=btn('nav:Today',logo+'<span>Puck <em>Club</em></span>','brand')+`<nav>${['Today','Drills','Playbook','Progress'].map(n=>btn('nav:'+n,icon(n)+n,page===n?'active':'',page===n?'aria-current="page"':'')).join('')}</nav>`+btn('settings',icon('gear'),'icon','aria-label="Settings"')
 main.innerHTML=(!storageOK?'<p class="tip">Storage unavailable. Leave this tab open and export your log before closing.</p>':'')+({Today:today,Drills:drills,Playbook:playbook,Progress:progress})[page]()
}
function train(i){
 activity=i
 if(i===2){openPlay(playToday());return}
 const isBoard=i===0, saved=db.pending?.i===i?db.pending:null
 modal(lineup()[i][0],`<p>${isBoard?'Five 45-second rounds, each with a 15-second break. Use Game 1 and start each round with the light. You can also just time your own practice.':'A five-minute movement game with a grown-up. On two non-consecutive days a week, try one round when you feel fresh. Skip it when tired or on a busy game day.'}</p>
 <div class="tip"><b>Before you start</b>Warm up with easy movement first. Wear grippy shoes. Clear the floor and have a grown-up nearby. ${isBoard?'Stay off the board and keep your stick low.':'Use only your body weight. Choose small, easy steps.'} Rest whenever you need to. Stop if anything hurts.</div>
 <div class="actions">${saved?btn('resume','Resume '+clock(saved.elapsed),'primary'):''}${btn('begin:guided',icon('play')+(saved?'New round':'Start 5 min'),saved?'secondary':'primary')}${isBoard?btn('begin:free','Stopwatch'):''}</div>
 <details><summary>See all the moves</summary>${(isBoard?hands:feet).map(([s,n,t])=>`<p><b>${s}s · ${n}</b><br>${t}</p>`).join('')}</details>
 ${db.pending&&!saved?'<small>Starting a timer will replace the other paused timer.</small>':''}`)
}
function chime(){
 if(!db.sounds)return
 try{sound??=new (window.AudioContext||window.webkitAudioContext)();sound.resume();const o=sound.createOscillator(),g=sound.createGain();o.frequency.value=690;g.gain.value=.12;g.gain.exponentialRampToValueAtTime(.0001,sound.currentTime+.42);o.connect(g).connect(sound.destination);o.start();o.stop(sound.currentTime+.45)}catch{}
}
const elapsed=()=>Math.min(run.max,Math.floor(run.offset+(run.start?(Date.now()-run.start)/1000:0)))
function checkpoint(){
 db.pending={i:activity,free:run.free,elapsed:elapsed()};persist()
}
function stopTimer(){
 if(!run?.start)return
 run.offset=elapsed();run.start=0;halt();checkpoint()
}
function begin(free=false,offset=0,paused=false){
 run={free,offset,start:paused?0:Date.now(),max:free?86400:300,steps:activity===0?hands:feet}
 modal(lineup()[activity][0],`<div class="timer center"><div class="label" id="round"></div><div class="time" id="time"></div><div class="track" ${free?'hidden':''}><div></div></div><div aria-live="polite" id="move"></div></div><div class="actions center" id="controls"></div><small class="center" id="elapsed"></small>`)
 if(!paused)startTick();else tick()
}
function startTick(){
 run.start=Date.now();run.last=undefined;chime();tick()
 if(!run.start)return
 interval=setInterval(tick,200)
 navigator.wakeLock?.request('screen').then(l=>{if(run?.start)awake=l;else l.release()}).catch(()=>{})
}
function tick(){
 let t=elapsed(),left=t,i=0,finished=t>=run.max
 if(run.last===t)return
 run.last=t
 if(!run.free)while(i<run.steps.length&&left>=run.steps[i][0])left-=run.steps[i++][0]
 const step=run.steps[i]
 if(finished)stopTimer()
 if(t%5===0||!t)checkpoint()
 $('#time').textContent=clock(finished?0:run.free?t:step[0]-left)
 $('.track div').style.width=t/3+'%'
 $('#elapsed').textContent=lengthText(t)+' elapsed · '+(run.free?'Stopwatch':'5 min including breaks')
 if(run.step!==i||run.playing!==run.start||finished||t===1){
 const changed=run.step!==i
 if(run.step!==undefined&&changed)chime()
 run.step=i;run.playing=run.start
 $('#round').textContent=finished?'Complete':!run.start?'Paused':run.free?'Stopwatch':activity===0?'Round '+(1+Math.floor(i/2))+' of 5':'Move '+(i+1)+' of '+run.steps.length
 let [title,cue]=finished?['Great practice!','Cool down with an easy walk and water. Save your time below.']:run.free?['Your own pace','Try a favourite drill. Take breaks when you need them.']:step.slice(1)
 if(changed&&activity===1&&db.sounds&&window.speechSynthesis&&run.start){
 const voice=new SpeechSynthesisUtterance(title+'. '+cue)
 voice.lang='en-CA';speechSynthesis.cancel();speechSynthesis.speak(voice)
 }
 $('#move').innerHTML=`<h3>${title}</h3><p>${cue}</p>`
 $('#controls').innerHTML=(!finished?btn('toggle',icon(run.start?'pause':'play')+(run.start?'Pause':'Resume'),'primary'):'')+btn('finish','Save time',finished?'primary':'secondary',t?'':'disabled')+btn('reset','Reset','secondary')
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run?.start){stopTimer();run.last=-1;tick()}else if(!document.hidden&&!box.open)render()})
window.addEventListener('pagehide',()=>{if(run?.start)stopTimer()})


const colours=['#e80053','#1450ba','#657381','#090f25']
function rink(coords,end){
 const dots=coords.map((x,j)=>j%2?'':`<g class="piece" transform="translate(${x} ${coords[j+1]})"><circle r="${j===6?8:17}" fill="${colours[j/2]}" stroke="white" stroke-width="2.5"/><text font-size="${j===0?12:18}" text-anchor="middle" font-weight="900" fill="white" y="5">${['YOU','T','X',''][j/2]}</text></g>`).join('')
 const path=end?[0,6].map(j=>{
 let x=coords[j],y=coords[j+1],dx=end[j]-x,dy=end[j+1]-y,d=Math.hypot(dx,dy)
 if(d<35)return ''
 return `<g transform="translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})" stroke="${colours[j/2]}" stroke-width="4"><path d="M0 0H${d-7}" stroke-dasharray="${j?'8 7':'none'}"/><path d="M${d-16} -8l12 8-12 8" fill="none"/></g>`
 }).join(''):''
 return `<svg class="rink" viewBox="0 0 600 292" role="img" aria-label="Hockey rink. You are pink. Your teammate is blue. Your opponent is grey. The black dot is the puck.">
 <rect x="6" y="6" width="588" height="280" rx="75" fill="#fff" stroke="#a4bcd1" stroke-width="4"/>
 <g stroke="#edabb4" stroke-width="2" fill="none"><path d="M300 7V285" stroke-width="5"/><circle cx="300" cy="146" r="48" stroke="#a1c8e7"/>
 ${[0,1].map(side=>`<g transform="${side?'translate(600 0) scale(-1 1)':''}"><path d="M47 15V277"/><path d="M47 121a25 25 0 0 1 0 50Z" fill="#cbebff"/><path d="M47 125h-13q-14 20 0 42h13z" stroke="#e96069" stroke-width="4"/><path d="M226 7V285" stroke="#78acdf" stroke-width="6"/>${[80,212].map(y=>`<circle cx="126" cy="${y}" r="43"/><circle cx="126" cy="${y}" r="5" fill="#edabb4"/><circle cx="245" cy="${y}" r="4" fill="#edabb4"/>`).join('')}</g>`).join('')}</g>${path}${dots}</svg>`
}
let which=0,frame=0
function playbook(){
 return `<div class="section"><h2>Playbook</h2>${logBtn}</div><p>Follow the pink player. Watch the puck, then decide what you’d do.</p><br><div class="grid">${plays.map(([name,tag,tip,steps],i)=>btn('play:'+i,`${rink(steps[0].slice(0,8),steps[1])}<span class="label">${tag} · ${steps.length} steps</span><strong>${name}</strong><span class="sub">${tip}</span>`,'tile')).join('')}</div>`
}
function openPlay(i){
 which=i;activity=2
 modal(plays[i][0],`<div id="ice"></div><div class="legend">${['You','Teammate','Opponent','Puck'].map((k,j)=>`<span style="--c:${colours[j]}">${k}</span>`).join('')}</div><div id="steps"></div><div class="tip"><b>Game tip</b>${plays[i][2]}</div><div id="question"></div><div class="actions">${btn('playlog','Log playbook time','textbtn')}</div>`,true)
 showFrame(0)
}
function showFrame(i,auto=false){
 cancelAnimationFrame(anim);frame=i
 const [,,,steps,q,answers]=plays[which],s=steps[i],end=steps[i+1]
 $('#ice').innerHTML=rink(s.slice(0,8),end)
 $('#steps').innerHTML=`<div class="actions center">${btn('step:'+(i-1),icon('back'),'secondary',`aria-label="Previous step" ${i?'':'disabled'}`)}${auto?btn('step:'+i,icon('pause')+' Pause','primary'):btn('animate',icon('play')+(end?'Watch':'Replay'),'primary')}${btn('step:'+(i+1),icon('next'),'secondary',`aria-label="Next step" ${end?'':'disabled'}`)}${window.speechSynthesis?btn('read',icon('sound'),'icon','aria-label="Read step aloud"'):''}</div>
 <div class="cue" aria-live="polite"><span class="label">Step ${i+1} of ${steps.length}</span><h3>${s[8]}</h3><p>${s[9]}</p></div>`
 $('#question').innerHTML=end?'':`<div class="quiz panel"><b>${q}</b>${answers.map((a,j)=>btn('answer:'+j,a)).join('')}<p role="status" id="feedback"></p></div>`
 if(auto&&end){
 const start=performance.now(),pieces=$('#ice').querySelectorAll('.piece')
 function move(now){
 const p=Math.min(1,Math.max(0,(now-start-1700)/1600))
 const t=matchMedia('(prefers-reduced-motion: reduce)').matches?Math.floor(p):p*p*(3-2*p)
 const at=j=>s[j]+(end[j]-s[j])*t
 pieces.forEach((el,j)=>el.setAttribute('transform',`translate(${at(j*2)} ${at(j*2+1)})`))
 if(p===1)showFrame(i+1,i+2<steps.length);else anim=requestAnimationFrame(move)
 }
 anim=requestAnimationFrame(move)
 }
}
const youtube=id=>!/^\d+$/.test(id)
const available=id=>id!=='177725262'&&(!youtube(id)||db.yt)
function drills(){
 const cats=['All','Watch now','Favourites',...new Set(clips.map(c=>c[2]))]
 return `<div class="section"><h2>Drill library</h2>${logBtn}</div>
 <p>Pick a skill. Try the short activity or watch a coach with a grown-up.</p>
 <div class="chips">${cats.map(c=>btn('cat:'+c,c,'chip '+(c===category?'active':''))).join('')}</div>
 ${category==='Dryland'||category==='SuperDeker'?`<div class="actions">${btn('train:'+(category==='Dryland'?1:0),icon('play')+' Start guided routine','primary')}</div><br>`:''}
 <div class="grid">${clips.map(([coach,id,cat,title,cue],i)=>category==='All'||category==='Watch now'&&available(id)||category===cat||category==='Favourites'&&db.favourites.includes(id)?btn('clip:'+i,`<span class="label">${cat}${db.favourites.includes(id)?' ★':''}</span><strong>${title}</strong><span class="sub">${cue}</span><span class="watch">${icon('play')}${coach}${available(id)?' · Video':i<5?' · Puck demo':id==='177725262'?' · Playbook':' · Parent guide'}</span>`,'tile'):'').join('')||'<p>Tap the star inside a drill to save it here.</p>'}</div>`
}
function puckDemo(i){
 const path=[
 'M60 108L150 57 262 119 347 51 262 119 150 57 60 108',
 'M65 119L158 18 272 118 382 18 272 118 158 18 65 119',
 'M156 88Q210 108 264 88Q210 108 156 88',
 'M80 93Q210 50 340 93Q210 50 80 93',
 'M210 90C93 -42 18 211 210 90C402 -31 327 222 210 90'
 ][i]
 const dots=i===0?[[60,108],[150,57],[262,119],[347,51]]:i===4?[[132,86],[288,86]]:[]
 const desc=['Trace the lights slowly. Stop the puck before changing direction.','Aim at the band. Follow the bounce and soften the catch.','Start with small touches in the middle.','Move a soft ball a little wider each time.','Trace a figure eight around two rolled socks.'][i]
 return `<svg id="puckDemo" viewBox="0 0 420 172" role="img" aria-label="${desc}" class="rink">
 <rect x="12" y="14" width="396" height="144" rx="10" fill="white" stroke="#3387b6" stroke-width="5"/>
 ${i===1?'<path d="M27 15H393" stroke="#ee0051" stroke-width="9"/>':''}
 ${dots.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="${i===0?'#fc3776':'#ffa52a'}"/>`).join('')}
 <path d="${path}" stroke="#1892c7" stroke-width="4" stroke-dasharray="6 6" fill="none"/>
 <circle r="11" fill="#091432" stroke="#fff" stroke-width="2"><animateMotion dur="${[8,6,2,3,6][i]}s" repeatCount="indefinite" path="${path}"/></circle>
 </svg><p>${desc}</p><div class="actions">${btn('demo','Pause demo')}</div>`
}
let selectedClip
function clip(i){
 selectedClip=i
 const [coach,id,cat,title,cue,tryIt]=clips[i],fav=db.favourites.includes(id),yt=youtube(id)
 const info=id==='177725262'?btn('play:3',icon('play')+' Watch Break out wide','primary'):yt&&!db.yt?'<p>This coach’s YouTube lesson is in the parent guide. You can do the drill here without a video.</p>':`<p>Watch with a grown-up. ${yt?'YouTube':'Vimeo'} may show other content and links.</p>${btn('video',icon('play')+' Watch together','primary')}`
 modal(title,`<span class="label">${cat} · ${coach}</span><h3 style="margin:12px 0">${cue}</h3><div id="player" class="panel">${i<5?puckDemo(i):""}${i<5&&!db.yt?"":info}</div><div class="tip"><b>Try it</b>${tryIt}</div>
 <small>Practise with a grown-up in a clear space. Use full gear and a coach on ice. Shoot only at a safe rink target. Stop if anything hurts.</small>
 <div class="actions">${btn('favourite',fav?'★ Saved':'☆ Save favourite')}${btn('cliplog','Log activity')}${['Dryland','SuperDeker'].includes(cat)?btn('train:'+(cat==='Dryland'?1:0),'Guided routine'):''}</div>`,true)
 if(i<5&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){$('#puckDemo').pauseAnimations();$('[data-action=demo]').textContent='Play demo'}
}
function watch(){
 const [coach,id,,title]=clips[selectedClip]
 if(!available(id))return
 const player=$('#player')
 if(!videoAccess){gate(player,`A grown-up can load the ${youtube(id)?'YouTube':'Vimeo'} player for this visit. The provider receives connection data and may show links or ads.`,'allow');return}
 const src=youtube(id)?`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`:`https://player.vimeo.com/video/${id}?dnt=1&title=0&byline=0&portrait=0`
 player.innerHTML=`<iframe src="${src}" title="${coach} · ${title}" referrerpolicy="strict-origin-when-cross-origin" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe><small>If the player is unavailable, use the drill below. ${btn('hidevideo','Close video','secondary')}</small>`
}
let answer
function gate(target,purpose,action){
 const a=11+Math.floor(Math.random()*8),b=5+Math.floor(Math.random()*5)
 answer=a*b
 target.innerHTML=`<p>${purpose}</p><label>Grown-ups, what is ${a} × ${b}?<input id="gate" type="number" inputmode="numeric" autocomplete="off"></label><div class="actions">${btn(action,'Continue','primary')}</div><small id="error" role="alert"></small>`
}
function checkGate(){if(+$('#gate').value===answer)return true;$('#error').textContent='Try again with a grown-up.';return false}
function settings(){
 modal('Settings',`<p>Saved in this browser on this device. Your log does not sync to GitHub. Clearing site data can remove it.</p><div class="actions">${btn('sound','Chime & dryland voice · '+(db.sounds?'On':'Off'))}${btn('download','Back up log')}${btn('import','Restore log')}</div>
 <details><summary>Practice plan for grown-ups</summary><p>Pick two days with a rest day between, like Tuesday and Saturday. Warm up together with 10 minutes of easy active play. Do the five-minute SuperDeker and dryland blocks as energy allows. Take water breaks and cool down with easy walking. Watch a play together and let your player explain it back.</p><p>On busy hockey days, just pick a play or rest. After two comfortable weeks, change the order of the footwork or let your player lead the mirror game. Keep effort light and movements controlled. No weights, max attempts or racing through reps.</p><p>Stay close, model each move and stop for pain or dizziness. Ask a qualified coach for help with technique.</p></details>
 <div class="panel"><h3>Parent guide</h3><p>Video access, coach links and training sources.</p>${btn('parent','Open parent guide')}${videoAccess?btn('lock','End video access'):''}</div><div id="extra"></div>`)
}
function guide(){
 modal('Parent guide',`<p>Preview each lesson before sharing it. The grown-up question is a reminder, not a security lock. Third-party players can include ads, other videos and links. No player loads until requested. Close the tab or end video access in Settings when finished.</p>
 <details><summary>YouTube setup</summary><p>YouTube requires the site owner to <a href="https://support.google.com/policies/answer/9664901" target="_blank" rel="noopener noreferrer">designate this site as child-directed</a>, even for privacy-enhanced embeds. Verify the full site URL with Google Search Console and apply the tag for this site before enabling playback. Leave this off if unsure.</p>
 ${btn('youtube',db.yt?'Disable YouTube embeds':'I’ve tagged this site · Enable embeds')}</details>
 <details><summary>Coach links · adults only</summary><p>These links open the original video sites. Preview them away from the child’s screen.</p>${clips.map(([coach,id,cat,title])=>`<p>${cat} · <a target="_blank" rel="noopener noreferrer" href="${youtube(id)?'https://www.youtube.com/watch?v=':'https://vimeo.com/'}${id}">${title} — ${coach}</a></p>`).join('')}</details>
 <details><summary>Training references</summary><p><a target="_blank" rel="noopener noreferrer" href="https://www.hockeycanada.ca/en-ca/hockey-programs/players/essentials/age-divisions/under-11">Hockey Canada · U11 development</a></p><p><a target="_blank" rel="noopener noreferrer" href="https://www.healthychildren.org/English/healthy-living/sports/Pages/Strength-Training.aspx">American Academy of Pediatrics · strength training</a></p><p>The short activities and diagrams are original practice suggestions. Follow your coach’s team rules.</p></details>`)
}


const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2)
function log(entry={},timed=false){
 const {type='SuperDeker',title='',date=day(),seconds=0,score='',note='',id}=entry
 const original=!!id
 modal(original?'Edit activity':'Log activity',`<form id="record"><label>Activity<select name="type">${types.map(t=>`<option ${t===type?'selected':''}>${t}</option>`).join('')}</select></label>
 <label>What did you do?<input name="title" value="${esc(title)}" placeholder="Optional, e.g. bike ride" maxlength="70"></label>
 <div class="fieldpair"><label>Minutes<input name="mins" type="number" min="0" max="1440" inputmode="numeric" placeholder="0" value="${seconds?Math.floor(seconds/60):''}"></label><label>Seconds<input name="secs" type="number" min="0" max="59" inputmode="numeric" placeholder="0" value="${seconds?seconds%60:''}"></label></div>
 <label id="score" ${type!=='SuperDeker'?'hidden':''}>Best round score (optional)<input name="points" type="number" min="0" max="9999" inputmode="numeric" value="${esc(score)}"></label>
 <label>Date<input name="date" required type="date" max="${day()}" value="${esc(date)}"></label>
 <label>One thing I learned (optional)<input maxlength="130" name="note" value="${esc(note)}"></label>
 <small role="alert" id="error"></small><div class="actions"><button class="primary">Save activity</button>${original?btn('delete:'+id,'Delete'):''}</div></form>`)
 const form=$('#record')
 form.elements.type.onchange=()=>{$('#score').hidden=form.elements.type.value!=='SuperDeker';form.elements.points.disabled=$('#score').hidden}
 form.elements.type.onchange()
 form.onsubmit=e=>{
 e.preventDefault()
 const v=Object.fromEntries(new FormData(form)),s=Number(v.mins)*60+Number(v.secs)
 if(!(s>=1&&s<=86400)){$('#error').textContent='Add the time you spent, even if it was just a few seconds.';return}
 const item={id:id||uid(),type:v.type,title:v.title.trim()||v.type,seconds:s,date:v.date,score:v.points||'',note:v.note.trim()}
 if(original)db.entries=db.entries.map(e=>e.id===id?item:e)
 else db.entries.unshift(item)
 if(timed)delete db.pending
 persist()
 const go=queued&&!original&&item.date===day()&&next()>=0
 if(go){
 const n=next()
 modal('Nice work!',`<p>${esc(item.title)} · ${lengthText(s)} saved.</p><div class="tip"><b>Up next</b>${lineup()[n][0]}</div><div class="actions">${btn('train:'+n,'Next activity '+icon('next'),'primary')}${btn('close','Finish for now')}</div>`)
 }else{close();notice(storageOK?'Activity saved · '+lengthText(s):'Saved for this tab only')}
 }
}
const sum=list=>list.reduce((s,e)=>s+e.seconds,0)
function progress(){
 const days=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-6+i);return {name:d.toLocaleDateString('en-CA',{weekday:'short'}),seconds:sum(db.entries.filter(e=>e.date===day(d)))}})
 const max=Math.max(60,...days.map(d=>d.seconds))
 const cutoff=new Date();cutoff.setDate(cutoff.getDate()-Number(filter)+1)
 const list=db.entries.filter(e=>filter==='all'||e.date>=day(cutoff)).sort((a,b)=>b.date.localeCompare(a.date))
 const sd=list.filter(e=>e.type==='SuperDeker'),scores=sd.filter(e=>e.score!=='').map(e=>Number(e.score))
 return `<div class="section"><h2>My progress</h2>${logBtn}</div><div class="chips">${[['7','Last 7 days'],['30','Last 30 days'],['all','All time']].map(([k,label])=>btn('filter:'+k,label,'chip '+(filter===k?'active':''))).join('')}</div>
 <div class="stats">${[[lengthText(sum(sd)),'SuperDeker'],[scores.length?Math.max(...scores):'–','Best round'],[lengthText(sum(list.filter(e=>['Dryland','Fitness'].includes(e.type)))),'Dryland & fitness'],[lengthText(sum(list)),'All activities']].map(([v,l])=>`<div><b>${v}</b>${l}</div>`).join('')}</div>
 <div class="panel"><h3>Last 7 days · all activities</h3><div class="chart">${days.map(d=>`<span>${d.seconds?d.seconds<60?d.seconds+'s':Math.round(d.seconds/60)+'m':'–'}<i style="height:${105*d.seconds/max}px;${d.seconds?'':'background:#dbe2eb'}"></i>${d.name}</span>`).join('')}</div></div>
 <div class="section"><h3>Activity log · ${list.length}</h3>${btn('download','Back up log')}</div>
 ${list.map(e=>`<div class="entry"><div><b>${esc(e.title)}</b><small>${esc(e.date)} · ${esc(e.type)}${e.score!==''?' · Score '+esc(e.score):''}</small>${e.note?`<p>${esc(e.note)}</p>`:''}</div><b style="margin-left:auto">${lengthText(e.seconds)}</b>${btn('edit:'+e.id,'Edit')}</div>`).join('')||'<p class="panel">Nothing logged in this period. Try a drill or add an activity you’ve already done.</p>'}
 <small>Only saved in this browser. Use a backup to move your log to a new device.</small>`
}
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({puckClub:1,entries:db.entries},null,2)],{type:'application/json'}))
 a.download='Puck-Club-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
function restore(){
 $('#extra').innerHTML='<label>Choose a Puck Club backup<input type="file" accept=".json,application/json"></label><small>Only new activities will be added. Existing entries stay as they are.</small><p id="result" role="alert"></p>'
 $('#extra input').onchange=async e=>{
 try{
 const file=e.target.files[0]
 if(!file)return
 if(file.size>5000000)throw Error()
 const data=JSON.parse(await file.text())
 if(data.puckClub!==1||!Array.isArray(data.entries))throw Error()
 const ids=new Set(db.entries.map(e=>e.id)),add=[]
 for(const v of data.entries){
 const {id,type,title,note,score,date,seconds}=v
 if(![id,title,note,score,date].every(x=>typeof x==='string')||!/^[a-z0-9]{1,40}$/.test(id)||!types.includes(type)||!Number.isInteger(seconds)||seconds<1||seconds>86400||title.length>70||note.length>130||!/^\d{0,4}$/.test(score)||!/^\d{4}-\d\d-\d\d$/.test(date)||day(new Date(date+'T12:00:00'))!==date||date>day())throw Error()
 if(!ids.has(id)){ids.add(id);add.push({id,type,title,note,score,date,seconds})}
 }
 db.entries.push(...add);persist();close();notice(add.length+' activities added')
 }catch{$('#result').textContent='Choose an unedited Puck Club backup under 5 MB.'}
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-action]');if(!el)return
 const [action,value]=el.dataset.action.split(':'),i=Number(value)
 const handlers={
 nav(){page=value;render();scrollTo(0,0)},
 close,settings,download,import:restore,
 sound(){db.sounds=!db.sounds;persist();chime();settings()},
 parent(){gate($('#extra'),'Open video and coaching resources for adults.','guide');box.scrollTop=box.scrollHeight},
 guide(){if(checkGate())guide()},
 youtube(){db.yt=!db.yt;persist();guide();$('dialog details').open=true},
 lock(){videoAccess=false;settings()},
 start(){queued=true;train(next()<0?0:next())},train(){train(i)},
 begin(){delete db.pending;begin(value==='free')},
 resume(){begin(db.pending.free,db.pending.elapsed)},
 toggle(){if(run.start){stopTimer();run.last=-1;tick()}else startTick()},
 reset(){stopTimer();const saved=db.pending;modal('Reset timer?',`<p>Discard ${lengthText(saved.elapsed)} of unsaved time?</p><div class="actions">${btn('confirmreset','Reset timer','primary')}${btn('keep','Keep time')}</div>`)},
 keep(){begin(db.pending.free,db.pending.elapsed,true)},
 confirmreset(){delete db.pending;persist();run=null;train(activity)},
 finish(){stopTimer();const seconds=elapsed();run=null;log({title:activity===0&&db.pending.free?'SuperDeker stopwatch':lineup()[activity][0],type:lineup()[activity][3],seconds},true)},
 log(){log()},edit(){log(db.entries.find(e=>e.id===value))},
 delete(){modal('Delete activity?',`<p>This removes one entry from this device.</p><div class="actions">${btn('remove:'+value,'Delete entry','primary')}${btn('edit:'+value,'Cancel')}</div>`)},
 remove(){db.entries=db.entries.filter(e=>e.id!==value);persist();close();notice('Entry removed')},
 filter(){filter=value;render()},
 play(){openPlay(i)},step(){showFrame(i)},animate(){showFrame(plays[which][3][frame+1]?frame:0,true)},
 read(){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(plays[which][3][frame].slice(8).join('. ')))},
 answer(){const p=plays[which];$('#feedback').textContent=i===p[6]?'You got it! '+p[2]:'Have another look. '+p[2];$('#feedback').className='tip';$('#feedback').scrollIntoView({block:'nearest'})},
 playlog(){log({type:'Playbook',title:plays[which][0]})},
 cat(){category=value;render()},clip(){clip(i)},video:watch,allow(){if(checkGate()){videoAccess=true;watch()}},
 hidevideo(){clip(selectedClip)},
 demo(){
 const demo=$('#puckDemo')
 if(demo.animationsPaused()){demo.unpauseAnimations();el.textContent='Pause demo'}
 else{demo.pauseAnimations();el.textContent='Play demo'}
 },
 favourite(){const id=clips[selectedClip][1];db.favourites=db.favourites.includes(id)?db.favourites.filter(s=>s!==id):[...db.favourites,id];persist();clip(selectedClip)},
 cliplog(){const [,,cat,title]=clips[selectedClip];log({type:({'Game sense':'Playbook','Puck control':'Stickhandling'})[cat]|| (types.includes(cat)?cat:'Other'),title})}
 }
 handlers[action]?.()
})
render()
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./worker.js').catch(()=>{})

