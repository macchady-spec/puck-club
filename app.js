
'use strict'
const $=s=>document.querySelector(s), main=$('main'), box=$('dialog')
const paths={
 Shots:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 12h.1',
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
const key=window.Academy?.key||'puckClub.1', types=['SuperDeker','Dryland','Playbook','Team practice','Game','Skating','Stickhandling','Fitness','Shooting','Street hockey','Shooting pad','Other']
let db={entries:[],sounds:true,favourites:[]},storageOK=true
try{Object.assign(db,JSON.parse(localStorage.getItem(key)));localStorage.setItem(key,JSON.stringify(db))}catch{storageOK=false}
function persist(){try{window.Academy?.snapshot();localStorage.setItem(key,JSON.stringify(db));storageOK=true}catch{storageOK=false}}
let page='Today',category='All',filter='7',noticeId,interval,anim,activity,run,queued=false,awake,sound,videoAccess=false
function notice(t){$('#notice').textContent=t;clearTimeout(noticeId);noticeId=setTimeout(()=>$('#notice').textContent='',3700)}
function halt(){window.Academy?.stop();releaseVideo();clearInterval(interval);cancelAnimationFrame(anim);if(window.speechSynthesis) speechSynthesis.cancel();awake?.release().catch(()=>{});awake=null}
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
const done=i=>db.entries.some(e=>e.date===day()&&e.type===lineup()[i][3]&&(i!==2||e.title===lineup()[2][0]||e.title.startsWith('Game quiz ·')))
const next=()=>lineup().findIndex((_,i)=>!done(i))
// One outcome per shot. A dash marks an older shot or a quick count with no location.
const netNames=['High left','High middle','High right','Left window','Middle window','Right window','Low left','Low middle','Low right']
const zoneResult=z=>'llltttggg'[Number(z)]
const shotRounds=entries=>entries.filter(e=>e.shots).sort((a,b)=>b.date.localeCompare(a.date))
function focusFor(rounds){
 const s=rounds.slice(0,6).map(r=>[...r.shots.slice(-6)].reverse().join('')).join('').slice(0,6)
 const {total,lift,hits}=shotCounts(s)
 if(total<3)return ['First lift','Sweep through the puck. Let the blade open a tiny bit near the end.',2]
 if(lift*2<total)return ['Smooth sweep','Shift towards your front foot as the puck moves forward. Keep your finish low.',1]
 if(hits*2<total)return ['Find the stripe','You’ve got lift. Look at the stripe first and finish pointing towards it.',3]
 return ['Pick a side','Choose the left or right end of the stripe. Say your side before each gentle shot.',5]
}
function puckLine(s){
 return `<div class="puckLine" aria-label="Recent results">${[...s.slice(-6)].map(k=>`<span class="dot-${k}" title="${resultNames[k]}" aria-label="${resultNames[k]}">${k==='t'?'★':k==='l'?'↗':'–'}</span>`).join('')}</div>`
}
function launchPad(){
 const list=shotRounds(db.entries),[name,cue]=focusFor(list),s=shotString()
 const logged=list.filter(e=>e.date===day()).map(e=>e.shots).join('')
 const shots=shotCounts(logged)
 return `<div class="launch">
 <section class="mission">
 <div class="bannerText"><span class="eyebrow">${icon('Shots')} ${s?'Open round':'Three-puck challenge'}</span>
 <h2>${s?'Finish your round':name}</h2>
 <p>${s?s.length+' counted · '+shotCounts(s).lift+' lifted. You can save whenever you’re ready.':cue}</p>
 ${btn('challenge',icon('play')+(s?'Resume shots':'Try 3 shots'),'primary')}</div>
 <div class="miniGoal">${netView('',false,true)}<span>${shots.total?shots.hits+' in the window today':'Aim just above the pad'}</span></div>
 </section>
 ${btn('quizStart',`<span class="eyebrow">${icon('Playbook')} Game sense</span><strong>What’s the play?</strong><span>Make 3 choices on the rink.</span><span class="quizIce">${rink(plays[playToday()][3][0].slice(0,8))}</span><span class="goQuiz">Play now ${icon('next')}</span>`,'playCall')}</div>`
}
function netView(zones,active=false,sample=false){
 const n=Array(9).fill(0)
 for(const z of zones)if(/[0-8]/.test(z))n[Number(z)]++
 const total=n.reduce((a,b)=>a+b,0)
 return `<div class="goalArt${sample?' mini':''}" ${sample?'aria-hidden="true"':'role="group" aria-label="Shot locations as seen by the shooter"'}>
 <div class="netGrid">${netNames.map((label,i)=>{
 const content=`<span>${sample?(i===4?'★':''):n[i]|| (active?'＋':'·')}</span>`
 const attr=`aria-label="${label}, ${n[i]} shot${n[i]===1?'':'s'}"`
 const c='sq '+(n[i]?'filled ':'')+(i>=6?'pads':i>=3?'stripe':'sky')
 return active?btn('zone:'+i,content,c,attr):`<div class="${c}" ${attr}>${content}</div>`
 }).join('')}</div></div>${sample?'':`<div class="keyMap"><span>High</span><span>Window</span><span>Pad</span><b>${total} mapped</b></div>`}`
}
function zonesOf(r){return r?.zones||'-'.repeat(r?.shots?.length||r?.sequence?.length||0)}
function shotEntry(seconds){
 const draft=db.draftShots
 return {id:uid(),date:draft.date,type:'Shooting',shots:draft.sequence,zones:zonesOf(draft),seconds,title:'Pad-height practice',note:'',score:''}
}
function saveTap(k,z='-'){
 const s=shotString(),zs=zonesOf(db.draftShots)
 if(s&&db.draftShots.date!==day()&&k)return false
 const sequence=k?s+k:s.slice(0,-1)
 if(sequence)db.draftShots={date:db.draftShots?.date||day(),sequence,zones:k?zs+z:zs.slice(0,-1)}
 else delete db.draftShots
 persist()
 return true
}
function challenge(){
 if(shotString()&&db.draftShots.date!==day()){finishShots();return}
 const [name,cue,step]=focusFor(shotRounds(db.entries))
 modal(name,`<div class="shotBrief"><span class="eyebrow">Three-puck challenge</span><p>${cue}</p></div>
 <div class="tip"><b>Set up together</b>Warm up first. Use a soft puck, shooting pad, empty net and backstop in a clear, closed space. Wear your helmet with cage and gloves. Mark a stripe just above an imaginary goalie pad. Keep the stick low.</div>
 <p style="margin:12px 0">A grown-up stands safely out of the way and taps the net after each shot. Rest after three or stop sooner.</p>
 <div class="actions">${btn('mapStart',icon('play')+' Open shot map','primary')}${btn('stage:'+step,'Show the drill')}</div>`)
}
function mapStart(){
 if(shotString()&&db.draftShots.date!==day()){finishShots();return}
 modal('Shot map','<div id="zoneBoard"></div>')
 mapDraw()
}
function mapDraw(){
 const s=shotString(),n=s.length,complete=n>=3&&n%3===0,zones=zonesOf(db.draftShots),stats=shotCounts(s)
 $('#zoneBoard').innerHTML=`<div class="mapTop"><b aria-live="polite">${n} shot${n===1?'':'s'} · ${stats.lift} lifted · ${stats.hits} in window</b>${btn('mapUndo','Undo','textbtn',n?'':'disabled')}</div>
 <p class="mapCue">${complete?'Take a break. Save your round when ready.':'Tap where it went in. Pink is the target.'}</p>
 ${netView(zones,true)}
 <div class="miss">${btn('outside:g','Missed, low')}${btn('outside:l','Missed, lifted')}</div>
 <div class="mapTop">${n?puckLine(s):'<small>One tap per shot</small>'}${btn('finishshots','Save round','primary',n?'':'disabled')}</div>
 <small role="status">${!storageOK?'Keep this tab open. Storage unavailable.':n?'Last shot · '+(netNames[zones.at(-1)]||resultNames[s.at(-1)])+(zones.includes('-')?' · '+(n-zones.replaceAll('-','').length)+' unmapped':''):'Hold the phone safely away from the net.'}</small>`
}
function markZone(k,z){
 const active=document.activeElement?.dataset?.action
 if(!saveTap(k,z)){finishShots();return}
 if(k==='t')chime()
 mapDraw()
 if(active)$('#zoneBoard button[data-action="'+active+'"]')?.focus?.({preventScroll:true})
}
function recap(round){
 const {lift,hits,total}=shotCounts(round.shots)
 const [title,cue,step]=focusFor(shotRounds(db.entries))
 modal(storageOK?'Round saved':'Saved for this visit',`<div class="roundResult"><span class="eyebrow">${total} shot${total===1?'':'s'} · ${lift} lifted</span>
 <h2>${hits?hits+' in the window!':lift?'You got lift!':'Practice counts!'}</h2>${puckLine(round.shots)}</div>
 <div class="tip"><b>Next time · ${title}</b>${cue}</div><p style="margin-top:12px">Take a break. Which shot felt smoothest?</p>
 <div class="actions">${btn('report','My progress','primary')}${btn('stage:'+step,'See the drill')}${btn('close','Done')}</div>`)
}
function historyPanel(entries){
 const rounds=shotRounds(entries)
 if(!rounds.length)return ''
 const zones=rounds.map(zonesOf).join(''),count=zones.replaceAll('-','').length
 const [title,cue]=focusFor(shotRounds(db.entries))
 return `<section class="panel"><div class="history">
 <div><h3>Where they went</h3>${netView(zones)}<small>${count?'Only taps on the net have a location.':'Tap the net in Shot map to add locations.'} ${zones.length===count?'':(zones.length-count)+(zones.length-count===1?' shot':' shots')+' without a location.'}</small></div>
 <div><h3>Recent rounds</h3><small>Newest first · lift includes window hits</small>
 ${rounds.slice(0,5).map(r=>{
 const {total,lift,hits}=shotCounts(r.shots)
 return `<div class="roundRow"><span>${r.date.slice(5).replace('-','/')}</span><div><div class="roundBar"><i style="width:${100*lift/total}%"></i><b style="width:${100*hits/total}%"></b></div>${lift}/${total} lifted · ${hits} in window</div></div>`
 }).join('')}
 <div class="tip"><b>Next practice · ${title}</b>${cue}<small>Based on up to six recent shots across all dates.</small></div></div></div></section>`
}
const patchData=[
 ['First shift','Log an activity','play',e=>e.length>0],
 ['Quick hands','Log SuperDeker time','Drills',e=>e.some(x=>x.type==='SuperDeker')],
 ['Airborne','Lift one puck','next',e=>e.some(x=>/[lt]/.test(x.shots||''))],
 ['On target','Hit the stripe','Shots',e=>e.some(x=>x.shots?.includes('t'))],
 ['Game reader','Log a play or finish a quiz','Playbook',e=>e.some(x=>x.type==='Playbook')],
 ['All-rounder','Log three activity types','layers',e=>new Set(e.map(x=>x.type)).size>=3]
]
function patches(){
 const earned=patchData.map(p=>p[3](db.entries))
 return `<section class="patchBox"><div class="section"><h3>My patches</h3><span>${earned.filter(Boolean).length} of ${earned.length} · All time</span></div>
 <div class="patches">${patchData.map(([title,task,shape],i)=>`<div class="${earned[i]?'earned':''}"><div class="shield">${icon(shape)}</div><b>${title}</b><small>${earned[i]?'✓ Earned':task}</small></div>`).join('')}</div></section>`
}
let quiz
function quizStart(){
 const skip=db.entries.filter(e=>e.type==='Playbook'&&e.title.startsWith('Game quiz ·')).length*3
 quiz={at:0,score:0,begin:Date.now(),order:[0,1,2].map(i=>(skip+i)%plays.length)}
 quizView()
}
function quizView(){
 const p=plays[quiz.order[quiz.at]]
 const coords=p[3][0].slice(0,8)
 if(quiz.order[quiz.at]===4){coords[4]=311;coords[5]=149}
 modal('What’s the play?',`<div class="mapTop"><span class="eyebrow">Decision ${quiz.at+1} of 3</span>${btn('sayQuiz',icon('sound')+' Listen','textbtn')}</div>
 ${rink(coords)}<div class="legend">${['You','Teammate','Opponent','Puck'].map((k,j)=>`<span style="--c:${colours[j]}">${k}</span>`).join('')}</div>
 <h3>${p[4]}</h3><div id="choices">${p[5].map((a,i)=>btn('pick:'+i,a,'choice')).join('')}</div><div id="why" role="status"></div>`,true)
}
function sayQuiz(){
 const p=plays[quiz.order[quiz.at]]
 const content=quiz.answered?p[2]:[p[4],...p[5]].join('. ')
 if(!window.speechSynthesis){$('#why').textContent='Read-aloud is unavailable on this device.';return}
 speechSynthesis.cancel()
 const voice=new SpeechSynthesisUtterance(content);voice.lang='en-CA';speechSynthesis.speak(voice)
}
function pick(i){
 if(quiz.answered)return
 quiz.answered=true
 window.speechSynthesis?.cancel()
 const p=plays[quiz.order[quiz.at]],right=i===p[6]
 if(right){quiz.score++;chime()}
 $('#choices').innerHTML=`<div class="tip"><b>${right?'Good read!':'Here’s the play'} · ${p[5][p[6]]}</b>${p[2]}</div>
 <div class="actions">${btn('nextQuiz',quiz.at===2?'Finish quiz':'Next decision '+icon('next'),'primary')}</div>`
}
function nextQuiz(){
 if(!quiz.answered)return
 quiz.answered=false
 if(++quiz.at<3){quizView();return}
 const result=quiz.score+' out of 3'
 const seconds=Math.min(300,Math.max(1,Math.round((Date.now()-quiz.begin)/1000)))
 db.entries.unshift({id:uid(),date:day(),type:'Playbook',title:'Game quiz · '+result,seconds,score:'',note:quiz.order.map(j=>plays[j][0]).join(' · ')})
 persist()
 modal('Game reader',`<div class="roundResult"><span class="eyebrow">Good reads</span><h2>${result}</h2><p>${storageOK?'Your quiz is in Progress.':'Saved for this visit only.'} Watch any play again.</p></div>
 <div class="moveList">${quiz.order.map(j=>btn('play:'+j,icon('play')+plays[j][0],'secondary')).join('')}</div><div class="actions">${btn('report','My progress','primary')}${btn('close','Done')}</div>`)
}

const extra=(k,...v)=>window.Academy?.[k]?.(...v)||''
function today(){
 const n=next()
 return `<div class="hero"><h1>Quick hands<br><em>Fast feet</em></h1><div class="meta">${icon('clock')} 15 min <i></i>${icon('layers')} 3 activities</div>${btn('start',icon('play')+(n===-1?'Practice again':[0,1,2].some(done)?'Continue practice':'Start practice'),'primary')}</div>
 <div class="today">${extra("home")}${launchPad()}${practiceLinks()}<div class="section"><h2>Today’s lineup</h2>${logBtn}</div>
 ${lineup().map(([title,sub,img],i)=>btn('train:'+i,`<img src="${img}.webp" alt=""><span class="info"><strong>${title}</strong><span class="label" data-min="5 min">${sub}${done(i)?' · Done':''}</span></span><span class="duration">${icon('clock')} 5 min</span><span class="circle">${icon(done(i)?'check':'play')}</span>`,'row '+(done(i)?'done':''))).join('')}
 ${n===-1?'<div class="tip center"><b>Lineup complete!</b>Tell someone one move you want to try next game.</div>':''}</div>`
}
function render(){
 $('header').innerHTML=btn('nav:Today',logo+'<span>Puck <em>Club</em></span>','brand')+`<nav>${['Today','Drills','Shots','Playbook','Progress'].map(n=>btn('nav:'+n,icon(n)+n,page===n?'active':'',page===n?'aria-current="page"':'')).join('')}</nav>`+btn('settings',icon('gear'),'icon','aria-label="Settings"')
 if(window.Academy) $('nav').insertAdjacentHTML('beforeend',btn('nav:Academy',icon('layers')+'Academy',page==='Academy'?'active':'',page==='Academy'?'aria-current="page"':''))
 main.innerHTML=(!storageOK?'<p class="tip">Storage unavailable. Leave this tab open and export your log before closing.</p>':'')+({Today:today,Drills:drills,Shots:shots,Playbook:playbook,Progress:progress,Academy:()=>extra('hub')})[page]()
}
// Each set is five 45-second turns with a 15-second rest after each.
const stations=['SuperDeker','Driveway','Shooting pad']
const setup=[
 'Place the board flat with clear space around it. Use the ePuck and a clean blade. Stand off the surface with soft knees. Keep the puck on the board. No shooting.',
 'With a grown-up, use a flat, dry driveway closed to cars or an enclosed court. Never play in a live street. Wear a helmet with full cage, gloves and grippy shoes. Use a soft ball and a street stick. Secure an empty net with a backstop away from people, windows and cars. Keep the stick below your knees. Walk. Stop if the ball leaves the area. Let an adult fetch it.',
 'Use the same closed, dry area with a grown-up, helmet and full cage, gloves, grippy shoes, empty net and backstop. No people or breakables in range. Lay the shooting pad flat so it cannot slide. Keep shoes off it. Use a soft practice puck. Mark a low stripe just above a pretend goalie pad on the net. Keep the stick low. Save hard pucks for a supervised shooting facility.'
]
const circuits=[
 [0,'Light chaser','Game 1 · Training','Start a fresh Game 1 each turn. Use the board’s own lights. The drawing is an example.',[
 ['Park on the light','Guide the puck to the light. Stop it there, then find the next one.','Can you stop on three lights without sliding past?','M57 111L151 49 258 106 342 48'],
 ['Shortest path','Spot the next light first. Slide straight there with one push.','Skip the extra taps between two lights.','M69 105L304 57 143 48 211 116'],
 ['Quiet backhand','When a light is on your backhand side, cushion the puck and guide it back.','Make the catch as quiet as you can.','M210 94Q111 38 61 87T211 94'],
 ['Reach and return','Move to a wide light and bring your hands back in front. Keep both feet steady.','Bend your knees a little instead of leaning over.','M200 102L47 59 200 102 351 66 200 102'],
 ['Look and call','After a clean stop, glance up and say the colour a grown-up holds up. Then find the next light.','The helper stays clear of your stick. Alone? Call a colour in the room.','M61 57L193 114 330 58 193 114']
 ]],
 [0,'Deke lab','Free practice · Lights off','Use the board as a smooth surface. Imagine the dots. Keep objects off the board.',[
 ['Tiny taps','Slide the puck back and forth a blade length in front of you. Turn the top hand.','See if you can make five gentle touches without a slap.','M142 84L250 84 142 84'],
 ['Leave the phone booth','Make two little touches, reach wide, then bring the puck home. Switch sides.','Keep your top hand away from your jersey.','M165 90H226 165 333 165 226 165 55 165'],
 ['Draw a smile','Sweep from side to side in a shallow smile. Cup the puck at each end.','Try the same smooth curve in both directions.','M57 56Q200 161 343 56Q200 161 57 56'],
 ['Figure eight','Loop around two imaginary dots. Cross in the middle, then go the other way.','Make a slow, smooth eight. On Pro, try Game 8 another day.','M200 84C61 -60 18 223 200 84S389 225 200 84'],
 ['Fake and pull','Show the puck wide. Use the toe to pull it in, then push it the other way. Mirror the drawing if you like.','Try one slow fake to each side. Keep the blade close.','M181 93L308 52Q354 42 305 85L234 117 75 67']
 ]],
 [0,'Pass and catch','Game 3 · Rebound bands','Ask a grown-up to check both bands are secure. Start Game 3 each turn. Skip this set if the bands are missing.',[
 ['Easy bank','Nudge the puck into one band. Put the blade down early to meet the return.','Try one gentle pass that comes right back to you.','M169 94L375 94 169 94'],
 ['Catch like a pillow','Pass to a band. Move the blade back a little as the puck arrives.','Can you keep the return within a blade length?','M226 71L25 71 243 71'],
 ['Backhand return','Send a soft pass to your backhand side band. Cushion the return on the backhand.','Change sides if needed. Keep the blade square to the return.','M173 118L25 85 173 52'],
 ['Catch and move','After the rebound, move the puck sideways before passing again.','Imagine a defender reaching where you just caught it.','M175 107L375 107 175 107 175 53 375 53 175 53'],
 ['Switch the wall','Pass to one band, stop the return, then pass to the opposite band.','Count pairs of clean catches. Reset if the puck bounces away.','M200 86L375 86 200 86 25 86 200 86']
 ]],
 [1,'Street hands','Soft ball · Solo','Use two chalk dots or imagine them two blade lengths apart. No cones needed. Leave room to walk around them.',[
 ['Traffic lights','Walk the ball forward. Say red and freeze it. Say green and go.','Let a grown-up call the colours for a surprise.','M71 126L139 91 224 91 310 48'],
 ['Around the islands','Guide the ball around two dots in a figure eight. Walk slowly.','Try an eight without touching either island.','M200 88C61 -52 18 224 200 88S389 229 200 88','islands'],
 ['Two little gates','Move through an imaginary gap. Stop, turn and come back through it on the backhand.','Keep the ball near your feet when you turn.','M60 104H276Q356 84 276 64H60','gate'],
 ['Hide the ball','Pretend the dot is a defender. Walk past with your body between the dot and the ball.','Look back once before turning. Change sides next time.','M80 116Q103 43 200 48T334 111','marker'],
 ['Pull and escape','Approach the dot slowly. Pull the ball back with the toe, then slip around the other side.','Try going left once and right once.','M123 129L173 90 126 113Q241 136 276 54L270 36','marker']
 ]],
 [1,'Beat the goalie','Soft ball · Empty net','Start about two stick lengths away. Aim low. Take one or two shots each turn, then rest. Retrieve only when all sticks are still.',[
 ['Pass it in','Look at the middle of the empty net. Sweep the ball along the ground like a pass.','Can you roll it in without making it bounce?','M200 135L200 34','net'],
 ['Pick a post','Pick one inside corner. Roll the ball there, then try the other side.','Look at the space beside the post before the ball.','M200 135L125 34','net'],
 ['Walk and shoot','Walk two short steps with the ball. Set your feet and sweep toward the net.','Finish balanced enough to freeze for two seconds.','M116 134L144 110 160 84 254 34','net'],
 ['Move the goalie','Show the ball on one side. Pull it across your body, then slide it into open space.','Keep the ball close while you change direction.','M195 136L260 98 141 94 147 34','net'],
 ['Late call','A grown-up behind you calls left or right. Look first, then send the ball to that side.','Playing solo? Pick a side before your final touch.','M192 128L215 90 277 34','net']
 ]],
 [2,'Over the pad','Soft practice puck · Empty net','Start close. Use a smooth shooting pad, never the SuperDeker. One or two gentle tries each turn. Pause to retrieve when the lane is clear.',[
 ['Find the middle','Rest the puck near the middle of the blade. Slide it forward a little and back. No shot yet.','Feel the puck stay with your blade instead of knocking it away.','M120 124L217 78 120 124','pad'],
 ['Shift and sweep','Start beside your back foot. Shift gently toward your front foot and sweep a low shot.','Stay balanced. No big wind-up.','M123 132Q145 98 176 87L204 34','pad'],
 ['A little daylight','Sweep forward. Let the blade open a tiny bit as the puck leaves. Keep your finish low.','Look for a sliver of space under the puck. Avoid scooping.','M111 131Q163 125 200 83L222 34','pad'],
 ['Find the window','Look at the stripe just above the pretend pad. Sweep through and point the blade toward that window.','A small lift is enough. Keep both hands working together.','M252 133Q232 107 206 83L141 34','pad'],
 ['Pull, then lift','Pull the puck in a little. Get balanced, look up and sweep to the stripe.','Repeat the easiest shot. If it stays flat, go back to a slow sweep.','M315 118L226 112Q209 98 211 81L263 34','pad']
 ]]
]
let place=0,series=0
function practiceLinks(){
 return `${db.pending?.i>=3?btn('returnRound',icon('play')+' Resume '+roundPlan(db.pending.i).name+' · '+clock(db.pending.elapsed),'textbtn'):''}<div class="practiceLinks">${stations.map((name,i)=>btn('station:'+i,icon(i===2?'Shots':i===1?'play':'Drills')+name,'secondary')).join('')}</div>`
}
function station(k,j){
 place=k;series=j??circuits.findIndex(c=>c[0]===k)
 const [,title,gear,guide,moves]=circuits[series]
 const pending=db.pending?.i>=3?roundPlan(db.pending.i):null
 modal(stations[k],`${extra("station",k)}<div class="chips">${circuits.map(([p,n],i)=>p===k?btn('series:'+i,n,'chip '+(series===i?'active':''),'aria-pressed="'+(series===i)+'"'):'').join('')}</div>
 <span class="label">${gear}</span><p>${guide}</p>
 <div class="tip"><b>Check with a grown-up</b>${setup[k]} Warm up first. Stop if tired or sore.</div>
 ${pending?btn('returnRound','Resume '+pending.name,'secondary','style="margin-top:12px"'):''}
 <div class="actions">${btn('circuit:'+roundId(),icon('play')+' Start 5 minutes','primary')}${k===2?btn('shotnav','Shot counter'):k===0?btn('boardVideos','Board videos'):btn('station:2','Got a pad?')}</div>
 <p style="margin-top:12px">Try all five with a 15-second break after each, or tap a move to see it and practise for 45 seconds.</p>
 <div class="moveList">${moves.map(([name,cue],i)=>btn('detail:'+i,`<b>${i+1}</b><span><strong>${name}</strong><small>${cue}</small></span>${icon('next')}`,'moveItem')).join('')}</div>`,true)
}
function diagram(move,k){
 const [name,,,path,kind]=move,net=['net','pad'].includes(kind),start=path.match(/^M(\d+) (\d+)/)
 const dots=kind==='islands'?[[116,88],[282,88]]:kind==='gate'?[[200,50],[200,118]]:kind==='marker'?[[200,84]]:[]
 return `<svg class="routeMap" viewBox="0 0 400 166" aria-label="${name}. Follow the dashed path from the pink ring." role="img">
 <rect x="3" y="3" width="394" height="160" rx="18" fill="${k?'#e3edf7':'#e9f8ff'}" stroke="#9cb7d0" stroke-width="3"/>
 ${k===0?'<path d="M24 24V142M376 24V142" stroke="#233561" stroke-width="8"/><path d="M200 6V160" stroke="#bad4e5" stroke-width="2"/>':''}
 ${kind==='pad'?'<rect x="68" y="73" width="264" height="75" rx="4" fill="white" stroke="#99b9cf" stroke-width="2"/>':''}
 ${net?'<path d="M106 39V16H294V39" fill="#fff" stroke="#c8234d" stroke-width="7" stroke-linejoin="round"/><path d="M111 36H289" stroke="#df4771" stroke-width="3" stroke-dasharray="5 5"/>':''}
 ${dots.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="#ffa734" stroke="white" stroke-width="3"/>`).join('')}
 <path d="${path}" stroke="#0872b4" stroke-width="4" fill="none" stroke-dasharray="7 6"/>
 <circle cx="${start[1]}" cy="${start[2]}" r="13" fill="none" stroke="#ec0051" stroke-width="3"/>
 <circle r="10" fill="${k===1?'#ee5e00':'#0c1732'}" stroke="#fff" stroke-width="2"><animateMotion dur="4s" repeatCount="indefinite" path="${path}"/></circle></svg>`
}
function detail(i){
 const m=circuits[series][4][i]
 modal(m[0],`<span class="label">${circuits[series][2]} · ${i+1} of 5</span>${diagram(m,place)}
 <small>Top view · Start at the pink ring. Mirror it for the other side.</small>
 <p style="margin:12px 0">${m[1]}</p><div class="tip"><b>Try this</b>${m[2]}</div>
 <div class="actions">${btn('circuit:'+roundId(i),icon('clock')+' Start 45 sec','primary')}${btn('motion','Pause demo')}${btn('series:'+series,'All five')}${btn('detail:'+((i+1)%5),'Next move '+icon('next'))}</div>`)
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)toggleMotion()
}
function toggleMotion(){
 const map=$('.routeMap')
 if(map.animationsPaused())map.unpauseAnimations();else map.pauseAnimations()
 $('[data-action=motion]').textContent=map.animationsPaused()?'Play demo':'Pause demo'
}
const roundId=(n=-1)=>3+6*series+n+1
function roundPlan(id){
 const j=Math.floor((id-3)/6),n=(id-3)%6-1,[k,title,,,moves]=circuits[j]
 const steps=n<0?moves.flatMap(([name,cue],i)=>[[45,name,cue],[15,i===4?'Cool down':'Rest',i===4?'Shake out your hands and take a drink.':'Up next, '+moves[i+1][0]+'.']]):[[45,...moves[n].slice(0,2)]]
 return {j,k,n,name:n<0?title:moves[n][0],type:['SuperDeker','Street hockey','Shooting pad'][k],steps,max:n<0?300:45}
}
function startCircuit(id,replace=false){
 if(roundPlan(id).k===2&&shotString()&&db.draftShots.date!==day()){finishShots();return}
 if(db.pending&&!replace){
 modal('Paused timer',`<p>Starting this drill will replace ${lengthText(db.pending.elapsed)} of unsaved time.</p><div class="actions">${btn('resumeOld','Resume previous','primary')}${btn('replace:'+id,'Start new')}</div>`)
 return
 }
 queued=false;activity=id;begin()
}
function resumeOld(){activity=db.pending.i;queued=false;begin(db.pending.free,db.pending.elapsed)}
function oldPlan(){const p=roundPlan(activity);station(p.k,p.j)}
function padStats(){
 if(shotString()&&db.draftShots.date!==day())return '<small>Save the previous round in Shots to count more.</small>'
 const s=shotString()
 return `<small>Grown-up tally · ${s.length} shots · ${s.replaceAll('g','').length} lifted · ${s.split('t').length-1} in window</small><div class="actions center">${Object.entries(resultNames).map(([k,n])=>btn('padCount:'+k,'+ '+n,'secondary')).join('')}${btn('padUndo','Undo','textbtn',s?'':'disabled')}</div>`
}

function train(i){
 activity=i
 if(i===2){openPlay(playToday());return}
 const isBoard=i===0, saved=db.pending?.i===i?db.pending:null
 modal(lineup()[i][0],`<p>${isBoard?'Five 45-second rounds, each with a 15-second break. Use Game 1 and start each round with the light. You can also just time your own practice.':'A five-minute movement game with a grown-up. On two non-consecutive days a week, try one round when you feel fresh. Skip it when tired or on a busy game day.'}</p>
 <div class="tip"><b>Before you start</b>Warm up with easy movement first. Wear grippy shoes. Clear the floor and have a grown-up nearby. ${isBoard?'Stay off the board and keep your stick low.':'Use only your body weight. Choose small, easy steps.'} Rest whenever you need to. Stop if anything hurts.</div>
 <div class="actions">${saved?btn('resume','Resume '+clock(saved.elapsed),'primary'):''}${btn('begin:guided',icon('play')+(saved?'New round':'Start 5 min'),saved?'secondary':'primary')}${isBoard?btn('station:0','Choose board drills'):''}${isBoard?btn('begin:free','Stopwatch'):''}</div>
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
 const plan=activity>=3?roundPlan(activity):null
 run={free,offset,start:paused?0:Date.now(),max:plan?.max||(free?86400:300),steps:plan?.steps||(activity===0?hands:feet),plan}
 modal(plan?.name||lineup()[activity][0],`<div class="timer center"><div class="label" id="round"></div><div class="time" id="time"></div><div class="track" ${free?'hidden':''}><div></div></div><div aria-live="polite" id="move"></div></div><div class="actions center" id="controls"></div><small class="center" id="elapsed"></small>${plan?.k===2?'<div id="padStats" class="center">'+padStats()+'</div>':''}`)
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
 $('.track div').style.width=100*t/run.max+'%'
 $('#elapsed').textContent=lengthText(t)+' elapsed · '+(run.free?'Stopwatch':run.max===45?'One drill':'5 min including breaks')
 if(run.step!==i||run.playing!==run.start||finished||t===1){
 const changed=run.step!==i
 if(run.step!==undefined&&changed)chime()
 run.step=i;run.playing=run.start
 $('#round').textContent=finished?'Complete':!run.start?'Paused':run.free?'Stopwatch':run.max===45?'Single drill':activity===0||run.plan?'Round '+(1+Math.floor(i/2))+' of 5':'Move '+(i+1)+' of '+run.steps.length
 let [title,cue]=finished?['Great practice!','Cool down with an easy walk and water. Save your time below.']:run.free?['Your own pace','Try a favourite drill. Take breaks when you need them.']:step.slice(1)
 if(changed&&(activity===1||run.plan)&&db.sounds&&window.speechSynthesis&&run.start){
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
 return `<div class="section"><h2>Playbook</h2>${btn('quizStart','Play the quiz','primary')}</div>${extra("playLink")}<p>Follow the pink player. Watch the puck, then decide what you’d do.</p><br><div class="grid">${plays.map(([name,tag,tip,steps],i)=>btn('play:'+i,`${rink(steps[0].slice(0,8),steps[1])}<span class="label">${tag} · ${steps.length} steps</span><strong>${name}</strong><span class="sub">${tip}</span>`,'tile')).join('')}</div>`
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

// Stable IDs retain existing favourites. Use SuperDeker's Vimeo versions for the two original drills.
const vimeoCopies={rb6uuwePVnc:'657188831',Y8JrzW6lzqY:'677265115'}
const moreClips=`193789728|Shooting|Lift the puck a little|Watch how little the blade needs to move to pop the puck up.|With a coach, try a gentle forehand flick into an empty net. Skip the pipe. Use a low strip of tape on the net as your aim.
193782086|Shooting|Drag and shoot|Notice the small pull just before the shot.|Pull the puck one blade-width toward your feet. Pause. Now sweep it to a low target.
193780310|Shooting|Two touches and a shot|See how the last touch sets up the release.|Take two easy touches. Bring the puck beside your back foot and shoot smoothly.
193779607|Shooting|Shoot while gliding|Watch the feet keep moving as the puck leaves.|At practice, try a slow two-foot glide and a gentle sweep. Get your balance before adding speed.
193776543|Shooting|Backhand basics|Watch the knees bend and the hands move forward together.|Start with a gentle backhand along the ice. Aim between two tape marks on an empty net.
193783940|Shooting|Change the angle|Look for the sideways move before the backhand.|Pause just before the shot. Point to the opening that the move created.
193783214|Shooting|Backhand from the wing|Which way does the player turn to face the net?|Watch first. Ask your coach to show the same angle from a standstill.
193793871|Shooting|Catch, then backhand|See how the puck moves across the player’s body.|With your coach, receive a gentle pass, stop it and send a low backhand at the net.
193775779|Shooting|Which foot takes the weight?|Watch the balance change from one side to the other.|Watch the one-foot version. Keep both feet planted for your own shots and shift your weight forward.
193777432|Shooting|A short snap shot|How far does the blade move before the shot?|Compare it with the side-on wrist shot. Practise the slow sweep first and save the snap for your coach.
193791452|Shooting|Fake, then find space|Watch where the player looks before changing the shooting angle.|Pretend to aim left, then slide the puck right. Stop and point out a new target.
272748146|Shooting|Watch a women’s team shoot|Pick one player. Watch her hands and feet for a whole shot.|Say when she transfers her weight. Copy that motion slowly without a puck.|Glice
675947291|SuperDeker|Three ways to move the puck|Look at the space between the hands and hips.|Copy one pattern slowly. Try it in both directions and take a break.|SuperDeker
657188910|SuperDeker|Game 2 reaction round|Look for the moment the next light appears.|If your board has Game 2, try one short turn. Steady taps count more than speed.|SuperDeker
657189141|SuperDeker|Pick a board game|How do the lights change from game to game?|Choose the easiest game on your board. Explain the rules to a grown-up before you play.|SuperDeker
665729102|SuperDeker|Hunter Bishop’s board moves|Watch where the top hand goes on a wide reach.|Choose one simple move. Keep both feet on the floor and do it slowly for ten seconds.|SuperDeker
680639626|SuperDeker|Fast hands, slow start|Watch the top wrist turn the blade.|Try a short pattern at half speed. Let the puck come to a stop between moves.|SuperDeker
290958949|Puck control|Figure eight|Which side of the blade turns the corner?|Use a soft ball around two rolled socks. Start with a big loop and then make it smaller.
290968509|Puck control|Shuffle and stickhandle|Watch the feet step sideways while the hands keep moving.|Take one side step with a soft ball, freeze, then come back.
290966275|Puck control|Cross-body control|Watch the stick reach across the body.|Keep your feet apart. Sweep a soft ball from outside one shoe to the other.
275121270|Puck control|Stick and ladder|Where are the eyes when the feet move?|Make two chalk boxes. Step through slowly with a soft ball outside the boxes.
400627534|Puck control|McDavid-inspired hands|Watch how the player changes the direction of the puck.|Pick one change of direction and copy it slowly with a soft ball.|TOP Sports
44905067|Puck control|Slip past a stick|See how the puck goes one way and the blade goes another.|Use a rolled sock as a defender. Push the ball around it and collect it on the other side.|Lawrence Ingraham
369884366|Puck control|Get the puck off the boards|Watch a skate guide the puck toward the stick.|At practice, stop beside the boards. Ask a coach to show a gentle skate-to-stick touch.
204267148|Puck control|Around the gate|Watch how the puck and skates follow different paths.|At the rink, slide the puck through a wide gate. Skate around and pick it up.
204293003|Passing|Partner figure eight|When does the moving player show a target?|With a grown-up, walk a loop and stop to receive a soft ball. Show your blade first.
306899117|Passing|Soft catch challenge|Does the puck bounce away or stay close to the blade?|Have a partner roll a soft ball. Let your stick move back a little as it arrives.|Whitney Juszkiewicz
301400687|Skating|First forward pushes|Watch the skate push out and return under the hips.|With your coach, try three small pushes and glide on two feet.
301401460|Skating|Inside edges|Look for the curved line each skate makes.|Draw a gentle curve on two feet. Let your coach help you feel the inside edge.
301401415|Skating|Red light, green light|How quickly can the skaters get steady again?|At the rink, ask your coach to call green for a slow glide and red for a controlled stop.
275003003|Skating|Push and hold|Count how long the skater glides after pushing.|Try one easy push and two seconds on two skates. Switch the pushing foot.
275003958|Skating|Two-foot bubbles|Watch the feet widen and come together.|Keep both skates down. Make three small bubbles with your feet.
274999479|Skating|The V start|See the shape the skates make at the start.|Point the toes out just a little. Take three small steps with a coach.
275003181|Skating|Change directions|Where does the skater look before turning?|With a coach, practise looking over your shoulder before a slow turn.
275002791|Skating|Stop and start|Watch how the knees bend to slow down.|Start without a puck. Stop at a line and wait for your coach’s signal.
180999715|Skating|Backward C cuts|Watch one skate draw a C while the other glides.|On a clear lane with your coach, try one gentle C on each side.
529377849|Skating|Sideways crossovers|Watch which foot crosses first.|Walk through the steps slowly with your coach before trying a moving crossover.|Glice
819944909|Game sense|Two on one rush|Pause before the pass. Where is the defender’s stick?|Call out pass or shoot. Compare your choice to the Two against one play.|Hockey.bz
780800576|Game sense|Find the way out|Follow a player without the puck.|Pause and point to an open passing lane. Then try Break out wide.|Hockey.bz
761229316|Game sense|Race for a loose puck|Look for who has a clear route to the puck.|Point out a safe route. If your teammate gets there first, where can you offer support?|Hockey.bz
240594622|Game sense|Switch to defence|Watch the moment the attackers have to skate back.|Pause after a change of possession. Point to your own net and the open middle.|Kenzie Campbell
226331667|Strength|Wall pushes|Watch the hands stay planted while the elbows bend.|With a grown-up, face a sturdy wall. Try four easy pushes, keeping your body straight. Breathe out as you push.|Keet Health
391396170|Strength|Bird dog balance|Can you keep your hips still as a hand reaches out?|On hands and knees on a mat, slide one foot back. Switch sides. Try three per side before adding the opposite arm.|Strive & Uplift
429853609|Strength|Hip bridges|Look for a straight line from shoulders to knees.|Lie on a mat with knees bent and feet flat. Gently lift your hips, pause, then lower. Try four easy lifts.|Orphic Education
401421809|Strength|Sit back and stand|Watch the hips move back as the knees bend.|With a grown-up, put a chair against a wall. Touch the seat and stand up four times. Keep your heels down.|SCHH Video Library
235536500|Strength|Bear and crab walks|Watch how the hands help carry the body.|Pick the bear. Take three small, slow steps on a mat. Lower your knees to rest. Skip it if your wrists hurt.|MoovKids
394341495|Strength|Dead bug control|Watch the middle stay still when the limbs move.|Lie on your back with knees bent. Slowly tap one heel down at a time. Breathe easily for three taps each side.|Strive & Uplift
290962076|Strength|Short plank|Look for a straight line from shoulders through hips.|Try a five-second hold with forearms and knees on a mat. Breathe, rest and stop before your hips sag.
409895928|Strength|One-foot balance|Notice where the eyes look while balancing.|Touch a wall for support. Stand on one foot for five seconds. Switch sides. Keep the standing knee soft.|Sport for Life
174596732|Dryland|In, in, out, out|Say the pattern as you watch the feet.|Use chalk squares on a flat surface. Walk through once, leading with each foot.|Sport for Life
174596745|Dryland|Quick ladder steps|See how each foot lands inside a square.|Step through three chalk squares. Walk back. Repeat only if the steps feel easy.|Sport for Life
174596731|Dryland|Side-to-side ladder|Follow the first three steps before watching the whole pattern.|Walk the zigzag once. Make your own rhythm and teach it to a grown-up.|Sport for Life
290952871|Dryland|Mirror your partner|Watch how the follower matches the leader.|Stand a few steps apart. Copy two side steps and a freeze. Trade jobs.
275099622|Dryland|Head, shoulders, knees|Listen for the signal to react.|A grown-up names body parts. Tap each one. On “puck”, point to a rolled sock instead of diving for it.
1128361313|Dryland|Skip and swing|Notice the opposite arm and knee lifting together.|Try a step and a little skip on each side. Walk if you prefer.|Sport for Life
403107656|Dryland|Quick eyes and hands|Watch one object rise and fall.|Toss one rolled sock from hand to hand below eye level. Try three soft catches.|David Lloyd Leisure`
for(const row of moreClips.split('\n')){
 const [id,cat,title,cue,tryIt,coach='Bow Valley Hockey']=row.split('|')
 clips.push([coach,id,cat,title,cue,tryIt])
}
clips.push(['Coach Jeremy','FZqBSBpAsE0','Shooting','How to lift the puck','Look for the small change in blade angle at release.','At the rink with your coach, let the blade open just a little as you sweep through. Keep the finish low.'])
const videoId=id=>vimeoCopies[id]||id
const youtube=id=>!/^\d+$/.test(videoId(id))
const written=new Set(['819944909','780800576','761229316','391396170','401421809','235536500','394341495','177725262'])
const lengths=[71,69,18,12,44,59,64,86,80,183,73,99,46,55,48,33,38,21,30,43,43,28,38,39,97,81,73,155,76,32,17,24,18,37,46,42,56,33,26,12,31,12,9,11,14,21,46,9,30,0,0,0,99,23,0,42,0,0,0,19,266,8,6,8,23,46,4,391]
const durations=new Map(clips.filter(c=>!youtube(c[1])&&c[1]!=='177725262').map((c,i)=>[c[1],lengths[i]]))
clips.push(
 ['Keet Health','212688412','Strength','Hockey stance squats','Watch the hips move back while both feet stay planted.','Bend your knees a little as if you were about to sit. Keep your heels down. Stand tall. Try four easy turns.'],
 ['Keet Health','212772216','Strength','Steady shoulder reach','Watch how the body stays still when one hand lifts.','On hands and knees on a mat, reach one hand forward a little. Switch. Try three per side. Stop if your wrists hurt.'],
 ['Keet Health','250671160','Strength','Slow leg slides','Notice the steady hips as the leg moves away.','Lie on your back with knees bent and both feet down. Slide one heel away a short way, then bring it back. Breathe and switch. Try three on each side.'],
 ['Bow Valley Hockey','275137474','Strength','Wall squat','See how the wall supports the back.','With a grown-up, lean your back against a sturdy wall. Slide down a little, hold for three seconds and stand. Rest. Keep the bend small.'])
const available=id=>!written.has(id)&&(!youtube(id)||db.yt)


let skill='All skills',query='',mode='Videos',activeShelf=[]
const previewList=()=>clips.filter(c=>!youtube(c[1])&&available(c[1])).sort((a,b)=>Number(durations.has(a[1]))-Number(durations.has(b[1])))
const categories=['All skills','Shooting','Strength','SuperDeker','Puck control','Passing','Skating','Game sense','Dryland']
// Only published, reviewed Vimeo IDs are accepted. Ignore malformed or repeated rows.
const weeklyDates=new Map()
function mergeWeekly(rows){
 if(!Array.isArray(rows))return
 const seen=new Set(clips.map(c=>videoId(c[1])))
 for(const row of rows){
  if(!row||typeof row.id!=='string'||!/^\d{5,12}$/.test(row.id)||seen.has(row.id)||
     !categories.slice(1).includes(row.category)||!/^\d{4}-\d\d-\d\d$/.test(row.added)||
     ![row.coach,row.title,row.cue,row.tryIt].every(v=>typeof v==='string'&&v.trim()&&v.length<=500&&!/[<>]/.test(v)))continue
  clips.push([row.coach,row.id,row.category,row.title,row.cue,row.tryIt])
  weeklyDates.set(row.id,row.added);seen.add(row.id)
 }
}
async function refreshWeekly(){
 try{
  const response=await fetch('./weekly.json',{cache:'no-cache'})
  if(!response.ok)return
  const count=clips.length
  mergeWeekly(await response.json())
  if(page==='Drills'&&clips.length!==count&&$('#catalogue')){
   $('#catalogue').innerHTML=catalogue()
   $('#latest').innerHTML=latestBtn()
  }
 }catch{} // Built-in lessons remain available offline.
}
function latestBtn(){
 return weeklyDates.size?btn('shelf:Latest','Latest · '+weeklyDates.size,'chip '+(mode==='Latest'?'active':''),'aria-pressed="'+(mode==='Latest')+'"'):''
}
// Keep restricted Drive links separate from public clips, practice logs and exports.
const familyKey='puckClub.drive.1'
function parseFamily(raw){
 const byId=new Map()
 for(const line of raw.split(/\r?\n/)){
  if(!line.trim())continue
  const match=line.trim().match(/^(?:(.{1,90}?)\s+)?https:\/\/drive\.google\.com\/file\/d\/([\w-]{12,100})(?:\/(?:view|preview|edit))?\/?(?:\?[^\s]*)?$/)
  if(!match)throw new Error('Use a Drive video link for each line. Open the file in Drive and choose Copy link.')
  const [,name,id]=match
  byId.set(id,{id,title:name?.trim()||'Family video '+(byId.size+1)})
 }
 return [...byId.values()]
}
function familyList(){
 try{return parseFamily(localStorage.getItem(familyKey)||'')}catch{return []}
}
function familyEdit(){
 const videos=familyList()
 modal('Family videos',`<p>Use videos you own or have permission to save. Keep Drive sharing set to Restricted. Sign in to the matching Google account on this device.</p>
 <label>Title and Drive video link, one per line<textarea id="privateLinks" rows="5" style="width:100%;padding:12px;font:inherit;border:1px solid #98a6c0;border-radius:12px" placeholder="Shot height https://drive.google.com/file/d/…/view">${esc(videos.map(v=>v.title+' https://drive.google.com/file/d/'+v.id+'/view').join('\n'))}</textarea></label>
 <small>Saved only in this browser. Anyone using this browser can see the list. To remove a link, delete its line and save. Files in Drive stay untouched.</small>
 <p id="familyError" role="alert"></p><div class="actions">${btn('familySave','Save list','primary')}${btn('family','Watch videos')}</div>`)
}
function familySave(){
 try{
  const list=parseFamily($('#privateLinks').value)
  localStorage.setItem(familyKey,list.map(v=>v.title+' https://drive.google.com/file/d/'+v.id+'/view').join('\n'))
  family();notice('Family list saved on this device')
 }catch(e){$('#familyError').textContent=e.message}
}
function family(){
 const videos=familyList()
 modal('Family videos',`<p>Watch with a grown-up. Tap a title to load Google Drive. Google receives connection information and checks your access.</p>
 <div id="familyScreen"></div>
 ${videos.length?`<div class="grid">${videos.map((v,i)=>btn('drive:'+i,icon('play')+' '+esc(v.title),'secondary')).join('')}</div>`:'<p>To add Drive links, go to Settings → Parent guide → Manage family videos.</p>'}
 <label class="choose" style="margin-top:16px">Choose a video from Files<input id="familyFile" type="file" accept="video/*"></label>
 <small>For a private video, you can also choose it from Files. Playback stays on this device.</small>`,true)
 $('#familyFile').onchange=()=>{
  const f=$('#familyFile').files[0]
  if(!f)return
  releaseVideo()
  videoURL=URL.createObjectURL(f)
  $('#familyScreen').innerHTML=`<video playsinline controls style="width:100%;max-height:52vh;background:#071632" src="${videoURL}"></video><small id="localErr"></small>`
  $('#familyScreen video').onerror=()=>$('#localErr').textContent='Try a video in MP4 format.'
  box.scrollTop=0
 }
}
function drivePlayer(i){
 const v=familyList()[i]
 if(!v)return
 releaseVideo()
 const base='https://drive.google.com/file/d/'+v.id
 $('#familyScreen').innerHTML=`<h3>${esc(v.title)}</h3><iframe style="height:48vh" title="${esc(v.title)}" referrerpolicy="no-referrer" src="${base}/preview" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>
 <p>Sign-in prompt or blank player? <a href="${base}/view" rel="noopener noreferrer" target="_blank">Open in Drive</a> or choose the video from Files below.</p>`
 box.scrollTop=0
}
function familyGate(){
 modal('Family videos','<div id="privateGate"></div>')
 gate($('#privateGate'),'A grown-up can open the videos for this device.','familyUnlock')
}

function drills(){
 const options=['Videos','Favourites','All lessons']
 return `<div class="section"><h2>Drill library</h2>${btn('familyGate',icon('play')+' Family videos','textbtn')}</div>
 ${practiceLinks()}${extra("drillsLinks")}<div class="shelf"><input type="search" placeholder="Search drills or coaches" aria-label="Search drills or coaches" value="${esc(query)}" id="lookup">
 ${options.map(m=>btn('shelf:'+m,m,'chip '+(m===mode?'active':''),`aria-pressed="${mode===m}"`)).join('')}</div>
 <div class="chips"><span id="latest" style="display:contents">${latestBtn()}</span>${categories.map(c=>btn('cat:'+c,c,'chip '+(c===skill?'active':''),`aria-pressed="${skill===c}"`)).join('')}</div>
 ${extra("filters")}<div id="catalogue">${catalogue()}</div>`
}
function catalogue(){
 const term=query.toLowerCase().trim()
 activeShelf=clips.map((_,i)=>i).filter(i=>{
 const [coach,id,cat,title,cue,t]=clips[i]
 return (!window.Academy||window.Academy.match(i))&&(mode==='Latest'?weeklyDates.has(id):mode==='Videos'?available(id):mode==='Favourites'?db.favourites.includes(id):true)&&(skill==='All skills'||cat===skill)&&[coach,cat,title,cue,t].join(' ').toLowerCase().includes(term)
 }).sort((a,b)=>(weeklyDates.get(clips[b][1])||'').localeCompare(weeklyDates.get(clips[a][1])||'')||categories.indexOf(clips[a][2])-categories.indexOf(clips[b][2])||Number(clips[b][1]==='193789728')-Number(clips[a][1]==='193789728')||Number(available(clips[b][1]))-Number(available(clips[a][1])))
 const n=activeShelf.length
 return `<div class="section"><h3 aria-live="polite">${n} ${['Videos','Latest'].includes(mode)?'video':'lesson'}${n===1?'':'s'}</h3>${['SuperDeker','Dryland'].includes(skill)?btn('train:'+(skill==='Dryland'?1:0),'Guided routine','primary'):btn('nav:Shots','Shot practice '+icon('next'),'textbtn')}</div>
 ${!n?`<p class="panel">${mode==='Favourites'?'Save a favourite inside a drill, or try another skill.':'Try a different search or skill.'} ${btn('clear','Show all videos')}</p>`:''}
 ${categories.slice(1).map(c=>{
 const group=activeShelf.filter(i=>clips[i][2]===c)
 return group.length?`<section class="collection"><h3>${c} <span>${group.length}</span></h3><div class="grid">${group.map(i=>{
 const [coach,id,cat,title,cue]=clips[i]
 return btn('clip:'+i,`<span class="watch">${icon(available(id)?'play':'Playbook')}${available(id)?(durations.get(id)?'Video · '+clock(durations.get(id)):'Video'):i<5?'Puck demo':id==='177725262'?'Playbook':written.has(id)?'Activity':'Parent guide'}${db.favourites.includes(id)?' ★':''}</span><strong>${title}</strong><span class="sub">${cue}</span><small>${coach}${weeklyDates.has(id)?' · Added '+weeklyDates.get(id):''}</small>`,'tile film')
 }).join('')}</div></section>`:''}).join('')}`
}
document.addEventListener('input',e=>{if(e.target.id==='lookup'){query=e.target.value;$('#catalogue').innerHTML=catalogue()}})
function videoFrame(c){
 const [coach,id,,title]=c
 const src=youtube(id)?`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`:`https://player.vimeo.com/video/${videoId(id)}?dnt=1&title=0&byline=0&portrait=0`
 return `<iframe src="${src}" title="${esc(coach)} · ${esc(title)}" referrerpolicy="strict-origin-when-cross-origin" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
}
function preview(k){
 const list=previewList(),items=list.slice(k,k+6)
 modal('Parent preview',`<p>Preview these before sharing. Only play one at a time.</p><div class="actions">${btn('preview:'+(k-6),'Previous','secondary',k?'':'disabled')}<b>${k+1}–${k+items.length} of ${list.length}</b>${btn('preview:'+(k+6),'Next','secondary',k+6<list.length?'':'disabled')}</div><div class="grid">${items.map(c=>`<div><small>${c[2]} · ${c[3]}</small>${videoFrame(c)}</div>`).join('')}</div>`,true)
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
 const info=id==='177725262'?btn('play:3',icon('play')+' Watch Break out wide','primary'):written.has(id)?'<p>Try the activity below with a grown-up. The original video is listed in the parent guide.</p>':yt&&!db.yt?'<p>This coach’s YouTube lesson is in the parent guide. You can do the drill here without a video.</p>':`<p>Watch with a grown-up. ${yt?'YouTube':'Vimeo'} may show other content and links.</p>${btn('video',icon('play')+' Watch together','primary')}`
 modal(title,`<span class="label">${cat} · ${coach}</span><h3 style="margin:12px 0">${cue}</h3><div id="player" class="panel">${i<5?puckDemo(i):""}${i<5&&!available(id)?"":info}</div><div class="tip"><b>Try it</b>${tryIt}</div>
 <small>Practise with a grown-up in a clear space. Use full gear and a coach on ice. Shoot only at a safe rink target. Stop if anything hurts.</small>
 ${extra("tryClip",i)}<div class="actions">${btn('favourite',fav?'★ Saved':'☆ Save favourite')}${btn('cliplog','Log activity')}${cat==='Shooting'?btn('shotnav','Shot counter'):''}${['Dryland','SuperDeker'].includes(cat)?btn('train:'+(cat==='Dryland'?1:0),'Guided routine'):''}</div>`,true)
 if(i<5&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){$('#puckDemo').pauseAnimations();$('[data-action=demo]').textContent='Play demo'}
}
function watch(){
 const [coach,id,,title]=clips[selectedClip]
 if(!available(id))return
 const player=$('#player')
 if(!videoAccess){gate(player,`A grown-up can load the ${youtube(id)?'YouTube':'Vimeo'} player for this visit. The provider receives connection data and may show links or ads.`,'allow');return}
 window.Academy?.opened(selectedClip);player.innerHTML=videoFrame(clips[selectedClip])+`<small>If the player is unavailable, use the drill below. ${btn('hidevideo','Close video','secondary')}</small>`
}
let answer
function gate(target,purpose,action){
 const a=11+Math.floor(Math.random()*8),b=5+Math.floor(Math.random()*5)
 answer=a*b
 target.innerHTML=`<p>${purpose}</p><label>Grown-ups, what is ${a} × ${b}?<input id="gate" type="number" inputmode="numeric" autocomplete="off"></label><div class="actions">${btn(action,'Continue','primary')}</div><small id="error" role="alert"></small>`
}
function checkGate(){if(+$('#gate').value===answer)return true;$('#error').textContent='Try again with a grown-up.';return false}
function settings(){
 modal('Settings',`${extra('profiles')}<p>Saved in this browser on this device. Your log does not sync to GitHub. Clearing site data can remove it.</p><div class="actions">${btn('sound','Chime & practice voice · '+(db.sounds?'On':'Off'))}${btn('download','Back up log')}${btn('import','Restore log')}</div>
 <details><summary>Practice plan for grown-ups</summary><p>Pick two days with a rest day between, like Tuesday and Saturday. Warm up together with 10 minutes of easy active play. Do the five-minute SuperDeker and dryland blocks as energy allows. Take water breaks and cool down with easy walking. Watch a play together and let your player explain it back.</p><p>On busy hockey days, just pick a play or rest. After two comfortable weeks, change the order of the footwork or let your player lead the mirror game. Keep effort light and movements controlled. No weights, max attempts or racing through reps.</p><p>Stay close, model each move and stop for pain or dizziness. Ask a qualified coach for help with technique.</p></details>
 <div class="panel"><h3>Parent guide</h3><p>Video access, coach links and training sources.</p>${btn('parent','Open parent guide')}${videoAccess?btn('lock','End video access'):''}</div><div id="extra"></div>`)
}
function guide(){
 modal('Parent guide',`<p>Preview each lesson before sharing it. The grown-up question is a reminder, not a security lock. Third-party players can include ads, other videos and links. No player loads until requested. Close the tab or end video access in Settings when finished.</p>
 <div class="actions">${btn("familyEdit","Manage family videos","primary")}</div>
 <details><summary>Preview the video library</summary><p>Load six Vimeo players at a time to check lessons together. The provider receives connection information. External links may appear.</p>${btn('preview:0','Preview videos')}</details>
 <details><summary>YouTube setup</summary><p>YouTube requires the site owner to <a href="https://support.google.com/policies/answer/9664901" target="_blank" rel="noopener noreferrer">designate this site as child-directed</a>, even for privacy-enhanced embeds. Verify the full site URL with Google Search Console and apply the tag for this site before enabling playback. Leave this off if unsure.</p>
 ${btn('youtube',db.yt?'Disable YouTube embeds':'I’ve tagged this site · Enable embeds')}</details>
 <details><summary>Arctic Rush · family game</summary><p>Pick a team on the player card, then try the same colours in <a href="https://macchady-spec.github.io/arctic-rush/" target="_blank" rel="noopener noreferrer">Arctic Rush</a> together. Try one give and go. Come back to Coach’s corner to record what you noticed. No progress data is sent.</p></details>
 <details><summary>Coach links · adults only</summary><p>These links open the original video sites. Preview them away from the child’s screen.</p>${clips.map(([coach,id,cat,title])=>`<p>${cat} · <a target="_blank" rel="noopener noreferrer" href="${youtube(id)?'https://www.youtube.com/watch?v=':'https://vimeo.com/'}${videoId(id)}">${title} — ${coach}</a></p>`).join('')}</details>
 <details><summary>Training references</summary><p><a href="https://superdeker.com/pages/game-modes" target="_blank" rel="noopener noreferrer">SuperDeker game modes</a></p><p><a href="https://www.canadaballhockey.ca/en/page/about/equipment.html" target="_blank" rel="noopener noreferrer">Canadian Ball Hockey Association equipment</a></p><p><a target="_blank" rel="noopener noreferrer" href="https://howtohockey.com/how-to-raise-the-puck-and-improve-your-accuracy/">Coach Jeremy · lifting the puck</a></p><p><a target="_blank" rel="noopener noreferrer" href="https://portal.usahockey.com/cx/hockey-development-coordinator/coaching-development/8u_dryland_training-5.pdf">USA Hockey · wrist shot</a></p><p><a target="_blank" rel="noopener noreferrer" href="https://www.hockeycanada.ca/en-ca/hockey-programs/players/essentials/age-divisions/under-11">Hockey Canada · U11 development</a></p><p><a target="_blank" rel="noopener noreferrer" href="https://www.healthychildren.org/English/healthy-living/sports/Pages/Strength-Training.aspx">American Academy of Pediatrics · strength training</a></p><p>The short activities and diagrams are original practice suggestions. Follow your coach’s team rules.</p></details>`)
}


const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2)
function log(entry={},timed=false){
 const {type='SuperDeker',title='',date=day(),seconds=0,score='',note='',id}=entry
 const original=!!id
 modal(original?'Edit activity':'Log activity',`${timed&&activity>=3&&roundPlan(activity).k===2&&shotString()&&db.draftShots.date===day()?'<p>This also saves all '+shotString().length+' shots in today’s open round. Time counts once.</p>':''}<form id="record"><label>Activity<select name="type">${types.map(t=>`<option ${t===type?'selected':''}>${t}</option>`).join('')}</select></label>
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
 if(timed&&activity>=3&&roundPlan(activity).k===2&&shotString()&&db.draftShots.date===day()){
 db.entries.unshift(shotEntry(0))
 delete db.draftShots
 }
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
 return `<div class="section"><h2>My progress</h2>${logBtn}</div>${extra("progressLinks")}<div class="chips">${[['7','Last 7 days'],['30','Last 30 days'],['all','All time']].map(([k,label])=>btn('filter:'+k,label,'chip '+(filter===k?'active':''))).join('')}</div>
 <div class="stats">${[[lengthText(sum(sd)),'SuperDeker'],[scores.length?Math.max(...scores):'–','Best round'],[lengthText(sum(list.filter(e=>['Dryland','Fitness'].includes(e.type)))),'Dryland & fitness'],[lengthText(sum(list)),'All activities']].map(([v,l])=>`<div><b>${v}</b>${l}</div>`).join('')}</div>
 ${shotSummary(list)}${historyPanel(list)}${patches()}<div class="panel"><h3>Last 7 days · all activities</h3><div class="chart">${days.map(d=>`<span>${d.seconds?d.seconds<60?d.seconds+'s':Math.round(d.seconds/60)+'m':'–'}<i style="height:${105*d.seconds/max}px;${d.seconds?'':'background:#dbe2eb'}"></i>${d.name}</span>`).join('')}</div></div>
 <div class="section"><h3>Activity log · ${list.length}</h3>${btn('download','Back up log')}</div>
 ${list.map(e=>`<div class="entry"><div><b>${esc(e.title)}</b><small>${esc(e.date)} · ${esc(e.type)}${e.score!==''?' · Score '+esc(e.score):''}</small>${e.shots?`<p>${e.shots.length} shots · ${shotCounts(e.shots).lift} lifted · ${shotCounts(e.shots).hits} in window</p>`:''}${e.note?`<p>${esc(e.note)}</p>`:''}</div><b style="margin-left:auto">${e.seconds?lengthText(e.seconds):''}</b>${e.shots||!e.seconds?btn('delete:'+e.id,'Delete'):btn('edit:'+e.id,'Edit')}</div>`).join('')||'<p class="panel">Nothing logged in this period. Try a drill or add an activity you’ve already done.</p>'}
 <small>Only saved in this browser. Use a backup to move your log to a new device.</small>`
}
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({puckClub:1,jersey:window.Academy?.jersey,entries:db.entries},null,2)],{type:'application/json'}))
 a.download='Puck-Club-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
