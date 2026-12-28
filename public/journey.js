'use strict'
function visitSection(name){
 if(name==='feedback'){
  document.querySelector('#feedback input').focus({preventScroll:true})
  document.getElementById(name).scrollIntoView({behavior:'instant'})
  return
 }
 if(name==='install'||name==='troubleshooting'){
  const help=document.getElementById(name)
  help.open=true
  help.querySelector('summary').focus({preventScroll:true})
  help.scrollIntoView({block:'center'})
  return
 }
 if(name!=='setup'){window.dewTravel({home:0,story:1,desktop:4.1}[name]||0)}
 else document.getElementById(name)?.scrollIntoView()
}
;(()=>{
const voyage=$('#journey'),screen=$('#cinema'),frame=$('#portal'),actor=$('#waterDew'),face=$('.figure'),twin=$('.twin'),ray=$('.ray')
const introTitle=$('.firstLine'),timber=$('.timber'),mountain=$('.landscape'),notes=[$('#rainHero'),...$$('#tourNotes article')],sky=$('.haze')
const windows=$('#os'),drawer=$('#fileWindow'),apps=$('#appPair'),pointer=$('.osPointer'),speech=$('.speaking'),pin=$('#saved'),trial=$('#wetDemo')
voyage.append(actor)
const casement=createWindowScene(wake)
const orbs=$$('.orbits span'),beats=[0,1,2,3,4.1]
const labels=['Meet Dew','Voice','Actions','Memory','Try it']
$('.chapters').innerHTML=labels.map((title,i)=>`<button aria-label="${title}" data-to="${beats[i]}"><span></span><b>${title}</b></button>`).join('')
const nav=$$('.chapters button')
orbs.forEach((n,i)=>n.insertAdjacentHTML('afterbegin',I(['AudioLines','MousePointer2','Bookmark'][i])))
$('.dock').innerHTML=appbar;drawer.innerHTML=filebox;apps.innerHTML=cal+notesWindow()
function notesWindow(){return windowBox('notes','SquarePen','Notes','<div class="sched"><strong>Review notes</strong><p>✓ &nbsp; Check icons</p><p>✓ &nbsp; Review intro</p><p>☐ &nbsp; Share with Kai</p></div>')}
pointer.innerHTML=I('MousePointer2');$('#saved span').innerHTML=I('Bookmark')
$('.speaking .voicebars').innerHTML=bars()
$('.deskIcons').innerHTML=`<div>${I('Folder')}Downloads</div><div>${I('Image')}Pictures</div>`
const loose=$$('.files .item',drawer),tidy=$$('.folders .item',drawer),deskLabel=$('.speaking span:last-child')
const calApp=$('.calendar',apps),noteApp=$('.notes',apps)
let w,h,mobile,speed=0,goal=0,position=0,chapter=-1,prior=0,playing=false,age=0,elapsed=0,raf=0,clock=0,prev=0,forced=0,ending=0
let lastY=.128,px=.5,py=.5,held=0,lastShot=0,scene=''
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),lerp=(a,b,n)=>a.map((x,i)=>blend(x,b[i],n))
const setVisible=(el,n)=>{el.style.opacity=clamp01(n).toFixed(3);el.style.visibility=n<=.001?'hidden':'visible'}
function tx(el,x,y,scale=1,angle=0){el.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-50%) scale(${scale.toFixed(4)}) rotate(${angle.toFixed(2)}deg)`}
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.hidden&&playing)chapterAt(0,true)})
function chapterAt(n,snap=false){
 if(playing)skip()
 const y=voyage.offsetTop+(n/4.39)*(voyage.offsetHeight-screen.clientHeight)
 window.scrollTo({top:y,behavior:snap||reduced.matches?'instant':'smooth'})
}
window.dewTravel=chapterAt
nav.forEach(b=>b.onclick=()=>chapterAt(Number(b.dataset.to)))
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a)return
 e.preventDefault()
 visitSection(a.hash.slice(1))
})
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frameTick)}
function scroll(){
 if(!h)return
 goal=Math.max(0,scrollY/(voyage.offsetHeight-h)*4.39)
 screen.classList.toggle('leaving',goal>4.54)
 root.classList.toggle('docking',goal>4.41)
 if(playing&&goal>.018&&!forced){forced=1;ending=age}
 if(goal>4.42&&position<.13&&!playing)position=goal
 wake()
}
let formPreload,lastLayout=null
function fit(){
 lastLayout=null
 const oldW=w;w=screen.clientWidth;h=screen.offsetHeight
 mobile=matchMedia('(max-width:760px),(max-aspect-ratio:9/10)').matches
 screen.classList.toggle('compact',mobile)
 weather.resize(w,h);scroll()
 if(!oldW||reduced.matches)position=goal
 if(!formPreload&&!reduced.matches){
  formPreload=new Image();formPreload.src='./media/form.webp'
 }
}
function intro(replay=false){
 casement.reset()
 dew3D.prepare()
 scene='';age=0;playing=true;forced=0;elapsed=0;chapter=-1
 if(replay){window.scrollTo({top:0,behavior:'instant'});goal=position=0}
 screen.classList.add('opening');root.classList.add('rain-intro')
 if(reduced.matches&&!replay){skip();return}
 wake()
}
function skip(){
 age=9;setVisible(introTitle,0);orbs.forEach(o=>setVisible(o,0));playing=false;forced=0;prior=9;screen.classList.remove('opening');root.classList.remove('rain-intro');wake()
}
window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',fit)
reduced.addEventListener('change',()=>{scene='';if(reduced.matches)skip();fit()})
document.addEventListener('visibilitychange',()=>{prev=0;wake()})
new MutationObserver(()=>{prev=0;wake()}).observe(overlay,{attributes:true})
$('.cinemaReplay').onclick=()=>intro(true)
$('#skip').onclick=()=>chapterAt(0,true)
screen.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||reduced.matches)return
 px=e.clientX/w;py=e.clientY/h;wake()
})
screen.addEventListener('pointerleave',()=>{px=py=.5})
screen.addEventListener('click',e=>{
 if(reduced.matches||e.target.closest('button,a')||casement.sleepingAt(e.clientX,e.clientY))return
 weather.splash(clock,e.clientX,e.clientY);soundscape.tap(570+py*190,px*1.6-.8)
})
new MutationObserver(()=>wake()).observe(deskHost,{childList:true,subtree:true,attributeFilter:['data-phase']})
let dockFollow=0
window.addEventListener('pointermove',()=>{
 if(goal>=5.05&&!reduced.matches){dockFollow=clock+.6;wake()}
},{passive:true})
actor.onclick=()=>{
 if(actor.dataset.docked){openDialog('app');return}
 const b=actor.getBoundingClientRect()
 held=clock+1.9;weather.splash(clock,b.left+b.width/2,b.top+b.height*.58)
 soundscape.tap(587,.15);setTimeout(()=>soundscape.tap(880,.1,.027),155);wake()
}
function showActor(id){
 if(scene===id)return
 scene=id
 const source=id==='form'||id==='wave'||id==='yay'?'./media/'+id+'.webp':id==='hello'?'./media/hello.webp':asset(id)
 if(reduced.matches||!twin.style.backgroundImage&& !face.style.backgroundImage||id==='form'){
   twin.style.transition='none';twin.style.opacity='0'
 }else{
   twin.style.background=face.style.background
   twin.style.transition='none';twin.style.opacity='1'
   void twin.offsetWidth
   twin.style.transition='opacity .17s';twin.style.opacity='0'
 }
 face.style.background=`url("${source}") 50% 50%/${id==='form'?'600% 500%':'100% 100%'} no-repeat`
}
function introFx(t){
 const rise=ease(.16,.99,t)*(1-ease(2.07,3.12,t))
 introTitle.style.transform=`translate(-50%,${-12*ease(.1,3.08,t)}px)`
 setVisible(introTitle,rise)
 const m=Math.min(w,h)
 for(let i=0;i<3;i++){
  const f=ease(1.83+i*.27,2.79+i*.22,t),g=ease(3.71+i*.215,4.23+i*.205,t)
  const theta=[-2.38,-.53,1.56][i]-.73*(1-f)+.46*g
  const orbit=(.34-.095*f)*(1-g)
  tx(orbs[i],w*.5+Math.cos(theta)*m*orbit*(mobile?1.34:1.56),h*.47+Math.sin(theta)*m*orbit*(mobile?1.52:1.11),(.66+f*.34)*(1-g*.79),-7+6*i+12*(1-f))
  setVisible(orbs[i],f*(1-g))
 }
 if(!forced)for(const [time,note,pan] of [[1.32,430,-.45],[2.2,567,.36],[2.8,617,.46],[3.71,523,-.42],[4.05,658,.41],[4.37,784,.12],[4.67,1046,0],[5.26,1319,.27]]){
   if(prior<time&&t>=time)soundscape.tap(note,pan,.044)
 }
 prior=t
}
function updateDesk(p,open){
 const emerge=ease(.29,.78,p),lift=ease(.5,.96,p),organise=ease(1.57,2.01,p)
 const close=ease(2.24,2.59,p),recall=ease(2.48,2.91,p),snap=ease(2.69,3.01,p)
 setVisible(windows,emerge*(1-open))
 if(p<.27||open===1)return
 setVisible(drawer,lift*(1-close))
 $('.deskIcons').style.opacity=1-close;drawer.style.transform=`translateY(${(1-lift)*34-close*18}%) scale(${.51+.49*lift-close*.24})`
 setVisible(apps,recall)
 apps.style.transform=`scale(${.68+.32*recall}) translateY(${(1-recall)*45}%)`
 calApp.style.transform=`translate(${(1-snap)*31}%,0) rotate(${-5*(1-snap)}deg)`
 noteApp.style.transform=`translate(${(1-snap)*-36}%,${(1-snap)*11}%) rotate(${6*(1-snap)}deg)`
 const pinned=ease(2.86,3.05,p)
 setVisible(pin,pinned);pin.style.transform=`translate(-50%,${(1-pinned)*70}%) scale(${.85+.15*pinned})`
 setVisible(pointer,ease(.42,.63,p)*(1-ease(3.25,3.55,p)))
 const slide=ease(.59,1.19,p),shift=ease(1.13,2,p),act=ease(2.16,2.91,p)
 pointer.style.transform=`translate(${6+slide*32+shift*37-act*26}cqw,${13+slide*19-shift*18+act*15}cqh)`
 loose.forEach((node,i)=>{
  const q=ease(1.46+i*.044,1.78+i*.042,p)
  node.style.opacity=1-ease(.52,.99,q)
  node.style.transform=`translate(${[0,0,0,100,-100,0][i]*q}%,${(i<3?48:-48)*q}%) scale(${1-q*.72})`
 })
 tidy.forEach((node,i)=>{
   const q=ease(1.64+i*.06,1.875+i*.06,p)
   node.style.transform=`translateY(${(1-q)*22}%) scale(${.67+.33*q+Math.sin(q*Math.PI)*.155})`
   node.style.opacity=q
 })
 let msg=p<1.16?'“Dew, open Downloads.”':p<1.83?'“Now sort these by type.”':p<2.36?'Six files, three folders.':p<2.89?'“Open my usual workspace.”':'Just how you like it.'
 if(deskLabel.textContent!==msg)deskLabel.textContent=msg
 setVisible(speech,ease(.43,.67,p)*(1-ease(3.3,3.7,p)))
 speech.classList.toggle('response',msg[0]!=='“')
}
function frameTick(now){
 raf=0
 if(document.hidden)return
 const dt=prev?Math.min(.18,(now-prev)/1000):.016;prev=now
 if(!overlay.hidden&&scene)return
 
 clock+=dt
 if(playing){
   elapsed+=dt
   age=forced?age+dt*Math.max(3.8,(8.7-ending)/1.18):elapsed
   if(age>=8.43)skip()
 }
 const t=age
 if(t<8.8)introFx(t)
 if(t>8.42&&introTitle.style.visibility!=='hidden'){setVisible(introTitle,0);orbs.forEach(o=>setVisible(o,0))}
 const target=goal*ease(6.44,8.28,t)
 const before=position
 position+=reduced.matches?target-position:(target-position)*(1-Math.exp(-dt*12.4))
 if(Math.abs(position-target)<.001)position=target
 let p=Math.min(4.39,position)
 speed=blend(speed,clamp((position-before)/dt,-2,2),.19)
 const idx=p<.57?0:p<1.54?1:p<2.51?2:p<3.58?3:4
 if(chapter!==idx){
   if(chapter>=0&&!playing)soundscape.tap([495,587,698,784,881][idx],idx%2?.25:-.3,.035)
   chapter=idx
   nav.forEach((el,i)=>el.setAttribute('aria-current',i===idx?'step':'false'))
 }
 const camera=ease(5.36,8.38,t)
 const mount=ease(.01,.92,p),left=ease(1.17,1.94,p),right=ease(2.16,2.95,p)
 const game=ease(3.19,4.02,p),final=ease(3.59,3.99,p)
 const ready=ease(6.7,8.06,t)
 const tray=mobile?Math.min(80,h*.098):Math.min(97,h*.108)
 const pad=mobile?Math.max(12,w*.035):w*.043
 let full=[pad,tray+7,w-2*pad,h-tray-(mobile?89:Math.max(100,h*.118))-7]
 let dw=mobile?w-.085*w:Math.min(.557*w,.993*h)
 let dh=mobile?Math.min(.465*h,w*.99):Math.min(.60*h,dw*.84)
 const x1=mobile?(w-dw)/2:w-w*.058-dw
 const x2=mobile?x1:w*.058
 let mid=[blend(x1,x2,left-right+game),mobile?.435*h:(h-dh)*.5,dw,dh]
 const demoW=mobile?w*.924:Math.min(w*.566,1.09*h)
 const demoH=mobile?Math.min(h*.408,Math.max(275,w*.88)):Math.min(.62*h,Math.max(demoW*.67,375))
 const test=[mobile?(w-demoW)*.5:w*.054,mobile?h*.428:(h-demoH)*.485,demoW,demoH]
 const dock=ease(4.32,5.02,goal)
 const widget=dock>0?$('.widget img').getBoundingClientRect():null
 const pane=casement.update(dt,clock,p,ready,playing,...full,mobile)
 // Keep the live mascot, rain and window moving without rebuilding a stationary chapter.
 if(!lastLayout||lastLayout.p!==p||lastLayout.camera!==camera||lastLayout.ready!==ready||lastLayout.swing!==pane.progress){
  lastLayout={p,camera,ready,swing:pane.progress}
  let [x,y,ww,hh]=lerp(lerp(lerp([-w*.025,-h*.025,1.05*w,1.05*h],full,camera),mid,mount),test,game)
  const geom={width:ww+'px',height:hh+'px',transform:`translate3d(${x}px,${y}px,0)`}
  if(final<1)Object.assign(frame.style,geom)
  if(final>0)Object.assign(trial.style,geom)
  frame.style.setProperty('--reveal',camera*(1-ease(.06,.61,p)))
  frame.style.setProperty('--radius',blend(3,mobile?16:23,mount)+'px')
  setVisible(frame,1-final)
  setVisible(trial,final)
  if(trial.inert!==(final<.7))trial.inert=final<.7
  setVisible(timber,camera*(1-ease(.04,.56,p)))
  timber.style.transform='none'
  const diff=(1-camera)*.49
  mountain.style.transform=`scale(${1.05+diff})`
  mountain.style.filter=`blur(${(1-camera)*14+2.6*(1-mount)*(1-.86*pane.progress)}px) saturate(${.86+.24*mount+.21*pane.progress})`
  setVisible(sky,ready*(1-ease(.01,.69,p)))
  $('#rain').style.opacity=1-ease(.06,.89,p)
  updateDesk(p,final)
  const dissolve=ease(.09,.49,p)
  const levels=[ready*(1-dissolve),ease(.39,.76,p)*(1-ease(1.21,1.55,p)),ease(1.51,1.87,p)*(1-ease(2.21,2.54,p)),ease(2.51,2.89,p)*(1-ease(3.25,3.55,p)),ease(3.54,3.94,p)]
  notes.forEach((elem,i)=>{
    let a=levels[i]
    setVisible(elem,a);if(elem.inert!==(a<.55))elem.inert=a<.55
    elem.style.transform=`translate3d(0,calc(-50% + ${(1-a)*(p>beats[i]?-1:1)*(mobile?20:52)}px),0)`
  })
  const showPlay=ready*(1-ease(.05,.29,p))
  setVisible($('.scroll-call'),showPlay)
 }
 const p1=ease(.04,.99,p),p2=ease(1.07,1.97,p),p3=ease(2.07,2.99,p),p4=ease(3.12,3.99,p)
 let startSize=Math.min(w*(mobile?.735:.372),h*(mobile?.379:.603))
 let growth=ease(4.0,5.06,t)
 let m=Math.min(w,h)
 const a0=[w*.5,h*blend(.465,.481,growth),m*blend(.57,.79,growth)]
 const a1=[w*(mobile?.5:.713),h*(mobile?.68:.493),startSize]
 let size=Math.min(w*.182,h*.30)
 let small=mobile?Math.min(w*.32,h*.159):size
 const leftActor=mobile?[w*.132,mid[1]+dh*.72,small*.86]:[x1+.108*dw,mid[1]+dh*.735,small]
 const rightActor=mobile?[w*.871,mid[1]+dh*.712,small*.86]:[x2+.899*dw,mid[1]+dh*.745,small]
 const demoActor=mobile?[w*.829,h*.142,Math.min(.22*w,.108*h)]:[test[0]+test[2]*.92,test[1]+test[3]*.128,Math.min(small*.74,.17*w)]
 let [bx,by,s]=lerp(lerp(lerp(lerp(lerp(a0,a1,camera),leftActor,p1),rightActor,p2),leftActor,p3),demoActor,p4)
 const hop=Math.sin(p1*Math.PI)+Math.sin(p2*Math.PI)+Math.sin(p3*Math.PI)+Math.sin(p4*Math.PI)
 if(!reduced.matches){
  by-=hop*h*(mobile?.12:.19);s*=1+.09*hop
  bx+=Math.sin(clock*1.12)*2.1+Math.sin(p1*Math.PI)*w*.045
  by+=Math.cos(clock*1.92)*3.4
 }
 ;[bx,by,s]=casement.place(bx,by,s)
 if(pane.asleep)held=0
 if(dock>.85&&actor.getAttribute('aria-label')!=='Open Dew setup')actor.setAttribute('aria-label','Open Dew setup')
 if(dock<=.85&&actor.getAttribute('aria-label')!=='Say hi to Dew')actor.setAttribute('aria-label','Say hi to Dew')
 if(dock>.4)held=0
 if(dock>0){
    const target=widget
    const gx=target.left+target.width*.5,gy=target.top+target.height*.59
    bx=blend(bx,gx,dock);by=blend(by,gy,dock)-Math.sin(dock*Math.PI)*h*.41;s=blend(s,target.width,dock)
    by=Math.min(by,h-s*.44)
 }
 let pose='wave'
 if(t<5.93)pose='form'
 else if(held>clock)pose='yay'
 else if(p>.56&&p<1.55)pose='listening'
 else if(p>=1.55&&p<1.88)pose='working'
 else if(p>=1.88&&p<2.42)pose='done'
 else if(p>=2.42&&p<3.46)pose='memory'
 else if(dock>.4)pose='wave'
 else if(p>=3.46){
   const demoDesk=$('.desk',deskHost)
   const act=demoDesk.dataset.phase
   pose=['guide','hearing',demoDesk.dataset.task==='1'?'memory':'working','working',demoDesk.dataset.task==='2'?'guide':'done'][Number(act)]
   if(act!=='0'&&!mobile&&!dock){
    let lift=[.128,.19,.44,.52,.68][Number(act)]
    lastY=blend(lastY,lift,reduced.matches?1:.066)
    by+=p4*(lastY-.128)*test[3]
    bx+=p4*(.021+Math.sin(lastY*5)*.016)*test[2]
   }else lastY=.128
 }
 if(reduced.matches&&(pose==='wave'||pose==='yay'))pose='hello'
 const angle=reduced.matches?0:(-8*hop*Math.sign(speed)+Math.sin(clock*1.52)*1.2)*(1-pane.restAngle)+pane.flip*11
 if((dock>.85)!==actor.hasAttribute('data-docked')){
   if(dock>.85){actor.dataset.docked='yes';actor.removeAttribute('aria-description')}
   else delete actor.dataset.docked
 }
 if(pose==='form'||(reduced.matches&&!pane.restAngle&&!pane.light)){
   dew3D.hide()
   showActor(pose)
   if(pose==='form'){
     const step=Math.round(ease(4.27,5.86,t)*29)
     face.style.backgroundPosition=`${step%6*20}% ${Math.floor(step/6)*25}%`
   }
 }else if(dew3D.render(actor,bx,by+s*.017,s,angle,pose,pane.info)){
   if(scene!=='live'){
     scene='live';face.style.background='none';twin.style.opacity='0';twin.style.background='none'
   }
 }else showActor(pose)
 tx(actor,bx,by-s*.089,s/500,angle);setVisible(actor,ease(4.06,4.8,t))
 const inactive=t<5.87||pane.asleep
 if(actor.inert!==inactive)actor.inert=inactive
 tx(ray,bx,by+s*.382,s/590)
 setVisible(ray,ease(5.37,7.12,t)*(1-ease(.1,.55,p))*(1-pane.shut))
 if(Math.abs(speed)>.15&&clock-lastShot>.032&&!reduced.matches&&t>5.9){
   lastShot=clock;weather.splash(clock,bx,by+s*.27,true)
 }
 weather.drawRain(clock,1-camera,ease(1.26,4,t),p,px,py,mobile)
 weather.magic(clock,t,bx,by,s*.37,speed,p)
 casement.paint()
 soundscape.mix((.71-.37*mount+.14*pane.progress)*(1-.91*pane.shut))
 if((!reduced.matches&&(goal<5.05||clock<dockFollow))||playing||Math.abs(position-goal)>.005)wake()
}
fit()
if(!params.has('sample')&&!location.hash&&!params.has('view')&&scrollY<24&&!reduced.matches)intro()
else skip()
if(location.hash)requestAnimationFrame(()=>visitSection(location.hash.slice(1)))
window.addEventListener('hashchange',()=>visitSection(location.hash.slice(1)))
})()

