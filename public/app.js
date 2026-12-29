'use strict'
const providers=[
 {name:'ChatGPT',icon:'MessageCircle',method:'Existing subscription via Codex',hint:'On an eligible plan, you’d sign in to ChatGPT through Codex. This preview skips sign-in.',models:[['GPT-5.2','General planning and everyday requests'],['GPT-5.2-Codex','Longer tasks involving code']]},
 {name:'Claude',icon:'Sparkles',method:'Existing subscription in Claude Code',hint:'This route opens the official Claude Code app separately. Claude handles its own sign-in and tasks.',models:[['Claude Sonnet','Balanced planning in Claude Code'],['Claude Opus','Complex tasks in Claude Code']]},
 {name:'Anthropic API',icon:'Cloud',method:'Separate API billing',hint:'For direct planning in Dew, use a separate Anthropic API account. No key is needed for this demo.',models:[['Claude Sonnet','Everyday planning'],['Claude Opus','Longer, multi-step requests']]},
 {name:'On this PC',icon:'Laptop',method:'Local model · no account',hint:'Choose a local model to simulate planning on this computer.',models:[['Qwen3-VL 4B','Smaller local model · about 3.3 GB'],['Qwen3-VL 8B','More detail · about 6.2 GB']]}
]
const voices=[['Whisper Large V3 Turbo','Multilingual speech recognition · 1.6 GB'],['Whisper Base','Lightweight speech recognition · 142 MB'],['Keyboard only','Skip voice and type requests']]

const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)]
const shell=$('#shell'),main=$('#view'),side=$('#rail'),sheet=$('#sheet'),actor=$('#waterDew'),bar=$('#session')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
icons.Windows='<svg viewBox="0 0 22 22" aria-hidden="true" fill="currentColor"><path d="M1 1h9v9H1zM12 1h9v9H12zM1 12h9v9H1zM12 12h9v9H12z"/></svg>'
const I=name=>icons[name]||'',pic=name=>'<img alt="" src="./media/'+name+(reduced.matches?'-still':'')+'.webp">'
const bars=()=>[.28,.58,.9,.43,.79,.98,.57,.31,.68,.36,.21].map((h,i)=>`<b style="--a:${h*100}%;--t:-${(i*11%17)*.13}s"></b>`).join('')
const escapeText=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const btn=(act,copy,cls='',id='',rest='')=>`<button class="${cls}" data-do="${act}" data-id="${id}" ${rest}>${copy}</button>`
const ic=(act,name,title,id='')=>btn(act,I(name),'icon-only',id,`title="${title}" aria-label="${title}"`)
const badge=(name,tone='')=>`<span class="symbol ${tone}">${I(name)}</span>`
const label=(title,sub)=>`<span class="label"><strong>${title}</strong>${sub?`<small>${sub}</small>`:''}</span>`
const check=v=>`<span class="radio${v?' checked':''}">${v?I('Check'):''}</span>`
const next=I('ArrowRight'),chev=I('ChevronRight')
const sections={home:['House','Home'],providers:['Cloud','Providers'],models:['HardDrive','Local models'],voice:['AudioLines','Voice'],memory:['Bookmark','Memory'],settings:['Settings','Settings'],help:['BookOpen','Walkthrough']}
const flow=['welcome','tour','provider','planner','speech','finish']
const modes=['Preview','Guide','Background','Drive']
const modeDesc=['See the plan before any changes.','Follow the steps yourself.','Run the task in one app.','Let Dew work across your screen.']
const targets=['File Explorer','Calendar','Notes','Mail']
const units=[
 {name:'Whisper Large V3 Turbo',mb:1600,desc:'Multilingual recognition',kind:'Speech'},
 {name:'Whisper Base',mb:142,desc:'A lighter choice for laptops',kind:'Speech'},
 {name:'Qwen3-VL 4B',mb:3300,desc:'Compact local planner',kind:'Planning'},
 {name:'Qwen3-VL 8B',mb:6200,desc:'More detail for visual tasks',kind:'Planning'}]
