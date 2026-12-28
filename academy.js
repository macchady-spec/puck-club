'use strict'
window.Academy=(()=>{
const players=['Red 09','Blue 12','Gold 17','Green 21']
let profile=0
try{profile=Math.max(0,players.indexOf(localStorage.getItem('puckClub.slot')))}catch{}
const key='puckClub.1'+(profile?'.'+profile:'')
const act=(a,label,c='secondary',attr='')=>btn('ac:'+a,label,c,attr)
const primary=(a,l)=>act(a,l,'primary')
const chip=(a,l,on)=>act(a,l,'chip '+(on?'active':''),'aria-pressed="'+!!on+'"')
const tip=(a,b)=>`<div class="tip"><b>${a}</b>${b}</div>`
const row=(a,b,c,n='')=>act(a,`<b>${n||icon('play')}</b><span><strong>${b}</strong><small>${c}</small></span>${icon('next')}`,'moveItem')
const sel=(id,label,opts,i=0)=>`<label>${label}<select id="${id}">${opts.map((v,j)=>`<option value="${j}" ${i===j?'selected':''}>${v}</option>`).join('')}</select></label>`
const choose=id=>Number($('#'+id).value)
const list=(a,make)=>'<div class="moveList">'+a.map(make).join('')+'</div>'
const bar=(a,b)=>`<div class="section"><h3>${a}</h3>${b}</div>`
const recent=(days=7)=>{const d=new Date();d.setDate(d.getDate()-days+1);return db.entries.filter(e=>e.date>=day(d))}
const record=(type,title,seconds,note='',score='',more={})=>({type,title,seconds,note,score,date:day(),id:uid(),...more})
const add=e=>{db.entries.unshift(e);persist()}
const progress=()=>{page='Progress';filter='all';close();scrollTo(0,0)}
function say(t){
 if(!db.sounds||!window.speechSynthesis)return
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(t);u.lang='en-CA';u.rate=.94;speechSynthesis.speak(u)
}
const teams=['Arctic Foxes','Fat Seals']
const team=()=>teams[db.team===1?1:0]
const season=['Training camp','Preseason','Regular season','All-Star Weekend','Playoffs','Championship','Off-season adventure']
const daysPlayed=()=>new Set(db.entries.map(e=>e.date)).size
const phase=()=>Math.floor(daysPlayed()/3)%season.length
function home(){
 return `<div class="customize">${act('planner',icon('clock')+' Build my practice','primary')}${act('card',shirt()+`<span>${players[profile]}<small>${season[phase()]}</small></span>`,'miniCard')}</div>
 ${db.session?act('resume',icon('play')+' Resume my plan · '+clock(db.session.elapsed),'textbtn'):''}`
}
function drillsLinks(){
 return `<div class="acHubLinks">${act('board','Board challenges')}${act('street','Driveway drills')}${act('lift','Lift steps')}${act('ice','Rink decisions')}</div>`
}
const menu=[
 ['planner','Build my practice','Choose a place, time and energy level.','clock'],
 ['lift','Over the pad','10 steps to a controlled forehand lift.','Shots'],
 ['pose','Shot studio','Compare frames and check your movement.','play'],
 ['board','SuperDeker','10 challenges and your own score history.','Drills'],
 ['street','Driveway','50 illustrated drills with equipment filters.','layers'],
 ['goal','Beat the goalie','A moving goalie and low targets.','Shots'],
 ['ice','Read the rink','Choose your next move on the ice.','Playbook'],
 ['card','My player card','Skills, gear and season rewards.','Progress'],
 ['coach','Coach’s corner','Game notes and practice reports.','Today'],
 ['profiles','Players & backups','Switch players or move a log.','gear']
]
function hub(){
 return `<div class="clubBanner">${shirt()}<div><span class="eyebrow">${team()} · ${players[profile]}</span><h2>${season[phase()]}</h2><p>Pick a mission or build a practice together.</p></div></div>${db.session?primary('resume','Resume my practice'):''}
 <div class="academyGrid">${menu.map(([a,t,s,i])=>act(a,`<span>${icon(i)}</span><strong>${t}</strong><small>${s}</small>`,'acTile')).join('')}</div>`
}
const boardMoves=[
 ['Soft hands','Guide the puck from side to side. Stop it without a clack.','M115 96Q200 67 285 96T115 96'],
 ['Eyes up','Pause the puck. Peek up and name a colour. Look back before you move.','M80 110L160 54 234 110 320 54'],
 ['Wide reach','Send the puck a little wider. Keep both feet planted.','M68 87L332 87 68 87'],
 ['Backhand boss','Catch on your backhand. Soften the stop and slide back.','M240 120Q66 95 98 50L241 81'],
 ['Figure eight','Trace two loops around imaginary dots. Cross in the middle.','M200 82C40 -52 40 215 200 82S360 215 200 82'],
 ['Toe drag alley','Reach just ahead. Use the toe to draw the puck back beside you.','M106 104Q285 5 274 68L242 126'],
 ['Traffic lights','Green means glide. Red means park the puck. Let a grown-up call it.','M98 107L164 73 221 99 305 57'],
 ['Coach says','Slide towards the side you hear. Pause at centre between calls.','M200 80L86 80 200 80 312 80 200 80'],
 ['My best touch','Use the board lights. Try a direct path between lights. Compare the same game each time.','M80 45L142 121 283 110 319 45'],
 ['Game day','On each light, stop, pull back a little, then go to the next light.','M76 120L130 41 128 83 274 106 258 79 320 50']
]
const boardTitle=(i,m)=>'Board '+(m+1)+' · '+boardMoves[i][0]
const boardScores=(i,m)=>db.entries.filter(e=>e.type==='SuperDeker'&&e.title===boardTitle(i,m)&&e.score!=='').sort((a,b)=>b.date.localeCompare(a.date))
function board(){
 modal('SuperDeker academy',`<p>Pick one focus. Use the same board game and round length when comparing scores.</p>${list(boardMoves,([t,c],i)=>row('bm-'+i,t,c,i+1))}`,true)
}
function boardDetail(i,m=0){
 const [t,c,path]=boardMoves[i],scores=boardScores(i,m).map(e=>+e.score),best=Math.max(1,...scores)
 modal(t,`${diagram([t,c,'',path],0)}<p>${c}</p>${tip('With a grown-up',setup[0]+' Warm up first. Use the diagram as an example. Follow real lights when playing a board game.')}
 <div class="chips">${[0,1,2].map(j=>chip('bm-'+i+'-'+j,'Game '+(j+1),m===j)).join('')}</div>
 ${scores.length?`<b>Best · ${Math.max(...scores)} points</b><div class="chart">${scores.slice(0,7).reverse().map(n=>`<span>${n}<i style="height:${Math.max(2,n/best*90)}px"></i></span>`).join('')}</div><small>Last seven scores · newest on right</small>`:'<small>No scores yet for this combination.</small>'}
 <div class="actions">${primary('brun-'+i+'-'+m,'45-second turn')}${act('bscore-'+i+'-'+m,'Enter a round')}${act('board','All challenges')}</div>`)
}
function score(i,m){
 modal('Record a board round',`<h3>${boardTitle(i,m)}</h3><label>Board points<input id="pointsAc" type="number" min="0" max="9999" inputmode="numeric"></label><label>Seconds played<input type="number" id="secsAc" min="1" max="3600" value="45"></label><p role="alert" id="messageAc"></p>${primary('bsave-'+i+'-'+m,'Save round')}`)
}
function saveBoard(i,m){
 const p=choose('pointsAc'),s=choose('secsAc')
 if(!$('#pointsAc').value||!Number.isInteger(p)||p<0||p>9999||!Number.isInteger(s)||s<=0||s>3600){$('#messageAc').textContent='Enter whole points and seconds.';return}
 add(record('SuperDeker',boardTitle(i,m),s,'',String(p))); boardDetail(i,m)
}
const lifts=[
 ['Cup the puck','Rock it forward without a shot. Does the puck stay beside your blade?',0],
 ['Smooth sweep','Slide two easy shots along the surface. Can you hear a smooth swish?',1],
 ['Move forward','Shift to your front foot as you sweep. Can you finish balanced?',1],
 ['First little lift','As you sweep, open the blade just a little near release. Did the puck lift?',2],
 ['Beat the pad','Put soft tape above the pretend pad. Can one gentle shot reach the tape?',3],
 ['Repeat the height','Keep your finish low and aim for the same stripe twice. What felt the same?',3],
 ['Pick a side','Call left or right. Point to that end of the stripe as you finish. Did it go there?',3],
 ['Move then shoot','Pull the puck sideways once, settle it and sweep. Still balanced?',5],
 ['Catch and shoot','Have a grown-up slide a slow pass from the side and move clear. Stop the puck. Check the lane before shooting. Did you catch it softly?',6],
 ['Read the opening','Have an adult call a covered side from a safe spot. Aim at the other side. Can you choose before you sweep?',7]
]
const liftDone=i=>db.entries.some(e=>e.title==='Lift '+(i+1)+' · '+lifts[i][0])
function lift(){
 modal('Over the pad',`<p>Try a step with a grown-up. Move on when it feels comfortable. You can revisit any step.</p>
 ${list(lifts,([t,c],i)=>row('ls-'+i,t,c,liftDone(i)?'✓':i+1))}`,true)
}
function liftStep(i){
 const [t,c,j]=lifts[i]
 modal(t,`<span class="label">Step ${i+1} of 10</span>${diagram([t,c,'',i===0?'M120 113L248 101':i===7?'M121 122L247 122 209 33':i===8?'M319 110L190 114 149 32':'M168 128Q157 98 206 33','pad'],2)}
 <h3>${c}</h3>${tip('Warm up together',setup[2]+' Rest after three gentle tries or sooner.')}
 <div class="actions">${btn('coachclip:'+liftSteps[j][3],'Watch a demo')}${btn('challenge','Shot map')}${primary('ld-'+i,'I feel ready')}${act('lift','All steps')}</div><small>Ready saves a skill check. Log shots and minutes separately.</small>`)
}
function ready(i){
 if(!liftDone(i))add(record('Shooting','Lift '+(i+1)+' · '+lifts[i][0],0,'Comfortable with this step.'))
 lift()
}

// Each pair changes the task or decision while keeping the same setup.
const streetPairs=[
 ['Quiet cradle','Make three soft touches. Stop in the middle.','Long and short','Alternate one long sweep with two tiny touches.','M85 92Q200 52 315 92T85 92'],
 ['Toe hook','Reach forward. Curl the ball back with the toe.','Hook and cross','After the hook, guide it to the other side.','M100 102Q296 8 261 74L206 127'],
 ['Backhand brake','Roll across and soften the backhand catch.','Backhand return','Use your backhand to send the ball back to the start.','M310 96L100 96 192 62'],
 ['Letter V','Draw a V slowly with the ball.','V and peek','Park at each tip and name a colour nearby.','M86 44L192 130 310 44'],
 ['Side pocket','Keep the ball beside one shoe, outside your toes.','Change pockets','Bring it across in front and park beside the other shoe.','M88 125Q184 21 314 125'],
 ['Around the island','Loop around one flat marker.','Reverse loop','Change direction after a full circle.','M136 117C44 0 358 0 269 117Q199 158 136 117','marker'],
 ['Pull around','Draw the ball back before the marker. Sweep around it.','Fake first','Start one way. Stop, then pull around the other way.','M96 112L142 65 127 114Q213 152 318 73','marker'],
 ['Gate glide','Pass the ball through two flat markers.','Through and park','Catch and hold still just beyond the gate.','M68 83L328 83','gate'],
 ['Eight track','Loop around both markers. Cross between them.','One loop, two loops','Trace one small circle then a full eight.','M200 88C30 -66 30 241 200 88S370 241 200 88','islands'],
 ['Slalom','Weave between two marks.','Return trip','Trace the weave backwards with your stick. Keep your feet still.','M42 116C97 -44 259 224 354 54','islands'],
 ['Tape line','Roll the ball along a chalk line.','Stop sign','Ask for a stop call. Freeze the ball on the line.','M52 80L342 80'],
 ['Call my side','A grown-up calls left or right. Slide to that side.','Opposite day','Slide to the opposite side of the call.','M198 96L76 96 310 96','caller'],
 ['Mirror hands','Copy a grown-up’s slow hand signal.','Freeze dance','Keep moving until the grown-up lowers their hand.','M152 101Q238 10 300 90L108 89','caller'],
 ['Soft delivery','Slide a gentle pass along the ground to a ready stick.','Catch and wait','Receive a return pass and count to two before passing back.','M78 124L316 45','partner'],
 ['Pass across','Roll a slow pass across your body.','Backhand post','Receive on your backhand. Settle before returning.','M326 111L83 58','partner'],
 ['Lead the stick','Pass to the spot a partner points to beside them.','Two targets','Wait for a partner to show a left or right stick target.','M193 126L111 56','partner'],
 ['Move the lane','Pull sideways to open a passing lane.','Fake the pass','Show a pass. Pause, move sideways and pass softly.','M99 125L240 125 302 42','partner'],
 ['Centre line','Roll one slow shot to the middle of the empty net.','Short finish','Keep the blade low and point to the middle after the shot.','M200 136L200 33','net'],
 ['Left post','Aim just inside the left post along the ground.','Right post','Switch to the right post. Use the same easy sweep.','M203 134L132 33','net'],
 ['Change the angle','Slide sideways and roll the ball into the net.','Sell the fake','Look one way, settle and roll to the other side.','M131 119L261 119 186 34','net'],
 ['Backhand roll','Use a gentle backhand along the ground.','Switch and roll','Move from forehand to backhand. Settle before rolling.','M296 117Q96 148 153 83L203 30','net'],
 ['Draw and send','Pull the ball towards you and roll it to the middle.','Quiet release','Repeat the pull. Try to make no slap sound.','M117 76L158 131 194 34','net'],
 ['Boardwalk','On the pad, cup a soft practice puck. Slide it forward and stop.','Heel to toe','Roll it along the blade without shooting.','M105 125L273 96','pad'],
 ['First stripe','Sweep a soft puck at a low stripe on the net.','Choose a window','Name the end of the stripe you want before your sweep.','M135 124L161 34','pad'],
 ['Pull and point','Move sideways on the pad. Point to the low stripe as you release.','Two touches','Make two soft touches before a gentle sweep to the stripe.','M277 115L147 115 195 34','pad']
]
const roads=streetPairs.flatMap(([a,b,c,d,path,kind],j)=>[0,1].map(v=>({
 t:v?c:a,c:v?d:b,kind,path:v?path.replace(/(\d+) (-?\d+)/g,(_,x,y)=>(400-Number(x))+' '+y):path,flip:v,j
})))
const gear=['Stick & soft ball','Flat markers','Partner','Empty net','Pad, soft puck & net']
const gearOf=r=>r.kind==='pad'?4:r.kind==='net'?3:['partner','caller'].includes(r.kind)?2:r.kind?1:0
function roadArt(r){
 const d=diagram([r.t,r.c,'',streetPairs[r.j][4],r.kind],r.kind==='pad'?2:1)
 return r.flip?d.replace('<svg ','<svg style="transform:scaleX(-1)" '):d
}
const roadSafe=r=>r.kind==='pad'?setup[2]:(r.kind==='net'?setup[1]:setup[1].replace(/Secure an empty net[^.]+\./,'No shooting.'))+(gearOf(r)===2?' A partner stays beyond stick reach. Only gentle ground passes together.':'')+(gearOf(r)===1?' Use flat chalk marks or tape.':'')
function street(k=0){
 const filtered=roads.map((r,i)=>({...r,i})).filter(r=>!k||gearOf(r)===k-1)
 modal('Driveway academy',`${sel('gearAc','What do you have?',['All setups',...gear],k)}<p>${filtered.length} drills · Use a closed driveway with an adult.</p>
 ${list(filtered,r=>row('road-'+r.i+'-'+k,r.t,gear[gearOf(r)],r.i+1))}`,true)
 $('#gearAc').onchange=()=>street(choose('gearAc'))
}
function roadDetail(i,k){
 const r=roads[i]
 modal(r.t,`<span class="label">${gear[gearOf(r)]} · ${i+1} / 50</span>${roadArt(r)}<h3>${r.c}</h3><small>Follow the ball from the pink ring. Orange dots are flat markers. Adapt the example to your side.</small>
 ${tip('Warm up with a grown-up',roadSafe(r)+' Rest after three shots. Stop sooner if tired.')}
 <div class="actions">${primary('rrun-'+i,'Start 45 seconds')}${act('street-'+k,'Back to list')}</div>`)
}
const warm=['Easy steps','March gently on the spot. Relax your shoulders.']
const dry=[['Skater stance','Bend your knees a little and stand tall again.'],['Quiet feet','Take one small step sideways and pause. Switch sides.'],['Flamingo','Hold a stable support. Lift one foot just off the floor. Switch.'],['Slow reach','Reach to one side with both feet flat. Come back to centre.'],['Wall press','With hands against a sturdy wall, bend your elbows slightly and push away.']]
const places=['Inside','SuperDeker','Closed driveway','Shooting pad','At the rink']
const durationsAc=[5,10,15,20,30]
const goals=['Coach’s choice','Puck control','Shooting','Balance','Passing','Game sense']
const checkSafety=()=>['Make room on a dry, clear floor. Wear grippy shoes. No stick or weights needed.',...setup,'Use full gear and follow your on-ice coach. A grown-up runs the timer from outside the rink.']
const lastFocus=()=>{
 const field=recent(14).find(e=>e.title==='Game reflection')?.note.split(' · ')[0]
 return goals.includes(field)?field:null
}
function planner(){
 modal('Build my practice',`<p>Pick what works today. You can always stop early.</p>
 ${db.session?tip('Paused plan',clock(db.session.elapsed)+' saved. Starting a different plan replaces this draft. '+act('resume','Resume')):''}
 ${sel('whereAc','Where are you?',places,1)}
 <div class="fieldpair">${sel('howAc','Minutes',durationsAc,2)}${sel('energyAc','How do you feel?',['Ready','Full of energy','Tired','Rest day'])}</div>
 ${sel('goalAc','My focus',goals)}<div id="kitAc"></div>
 <div class="actions">${primary('plan','Show my plan')}${act('rest','Rest today')}</div>`)
 const kit=()=>$('#kitAc').innerHTML=choose('whereAc')===2?sel('roadKit','Extra gear with your stick and soft ball',['None','Two flat markers','Passing partner','Empty net & backstop']):''
 $('#whereAc').onchange=kit;kit()
}
const task=(t,c,type='Dryland',art='',seconds=45)=>({t,c,type,art,seconds})
function boardTask(i,m){
 const [t,c]=boardMoves[i]
 return {...task(t,c,'SuperDeker','b'+i),board:i,game:m}
}
function roadTask(i){
 const r=roads[i]
 return task(r.t,r.c,r.kind==='pad'?'Shooting pad':'Street hockey','r'+i)
}
const iceMoves=[['Glide and look','Glide slowly with your coach. Name an open lane.'],['Ready stick','Show where you want the pass. Cushion a soft catch.'],['Soft edges','Glide on two feet. Follow a gentle curve with your coach.'],['Sweep','With your coach, aim a gentle sweep at a low target in an empty net.'],['Find space','Pass and skate into open space with your stick ready.']]
const mindTask=i=>task(plays[i][0],plays[i][4]+' '+plays[i][2],'Playbook','p'+i)
function build(k,mins,energy,g,kit=0){
 const f=goals[g]||goals[0],h=focusFor(shotRounds(db.entries)),n=recent().length
 const focus=g?f:lastFocus()||(k===3?'Shooting':k===1?'Puck control':k===0?'Balance':goals[1+n%5])
 const start=energy===2?Math.min(5,mins):mins,steps=[],pools=roads.map((_,i)=>i).filter(i=>[0,kit].includes(gearOf(roads[i]))).sort((a,b)=>gearOf(roads[b])-gearOf(roads[a]))
 const pref=focus==='Shooting'&&kit===3?34:focus==='Passing'&&kit===2?26:focus==='Puck control'?0:-1
 const shooting=focus==='Shooting'
 const pIndex=focus==='Passing'?0:focus==='Game sense'?2:playToday()
 let round=0
 for(let j=0;j<start;j++){
  let a
  if(!j)a=k===4?task(...iceMoves[0],'Skating'):task(...warm)
  else if(j===start-1)a=task('Cool down','Slow down. Take a drink. Name your favourite moment.',k===4?'Skating':'Dryland')
  else if(j===2&&shooting&&k!==3&&k!==4&&!(k===2&&kit===3))a=task('Read the shot','No shooting here. Imagine a goalie pad. Point at a low opening just above it. Which way is your blade facing?','Playbook')
  else if(j===1&&!k&&focus==='Puck control')a=task('Soft catches','Mimic catching a pass with empty hands. Soften your hands and let them move with the pretend puck.')
  else if(j%5===4||energy===2&&j%2===0||j===2&&['Passing','Game sense'].includes(focus)&&k!==4||focus==='Game sense'&&j%3===0)a=mindTask((pIndex+Math.floor(j/3))%plays.length)
  else if((!k||j%6===0||focus==='Balance'&&j%3===2)&&k!==4)a=task(...dry[(j+n)%dry.length])
  else if(k===1){
   const offset=({'Shooting':4,'Passing':3,'Game sense':6,'Balance':1})[focus]||0
   a=boardTask((offset+n+round++*(energy===1?3:1))%10,0)
  }
  else if(k===2){
   const preferred=pools.filter(i=>gearOf(roads[i])===kit)
   const pick=round===0&&pref>=0?pref:round%2===0&&preferred.length?preferred[(n+round/2)%preferred.length]:pools[(round+n)%pools.length]
   a=roadTask(pick);round++
  }
  else if(k===3){
   const l=lifts[[3,2,3,4,4,7,5,9][h[2]]]
   a=round++%3===0?task(l[0],l[1]+' Rest after three or sooner.','Shooting pad','r46'):roadTask(44+(round+n)%4)
  }else {
   const first=({'Shooting':3,'Passing':1,'Balance':2,'Game sense':4})[focus]||0
   a=task(...iceMoves[(first+round++)%iceMoves.length],'Skating')
  }
  steps.push(a,task('Rest','Breathe and take a sip of water.',a.type,'',15))
 }
 return {title:places[k]+' · '+start+' min',focus,safety:k===2&&kit!==3?setup[1].replace(/Secure an empty net[^.]+\./,'No shooting. Use only gentle touches and ground passes.'):checkSafety()[k],steps}
}
let plan
function makePlan(){
 const e=choose('energyAc')
 if(e===3){rest();return}
 plan=build(choose('whereAc'),durationsAc[choose('howAc')],e,choose('goalAc'),$('#roadKit')?choose('roadKit'):0)
 showPlan()
}
function showPlan(){
 modal(plan.title,`<div class="printAc"><h3>Focus · ${plan.focus}</h3><p>Each minute includes 45 seconds to try and 15 seconds to rest. Tired days stay at five minutes.</p>
 ${tip('With a grown-up',plan.safety+' Warm up before drills. Take breaks after three shots. Stop for tired hands, pain or dizziness.')}
 <ol>${plan.steps.filter((_,i)=>i%2===0).map(a=>`<li><b>${esc(a.t)}</b> · ${esc(a.c)}</li>`).join('')}</ol></div>
 <div class="actions">${primary('go','Start my plan')}${act('print','Print plan')}${act('planner','Change plan')}</div>`,true)
}
function rest(){
 modal('Rest day',`<p>Take the day off. Your season and patches stay with you.</p>${db.rest?.includes(day())?'Rest day saved.':primary('logrest','Mark a rest day')}`)
}

let active=false,timer,started=0,base=0,showing=-1,voice=null,wake=null,callIndex=-1,waiting
const totalTime=s=>s.steps.reduce((t,x)=>t+x.seconds,0)
function startPlan(p,replace=false){
 if(db.session&&!replace){
  waiting=p
  modal('A plan is paused',`<p>Resume your practice, or replace its unfinished time with this new turn.</p><div class="actions">${primary('resume','Resume')}${act('replace','Replace draft')}</div>`)
  return
 }
 db.session={...p,elapsed:0}
 persist();resume()
}
function turn(a){
 startPlan({title:a.t,steps:[a]})
}
function artOf(k){
 if(!k)return ''
 const i=Number(k.slice(1))
 if(k[0]==='b')return diagram([boardMoves[i][0],'','',boardMoves[i][2]],0)
 if(k[0]==='p')return rink(plays[i][3][0].slice(0,8),plays[i][3][1])
 if(k[0]==='r')return roadArt(roads[i])
 return ''
}
function resume(){
 const s=db.session
 if(!s)return
 modal(esc(s.title),`<div class="acTimer"><div id="turnTask"></div><div class="time" id="acClock"></div><small id="acTotal"></small>
 <div class="actions">${primary('pause','Pause')}${act('finish','Finish early')}${act('repeat','Hear again')}</div>
 <div id="voiceWrap">${act('voice','Voice controls','textbtn')}<small id="voiceMsg">Local voice only, where available. A grown-up can say pause, resume or repeat.</small></div></div>`)
 active=true;showing=-1;callIndex=-1;base=s.elapsed;started=Date.now();tickAc();if(active)timer=setInterval(tickAc,250)
 if(active&&navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{if(active)wake=w;else w.release()}).catch(()=>{})
}
function sample(){
 if(active&&started)db.session.elapsed=Math.min(totalTime(db.session),base+Math.floor((Date.now()-started)/1000))
}
function stop(){
 if(active){sample();persist()}
 active=false;clearInterval(timer);started=0;voice?.abort();voice=null;wake?.release().catch(()=>{});wake=null
}
function pause(){
 if(!active)return
 sample();base=db.session.elapsed;started=started?0:Date.now()
 $('[data-action="ac:pause"]').textContent=started?'Pause':'Resume'
 if(!started)window.speechSynthesis?.cancel()
 persist()
}
function repeat(){if(active){const a=db.session.steps[showing];say(a.t+'. '+a.c)}}
function tickAc(){
 if(!active)return
 const s=db.session,old=s.elapsed
 sample()
 if(s.elapsed>=totalTime(s)){chime();finishSession();return}
 if(s.elapsed!==old&&s.elapsed%5===0)persist()
 let left=s.elapsed,i=0
 while(left>=s.steps[i].seconds)left-=s.steps[i++].seconds
 const a=s.steps[i]
 if(i!==showing){
  showing=i;callIndex=-1
  $('#turnTask').innerHTML=`<h3>${esc(a.t)}</h3><p>${esc(a.c)}</p>${artOf(a.art)}<strong id="shoutAc" aria-live="polite"></strong>`
  repeat()
 }
 if([6,7].includes(a.board)&&left>=10&&Math.floor(left/5)!==callIndex){
  callIndex=Math.floor(left/5)
  const msg=(a.board===6?['Green','Red']:['Centre','Left','Centre','Right'])[callIndex%(a.board===6?2:4)]
  $('#shoutAc').textContent=msg;say(msg)
 }
 $('#acClock').textContent=clock(a.seconds-left)
 $('#acTotal').textContent=clock(totalTime(s)-s.elapsed)+' left in practice'
}
function voiceStart(){
 const msg=$('#voiceMsg'),R=window.SpeechRecognition||window.webkitSpeechRecognition
 if(voice){voice.abort();voice=null;msg.textContent='Microphone off.';return}
 try{
  if(!R||!('processLocally' in R.prototype))throw Error()
  const r=new R()
  r.processLocally=true;r.lang='en-US';r.continuous=true
  if(!r.processLocally)throw Error()
  r.onresult=e=>{
   if(!active||voice!==r)return
   const w=e.results[e.resultIndex][0].transcript.toLowerCase().replace(/[^a-z]/g,'')
   if(w==='repeat')repeat()
   if(w==='pause'&&started||w==='resume'&&!started)pause()
  }
  r.onend=()=>{if(voice===r){voice=null;msg.textContent='Microphone off. Tap Voice controls to restart.'}}
  r.onerror=()=>{voice=null;msg.textContent='Local speech unavailable. Use the buttons.'}
  r.start();voice=r;msg.textContent='Listening on this device. Tap Voice controls to stop.'
 }catch{msg.textContent='This browser lacks local speech controls. Use Pause and Hear again.'}
}
function finishSession(){
 const s=db.session
 if(!s)return
 stop()
 modal('Finish practice',`<h3>${clock(s.elapsed)} completed</h3><p>${esc(s.title)}</p>
 ${s.steps.length===1&&s.steps[0].board!==undefined?'<label>Board points (optional)<input type="number" id="scoreAc" min="0" max="9999"></label>':''}
 <div class="actions">${act('saveSession','Save to progress','primary',s.elapsed?'':'disabled')}${s.elapsed<totalTime(s)?act('resume','Keep going'):''}${act('drop','Discard draft')}</div><p id="messageAc" role="alert"></p>`)
}
function saveSession(){
 const s=db.session,p=$('#scoreAc')?.value||''
 if(!s?.elapsed)return
 if($('#scoreAc')&&!$('#scoreAc').checkValidity()){$('#messageAc').textContent='Use whole points from 0 to 9999.';return}
 let remaining=s.elapsed,totals={}
 for(const a of s.steps){
  if(!remaining)break
  const n=Math.min(a.seconds,remaining)
  totals[a.type]=(totals[a.type]||0)+n;remaining-=n
 }
 for(const [type,t] of Object.entries(totals)){
  const a=s.steps[0],single=s.steps.length===1
  const title=single&&a.board!==undefined?boardTitle(a.board,a.game):single?s.title:'My practice · '+type
  db.entries.unshift(record(type,title.slice(0,70),t,s.focus?'Focus · '+s.focus:'',p))
 }
 delete db.session;persist()
 if(s.clipId){
  modal('Drill saved',`<p>How did that feel?</p><div class="actions">${['Try again','Getting there','Feels smooth'].map((v,i)=>act('feel-'+i,v)).join('')}</div>`)
 }else progress()
}
function feel(i){db.entries[0].note=['Try again','Getting there','Feels smooth'][i];persist();progress()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&started)pause()})
window.addEventListener('pagehide',()=>{if(active&&started)pause()})

