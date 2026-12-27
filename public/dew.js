'use strict'
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)]
const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)'), popup=$('#popup'), overlay=$('#overlay')
icons.Windows='<svg viewBox="0 0 22 22" aria-hidden="true" fill="currentColor"><path d="M1 1h9v9H1zM12 1h9v9h-9zM1 12h9v9H1zM12 12h9v9h-9z"/></svg>'
const I=name=>icons[name]||'', asset=name=>'./media/'+name+(reduced.matches?'-still':'')+'.webp', pic=name=>'<img alt="" src="'+asset(name)+'">'
const bars=()=>[.28,.58,.9,.43,.79,.98,.57,.31,.68,.36,.21].map((h,i)=>`<b style="--a:${h*100}%;--t:-${(i*11%17)*.13}s"></b>`).join('')
$$('[data-i]').forEach(e=>e.innerHTML=I(e.dataset.i))
$$('.voicebars').forEach(e=>e.innerHTML=bars())
let focusBefore,activeDialog=''
const closebtn=`<button data-close class="close" aria-label="Close">${I('X')}</button>`
function openDialog(kind){
 if(kind==='tour'||kind==='app'){location.href='./app.html'+(kind==='tour'?'#tour':'');return}
 if(overlay.hidden)focusBefore=document.activeElement
 activeDialog=kind;overlay.hidden=false;$('#page').inert=true;root.style.overflow='hidden'
 popup.className=kind;popup.setAttribute('aria-label',kind==='film'?'Meet Dew':'Get Dew for Windows')
 if(kind==='film'){
 popup.innerHTML=closebtn+'<video controls autoplay playsinline poster="./media/cover.jpg" aria-label="Dew drops from a plane, swims to the shore and emerges as your Windows assistant. Instrumental audio."><source src="./media/film.mp4" type="video/mp4"><source src="./media/film.webm" type="video/webm"></video>'
 }else if(kind==='download'){
 popup.innerHTML=closebtn+`<img src="./media/hello.webp" alt=""><span class="kicker">Windows release</span><h2>Dew is coming to Windows.</h2><p>The full installer will be available here when Dew launches. For now, try the desktop demo or walk through setup.</p><div class="actions"><button class="mainbtn" data-open="app">${I('AppWindow')}Preview app</button><button data-try class="play">Try a task</button></div>`
 }
 popup.scrollTop=0;$('.close',popup).focus({preventScroll:true})
}
function closeDialog(){
 overlay.hidden=true;$('#page').inert=false;activeDialog='';root.style.overflow='';popup.replaceChildren()
 if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(e.target===overlay||el?.hasAttribute('data-close'))closeDialog()
 else if(el?.hasAttribute('data-open'))openDialog(el.dataset.open)
 else if(el?.hasAttribute('data-try')){closeDialog();visitSection('desktop')}
})
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea'))return
 if(overlay.hidden)return
 if(e.key==='Escape')closeDialog()
 if(e.key==='Tab'){
 const items=$$('#popup :is(video,button:not([disabled]),input)').filter(el=>el.getClientRects().length)
 const pos=items.indexOf(document.activeElement)
 if(pos===items.length-1&&!e.shiftKey){e.preventDefault();items[0].focus()}
 if(pos<1&&e.shiftKey){e.preventDefault();items.at(-1).focus()}
 }
})


const params=new URL(location.href).searchParams
if(params.has('sample')&&self!==top)root.classList.add('sample')
if(params.get('view')==='app')location.replace('./app.html')