function importEntries(data){
 if(data.puckClub!==1||!Array.isArray(data.entries))throw Error()
 const ids=new Set(db.entries.map(e=>e.id)),add=[]
 for(const v of data.entries){
 const {id,type,title,note,score,date,seconds,shots,zones}=v
 if(zones!==undefined&&(typeof zones!=='string'||typeof shots!=='string'||shots.length!==zones.length||!/^[0-8-]+$/.test(zones)||[...zones].some((z,i)=>z!=='-'&&zoneResult(z)!==shots[i])))throw Error()
 if(shots!==undefined&&(type!=='Shooting'||typeof shots!=='string'||!/^[glt]+$/.test(shots)))throw Error()
 if(![id,title,note,score,date].every(x=>typeof x==='string')||!/^[a-z0-9]{1,40}$/.test(id)||!types.includes(type)||!Number.isInteger(seconds)||seconds<0||seconds===0&&!shots&&title!=='Game reflection'&&!/^(Check · |Lift (?:[1-9]|10) · )/.test(title)||seconds>86400||title.length>70||note.length>130||!/^\d{0,4}$/.test(score)||!/^\d{4}-\d\d-\d\d$/.test(date)||day(new Date(date+'T12:00:00'))!==date||date>day())throw Error()
 if(!ids.has(id)){ids.add(id);add.push({id,type,title,note,score,date,seconds,shots,zones})}
 }
 return add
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
 if(data.jersey&&data.jersey!==window.Academy?.jersey){$('#result').textContent='Switch to the matching jersey first.';return}
 const add=importEntries(data)
 db.entries.push(...add);persist();close();notice(add.length+' activities added')
 }catch{$('#result').textContent='Choose an unedited Puck Club backup under 5 MB.'}
 }
}