// Counts are per mode. A goalie round never invents a location for a miss.
const games=['Target practice','Beat the goalie','Breakaway','Championship shootout','Dad versus player']
let matchState
function goalie(){
 modal('Beat the goalie',`${netView('',false,true)}${tip('Before you play',setup[2]+' Warm up first. A grown-up calls the target from behind a barrier. No one stands in goal. Rest after each short round.')}
 ${list(games,(g,i)=>row('game-'+i,g,['Alternate low corners','Find the open side','One soft pull, then shoot','Choose the corner before a fake','Take turns. Only player shots count in Progress.'][i]))}`)
}
function game(i){
 matchState={i,hits:[],sides:[],left:Math.random()<.5}
 goalDraw()
}
function goalDraw(){
 const g=matchState,n=g.hits.length,duel=g.i===4,end=n===(duel?6:3),side=g.left?'left':'right',dad=duel&&n%2
 const call=(duel?(dad?'Dad. ':'Player. '):'')+(['Aim low','Find the gap','Pull, then shoot','Show a fake, then aim','Take turns'][g.i])+'. Low '+side+'!'
 const scores=g.hits.filter((_,i)=>!duel||i%2===0).filter(Boolean).length
 const goal=`<svg class="goalieAc" viewBox="0 0 400 218" role="img" aria-label="Low ${side} target">
 <defs><pattern id="mesh" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 0L14 14M14 0L0 14" stroke="#bbd8ef" fill="none"/></pattern></defs>
 <rect x="18" y="18" width="364" height="185" rx="10" fill="url(#mesh)" stroke="#d92550" stroke-width="9"/>
 <rect x="21" y="166" width="358" height="36" fill="#223b60"/><path d="M25 157H375" stroke="#ea0051" stroke-width="9"/>
 <g transform="translate(${g.left?83:317} 134)"><circle r="27" fill="#ec0051"/><circle r="17" fill="none" stroke="white" stroke-width="5"/><circle r="6" fill="white"/></g>
 <g transform="translate(${g.left?276:124} 0)" stroke="#112448" stroke-width="5" stroke-linejoin="round">
 <animateTransform attributeName="transform" type="translate" from="200 0" to="${g.left?276:124} 0" dur=".55s" fill="freeze"/>
 <path d="M-42 156L-55 88Q0 48 55 88L42 156Z" fill="#1179bd"/><path d="M-44 118H44" stroke="#b2eeff" stroke-width="17"/>
 <circle cy="56" r="30" fill="white"/><path d="M-22 46H22L16 70H-16ZM0 46V70M-18 58H18" fill="#b8d9f5"/>
 <path d="M-46 141L-83 169V194H-4L-7 148ZM46 141L83 169V194H4L7 148Z" fill="white"/>
 <path d="M-59 165V193M59 165V193" stroke="#3984cc" stroke-width="10"/><circle cx="-56" cy="113" r="22" fill="white"/><rect x="39" y="87" width="39" height="50" fill="white" rx="6"/></g></svg>`
 modal(games[g.i],`<div class="goalPlay"><span class="label">${duel?'Player · ':''}${scores} hit${scores===1?'':'s'} ${duel?' · Dad '+g.hits.filter((v,i)=>v&&i%2).length:''}</span>
 ${end?'<h3>Round complete. Take a break!</h3>':goal+'<h3>'+call+'</h3>'}
 <p>${n} attempt${n===1?'':'s'} ${n?'·':''} ${g.hits.map(h=>h?'★':'○').join(' ')}</p>
 <div class="actions">${end?'':primary('goalHit','Hit target')+act('low','Stayed low')+act('high','Lifted elsewhere')+act('call','Hear target')}
 ${n?act('gundo','Undo')+act('gsave','Save & rest',end?'primary':'secondary'):''}</div></div>`)
 if(!end){g.call=call;say(call)}
}
function tally(out){
 const g=matchState
 g.hits.push(out==='t');g.sides.push([g.left,out])
 g.left=g.i===0?!g.left:Math.random()<.5;goalDraw()
}
function saveGoal(){
 const g=matchState,r=g.sides.filter((_,i)=>g.i!==4||i%2===0)
 if(!r.length)return
 const e=record('Shooting',games[g.i],0,'Low targets','',{shots:r.map(x=>x[1]).join(''),zones:r.map(([left,v])=>v==='t'?(left?'3':'5'):'-').join('')})
 add(e);matchState=null;recap(e)
}