const size=mb=>mb>=1000?(mb/1000).toFixed(1)+' GB':mb+' MB'
const KEY='dew.windows.settings.v1'
const defaults=()=>({complete:false,active:null,accounts:[],model:[0,0,0,0],voice:2,installed:[],continuous:true,remember:true,notes:['Open Calendar on the left and Notes on the right.'],startup:false,mode:0,target:0,confirm:true,shortcut:'Ctrl + Space',sound:true})
let prefs=defaults(),ephemeral=false
try{Object.assign(prefs,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{ephemeral=true}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{ephemeral=true}}
const activeName=()=>prefs.active===null?'Choose a provider':providers[prefs.active].models[prefs.model[prefs.active]][0]
const installed=k=>prefs.installed.includes(+k)
const connected=k=>prefs.accounts.includes(+k)
const chosenVoice=()=>voices[prefs.voice][0]
let screenId='',tourIndex=0,chosen=prefs.active??0,plan=prefs.model[chosen],speech=prefs.voice===2&&!prefs.complete?0:prefs.voice
let unmount=()=>{},cleanupModal=()=>{},toastTimer,progressTimer=0,job=null,afterLink=null
const currentPage=()=>location.hash.slice(1)||(prefs.complete?'home':'welcome')
const toast=message=>{
 const el=$('#toast')
 el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>el.classList.remove('visible'),2900)
}
function dismiss(){
 cleanupModal();cleanupModal=()=>{}
 if(sheet.open)sheet.close()
 sheet.replaceChildren()
}
function modal(title,content,cls=''){
 dismiss()
 sheet.className=cls
 sheet.innerHTML=`<div class="dialog-title"><h2 id="modalTitle">${title}</h2>${ic('dismiss','X','Close')}</div>${content}`
 sheet.showModal()
}
function film(mode){
 const setup=mode==='setup'
 const title=setup?'Complete setup walkthrough':'Meet Dew'
 const src=setup?'./media/walkthrough.mp4':'./media/film.mp4'
 const poster=setup?'./media/walkthrough.jpg':'./media/cover.jpg'
 modal(title,'<video playsinline autoplay controls aria-label="'+title+'" poster="'+poster+'"><source src="'+src+'" type="video/mp4"></video>','film')
}
function requestLink(p,then){
 const a=providers[p]
 afterLink=then
 modal(a.name,`<div class="sample-link">${logo(p)}${label(a.method,a.hint)}</div><div class="note">${I('Info')}<span>This is a preview. No account, password or API key will be requested.</span></div>
 <div class="row-end">${btn('dismiss','Cancel','subtle')}${btn('linked',p===1?'Preview handoff':'Simulate connection','primary',p)}</div>`)
}
function confirmAction(title,detail,action,id,verb){
 modal(title,`<p>${detail}</p><div class="row-end">${btn('dismiss','Cancel','subtle')}${btn(action,verb,'danger',id)}</div>`)
}
function showDesktop(i){
 modal(tasks[i].name,'<div id="samplePC"></div><div class="after-demo"><p aria-live="polite" id="result"></p>'+btn('example',I('RotateCcw')+'Replay','subtle',i)+'</div><div class="note">'+I('ShieldCheck')+'Practice desktop only. Your own files and apps stay untouched.</div>','practice')
 const pc=$('#samplePC');putDesk(pc);cleanupModal=demo(pc,i,str=>$('#result').textContent=str)
}
function logo(i){
 const x=providers[i]
 return `<span class="symbol provider p${i}">${I(x.icon)}</span>`
}
// Keep the 3D actor alive across the dashboard and walkthrough.
let animation=0
function displayDew(){
 const mount=$('.actor-slot')
 if(!mount)return
 mount.append(actor)
 const pose=mount.dataset.pose||'wave'
 let last=0
 function paint(t){
  if(!reduced.matches)animation=requestAnimationFrame(paint)
  if(t-last<20||shell.hidden||sheet.open||document.hidden)return
  const b=actor.getBoundingClientRect()
  if(!b.width||b.bottom<0||b.top>innerHeight)return
  last=t
  dew3D.render(actor,b.left+b.width*.5,b.top+b.height*.61,b.width,0,pose)
 }
 animation=requestAnimationFrame(paint)
}
function park(){
 cancelAnimationFrame(animation)
 if(actor.parentElement!==$('#parking'))$('#parking').append(actor)
}
function mountPage(dest,keep=false){
 if(!flow.includes(dest)&&!Object.hasOwn(sections,dest))dest='home'
 if((dest==='speech'||dest==='finish')&&prefs.active===null)dest='provider'
 if(dest==='finish'&&!prefs.complete)dest='speech'
 const oldTop=main.scrollTop
 const listTop=keep?$('.setup-main',main)?.scrollTop:0
 const focus=keep&&document.activeElement?.dataset.do?[document.activeElement.dataset.do,document.activeElement.dataset.id]:null
 unmount();unmount=()=>{};park();dismiss()
 shell.classList.remove('menu')
 shell.classList.toggle('onboarding',flow.includes(dest))
 shell.classList.toggle('arrival',dest==='welcome'||dest==='finish')
 screenId=dest
 shell.dataset.page=dest
 side.innerHTML=rail()
 main.innerHTML=pages[dest]()
 main.scrollTop=keep?oldTop:0
 if($('.setup-main',main))$('.setup-main',main).scrollTop=listTop||0
 if(dest==='planner')$('#model-search').value=modelSearch
 if(!keep)main.focus({preventScroll:true})
 else if(focus)$$('button',main).find(e=>e.dataset.do===focus[0]&&e.dataset.id===focus[1])?.focus({preventScroll:true})
 if(dest==='tour')playTour()
 if(dest==='welcome')cycleSamples()
 displayDew();progressUI()
 document.title=(sections[dest]?.[1]||'Welcome')+' · Dew for Windows'
}
function go(name,replace=false){
 if(name==='planner')modelSearch=''
 if(shell.hidden)restoreApp()
 if(name==='provider'&&screenId!=='planner'){chosen=prefs.active??0;plan=prefs.model[chosen];speech=prefs.complete?prefs.voice:0}
 const newHash='#'+name
 if(location.hash!==newHash)history[replace?'replaceState':'pushState']({},'',newHash)
 mountPage(name)
}
function redraw(){save();mountPage(screenId,true)}
function progressUI(){
 if(!job)return
 const pc=Math.round(job.fraction*100)
 $$('[data-progress]').forEach(el=>{el.value=pc})
 $$('[data-percent]').forEach(el=>{el.textContent=pc+'%'})
}
function install(k,after=''){
 if(job||installed(k))return
 const start=performance.now(),duration=reduced.matches?450:3200+Math.min(units[k].mb/2,2400)
 job={k,fraction:0};redraw()
 progressTimer=setInterval(()=>{
  job.fraction=Math.min(1,(performance.now()-start)/duration);progressUI()
  if(job.fraction<1)return
  clearInterval(progressTimer);job=null
  prefs.installed.push(k);save()
  if(after==='speech'&&screenId==='speech'&&speech===k){finishSetup();return}
  if(after==='planner'&&screenId==='planner'&&chosen===3&&plan===k-2){applyPlan();return}
  if(!sheet.open)redraw()
  else { const prev=cleanupModal; cleanupModal=()=>{prev();queueMicrotask(()=>{if(!sheet.open&&['models','voice'].includes(screenId))redraw()})} }
  toast(units[k].name+' added to the preview')
 },80)
}