const liftSteps=[
 ['Cup and slide','Keep the puck close','Stand sideways with knees soft. Start the puck near the heel of the blade by your back foot. Cup it gently. Slide it forward and stop. Do that twice without shooting.','193773113'],
 ['Rock and sweep','Move your weight','Start over your back foot. Sweep the puck toward the net as you move onto the front foot. Stay balanced. Try three easy low shots.','193774405'],
 ['First little lift','Open the blade a little','Start cupped. As the puck rolls toward the toe, turn the blade face slightly up just before release. Try three soft shots. No big scoop or high swing.','193789728'],
 ['Clear the pad','Pick a low window','Aim just above the pad mark. Point your blade toward that spot and finish low. Try three, rest, then see which felt easiest.','193773113'],
 ['Low or lifted?','Choose the height','Ask a grown-up to call “ice” or “up”. Keep the same smooth sweep. Open the face a little later for a lower shot. Try one of each.','193774405'],
 ['Pull and lift','Find a new lane','Pull the puck a little closer, settle it, then sweep toward the tape. Keep both feet steady. Try two gentle shots.','193782086'],
 ['Catch and lift','Start with a soft catch','Ask a coach for a slow pass. Cushion it, pause and find the low window before you shoot. Try twice.','193795563'],
 ['Touch, touch, shoot','Set up the last touch','Make two soft taps. Leave the puck beside you, shift forward and release toward the low target. Stop if you lose balance.','193780310']
]
const strengthIds=['212688412','226331667','212772216','429853609','250671160','290962076','409895928','275137474']
let stepNo=0
const resultNames={g:'Stayed low',l:'Lifted',t:'Hit window'}
const shotCounts=s=>({total:s.length,lift:s.replace(/g/g,'').length,hits:s.split('t').length-1})
function shotStats(s){
 const {total,lift,hits}=shotCounts(s)
 return `<div class="stats shotstats"><div><b>${total}</b>Shots</div><div><b>${lift}</b>Lifted</div><div><b>${hits}</b>In window</div></div>`
}
function shotSummary(entries){
 const all=entries.map(e=>e.shots||'').join('')
 return `<section class="panel"><h3>Shot practice</h3>${shotStats(all)}<small>${all?Math.round(shotCounts(all).lift/all.length*100)+'% lifted · ':''}Window hits count as lifted shots.</small>${btn('shotnav','Open shot counter '+icon('next'),'textbtn')}</section>`
}
function stepPanel(){
 const [title,cue,how,id]=liftSteps[stepNo]
 return `<span class="label">Drill ${stepNo+1} of ${liftSteps.length}</span><h3>${title}</h3><p>${how}</p>
 <div class="tip"><b>One cue</b>${cue}</div>
 <div class="actions">${btn('coachclip:'+id,icon('play')+' Watch a demo','primary')}${btn('stage:'+((stepNo+1)%liftSteps.length),stepNo===7?'Start over':'Next drill '+icon('next'))}</div>`
}
function shots(){
 return `<div class="section"><h2>Lift it over the pad</h2>${btn('review','Review a clip','primary')}</div>
 <div class="shotLaunch">${btn('challenge',icon('Shots')+(shotString()?'Resume shot map':'Try 3 shots'),'primary')}${extra("shotLinks")}${btn('shotnav','Quick counter')}${btn('station:2','Pad drills')}</div>
 <div class="shotguide"><div class="target"><svg viewBox="0 0 320 166" role="img" aria-label="A low pink target just above an imaginary goalie pad in an empty net">
 <defs><pattern id="net" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0L12 12M0 12L12 0" stroke="#b6d4e5" fill="none"/></pattern></defs>
 <rect x="29" y="12" width="262" height="142" rx="7" fill="url(#net)"/><path d="M26 154V21Q26 10 37 10H283Q294 10 294 21V154" fill="none" stroke="#dd2651" stroke-width="8"/><path d="M6 153H314" stroke="#89bace" stroke-width="3"/>
 <rect x="34" y="121" width="252" height="30" rx="6" fill="#374765"/><rect x="34" y="88" width="252" height="30" rx="6" fill="#dc0052"/><g fill="white" font-size="14" font-weight="bold" text-anchor="middle"><text x="160" y="108">Aim here</text><text x="160" y="141">Pad height</text></g></svg>
 <p>With a grown-up, mark a low window on an <b>empty net</b> with soft tape just above a pretend pad. Use a safe backstop, full gear at the rink and a soft practice puck at home. Clear the area first.</p></div>
 <div class="panel learn"><div class="stages">${liftSteps.map(([name],i)=>btn('stage:'+i,i+1,'chip '+(i===stepNo?'active':''),`aria-label="${name}" aria-pressed="${i===stepNo}"`)).join('')}</div>${stepPanel()}</div></div>
 <small>Warm up first. Pick one or two drills and take breaks. Stop for pain or tired hands. Save real pucks for a supervised shooting area. Never shoot at a person, phone or SuperDeker.</small>
 <div id="counter">${counter()}</div>
 <div class="section"><h2>Strength for shooting</h2>${btn('strength','All videos '+icon('next'),'textbtn')}</div>
 <p>Pick three moves with a grown-up on two non-consecutive days. After an easy warm-up, do one gentle round using the short “Try it” directions. Rest between moves. No weights needed.</p>
 <div class="strengthList">${strengthIds.map((id,i)=>{let c=clips.find(c=>c[1]===id);return c?btn('coachclip:'+id,icon('play')+c[3],'secondary'):''}).join('')}</div>
 <p class="tip"><b>For grown-ups</b>Work on the release first. Leg strength helps the weight shift. A steady trunk and shoulders help control the stick. Ask her coach to check stick length, flex and puck choice if she’s struggling.</p>`
}
const shotString=()=>db.draftShots?.sequence||''
function counter(){
 const s=shotString()
 return `<section class="panel"><div class="section"><h2>Shot counter</h2>${btn('undo','Undo','secondary',s?'':'disabled')}</div>
 <p>Tap once per shot from a safe spot. Use “Lifted” if it got off the ice but missed the window.</p>
 <div aria-live="polite">${shotStats(s)}</div>
 <div class="shotkeys">${Object.entries(resultNames).map(([k,n])=>btn('count:'+k,'+ '+n,'primary')).join('')}</div>
 <small>${s?'Last shot · '+resultNames[s.at(-1)]+' · '+db.draftShots.date:'This round saves on this device as you go.'}</small>
 ${s?`<p class="tip">${s.length%3===0?'Rest a moment. ':''}${s.endsWith('t')?'That’s the window! Try to repeat the same smooth finish.':s.endsWith('l')?'You got lift. Look at the tape first and point your blade there.':'Try a slow sweep. Let the blade open just a little near the end.'}</p>`:''}
 <div class="actions">${btn('finishshots','Save round','primary',s?'':'disabled')}${btn('mapStart','Shot map')}${btn('review','Review a clip')}${btn('showcounts','Progress')}</div></section>`
}
function addShot(k){
 if(run?.plan&&shotString()&&db.draftShots.date!==day())return
 if(k&&db.draftShots?.date&&db.draftShots.date!==day()&&shotString()){
 modal('Previous round',`<p>Save your previous round before starting today’s shots.</p>${btn('finishshots','Save round','primary')}`);return
 }
 saveTap(k)
 if($('#padStats'))$('#padStats').innerHTML=padStats();else $('#counter').innerHTML=counter()
}
function finishShots(){
 const s=shotString()
 if(!s)return
 const back=$('#zoneBoard')&&box.open&&db.draftShots.date===day()?'mapStart':'close'
 modal('Save shot round',`${shotStats(s)}<p>Saving to Progress for ${db.draftShots.date}.</p><label>Practice minutes (optional)<input id="roundtime" type="number" min="0" max="1440" placeholder="0" inputmode="numeric"></label><p role="alert" id="err"></p><div class="actions">${btn('commitshots','Save to progress','primary')}${btn(back,'Keep counting')}</div>`)
}
function commitShots(){
 const seconds=Number($('#roundtime').value)*60
 if(!shotString()||!$('#roundtime').checkValidity()||!Number.isInteger(seconds)||seconds<0||seconds>86400){$('#err').textContent='Enter whole minutes or leave this blank.';return}
 const round=shotEntry(seconds)
 db.entries.unshift(round)
 delete db.draftShots;persist();close();recap(round)
}
function goShots(){close();page='Shots';render();scrollTo(0,0)}
function setStage(i){stepNo=i;goShots()}
function strength(){close();page='Drills';skill='Strength';mode='Videos';query='';render();scrollTo(0,0)}
function coachclip(id){const i=clips.findIndex(c=>c[1]===id);if(i>=0)clip(i)}