// The team attacks towards the right. Positions are in the same 600 by 292 rink as the playbook.
// Start player, teammate, opponent, puck, option A and option B.
const reads=[
 ['Two on one','The defender is closing on you. Where should the puck go?','Pass across','Shoot through the stick','Your teammate has a clear lane. Pass ahead of the defender’s stick.',[383,82,465,222,445,96,397,90,465,222,540,110],1],
 ['Corner support','Your teammate has the puck in the corner. Where can you help?','Open slot','Same corner','Show your blade in clear ice and give your teammate room.',[370,155,548,55,510,108,533,54,445,182,554,55],0],
 ['Protect our net','Grey is coming towards our left net. Where do you skate?','Middle','Far boards','Get between the puck and our net. Keep your stick low.',[226,213,288,60,195,92,180,94,109,125,163,252],0],
 ['Breakout','Your teammate has the puck behind our goal line. Where can you receive it?','Wide lane','Into traffic','Move wide so the pass can go around the forechecker.',[134,182,44,201,177,145,61,202,214,246,192,134],0],
 ['Give and go','You just passed. Where can you get it back?','Ahead in space','On top of the pass','Move beyond the defender into a new passing lane.',[255,201,356,86,325,211,342,93,400,151,344,72],0],
 ['Loose puck','Your teammate is closer to the loose puck. Where can you help?','Support behind','Race to the same spot','Let your teammate collect it. Be ready for a short pass.',[291,125,399,65,443,140,419,47,341,140,422,49],0],
 ['Rebound','A shot comes off the far pad. Where can you play it?','Loose puck','Inside the crease','Stay outside the crease. Look for the loose puck and keep your stick down.',[375,184,449,59,482,118,498,207,496,206,544,148],0],
 ['Cut off a pass','Grey wants to pass across the middle. Where can your stick help?','Passing lane','Behind the puck','Cover the space between the puck and the middle. No contact.',[207,197,121,199,261,49,243,60,191,101,320,88],0],
 ['Clear shooting lane','The defender has taken away your pass. Where can the puck go?','Open net lane','Through grey','The defender is in the passing lane. Look for an open part of the net.',[424,98,478,232,455,169,438,100,547,147,478,232],1],
 ['Change lanes','Grey is blocking the boards. Where can you carry the puck?','Open middle','Straight at grey','Turn into the open ice before the defender can close the gap.',[287,58,413,231,367,57,301,64,335,164,391,55],2]
]
let iq
function ice(){
 const done=new Set(db.entries.filter(e=>e.title.startsWith('Rink read #')).map(e=>e.title))
 modal('Read the rink',`<p>Ten plays with ten layouts each. We attack the right net. Pick a spot on the ice and watch the result.</p><b>${done.size} of 100 explored</b>
 ${list(reads,([t,q],i)=>row('read-'+i,t,Array.from({length:10},(_,v)=>done.has(readTitle(i,v))).filter(Boolean).length+' / 10 layouts',i+1))}`,true)
}
const readTitle=(i,v)=>'Rink read #'+(10*i+v+1)+' · '+reads[i][0]
function layout(i,v){
 const a=reads[i][5].slice(),d=v%5-2
 a[0]+=d*13;a[1]+=d*6;a[4]+=d*6;a[5]-=d*4
 if([0,8,9].includes(i)){a[6]+=d*13;a[7]+=d*6}
 else if([2,7].includes(i)){a[6]+=d*6;a[7]-=d*4}
 if([1,2,3,4,5,7,9].includes(i)){a[8]+=d*5;a[9]+=d*6}
 if(v>=5)for(let j=1;j<a.length;j+=2)a[j]=292-a[j]
 return a
}
function read(i,v){
 if(v===undefined){
  v=Array.from({length:10},(_,j)=>j).find(j=>!db.entries.some(e=>e.title===readTitle(i,j)))??0
 }
 iq={i,v,start:Date.now(),flip:Math.random()<.5,answer:null}
 drawRead()
}
function drawRead(){
 const {i,v,flip,answer}=iq,[t,q,a,b,c,,mode]=reads[i],p=layout(i,v),start=p.slice(0,8),end=start.slice()
 const selected=answer!==null,x=8+(answer||0)*2
 if(mode!==1){end[0]=p[x];end[1]=p[x+1]}
 if(mode){end[6]=p[x]+(mode===2?13:0);end[7]=p[x+1]}
 const choices=flip?[1,0]:[0,1]
 const pins=choices.map((k,j)=>act('pin-'+k,'<span>'+(j?'B':'A')+'</span>','pinAc',`aria-label="Spot ${j?'B':'A'}" style="left:${p[8+k*2]/6}%;top:${p[9+k*2]/2.92}%"`)).join('')
 modal(t,`<span class="label">Layout ${v+1} of 10 · Attack →</span><h3>${q}</h3>
 <div class="iceAc">${rink(start,selected?end:null)}${selected?'':pins}</div><small>Pink is you · Blue is your teammate · Grey is the opponent · Black is the puck.</small>
 ${selected?tip(answer?'Try the other lane · '+a:'Good read · '+a,c)+`<div class="actions">${answer?primary('correct','Show the open lane'):primary('another','Next layout')}${act('ice','Choose play')}</div>`:`<div class="actions">${choices.map((k,j)=>act('pin-'+k,(j?'B':'A')+' · '+[a,b][k])).join('')}${act('iqsay','Listen')}</div>`}`,true)
 if(selected)document.querySelectorAll('.iceAc .piece').forEach((el,j)=>{
  const n=j*2
  if(start[n]===end[n]&&start[n+1]===end[n+1])return
  el.animate([{transform:'translate('+start[n]+'px,'+start[n+1]+'px)'},{transform:'translate('+end[n]+'px,'+end[n+1]+'px)'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:1100,fill:'forwards'})
 })
}
function pin(a){
 if(iq.answer!==null)return
 iq.answer=a
 add(record('Playbook',readTitle(iq.i,iq.v),Math.min(120,Math.max(1,Math.round((Date.now()-iq.start)/1000))),a?'Reviewed together':'Found open ice'))
 drawRead()
}
const skills=['Shooting accuracy','Puck control','Skating','Passing','Hockey IQ','Balance','Shot elevation']
const checks=['Aim at the stripe three times.','Stop softly on three lights.','With a coach, hold three glides.','Send three gentle passes to a target.','Try three rink decisions.','Try three supported balance pauses.','Try three gentle lifts at the pad.']
function marks(i){return db.entries.filter(e=>e.title==='Check · '+skills[i]&&['0','1','2','3'].includes(e.score)).sort((a,b)=>b.date.localeCompare(a.date))}
function gearRoom(level){
 const stick='<svg viewBox="0 0 50 50"><path d="M42 4L23 42H6" fill="none" stroke="#697c9c" stroke-width="6" stroke-linejoin="round"/><path d="M41 6L37 14" stroke="#132446" stroke-width="7"/></svg>'
 const helmet='<svg viewBox="0 0 50 50"><path d="M5 27Q4 5 24 5T45 27H20V38H7Z" fill="#ffc842" stroke="#543914" stroke-width="3"/><path d="M26 28L32 44H43V28M27 35H43" stroke="#5a667b" fill="none" stroke-width="3"/></svg>'
 return `<div class="acGear">${level>=6?'<span>'+stick+'Silver stick</span>':''}${level>=7?'<span>'+helmet+'Gold helmet</span>':''}${level===9?'<span>★ Captain</span>':''}</div>`
}
const palette=['#de1454','#0d5ab3','#7942b1','#008473','#dd5913','#233551']
function shirt(){
 const col=palette[db.colour]||palette[profile],num=players[profile].split(' ')[1]
 return `<svg class="shirtAc" viewBox="0 0 150 128" aria-label="Jersey ${num}" role="img">
 <path d="M53 7L21 20 3 84 29 95 39 72 37 120H113L111 72 121 95 147 84 129 20 97 7Z" fill="${col}" stroke="white" stroke-width="4"/>
 <path d="M53 8Q75 47 97 8M39 100H111M13 64L33 72M137 64L117 72" stroke="white" fill="none" stroke-width="7"/>
 <text x="75" y="85" fill="white" text-anchor="middle" font-size="55" font-family="Club" font-weight="900">${num}</text></svg>`
}
const awards=['Home jersey','Ice jersey','Violet jersey','Forest jersey','Sunset jersey','Midnight jersey','Silver stick','Gold helmet','Aurora background','Captain’s card']
function card(){
 const days=daysPlayed(),level=Math.min(days,9)
 modal('My player card',`<div class="clubBanner tier${level}">${shirt()}<div><span class="eyebrow">${team()} · Season ${1+Math.floor(days/21)}</span><h2>${players[profile]}</h2><p>${season[phase()]} · ${days*10} XP</p><b>${awards[level]}</b></div></div>
 <div class="actions">${teams.map((t,j)=>chip('team-'+j,t,t===team())).join('')}${palette.map((c,j)=>act('dye-'+j,'','dyeAc',`style="background:${c}" aria-label="${awards[j]}" ${j<=level||j===profile?'':'disabled'}`)).join('')}</div>
 <small>Earn 10 XP per day you try something, including reflection. Nothing disappears on rest days. Every three active days starts a new stage.</small>
 ${bar('Skill checks',act('check','Add a check'))}<p>Successes in three tries, observed by a grown-up. Unchecked skills stay blank.</p>
 ${skills.map((t,i)=>{const [a,b]=marks(i);return `<div class="gradeAc"><b>${t}</b><span>${a?a.score+'/3':'—'} ${b?' · was '+b.score:''}</span></div>`}).join('')}
 <h3>Trophy room</h3>${gearRoom(level)}<div class="chips">${awards.map((a,j)=>`<span class="label">${j<=level?'★ '+a:a+' · '+j*10+' XP'}</span>`).join('')}</div>${patches()}`,true)
}
function check(){
 modal('Skill check',`<p>With a grown-up, record three tries from a familiar drill. Always use the same setup. Skip if tired.</p>${sel('skillAc','Skill',skills)}<p id="checkText">${checks[0]}</p>${sel('hitsAc','Successful tries',['Choose','0','1','2','3'])}${primary('saveCheck','Save observation')}<small id="messageAc"></small>`)
 $('#skillAc').onchange=()=>$('#checkText').textContent=checks[choose('skillAc')]
}
function saveCheck(){
 if(!choose('hitsAc')){$('#messageAc').textContent='Choose the number of successes first.';return}
 add(record('Other','Check · '+skills[choose('skillAc')],0,'Three tries',String(choose('hitsAc')-1)));card()
}

function coach(days=7){
 const month=days===30,logs=recent(days),shots=logs.map(e=>e.shots||'').join(''),s=shotCounts(shots)
 const prev=recent(days*2).filter(e=>!logs.includes(e)),prevShots=shotCounts(prev.map(e=>e.shots||'').join(''))
 const pp=(a,b)=>b?Math.round(100*a/b)+'%':'—'
 const videoList=[...new Set((db.opened||[]).filter(x=>{const d=new Date();d.setDate(d.getDate()-days+1);return x.date>=day(d)}).map(x=>clips.find(c=>c[1]===x.id)?.[3]).filter(Boolean))]
 const fresh=goals.includes(lastFocus())?lastFocus():null
 const missing=['Playbook','SuperDeker','Dryland','Shooting','Skating'].filter(t=>!logs.some(e=>e.type===t||t==='Shooting'&&e.type==='Shooting pad'))
 const best=logs.filter(e=>e.type==='SuperDeker'&&e.score!=='').sort((a,b)=>Number(b.score)-Number(a.score))[0]
 const minDate=new Date();minDate.setDate(minDate.getDate()-days+1)
 modal('Coach’s corner',`<div class="chips">${chip('coach-7','7 days',!month)}${chip('coach-30','30 days',month)}${act('print','Print report')}</div>
 <div class="printAc"><span class="label">${players[profile]} · ${day(minDate)} to ${day()}</span>
 <div class="stats">${[[lengthText(sum(logs)),'Total practice'],[lengthText(sum(logs.filter(x=>x.type==='SuperDeker'))),'SuperDeker'],[s.total,'Shots'],[s.hits,'In the window']].map(([n,t])=>`<div><b>${n}</b>${t}</div>`).join('')}</div>
 <p>Lift · ${pp(s.lift,s.total)} (previous ${days} days · ${pp(prevShots.lift,prevShots.total)})</p><p>Window · ${pp(s.hits,s.total)} (previous · ${pp(prevShots.hits,prevShots.total)})</p>
 <p>Top board score · ${best?esc(best.score)+' · '+esc(best.title):'No score yet'}</p>
 <p>Rest days marked · ${(db.rest||[]).filter(d=>d>=day(minDate)).length}</p>
 ${tip('Next practice',fresh?'From your game notes · '+esc(fresh):focusFor(shotRounds(db.entries))[1])}
 <small>No log in this period · ${missing.join(', ')||'Every area tried'}</small>
 <h3>Game reflections</h3>${logs.filter(e=>e.title==='Game reflection').map(e=>`<p>${e.date} · ${esc(e.note)}</p>`).join('')||'<p>Pick one thing to celebrate together.</p>'}
 <h3>Videos opened</h3><p>${videoList.map(esc).join(' · ')||'None opened yet.'}</p><small>Opening a player does not confirm it was watched.</small></div>
 <div class="actions">${primary('reflect','After a game')}${act('planner','Build practice')}${act('card','Player card')}</div>`,true)
}
function reflect(){
 modal('After a game',`<p>Ask what felt fun first. Keep names and personal details out of your notes.</p>
 ${sel('noticed','I noticed',['Looking up','Finding space','Backchecking','Trying a new move','Helping a teammate'])}
 <label>Best moment or favourite part<input id="momentAc" maxlength="70"></label>
 ${sel('nextAc','Try next time',goals.slice(1))}${primary('reflectSave','Save game note')}`)
}
function reflectSave(){
 add(record('Game','Game reflection',0,[goals[1+choose('nextAc')],$('#noticed').selectedOptions[0].textContent,$('#momentAc').value.trim()].filter(Boolean).join(' · ')));coach()
}
let filterAc=[0,0,0,0]
function filters(){
 return `<details class="filterAc" ${filterAc.some(Boolean)?'open':''}><summary>Find a practice · gear, place, length & level</summary>
 <div class="filterGrid">${[['Place','Anywhere','Home or driveway','Rink','Watch & discuss'],['Gear','All gear','Stick & ball or puck','Board','No stick','Skates','Partner'],['Video length','Any length','Up to 1 min','1–3 min','Over 3 min'],['Practice level','Any level','Start here','Next step','Together']].map(([t,...opts],i)=>sel('filterAc'+i,t,opts,filterAc[i])).join('')}</div>
 <small>Filters describe the suggested activity. Watch with a grown-up. Unknown lengths appear under Any length.</small>${act('resetFilter','Clear filters','textbtn')}</details>`
}
function meta(i){
 const [,,cat,,,]=clips[i],watchOnly=cat==='Game sense'||[18,19,20,29,35].includes(i),rinkOnly=cat==='Skating'||[5,9,10,11,12,24,25,26,27,28,29,30,31,32,33,34,47,48,80].includes(i)||i>=85&&/rink|on ice|with a coach/i.test(clips[i][5])
 const partner=[7,8,9,21,31,49,50,76,77].includes(i)||i>=85&&/partner|pass back/i.test(clips[i][5])
 const board=cat==='SuperDeker',body=cat==='Strength'||cat==='Dryland',more=[8,17,25,26,27,29,30,33,34,37,42,44,45,46,47,48,57,58,59,60,69,74,75].includes(i)
 return [watchOnly?3:rinkOnly?2:1,watchOnly?0:board?2:partner?5:body?3:rinkOnly?4:1,partner||watchOnly?3:more?2:1]
}
function match(i){
 const [p,g,d,l]=filterAc,[place,gear,level]=meta(i),s=durations.get(clips[i][1])
 return (!p||place===p)&&(!g||gear===g)&&(!l||level===l)&&(!d||s&&(s<=60?1:s<=180?2:3)===d)
}
document.addEventListener('change',e=>{
 if(/^filterAc[0-3]$/.test(e.target.id)){filterAc[+e.target.id.slice(-1)]=Number(e.target.value);$('#catalogue').innerHTML=catalogue()}
})
function resetFilter(){filterAc=[0,0,0,0]}
function opened(i){
 db.opened=[{id:clips[i][1],date:day()},...(db.opened||[])].slice(0,300);persist()
}
function tryClip(i){
 const cat=clips[i][2],mistake=({'Shooting':'Avoid a big upward scoop.','Skating':'Avoid rushing your feet.','Strength':'Skip heavy loads.','SuperDeker':'Keep the puck on the board.','Passing':'Look for a ready stick.','Puck control':'Keep the lower hand loose.','Dryland':'Slow down before you lose balance.','Game sense':'Check the open space as well as the puck.'})[cat]
 const [place,gear,level]=meta(i)
 const tags=[['','At home','Rink with coach','Watch & discuss'][place],['','Stick','Board','No stick','Skates','Partner'][gear],['','Start here','Next step','Together'][level]]
 return `<div class="chips">${tags.filter(Boolean).map(t=>'<span class="label">'+t+'</span>').join('')}</div><div class="actions">${primary('clipTurn-'+i,'Try for 45 seconds')}${act('related-'+i,'Related drills')}</div><small>${mistake||''} Stop early when you finish the suggested tries.</small>`
}
function clipTurn(i){
 const [,id,c,t,,how]=clips[i]
 const type=({'Game sense':'Playbook','Strength':'Dryland','Puck control':'Stickhandling'})[c]||c
 startPlan({title:t,steps:[task(t,how,type)],clipId:id})
}
function related(i){
 const cat=clips[i][2];mode='Videos';query='';skill=cat;resetFilter();page='Drills';close();scrollTo(0,0)
}
function profiles(){
 return `<div class="actions">${act('profiles',players[profile]+' · Switch player')}${act('coach','Coach’s corner')}</div>`
}
function snapshot(){
 try{
  const d=day(),k=key+'.recover.'
  if(db.entries.length&&localStorage.getItem(k+'date')!==d){
   const previous=localStorage.getItem(key)
   if(previous){
    const old=JSON.parse(previous)
    if(old?.entries?.length){
     localStorage.setItem(k+'copy',JSON.stringify({puckClub:1,entries:old.entries}));localStorage.setItem(k+'date',d)
    }
   }
  }
 }catch{}
}
function manage(){
 let date=''
 try{date=localStorage.getItem(key+'.recover.date')||''}catch{}
 modal('Players & backups',`<p>Each jersey has a separate log in this browser. Red 09 keeps your original history. Anyone using this browser can switch.</p>
 <div class="chips">${players.map((s,i)=>chip('profile-'+i,s,profile===i)).join('')}</div>
 <h3>Move this player’s log</h3><p>On each device choose the same jersey. Export a backup, then import it on the other device. New entries merge by ID. Existing entries stay as they are.</p>
 <div class="actions">${btn('download','Export log')}${btn('import','Import log')}${date?act('recover','Merge snapshot · '+esc(date)):''}</div><div id="extra"></div>
 <small>One local recovery copy refreshes on the first change of a new day. Clearing browser data can erase both copies. Files include your notes. Keep them private. Videos are never included.</small>
 <details><summary>Use a private sync file</summary><p>On supported desktop browsers, choose a dedicated Puck Club file in your own private synced folder. Close it on the other device first. Sync merges new entries in both directions. It does not propagate edits or deletions.</p>
 <div class="actions">${act('sync','Sync with log file')}</div><p role="status" id="syncMsg"></p></details>
 <details><summary>Phone, outdoor mode & offline use</summary><p>On iPhone, open in Safari, tap Share, then Add to Home Screen. Open once online. Original drills and timers can work offline after setup. Videos need internet.</p>${act('outdoor',db.outdoor?'Standard controls':'Larger outdoor controls')}</details>`,true)
}
function recover(){
 try{const rows=importEntries(JSON.parse(localStorage.getItem(key+'.recover.copy')));db.entries.push(...rows);persist();close();notice(rows.length+' activities recovered')}catch{notice('No recovery copy available.')}
}
async function sync(){
 const msg=$('#syncMsg')
 if(!window.showOpenFilePicker){msg.textContent='Use Export log and Import log on this browser.';return}
 try{
  const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'Puck Club log',accept:{'application/json':['.json']}}]})
  const file=await handle.getFile()
  if(file.size>5000000)throw Error()
  const data=JSON.parse(await file.text())
  if(data.jersey!==players[profile]||Object.keys(data).some(k=>!['jersey','entries','puckClub'].includes(k)))throw Error()
  const added=importEntries(data),combined=[...db.entries,...added]
  if(!msg.isConnected)return
  const writer=await handle.createWritable()
  try{
   if((await handle.getFile()).lastModified!==file.lastModified||!msg.isConnected)throw Error()
   await writer.write(JSON.stringify({puckClub:1,jersey:players[profile],entries:combined},null,2));await writer.close()
  }catch(e){await writer.abort().catch(()=>{});throw e}
  db.entries.push(...added);persist();msg.textContent='Merged '+added.length+' new activities here. File now has '+combined.length+'.'
 }catch(e){msg.textContent=e.name==='AbortError'?'Cancelled.':'Choose a new export for this jersey in a writable folder. No activities were imported.'}
}

