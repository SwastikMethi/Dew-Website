'use strict'
function updateMax(){
 const max=shell.classList.contains('full')
 const control=$('[data-do="max"]')
 control.innerHTML='<svg viewBox="0 0 14 14">'+(max?'<path d="M4 4V2h8v8h-2M2 4h8v8H2z"/>':'<rect x="2" y="2" width="10" height="10" rx="1"/>')+'</svg>'
 control.title=max?'Restore window':'Maximize'
 control.setAttribute('aria-label',control.title)
}
function applyPlan(){
 prefs.active=chosen;prefs.model[chosen]=plan;save();go('speech')
}
function finishSetup(){
 prefs.voice=speech;prefs.complete=true;save()
 go('finish')
}
function useModel(k){
 if(!installed(k))return
 if(k<2)prefs.voice=k
 else {prefs.active=3;prefs.model[3]=k-2}
 redraw()
}
function link(i,next){
 if(i===3||connected(i))next()
 else requestLink(i,next)
}
const actions={
 ...runActions,launch,restore:restoreApp,min:minimize,film,example:showDesktop,dismiss,
 close(){location.href='./#home'},
 max(){shell.classList.toggle('full');updateMax()},
 menu(){shell.classList.toggle('menu')},
 go(k){go(k)},
 about(){modal('Dew for Windows',`<p>This interactive app preview stores settings in your browser. It uses sample accounts, simulated downloads, and a practice desktop.</p><p>It can’t hear your microphone, read your files or control Windows.</p><div class="row-end">${btn('dismiss','Got it','primary')}</div>`)},
 tour(){tourIndex=0;go('tour')},
 lesson(i){
  if(i<0)go('welcome')
  else if(i>=lessons.length)go(prefs.complete?'home':'provider')
  else{tourIndex=i;mountPage('tour')}
 },
 provider(i){chosen=i;plan=prefs.model[i];mountPage('provider',true)},
 'connect-next'(){link(chosen,()=>go('planner'))},
 linked(i){
  if(!connected(i))prefs.accounts.push(i)
  save();dismiss();afterLink?.();afterLink=null
 },
 clearModelSearch(){modelSearch='';$('#model-search').value='';$('#model-results').innerHTML=previewModels();$('#model-search').focus()},
 plan(i){plan=i;mountPage('planner',true)},
 'plan-next'(){
  if(chosen!==3&&!connected(chosen)){go('provider');return}
  if(chosen===3&&!installed(plan+2))install(plan+2,'planner')
  else applyPlan()
 },
 speech(i){speech=i;mountPage('speech',true)},
 finish(){
  if(prefs.active===null){go('provider');return}
  if(speech===2||installed(speech))finishSetup()
  else install(speech,'speech')
 },
 activate(i){
  link(i,()=>{
   if(i===3&&!installed(2+prefs.model[3])){
    if(!installed(2)&&!installed(3)){go('models');toast('Download a planning model, then choose Use.');return}
    prefs.model[3]=installed(2)?0:1
   }
   prefs.active=i;chosen=i;redraw()
  })
 },
 unlink(i){confirmAction('Disconnect '+providers[i].name+'?','This removes the simulated connection from Dew.','unlink-ok',i,'Disconnect')},
 'unlink-ok'(i){
  prefs.accounts=prefs.accounts.filter(j=>j!==i)
  if(prefs.active===i)prefs.active=null
  redraw()
 },
 download(i){install(i)},cancel(){clearInterval(progressTimer);job=null;redraw()},
 use(i){if(screenId==='voice'&&i===2){prefs.voice=2;redraw()}else useModel(i)},
 remove(i){confirmAction('Remove '+units[i].name+'?',i<2&&prefs.voice===i?'Dew will switch to keyboard input.':i>1&&prefs.active===3&&prefs.model[3]===i-2?'You’ll need to select another planning model.':'You can add it again at any time.','remove-ok',i,'Remove')},
 'remove-ok'(i){
  prefs.installed=prefs.installed.filter(j=>j!==i)
  if(i<2&&i===prefs.voice)prefs.voice=2
  if(i>1&&prefs.active===3&&prefs.model[3]===i-2)prefs.active=null
  redraw()
 },
 toggle(k){prefs[k]=!prefs[k];if(k==='sound'&&prefs[k])sound();redraw()},
 add(){
  modal('Add a memory',`<form id="new-note"><label for="memText">What would you like Dew to remember?</label><textarea id="memText" required maxlength="180" rows="3" placeholder="Keep project notes in Documents." autofocus></textarea><div class="row-end"><button type="button" data-do="dismiss" class="subtle">Cancel</button><button type="submit" class="primary">Save memory</button></div></form>`)
 },
 forget(i){confirmAction('Forget this memory?',escapeText(prefs.notes[i]),'forget-ok',i,'Forget')},
 'forget-ok'(i){prefs.notes.splice(i,1);redraw()},
 reset(){confirmAction('Reset Dew?','This clears your preview settings, connections, downloads and memories from this browser.','reset-ok','','Reset preview')},
 'reset-ok'(){
  clearInterval(progressTimer);job=null;prefs=defaults();save()
  chosen=plan=tourIndex=speech=0;go('welcome',true)
 }
}
document.addEventListener('input',e=>{
 if(e.target.id!=='model-search')return
 modelSearch=e.target.value
 $('#model-results').innerHTML=previewModels()
})
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-do]')
 if(!target||target.disabled)return
 e.preventDefault()
 const {do:act,id}=target.dataset
 actions[act]?.(id&&/^-?\d+$/.test(id)?+id:id)
})
sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
sheet.addEventListener('click',e=>{
 if(e.target!==sheet)return
 const b=sheet.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()
})
sheet.addEventListener('submit',e=>{
 e.preventDefault()
 const text=$('#memText').value.trim()
 if(!text){$('#memText').focus();return}
 prefs.notes.unshift(text);redraw()
})
document.addEventListener('change',e=>{
 const el=e.target,k=el.dataset.key
 if(!k)return
 const i=+el.value
 if(k==='runTarget'){run.target=i;paintBar();return}
 if(k==='runModel'){run.planner=i;paintBar();return}
 if(k==='runVoice'){run.voice=voiceOptions()[i];if(run.voice===2){run.mic=false;run.state='Ready';run.copy=''};paintBar();return}
 if(k==='model'){
  if(prefs.active===3&&!installed(i+2)){
   el.value=prefs.model[3]
   modal('Model needed',`<p>Download ${units[i+2].name} in Local models, then choose Use.</p><div class="row-end">${btn('go','Local models','primary','models')}</div>`);return
  }
  prefs.model[prefs.active]=i
 }else prefs[k]=k==='shortcut'?el.selectedOptions[0].textContent:i
 redraw()
 $('[data-key="'+k+'"]')?.focus({preventScroll:true})
})
document.addEventListener('keydown',e=>{
 if(sheet.open||e.repeat)return
 const chord=(e.ctrlKey?'Ctrl + ':'')+(e.altKey?'Alt + ':'')+(e.shiftKey?'Shift + ':'')+(e.code==='Space'?'Space':e.key.toUpperCase())
 if(chord===prefs.shortcut){e.preventDefault();run?restoreApp():launch();return}
 if(e.key==='Escape'){
  if(shell.hidden)restoreApp()
  else if(shell.classList.contains('menu'))shell.classList.remove('menu')
  else if(shell.classList.contains('full'))actions.max()
 }
})
window.addEventListener('hashchange',()=>{if(shell.hidden)restoreApp();mountPage(currentPage())})
reduced.addEventListener('change',()=>{park();dew3D.hide();if(!run)mountPage(screenId,true)})
$('#navOpen').innerHTML=I('Menu')
$('#chrome').addEventListener('dblclick',e=>{if(e.target.id==='chrome')actions.max()})
updateMax()
mountPage(currentPage())