let videoURL='',marks=[],captures=[]
function releaseVideo(){
 window.Academy?.clearVideo()
 if(videoURL)URL.revokeObjectURL(videoURL)
 videoURL='';captures=[];marks=[]
}
function review(){
 modal('Shot replay',`<p>Ask a grown-up to film one or two shots from the side, safely behind a barrier. Hold the phone level and still. Keep feet, hands, blade, puck and net in view. Avoid faces, names and other children.</p>
 <label class="choose">Record or choose a short clip<input id="movie" type="file" accept="video/*"></label>
 <small>Plays on this device. Puck Club never sends or saves the clip. Your phone may keep its own recording.</small>
 <div id="replay"></div>`,true)
 $('#movie').onchange=()=>loadMovie($('#movie').files[0])
}
function loadMovie(file){
 if(!file)return
 releaseVideo()
 videoURL=URL.createObjectURL(file)
 $('#replay').innerHTML=`<div class="viewer"><video muted playsinline preload="auto" id="film" aria-label="Shot replay"></video><div id="markers"></div></div>
 <div id="videoUI" hidden>
 <input aria-label="Video position" type="range" id="seek" min="0" max="1" value="0" step=".001">
 <div class="transport">${btn('scrub:-1','−.03s')}${btn('movieplay','Play','primary')}${btn('scrub:1','+.03s')}<select aria-label="Playback speed" id="speed"><option value="0.25">¼ speed</option><option value="0.5">½ speed</option><option value="1">Normal</option></select></div>
 <small id="timecode"></small>
 ${extra("aiUI")}<details open><summary>Check the height</summary><p>Pause when the puck reaches the net. Tap the top of the pretend pad on the video, then tap the bottom of the puck in the same frame. Only compare marks at the net.</p>
 <p id="markNote" role="status">Pause and tap the pad line first.</p>${btn('resetmarks','Clear marks')}</details>
 <details open><summary>Get a shooting tip</summary>
 <p>Watch the replay together. Pick what you see. Tips use your choices and marks. These manual checks work even without the pose tool.</p>
 ${[['What happened?','Not sure','Stayed flat','Lifted, below the line','Cleared the pad','Too high'],['Weight shift','Not sure','Stayed back','Moved forward'],['Blade at release','Not sure','Stayed closed','Opened a little','Big upward scoop'],['Balance at the finish','Not sure','Steady','Fell out of position']].map(([label,...opts],j)=>`<label>${label}<select id="obs${j}">${opts.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select></label>`).join('')}
 <div class="actions">${btn('tip','Give me a tip','primary')}</div><div id="advice" role="status"></div></details>
 <details open><summary>Make a three-frame review</summary><p>Pause at setup, release and finish. Save one picture for each moment. If you want feedback here, a grown-up can attach the sheet in ChatGPT. Only share what you’re comfortable sharing.</p>
 <div id="photos"></div></details>
 </div><p id="movieErr" role="alert">Opening clip…</p>`
 const v=$('#film'),seek=$('#seek')
 v.onerror=()=>{$('#movieErr').textContent='This device couldn’t play that clip. Try an MP4 recorded in H.264.';$('#videoUI').hidden=true}
 v.onloadedmetadata=()=>{v.playbackRate=.25;seek.max=v.duration||1}
 v.onloadeddata=()=>{$('#movieErr').textContent='';$('#videoUI').hidden=false;seek.max=v.duration||1;updateTime();photoUI()}
 function updateTime(){seek.value=v.currentTime;$('#timecode').textContent=v.currentTime.toFixed(2)+'s / '+v.duration.toFixed(2)+'s'}
 v.ontimeupdate=updateTime
 v.onplay=()=>{clearMarks();$('[data-action=movieplay]').textContent='Pause'}
 v.onpause=()=>{if(v!==$('#film'))return;$('[data-action=movieplay]').textContent='Play';updateTime()}
 seek.oninput=()=>{v.pause();clearMarks();v.currentTime=Number(seek.value)}
 $('#speed').onchange=e=>v.playbackRate=Number(e.target.value)
 v.onclick=e=>{
 if(!v.paused){v.pause();return}
 if(v.seeking||!v.videoWidth)return
 const r=v.getBoundingClientRect()
 if(marks.length===2)clearMarks()
 marks.push([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height])
 $('#markers').innerHTML=marks.map(([x,y],i)=>`<i class="marker ${i?'puckmark':''}" style="left:${x*100}%;top:${y*100}%"></i>`).join('')
 if(marks.length===1){$('#markNote').textContent='Pad marked. Now tap the bottom of the puck.';return}
 const diff=marks[0][1]-marks[1][1]
 const uncertain=Math.abs(diff)<.015
 $('#obs0').value=uncertain?'0':diff>0?'3':'2'
 $('#markNote').textContent=(uncertain?'Too close to tell.':diff>0?'The puck looks above your line.':'The puck looks below your line. If it stayed flat, choose that below.')+' Camera angle and blur can affect this estimate.'
 $('#advice').innerHTML=''
 }
 $('#videoUI').onchange=e=>{if(e.target.id.startsWith('obs'))$('#advice').innerHTML=''}
 window.Academy?.initAI()
 v.src=videoURL
}
function clearMarks(){
 if(marks.length===2){$('#obs0').value='0';$('#advice').innerHTML=''}
 marks=[];$('#markers').innerHTML='';$('#markNote').textContent='Pause and tap the pad line first.'
}
function scrub(n){const v=$('#film');v.pause();clearMarks();v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+n*.03))}
function tip(){
 const [result,weight,blade,balance]=[0,1,2,3].map(i=>Number($('#obs'+i).value))
 let [s,t]=balance===2?[1,'Start on two steady feet. Slow the sweep and freeze for one second at the finish.']:
 blade===3?[2,'Keep your stick low. Use a small turn of the blade near the end instead of a big scoop.']:
 weight===1?[1,'Try rocking gently from your back foot to your front foot as you sweep. Finish steady.']:
 result===4?[3,'Aim lower. Keep the blade cupped a little longer and finish pointing at the low tape.']:
 result===3?[4,'You cleared it! Use the same smooth motion and see whether you can choose low or lifted.']:
 blade===1||result===1?[2,'Start cupped, then let the face open just a little as the puck moves toward the toe. Watch the last instant before it leaves.']:
 result===2?[3,'Some lift is a good start. Aim at one spot just above the mark and point your blade there. Keep the swing short.']:
 [0,'I need a clearer view. Replay slowly and look for the puck starting near the heel of the blade.']
 $('#advice').innerHTML=`<div class="tip"><b>One thing to try</b>${t}</div><div class="actions">${btn('stage:'+s,'Close clip & try '+liftSteps[s][0])}</div>`
}
const labels=['Setup','Release','Finish']
function photoUI(){
 $('#photos').innerHTML=`<div class="actions">${captures.length<3?btn('freeze','Save '+labels[captures.length].toLowerCase()+' frame','primary'):btn('sheet','Download review sheet','primary')}${captures.length?btn('unfreeze','Undo frame'):''}</div><div class="frames"></div><small>Closing replay clears these frames from the app. A downloaded sheet stays on your device. No sound or original file name is included.</small>`
 captures.forEach(c=>$('.frames').append(c))
}
function freeze(){
 const v=$('#film');v.pause()
 if(!v.videoWidth||v.seeking||captures.length>=3)return
 const c=document.createElement('canvas'),scale=Math.min(1,1100/v.videoWidth,900/v.videoHeight)
 c.width=v.videoWidth*scale;c.height=v.videoHeight*scale
 c.getContext('2d').drawImage(v,0,0,c.width,c.height);c.dataset.time=v.currentTime.toFixed(2)
 captures.push(c);photoUI()
}
function sheet(){
 if(captures.length!==3)return
 const c=document.createElement('canvas'),w=captures[0].width,h=captures[0].height
 c.width=w;c.height=(h+48)*3
 const ctx=c.getContext('2d');ctx.fillStyle='#080f30';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='white';ctx.font='bold 23px sans-serif'
 captures.forEach((f,i)=>{let top=i*(h+48);ctx.fillText(labels[i]+'   '+f.dataset.time+'s',16,top+33);ctx.drawImage(f,0,top+48)})
 const a=document.createElement('a');a.href=c.toDataURL('image/jpeg',.94);a.download='Shot-review.jpg';a.click()
}