let engine,analysis=[],past=null,epoch=0,batch=false
function clearVideo(){batch=false;analysis=[];past=null;epoch++;if(engine){engine.close();engine=null}}
function aiUI(){
 return `<details open class="poseAc"><summary>On-device pose coach</summary>
 <p>Film one player side-on with a fixed camera. Pause when the puck leaves the blade. Tap Scan around release, or choose setup, release and finish yourself. Keep the camera still and the feet in view.</p>
 <small>The first analysis loads about 15 MB of model files. Your clip stays here. The overlay estimates visible joints, not weight, the puck or the blade. Gear and camera angle can hide joints.</small>
 ${sel('directionAc','Shooting direction',['Towards screen right','Towards screen left'])}
 <div id="poseActions"></div><p role="status" id="poseMsg"></p><div id="poseResults"></div>
 <div class="actions">${act('compare','Compare another shot')}${act('erase','Clear analysis')}</div>
 <label id="secondClip" hidden>Choose another clip for comparison<input id="otherMovie" type="file" accept="video/*"></label></details>`
}
async function scanMotion(){
 if(batch||analysis.length)return
 const v=$('#film'),msg=$('#poseMsg'),t=v.currentTime,ui=$('#videoUI')
 if(v.seeking||t<.25||v.duration-t<.26){msg.textContent='Pause at release with at least a quarter second on either side, or choose frames yourself.';return}
 v.pause();clearMarks();batch=true
 const seekTo=async time=>{
  if(Math.abs(v.currentTime-time)<.001&&!v.seeking)return
  await new Promise((resolve,reject)=>{
   const done=()=>{clearTimeout(timer);resolve()}
   const timer=setTimeout(()=>{v.removeEventListener('seeked',done);reject(Error())},4500)
   v.addEventListener('seeked',done,{once:true});v.currentTime=time
  })
 }
 const controls=[$('#seek'),...ui.querySelectorAll('.transport button'),$('[data-action="ac:compare"]'),$('[data-action="ac:erase"]'),$('#otherMovie'),v]
 controls.forEach(el=>el.inert=true)
 try{
  for(const [i,time] of [t-.25,t,t+.25].entries()){
   await seekTo(time)
   if(!ui.isConnected)return
   await analyse()
   if(!ui.isConnected||analysis.length!==i+1)return
  }
  msg.textContent='Three snapshots around your chosen release. Check the timing together. Clear to pick different frames.'
 }catch{msg.textContent='Unable to scan this clip. Try selecting frames one at a time.'}
 finally{
  if(ui.isConnected){
   batch=false;controls.forEach(el=>el.inert=false)
   poseDraw()
   await seekTo(t).catch(()=>{})
  }
 }
}
function initAI(){
 const b=$('#otherMovie')
 if(!b)return
 b.onchange=()=>{
  if(!b.files[0])return
  const last=past
  loadMovie(b.files[0]);past=last;poseDraw()
 }
 $('#directionAc').onchange=poseDraw
 poseDraw()
}
function known(p){return !!p&&(p.visible||p.visibility>=.62&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1)}
const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
function inspect(p){
 const side=[0,1].filter(j=>[23,25,27].every(n=>known(p[n+j]))).sort((a,b)=>p[25+b].visibility-p[25+a].visibility)[0]
 let knee=null
 if(side!==undefined){
  const [hip,k,ank]=[23,25,27].map(n=>p[n+side])
  const cos=(dist(hip,k)**2+dist(k,ank)**2-dist(hip,ank)**2)/(2*dist(hip,k)*dist(k,ank))
  if(isFinite(cos))knee=Math.round(Math.acos(Math.max(-1,Math.min(1,cos)))*180/Math.PI)
 }
 const mid=[23,24].every(i=>known(p[i]))?(p[23].x+p[24].x)/2:null
 const reach=[15,16].every(i=>known(p[i]))?Math.round(100*dist(p[15],p[16])):null
 return {knee,mid,reach}
}
function overlay(c,lm){
 const ctx=c.getContext('2d'),w=c.width,h=c.height
 const p=lm.map(o=>({...o,y:o.y*h/w}))
 ctx.lineWidth=Math.max(3,w/135);ctx.lineCap='round'
 for(const [a,b] of [[11,12],[11,13],[12,14],[13,15],[14,16],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,31],[28,32]]){
  if(!known(lm[a])||!known(lm[b]))continue
  ctx.strokeStyle=a%2?'#01e6ff':'#ffd83d';ctx.beginPath();ctx.moveTo(p[a].x*w,p[a].y*w);ctx.lineTo(p[b].x*w,p[b].y*w);ctx.stroke()
 }
 for(const o of lm.slice(11,29))if(known(o)){
  ctx.beginPath();ctx.arc(o.x*w,o.y*h,ctx.lineWidth*.96,0,Math.PI*2);ctx.fillStyle='#eb1250';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth/=2;ctx.stroke();ctx.lineWidth*=2
 }
 const stats=inspect(p.map((o,i)=>known(lm[i])?{...o,visible:true}:null))
 return stats
}
async function analyse(){
 const v=$('#film'),msg=$('#poseMsg'),b=$('[data-action="ac:analyse"]')
 v.pause()
 if(v.seeking||!v.videoWidth||analysis.length>=3){msg.textContent='Wait until the frame is still.';return}
 if(analysis.length&&v.currentTime<=analysis.at(-1).time){msg.textContent='Move ahead to the next moment before analysing.';return}
 const c=document.createElement('canvas'),scale=Math.min(1,880/v.videoWidth,880/v.videoHeight)
 c.width=v.videoWidth*scale;c.height=v.videoHeight*scale
 const time=v.currentTime,token=++epoch
 c.getContext('2d').drawImage(v,0,0,c.width,c.height)
 $('#poseActions').inert=true;b.disabled=true;msg.textContent=engine?'Checking joints…':'Loading the pose model on this device…'
 try{
  if(!engine){
   const {FilesetResolver,PoseLandmarker}=await import('./vision/vision_bundle.mjs')
   const files=await FilesetResolver.forVisionTasks(new URL('./vision',document.baseURI).href)
   if(token!==epoch)return
   const result=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('./vision/pose.task',document.baseURI).href,delegate:'CPU'},runningMode:'IMAGE',numPoses:1})
   if(token!==epoch){result.close();return}
   engine=result
  }
  const pts=engine.detect(c).landmarks[0]
  if(!pts||pts.slice(11,29).filter(known).length<5){msg.textContent='I couldn’t see enough joints. Try a clear, full-body side view or use the manual checks below.';return}
  analysis.push({time,c,...overlay(c,pts)})
  msg.textContent=analysis.length===3?'Three frames ready. Compare the outlines below.':'Frame added. Scrub to '+labels[analysis.length].toLowerCase()+'.'
  poseDraw()
 }catch(err){msg.textContent='Pose analysis unavailable. Check your connection and device, or use the manual checks below.';console.warn('Pose setup failed',err.name,err.message)}
 finally{b.disabled=false;if(msg.isConnected)$('#poseActions').inert=batch}
}
function poseDraw(){
 const dest=$('#poseResults')
 if(!dest)return
 const n=analysis.length
 analysis.direction=choose('directionAc')
 $('#poseActions').inert=batch
 $('#poseActions').innerHTML=`<div class="actions">${!n?act('batch','Scan around release'):''}${n<3?primary('analyse','Analyse '+labels[n].toLowerCase()):''}${n?act('undoPose','Undo frame'):''}</div>`
 dest.innerHTML='';dest.classList.toggle('shotPair',!!past)
 for(const [frames,title] of [[past,'First shot'],[analysis,past?'Second shot':'This shot']]){
  if(!frames?.length)continue
  const col=document.createElement('div');dest.append(col)
  const group=document.createElement('div')
  group.className='poseGrid'
  for(const [i,f] of frames.entries()){
   const fig=document.createElement('figure');fig.append(f.c)
   fig.insertAdjacentHTML('beforeend',`<figcaption><b>${labels[i]} · ${f.time.toFixed(2)}s</b><small>Knee · ${f.knee===null?'unclear':f.knee+'°'}<br>Hand gap · ${f.reach===null?'unclear':f.reach+'% of frame width'}</small></figcaption>`)
   group.append(fig)
  }
  col.insertAdjacentHTML('beforeend','<h3>'+title+'</h3>');col.append(group)
  const [a,r]=frames
  if(!r)continue
  const dx=a.mid===null||r.mid===null?null:(r.mid-a.mid)*100*(frames.direction?-1:1)
  const cue=dx===null?'Hips are hidden. Check balance with a grown-up.':Math.abs(dx)<2?'Little hip movement is visible. Try a slow sweep towards your front foot.':dx>0?'Your hips moved towards the target. Try to finish steady.':'Your hips appear to move back. Check the camera direction and try a smooth forward sweep.'
  col.insertAdjacentHTML('beforeend',tip('Setup to release',cue+' Compare outlines, not scores. Angles are rough 2D estimates.'))
 }
}

