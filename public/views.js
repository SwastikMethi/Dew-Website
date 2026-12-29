'use strict'
const railButton=([key,[icon,title]])=>btn('go',I(icon)+title,'nav-item',key,screenId===key?'aria-current="page"':'')
function rail(){
 const items=Object.entries(sections)
 return `<div class="nav-group">${items.slice(0,5).map(railButton).join('')}</div>
 <div class="nav-group">${items.slice(5).map(railButton).join('')}</div>
 <div class="rail-tail">${btn('launch',I('PanelTop')+'Floating bar','secondary wide')}
 ${btn('close',I('ExternalLink')+'Dew website','web-link')}</div>`
}
function bubbles(){
 return '<div class="beads" aria-hidden="true">'+[[16,32,44],[76,23,18],[87,55,48],[84,42,9],[23,62,19],[10,52,10],[63,14,10],[33,22,13],[68,66,22],[88,26,30],[14,70,9],[91,66,15]].map(([x,y,s],i)=>`<i class="bubble" style="left:${x}%;top:${y}%;--size:${s}px;--lag:-${i*.81}s"></i>`).join('')+'</div>'
}
const actorSlot=pose=>`<div class="actor-slot" data-pose="${pose}"></div>`
const filmBtn=()=>btn('film',I('CirclePlay')+'Watch intro <small>1:00</small>','film-link')
const dots=i=>`<div class="steps" aria-label="Step ${i+1} of 3">${['Provider','Planner','Voice'].map((name,j)=>`<span class="${i===j?'current':j<i?'past':''}"><b>${j<i?I('Check'):j+1}</b>${name}</span>`).join('')}</div>`
function welcome(){
 return `<div class="intro enter">
 <div class="intro-text">
  <div class="eyeline">${I('Windows')} Dew for Windows</div>
  <h1>Hi, I’m <em>Dew.</em></h1>
  <p>Tell me what you need. I’ll work across your apps and remember how you like things done.</p>
  <div class="start-actions">${btn('tour','Take the tour'+next,'primary big')+btn('go','Skip to setup','plain','provider')}</div>
 </div>
 <div class="vista">${bubbles()}<div class="ripples"><i></i><i></i><i></i></div>${actorSlot('wave')}
  <button class="ask-sample" data-do="example" data-id="0" aria-label="Try a sample task">
   <span class="pulse-icon">${I('AudioLines')}</span><span class="sample-copy">“Sort my downloads by type.”</span>${chev}
  </button>
 </div>
 <div class="intro-base">${filmBtn()}${btn('go','Open dashboard'+chev,'skip','home')}</div></div>`
}
function cycleSamples(){
 if(reduced.matches)return
 let i=0
 const el=$('.ask-sample')
 const timer=setInterval(()=>{
  if(sheet.open||document.hidden||shell.hidden||el.matches(':hover, :focus'))return
  i=(i+1)%3;el.dataset.id=i
  const copy=$('.sample-copy',el);copy.textContent=tasks[i].command
  copy.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:400})
 },4300)
 unmount=()=>clearInterval(timer)
}
const lessons=[
 ['Speak naturally.','Start the mic once. Say “Open Downloads,” then “Sort these by type.” Dew follows along until you pause.','Voice'],
 ['Pick up where you left off.','Ask Dew to remember a layout. Next time, “Open my usual workspace” is enough.','Memory'],
 ['Stay in control.','Ask for an email draft. Review it, then decide whether to send it or keep it for later.','Actions']
]
function tour(){
 const [name,text]=lessons[tourIndex]
 return `<div class="tour-page enter">
 <div class="tour-nav">${btn('go',I('ArrowLeft')+'Welcome','plain','welcome')}${btn('go',prefs.complete?'Back to app':'Skip tour','plain',prefs.complete?'help':'provider')}</div>
 <div class="tour-content"><div class="eyeline">${lessons.map(([,,n],i)=>btn('lesson',n,i===tourIndex?'selected':'',i,'aria-pressed="'+(i===tourIndex)+'"')).join('')}</div>
 <h1>${name}</h1><p>${text}</p></div>
 <div class="demo-wrap"><div id="tourPC"></div>${ic('lesson','RotateCcw','Replay example',tourIndex)}</div>
 <div class="tour-bottom">${btn('lesson',I('ArrowLeft')+'Back','plain',tourIndex-1)}
 <span>${tourIndex+1} / 3</span>
 ${btn('lesson',(tourIndex===2?(prefs.complete?'Done':'Set up Dew'):'Next')+next,'primary',tourIndex+1)}</div></div>`
}
function playTour(){const pc=$('#tourPC');putDesk(pc);unmount=demo(pc,tourIndex,null,false)}
let modelSearch=''
function previewModels(){
 const query=modelSearch.trim().toLowerCase()
 return providers[chosen].models.map(([name,sub],i)=>name.toLowerCase().includes(query)?
  choice('plan',i,chosen===3?badge('Cpu'):logo(chosen),name,sub,plan===i):'').join('')||note('No models match this search.')
}
function setupFrame(i,title,desc,body,action,button,disabled=false,filter=''){
 return `<section class="setup enter">
 <div class="setup-heading">${dots(i)}<h1>${title}</h1><p>${desc}</p>${filter}</div><div class="setup-main">
 <div class="options">${body}</div>
 <div class="footnote">${I('Info')}<span>Preview only. Connections and downloads are simulated.</span></div></div>
 <div class="setup-bottom">${btn('go',I('ArrowLeft')+'Back','plain',['welcome','provider','planner'][i])}
 ${btn('go','Set up later','plain later','home')}
 ${btn(action,button+next,'primary','',disabled?'disabled':'')}</div></section>`
}
const choice=(act,k,icon,main,sub,on)=>btn(act,icon+label(main,sub)+check(on),'option'+(on?' picked':''),k,`aria-pressed="${on}"`)
const progress=k=>`<div class="downloading"><progress data-progress max="100" value="0"></progress><span data-percent></span>${ic('cancel','X','Cancel download',k)}</div>`
function provider(){
 return setupFrame(0,'How should Dew plan?','Connect a provider or run a model on this PC.',
 providers.map((p,i)=>choice('provider',i,logo(i),p.name,connected(i)?'Connected in preview':p.method,chosen===i)).join(''),
 'connect-next',chosen===3||connected(chosen)?'Continue':chosen===1?'Preview handoff':'Connect')
}
function planner(){
 const local=chosen===3,data=providers[chosen],ready=!local||installed(plan+2)
 return setupFrame(1,chosen===1?'Choose a Claude Code model.':'Choose a planning model.',chosen===1?'Claude Code will handle your request in its own app.':'This model turns your requests into steps Dew can follow.',
 '<div id="model-results" aria-live="polite">'+previewModels()+'</div>'+
 (job&&local?progress(job.k):''),'plan-next',ready?'Continue':job?'Downloading…':'Download & continue',!!job&&!ready,
 '<div class="model-search"><input type="search" id="model-search" aria-label="Search models" placeholder="Search models">'+
 btn('clearModelSearch','Clear','secondary')+'</div><small class="selected-model">Selected: '+data.models[plan][0]+'</small>')
}
function speechSetup(){
 const ready=speech===2||installed(speech)
 return setupFrame(2,'How will you talk to Dew?','Choose a speech model for this PC. You can always type instead.',
 voices.map(([name,sub],i)=>choice('speech',i,badge(i===2?'Keyboard':'AudioLines'),name,i<2&&installed(i)?'Downloaded in preview':sub,speech===i)).join('')+(job?progress(job.k):''),
 'finish',ready?'Finish setup':job?'Downloading…':'Download & finish',!!job&&!ready)
}
function finish(){
 return `<div class="intro enter">
  <div class="intro-text"><div class="eyeline">${I('CircleCheck')} Setup complete</div>
  <h1>All <em>set.</em></h1><p>Open the floating bar to try your first task. ${prefs.voice===2?'Type a request to get started.':prefs.continuous?'Start the mic once and talk until you’re done.':'Start the mic or type a request.'}</p>
  <div class="start-actions">${btn('go','Go to dashboard'+next,'primary big','home')+btn('launch','Try the bar','plain')}</div></div>
  <div class="vista">${bubbles()}<div class="ripples"><i></i><i></i><i></i></div>${actorSlot('done')}
  <div class="ask-sample">${I('CheckCheck')}${activeName()}<span>·</span>${prefs.voice===2?'Typing':'Voice'}</div></div>
  <div class="intro-base">${btn('go',I('ArrowLeft')+'Review setup','plain','provider')}</div></div>`
}
function page(title,desc,body,extra=''){
 return `<section class="page enter"><div class="page-top"><div><h1>${title}</h1>${desc?'<p>'+desc+'</p>':''}</div>${extra}</div>${body}</section>`
}
const group=(title,body,action='')=>`<section class="block"><div class="group-title"><h2>${title}</h2>${action}</div><div class="group">${body}</div></section>`
const item=(title,sub,action,icon='')=>`<div class="setting">${icon}${label(title,sub)}${action}</div>`
const switcher=(k,title,sub)=>item(title,sub,btn('toggle','','switch',k,`role="switch" aria-label="${title}" aria-checked="${!!prefs[k]}"`))
const note=copy=>`<p class="note">${I('Info')}<span>${copy}</span></p>`
const linkRow=(to,name,desc,ico,tone='')=>btn('go',badge(ico,tone)+label(name,desc)+chev,'setting link-row',to)
const tryTasks=()=>`<section class="block"><div class="group-title"><h2>Try a task</h2>${btn('tour','Quick tour'+chev,'text-btn')}</div><div class="task-grid">${tasks.map((t,i)=>btn('example',`<span class="task-head">${badge(t.icon,['sky','violet','teal'][i])}${next}</span><strong>${t.name}</strong>`,'task-card',i)).join('')}</div></section>`
function homePage(){
 const ready=prefs.active!==null
 return page('Home','',`<div class="banner">
  <div class="banner-copy"><h2>${ready?'Dew is ready.':'Make Dew yours.'}</h2>
  <p>${ready?'Keep Dew nearby as you work. '+(prefs.voice===2?'Type a request to begin.':'Start the mic or type a request.'):'Choose who plans your tasks and how you want to talk to Dew.'}</p>
  ${btn(ready?'launch':'go',ready?I('PanelTop')+'Open floating bar':'Set up Dew'+next,'primary',ready?'':'provider')}</div>
  <div class="banner-art">${bubbles()}${actorSlot('listening')}</div></div>
  ${tryTasks()}
  ${group('Your setup',linkRow('providers','Planning model',ready?providers[prefs.active].name+' · '+activeName():'Select a provider and model','Cpu')+linkRow('voice','Voice input',chosenVoice(),'AudioLines')+linkRow('memory','Memory',prefs.remember?'On · '+prefs.notes.length+' saved':'Off','Bookmark'))}`,btn('film',I('CirclePlay')+'Watch intro','subtle'))
}
function providerPage(){
 const p=prefs.active
 const planner=p===null?'':group(p===1?'Claude Code model':'Planning model',item(providers[p].name,p===1?'Handoff to the Claude Code app':'Your default for new requests',select('model',providers[p].models.map(([name])=>name),prefs.model[p],'Planning model'),logo(p)))
 return page('Providers','Choose how Dew turns your requests into actions.',
 planner+group('Available providers',providers.map((a,i)=>{
 const enabled=connected(i),selected=p===i
 let control=selected?'<span class="active-label">'+I('Check')+'Active</span>':btn('activate',enabled||i===3?'Use':'Connect','secondary',i)
 if(enabled&&i!==3)control+=ic('unlink','Unplug','Disconnect '+a.name,i)
 return item(a.name,a.method,`<div class="row-actions">${control}</div>`,logo(i))
 }).join(''))+note('Connections are simulated. The Claude subscription option hands off to Claude Code. Direct Anthropic API use is billed separately.'))
}
function modelRow(k){
 const m=units[k],on=installed(k),selected=k<2?prefs.voice===k:prefs.active===3&&prefs.model[3]===k-2
 const actions=on?`<div class="row-actions">${selected?'<span class="active-label">'+I('Check')+'Active</span>':btn('use', 'Use','secondary',k)}${ic('remove','Trash2','Remove '+m.name,k)}</div>`:job?.k===k?progress(k):btn('download',I('Download')+'Download','secondary',k,job?'disabled':'')
 return item(m.name,m.desc+' · '+size(m.mb),actions,badge(k<2?'AudioLines':'Cpu',k<2?'sky':'violet'))
}
function modelsPage(){
 const used=prefs.installed.reduce((v,i)=>v+units[i].mb,0)
 return page('Local models','Manage the models you want to run on this PC.',
 `<div class="storage">${I('HardDrive')}${label(used?size(used)+' in the preview':'No models installed',prefs.installed.length+' of '+units.length+' models installed')}<div class="meter"><i style="width:${used*100/units.reduce((sum,m)=>sum+m.mb,0)}%"></i></div></div>`+
 group('Speech recognition',modelRow(0)+modelRow(1))+group('Task planning',modelRow(2)+modelRow(3))+note('Downloads are simulated. The sizes shown are estimates. This preview uses no model storage.'))
}
function select(key,options,value,title,disabled=false){
 return `<div class="select-box"><select data-key="${key}" aria-label="${title}" ${disabled?'disabled':''}>${options.map((s,i)=>`<option value="${i}" ${i===value?'selected':''}>${s}</option>`).join('')}</select>${I('ChevronDown')}</div>`
}
function voicePage(){
 return page('Voice','Choose how you talk to Dew.',
 group('Voice input',modelRow(0)+modelRow(1)+item('Keyboard only','Type requests with the microphone off.',prefs.voice===2?'<span class="active-label">'+I('Check')+'Active</span>':btn('use','Use','secondary',2),badge('Keyboard')))+
 group('Conversation',switcher('continuous','Keep listening','Start the mic once. Dew stays ready for follow-ups until you pause.')+switcher('sound','Sound cues','Play a soft chime when a voice session starts or stops.'))+
 note('The preview simulates speech using sample phrases. It never turns on your microphone.'),btn('launch',I('PanelTop')+'Try the bar','subtle'))
}
function memoryPage(){
 return page('Memory','Decide what Dew remembers between conversations.',
 group('Preferences',switcher('remember','Use saved memories','Turn this off to stop using and adding memories. Your list stays here.'))+
 group('Saved memories',prefs.notes.map((text,k)=>item(escapeText(text),'',ic('forget','Trash2','Forget memory '+(k+1),k),badge('Bookmark'))).join('')||'<div class="empty">'+I('Bookmark')+'<strong>No saved memories</strong><p>Save a preference for your next task.</p></div>',btn('add',I('Plus')+'Add memory','secondary','',prefs.remember?'':'disabled'))+
 note('Preview memories stay in this browser. Use sample information only.'))
}
function settingsPage(){
 return page('Settings','Defaults for new sessions. Change the current task from the floating bar.',
 group('General',switcher('startup','Launch at sign-in','Start Dew when you sign in to Windows.')+
 item('Show or hide the bar','Shortcut while this preview is open.',select('shortcut',['Ctrl + Space','Alt + D','Ctrl + Shift + K'],['Ctrl + Space','Alt + D','Ctrl + Shift + K'].indexOf(prefs.shortcut),'Keyboard shortcut')))+
 group('New sessions',item('Default mode',modeDesc[prefs.mode],select('mode',modes,prefs.mode,'Default mode'))+
 item('Target',prefs.mode===3?'Drive uses the entire primary screen.':'The first app Dew works in.',select('target',prefs.mode===3?['Primary screen']:targets,prefs.mode===3?0:prefs.target,'Default target',prefs.mode===3))+
 switcher('confirm','Review file changes','Ask before moving files in Background or Drive. Sending email always requires approval.'))+
 group('Preview',item('First launch','Replay the introduction and adjust your setup.',btn('go','Replay','secondary','welcome'))+item('Reset preview','Clear saved choices and sample memories.',btn('reset','Reset','subtle')))+note(ephemeral?'Browser storage is unavailable. Changes will last for this visit only.':'Settings are saved in this browser. Windows startup and system controls are simulated.'))
}
function helpPage(){
 return page('Walkthrough','Get to know Dew at your own pace.',`<button class="movie" data-do="film"><img alt="" src="./media/cover.jpg"><span>${I('CirclePlay')}Meet Dew <small>1:00</small></span></button><button class="movie" data-do="film" data-id="setup"><img alt="" src="./media/walkthrough.jpg"><span>${I('CirclePlay')}Complete setup walkthrough <small>4:04</small></span></button>`+
 group('Get started',btn('tour',badge('CirclePlay')+label('Take the tour','Voice, memory and desktop actions')+chev,'setting link-row')+linkRow('provider','Set up Dew','Provider, planning model and voice','Settings2'))+tryTasks())
}
const pages={welcome,tour,provider,planner,speech:speechSetup,finish,home:homePage,providers:providerPage,models:modelsPage,voice:voicePage,memory:memoryPage,settings:settingsPage,help:helpPage}