document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-action]');if(!el)return
 const [action,value]=el.dataset.action.split(':'),i=Number(value)
 const handlers={
 nav(){page=value;if(window.Academy)history.replaceState(null,'','#'+value.toLowerCase());render();scrollTo(0,0)},
 close,settings,download,import:restore,
 challenge,mapStart,zone(){markZone(zoneResult(value),value)},outside(){markZone(value)},mapUndo(){markZone('')},
 report(){page='Progress';filter='all';close();scrollTo(0,0)},quizStart,pick(){pick(i)},nextQuiz,sayQuiz,
 station(){station(i)},series(){station(circuits[i][0],i)},detail(){detail(i)},motion:toggleMotion,circuit(){startCircuit(i)},replace(){startCircuit(i,true)},resumeOld,returnRound:resumeOld,
 padCount(){addShot(value)},padUndo(){addShot('')},
 boardVideos(){close();page='Drills';mode='Videos';query='';skill='SuperDeker';render();scrollTo(0,0)},
 sound(){db.sounds=!db.sounds;persist();chime();settings()},
 parent(){gate($('#extra'),'Open video and coaching resources for adults.','guide');box.scrollTop=box.scrollHeight},
 guide(){if(checkGate())guide()},
 familyGate,familyEdit,familySave,family,familyUnlock(){if(checkGate())family()},drive(){drivePlayer(i)},
 youtube(){db.yt=!db.yt;persist();guide();$('dialog details').open=true},
 lock(){videoAccess=false;settings()},
 start(){queued=true;train(next()<0?0:next())},train(){train(i)},
 begin(){delete db.pending;begin(value==='free')},
 resume(){begin(db.pending.free,db.pending.elapsed)},
 toggle(){if(run.start){stopTimer();run.last=-1;tick()}else startTick()},
 reset(){stopTimer();const saved=db.pending;modal('Reset timer?',`<p>Discard ${lengthText(saved.elapsed)} of unsaved time?</p><div class="actions">${btn('confirmreset','Reset timer','primary')}${btn('keep','Keep time')}</div>`)},
 keep(){begin(db.pending.free,db.pending.elapsed,true)},
 confirmreset(){delete db.pending;persist();run=null;if(activity>=3)oldPlan();else train(activity)},
 finish(){stopTimer();const seconds=elapsed(),plan=run.plan;run=null;if(plan){log({title:plan.name,type:plan.type,seconds},true);return}log({title:activity===0&&db.pending.free?'SuperDeker stopwatch':lineup()[activity][0],type:lineup()[activity][3],seconds},true)},
 log(){log()},edit(){log(db.entries.find(e=>e.id===value))},
 delete(){modal('Delete activity?',`<p>This removes one entry from this device.</p><div class="actions">${btn('remove:'+value,'Delete entry','primary')}${btn('close','Cancel')}</div>`)},
 remove(){db.entries=db.entries.filter(e=>e.id!==value);persist();close();notice('Entry removed')},
 filter(){filter=value;render()},
 play(){openPlay(i)},step(){showFrame(i)},animate(){showFrame(plays[which][3][frame+1]?frame:0,true)},
 read(){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(plays[which][3][frame].slice(8).join('. ')))},
 answer(){const p=plays[which];$('#feedback').textContent=i===p[6]?'You got it! '+p[2]:'Have another look. '+p[2];$('#feedback').className='tip';$('#feedback').scrollIntoView({block:'nearest'})},
 playlog(){log({type:'Playbook',title:plays[which][0]})},
 cat(){skill=value;render()},shelf(){mode=value;if(mode==='Latest'){query='';skill='All skills'}render()},clear(){window.Academy?.resetFilter();mode='Videos';skill='All skills';query='';render()},
 preview(){preview(i)},stage(){setStage(i)},coachclip(){coachclip(value)},strength,shotnav(){goShots();$('#counter').scrollIntoView()},showcounts(){page='Progress';render();scrollTo(0,0)},
 count(){addShot(value)},undo(){addShot('')},finishshots:finishShots,commitshots:commitShots,review,tip,resetmarks:clearMarks,freeze,unfreeze(){captures.pop();photoUI()},sheet,
 scrub(){scrub(i)},movieplay(){const v=$('#film');if(v.paused)v.play().catch(()=>{$('#movieErr').textContent='Could not play. Try an MP4.'});else v.pause()},clip(){clip(i)},video:watch,allow(){if(checkGate()){videoAccess=true;watch()}},
 hidevideo(){clip(selectedClip)},
 demo(){
 const demo=$('#puckDemo')
 if(demo.animationsPaused()){demo.unpauseAnimations();el.textContent='Pause demo'}
 else{demo.pauseAnimations();el.textContent='Play demo'}
 },
 favourite(){const id=clips[selectedClip][1];db.favourites=db.favourites.includes(id)?db.favourites.filter(s=>s!==id):[...db.favourites,id];persist();clip(selectedClip)},
 cliplog(){const [,,cat,title]=clips[selectedClip];log({type:({'Game sense':'Playbook','Puck control':'Stickhandling','Strength':'Dryland'})[cat]|| (types.includes(cat)?cat:'Other'),title})}
 }
 handlers[action]?.()
})
window.addEventListener('hashchange',()=>{if(box.open)close();page=routePage();render();scrollTo(0,0)})
function routePage(){return ({'#academy':'Academy','#drills':'Drills','#shots':'Shots','#playbook':'Playbook','#progress':'Progress','#map':'Shots','#quiz':'Playbook'})[location.hash]||'Today'}
page=routePage()
function openStationHash(){
 const number=['#superdeker','#driveway','#pad'].indexOf(location.hash)
 if(number>=0)station(number)
 if(location.hash==='#map')challenge()
 if(location.hash==='#quiz')quizStart()
 window.Academy?.route()
}
window.addEventListener('hashchange',openStationHash)
render()
openStationHash()
if(typeof fetch==='function'&&location.protocol==='https:'){refreshWeekly();window.addEventListener('pageshow',e=>{if(e.persisted)refreshWeekly()})}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./worker.js').catch(()=>{})

