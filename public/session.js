'use strict'
const stage=document.createElement('div')
stage.id='practice-desktop'
document.body.insertBefore(stage,bar)
let run=null,stopPlayback=()=>{},soundContext,gesture=null
const voiceOptions=()=>[0,1,2].filter(n=>n===2||installed(n))
const voiceAvailable=()=>run.voice<2
function plannerOptions(){
 const list=[]
 providers.forEach((provider,i)=>{
  if(connected(i)||i===3) provider.models.forEach(([name],k)=>{
   if(i===3&&!installed(2+k))return
   list.push({id:i+'-'+k,label:i===1?name+' · Code':i===2?name+' · API':name})
  })
 })
 return list
}
function sound(up=true){
 if(!prefs.sound)return
 try{
  soundContext ||= new AudioContext()
  soundContext.resume()
  const c=soundContext,t=c.currentTime
  ;(up?[740,988]:[988,659]).forEach((hz,i)=>{
   const osc=c.createOscillator(),gain=c.createGain(),start=t+i*.081
   osc.frequency.value=hz
   gain.gain.setValueAtTime(0,start)
   gain.gain.linearRampToValueAtTime(.038,start+.013)
   gain.gain.exponentialRampToValueAtTime(.0001,start+.36)
   osc.connect(gain).connect(c.destination);osc.start(start);osc.stop(start+.37)
  })
 }catch{}
}
function minimize(){
 dismiss();shell.hidden=true;$('#restore').hidden=false
}
function restoreApp(){
 if(run){stopPlayback();run=null;bar.hidden=true;bar.replaceChildren();stage.replaceChildren()}
 shell.hidden=false;$('#restore').hidden=true
 if(screenId==='finish')go('home',true)
 else main.focus({preventScroll:true})
}
function launch(){
 minimize()
 run={mode:prefs.mode,target:prefs.target,voice:prefs.voice,planner:plannerOptions().findIndex(m=>m.id===prefs.active+'-'+prefs.model[prefs.active]),mic:false,state:'Ready',extra:'samples',copy:'',task:null,answer:'',typed:'',last:null}
 putDesk(stage)
 $('.windows',stage).replaceChildren()
 bar.hidden=false;bar.style.width='400px'
 positionBar((innerWidth-Math.min(400,innerWidth-24))/2,innerHeight*.61)
 paintBar()
}
function positionBar(x,y){
 const w=bar.offsetWidth,h=bar.offsetHeight
 bar.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+'px'
 bar.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px'
}
function keepInside(){
 if(!run)return
 positionBar(bar.offsetLeft,bar.offsetTop)
}
addEventListener('resize',keepInside)
function paintBar(focus=false){
 const r=run
 if(!r)return
 const hot=r.mic,busy=r.state==='Working',question=r.state==='Review',pose=busy?'working':question?'guide':hot?'listening':r.state==='Done'?'done':'memory'
 const message=hot?'Pause listening':'Start listening'
 const title=r.mode===3?'Screen':targets[r.target]
 let inner=''
 if(r.extra==='options'){
  inner=`<div class="session-head">This session${ic('samples','X','Close options')}</div>
  <div class="modes">${modes.map((name,i)=>btn('mode',name,r.mode===i?'selected':'',i,'aria-pressed="'+(r.mode===i)+'"')).join('')}</div>
  <p>${modeDesc[r.mode]}</p>
  <div class="target">Target ${select('runTarget',r.mode===3?['Primary screen']:targets,r.mode===3?0:r.target,'Session target',r.mode===3)}</div>
  ${r.planner<0?'':'<div class="target">Planner '+select('runModel',plannerOptions().map(m=>m.label),r.planner,'Session planner')+'</div>'}
  ${voiceOptions().length===1?'':'<div class="target">Voice '+select('runVoice',voiceOptions().map(n=>voices[n][0]),voiceOptions().indexOf(r.voice),'Session voice')+'</div>'}`
 }else if(r.extra){
  inner=`${r.copy?'<p class="reply">'+escapeText(r.copy)+'</p>':''}
  ${question?`<div class="answer-buttons">${btn('reject',r.task===2&&r.phase==='send'?'Keep draft':'Cancel','subtle')}${btn('allow',r.phase==='send'?'Send in demo':'Run demo','primary')}</div>`:busy?'':`<form id="prompt"><input maxlength="160" id="command" placeholder="Type a request" value="${escapeText(r.typed)}" aria-label="Type a request">${ic('submit','ArrowUp','Send request')}</form>
  <div class="examples">${['Sort files','Open workspace','Draft email'].map((s,i)=>btn('try',s,'',i)).join('')}</div>`}`
 }
 bar.innerHTML=`<div class="grip" data-drag="move"><i></i></div>
 <div class="capsule">
 ${btn('mic',pic(pose)+(voiceAvailable()?I(hot?'Mic':'MicOff'):I('Keyboard')),'bar-mic '+(hot?'hot':''),'',`aria-label="${voiceAvailable()?message:'Voice settings'}" title="${voiceAvailable()?message:'Choose a voice model'}"`)}
 <div class="session-status" data-drag="move"><strong aria-live="polite">${r.state}${hot?'<span class="voicebars">'+bars()+'</span>':''}</strong><small>${modes[r.mode]} · ${title}</small></div>
 ${busy?btn('stop',I('Square')+'Stop','subtle'):question?'':ic('options','SlidersHorizontal','Session settings')+ic('expand',r.extra?'ChevronDown':'Keyboard',r.extra?'Collapse':'Type or try a task')}
 ${ic('restore','X','End session and return to Dew')}</div>
 ${inner?'<div class="bar-body">'+inner+'</div>':''}
 <div class="grabber" data-drag="size" role="slider" tabindex="0" aria-label="Bar width" aria-valuemin="300" aria-valuemax="600" aria-valuenow="${bar.offsetWidth}"></div>`
 keepInside()
 if(focus)$('#command')?.focus()
}
bar.addEventListener('pointerdown',e=>{
 const handle=e.target.closest('[data-drag]')
 if(!handle||!e.isPrimary||e.button!==0)return
 e.preventDefault()
 const b=bar.getBoundingClientRect()
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,mode:handle.dataset.drag,b}
 bar.setPointerCapture(e.pointerId)
})
bar.addEventListener('pointermove',e=>{
 if(!gesture||e.pointerId!==gesture.id)return
 const {x,y,b,mode}=gesture,dx=e.clientX-x
 if(mode==='move')positionBar(b.x+dx,b.y+e.clientY-y)
 else resizeBar(b.width+dx)
})
bar.addEventListener('lostpointercapture',()=>gesture=null)
function resizeBar(w){
 bar.style.width=Math.min(Math.max(300,w),600)+'px'
 $('.grabber',bar)?.setAttribute('aria-valuenow',bar.offsetWidth)
 keepInside()
}
bar.addEventListener('keydown',e=>{
 if(e.target.matches('.grabber')&&['ArrowLeft','ArrowRight'].includes(e.key))resizeBar(bar.offsetWidth+(e.key==='ArrowLeft'?-16:16))
})
bar.addEventListener('input',e=>{if(e.target.id==='command')run.typed=e.target.value})
bar.addEventListener('submit',e=>{e.preventDefault();requestTask()})
function toggleMic(){
 if(!voiceAvailable()){if(voiceOptions().length>1){run.extra='options';paintBar();return}restoreApp();go('voice');return}
 run.mic=!run.mic;sound(run.mic)
 if(!['Working','Review'].includes(run.state)){
  run.state=run.mic?'Listening':'Paused';run.extra='samples'
  run.copy=run.mic?'Choose a sample phrase to simulate speech.':'Mic off. You can still type.'
 }
 paintBar()
}
const steps=['Group six files in Downloads into Documents, Pictures and Music.','Place Calendar on the left and Notes on the right.','Write a draft to Kai about the design review.']
const guide=['Open Downloads. Create three folders named Documents, Pictures and Music. Move each file into the matching folder.','Open Calendar, then press Windows + Left. Pick Notes for the right half of your screen.','Open Mail and select New message. Add Kai, enter “Design review” as the subject and write your follow-up.']
function requestTask(idx){
 if(!run||['Working','Review'].includes(run.state))return
 const r=run,q=r.typed.trim()
 if(idx===undefined){
  if(!q){$('#command')?.focus();return}
  idx=/mail|kai|draft|follow.up/i.test(q)?2:/workspace|calendar|notes|layout/i.test(q)?1:/sort|file|download|tidy|folder/i.test(q)?0:/again|repeat/i.test(q)?r.last:null
 }
 r.typed='';r.extra='samples'
 if(!prefs.continuous)r.mic=false
 if(idx==null){r.copy='Try “Sort my files”, “Open my workspace” or “Draft an email” in this preview.';paintBar();return}
 r.task=idx
 if(r.mode===1){r.state='Guide';r.copy=guide[idx];paintBar();return}
 const needs=[0,1,3][idx]
 if(r.mode===2&&r.target!==needs){
  r.copy='Choose '+targets[needs]+' as your target, or switch to Drive for this example.'
  paintBar();return
 }
 if(idx===1&&(!prefs.remember||!prefs.notes.some(n=>/calendar.+notes/i.test(n)))){
  r.copy='I don’t have a saved layout. Use Calendar on the left and Notes on the right this time?'
  r.phase='plan';r.state='Review';paintBar();return
 }
 if(r.mode===0||(idx===0&&prefs.confirm)){
  r.copy=steps[idx]+' Ready to try it?';r.state='Review';r.phase='plan';paintBar()
 }else performTask()
}
function finishRequest(copy){
 run.state=run.mic?'Listening':'Done';run.copy=copy;run.extra='samples';run.phase='';paintBar()
}
function performTask(){
 const i=run.task
 stopPlayback();putDesk(stage);run.state='Working';run.copy=tasks[i].progress+'…';run.extra=''
 positionBar(bar.offsetLeft,innerHeight-285)
 paintBar()
 stopPlayback=demo(stage,i,str=>{
  if(!run||str!==tasks[i].detail)return
  run.last=i
  if(i===2){run.state='Review';run.phase='send';run.extra='samples';run.copy='Send this draft to Kai in the demo?';paintBar()}
  else finishRequest(tasks[i].detail)
 },true)
}
const runActions={
 mic:toggleMic,options(){run.extra=run.extra==='options'?'samples':'options';paintBar()},
 expand(){run.extra=run.extra?'':'samples';paintBar(!!run.extra)},
 samples(){run.extra='samples';paintBar()},
 mode(i){run.mode=i;paintBar()},
 try:requestTask,submit(){requestTask()},
 allow(){
  if(run.phase!=='send'){performTask();return}
  $('.windows',stage).innerHTML='<div class="sent">'+I('CheckCheck')+' Message sent in demo</div>'
  finishRequest('Demo complete. No real email was sent.')
 },
 reject(){finishRequest(run.phase==='send'?'Kept in Drafts.':'Cancelled. Nothing was changed.')},
 stop(){stopPlayback();putDesk(stage);$('.windows',stage).replaceChildren();run.state='Stopped';run.copy='Demo stopped.';run.extra='samples';paintBar()}
}