const handlers={
 planner,plan:makePlan,go:()=>startPlan(plan),rest,logrest(){db.rest=[...new Set([...(db.rest||[]),day()])];persist();rest()},
 print:()=>window.print(),board,bm:boardDetail,brun:(i,m)=>turn(boardTask(i,m)),bscore:score,bsave:saveBoard,
 lift,ls:liftStep,ld:ready,street,road:roadDetail,rrun:i=>turn(roadTask(i)),
 resume,pause,finish:finishSession,saveSession,repeat,voice:voiceStart,replace:()=>startPlan(waiting,true),drop(){delete db.session;persist();close()},
 goal:goalie,game,goalHit:()=>tally('t'),low:()=>tally('g'),high:()=>tally('l'),call:()=>say(matchState.call),
 gundo(){matchState.hits.pop();matchState.left=matchState.sides.pop()[0];goalDraw()},gsave:saveGoal,
 ice,read,pin,correct(){iq.answer=0;drawRead()},another:()=>read(iq.i,(iq.v+1)%10),iqsay:()=>say(reads[iq.i].slice(1,4).join('. ')),
 card,check,saveCheck,team(i){db.team=i;persist();card()},dye(i){db.colour=i;persist();card()},
 coach,reflect,reflectSave,feel,clipTurn,related,resetFilter(){resetFilter();render()},
 profiles:manage,profile(i){
  if(i===profile)return
  persist()
  if(!storageOK){notice('Back up this log first.');return}
  localStorage.setItem('puckClub.slot',players[i]);location.reload()
 },recover,sync,outdoor(){db.outdoor=!db.outdoor;persist();document.body.classList.toggle('outdoorAc',db.outdoor);manage()},
 pose:()=>review(),batch:scanMotion,analyse,undoPose(){epoch++;analysis.pop();$('#poseMsg').textContent='';poseDraw()},
 erase(){clearVideo();$('#poseMsg').textContent='Frames cleared.';$('#secondClip').hidden=true;poseDraw()},
 compare(){
  if(!analysis.length){$('#poseMsg').textContent='Analyse a setup frame first.';return}
  past=analysis;analysis=[];$('#secondClip').hidden=false;$('#poseMsg').textContent='Choose another clip below or move to another shot in this video.';poseDraw()
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-action]')?.dataset.action
 if(!a?.startsWith('ac:'))return
 const [k,...v]=a.slice(3).split('-')
 handlers[k]?.(...v.map(Number))
})
function route(){
 document.body.classList.toggle('outdoorAc',!!db.outdoor)
 const h=location.hash.slice(1)
 if(menu.some(([a])=>a===h))handlers[h]()
}
const station=k=>act(['board','street','lift'][k],['10 board challenges','50 driveway drills','10 lift steps'][k]+' '+icon('next'),'textbtn')
const shotLinks=()=>act('lift','Lift academy')+act('goal','Beat the goalie')
const playLink=()=>primary('ice','Read the rink · 100 layouts')
const progressLinks=()=>`<div class="actions">${primary('card','My player card')}${act('coach','Coach’s corner')}${act('profiles',players[profile])}</div>`
return {key,snapshot,drillsLinks,home,hub,route,station,playLink,progressLinks,shotLinks,filters,match,resetFilter,opened,tryClip,profiles,stop,aiUI,initAI,clearVideo,jersey:players[profile]}
})()
