'use strict'
// A single reversible track runs from shade down (-1) through closed glass
// (0) to fully open (+1). Reversals continue from the current position.
function createWindowScene(wake){
 const tools=$('.window-tools'),open=$('#openPane'),close=$('#lowerShade')
 const panel=$('#portal'),leaf=$('.casement'),grip=$('.leaf-grip'),shade=$('.shade')
 const off=$('.off-status'),listening=$('.live-status'),msg=$('.sr-window')
 const drop=$('.idea-drop'),label=$('.memory-line'),quiet=$('.quiet-message')
 const dream=$('.dreams'),shadow=$('.rest-shadow')
 const rain=$('#rain'),copy=$('#leafRain'),pane=copy.getContext('2d')
 const light=$('#magic').getContext('2d'),actor=$('#waterDew')
 const examples=[
   ['Calendar','Calendar on the left'],['SquarePen','Notes on the right'],
   ['Folder','Sort files by type'],['Mail','Ask before sending']
 ]
 $('#journey').append(tools)
 $('.night-sky').innerHTML=Array.from({length:48},(_,n)=>
   '<b style="left:'+((n*29.46+7)%97)+'%;top:'+((n*57.153+3)%98)+'%;--dot:'+(1+(n%7===0?2:n%3===1?1:0))+'px;animation-delay:-'+(n*.491%7)+'s"></b>').join('')
 let goal=0,position=0,run=0,seen=-1,note=-1,view=null,prevSwing=-1
 let prevShade=-1,lastCopy=-1
 function set(next){
   const focused=tools.contains(document.activeElement)
   goal=next;run=0;seen=note=-1
   open.hidden=next===1;listening.hidden=next!==1
   close.hidden=next===-1;off.hidden=next!==-1
   if(focused)(next===1?close:open).focus({preventScroll:true})
   msg.textContent=next===-1?'Mic off. Dew is asleep and cannot hear you.':
     next===1?'Listening demo. Dew is catching sample preferences. Your microphone stays off.':''
   if(next) soundscape.tap(next===-1?392:622,.32,.023)
   if(next<0&&document.activeElement===actor)open.focus({preventScroll:true})
   wake()
 }
 open.onclick=()=>set(1)
 close.onclick=()=>set(-1)
 grip.onclick=event=>{event.stopPropagation();if(!tools.inert)set(goal===1?-1:1)}
 function reset(){
   set(0);position=0;prevSwing=prevShade=-1
 }
 function show(node,x,y,opacity,scale=1,rotate=0){
   const alpha=clamp01(opacity)
   if(alpha<.002){
     if(node.style.visibility!=='hidden'){node.style.visibility='hidden';node.style.opacity=0}
     return
   }
   node.style.visibility='visible'
   node.style.opacity=alpha.toFixed(3)
   node.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-50%) scale('+scale.toFixed(4)+') rotate('+rotate.toFixed(2)+'deg)'
 }
 function update(dt,t,p,ready,playing,x,y,width,height,mobile){
   const still=reduced.matches
   const visible=ready*(1-ease(.015,.4,p)),ui=ready*(1-ease(.01,.16,p))
   let k=position
   if(still)k=goal
   else if(goal!==position){
     const speed=goal===1?1.14:1.04
     k+=Math.sign(goal-position)*Math.min(Math.abs(goal-position),dt*speed)
   }
   position=k
   const swing=ease(.065,1,k),blind=ease(0,-.91,k)
   const slide=ease(-.065,-.89,k),sleep=ease(-.43,-.97,k)
   const progress=visible*swing,shut=visible*blind
   const centre=x+width*(mobile?.5:.757),edge=x+width*.51
   const top=y+(mobile?height*.48:0),room=height*(mobile?.52:1),bottom=y+height
   const toolbar=top+(mobile?Math.min(38,room*.124):Math.min(65,Math.max(42,room*.094)))
   const active=!playing&&ui>.4
   if(tools.inert===active)tools.inert=!active
   if(panel.hasAttribute('data-interactive')!==active)panel.toggleAttribute('data-interactive',active)
   tools.classList.toggle('compact-tools',mobile)
   show(tools,centre,toolbar,playing?0:ui)
   if(progress!==prevSwing||progress>0&&mobile!==view?.mobile){
     leaf.style.transform='rotateY('+(-74*progress)+'deg)'
     leaf.style.setProperty('--swing',progress)
     prevSwing=progress
     rain.style.clipPath=progress>0?(mobile?'inset(0 0 52% 0)':'inset(0 49% 0 0)'):'none'
     copy.style.visibility=progress>0?'visible':'hidden'
   }
   leaf.style.setProperty('--lever',(-91*ease(-.01,.24,k)*visible)+'deg')
   if(prevShade!==shut){
     shade.style.transform='translate3d(0,'+(shut-1)*100+'%,0)'
     prevShade=shut
   }
   const asleep=(goal<0||k<-.2)&&visible>.58
   if(actor.hasAttribute('data-sleep')!==asleep)actor.toggleAttribute('data-sleep',asleep)
   // The demo does not open a microphone. Droplets carry illustrative preferences.
   const receive=goal===1&&visible>.78&&progress>.26&&!playing
   if(receive&&!still)run+=dt
   const turn=Math.floor(run/3.4),beat=still?1.85:run-turn*3.4
   const index=turn%examples.length
   if(receive&&index!==seen){
     seen=index
     const [symbol,phrase]=examples[index]
     drop.innerHTML=I(symbol)
     label.innerHTML=I(symbol)+'<span>'+phrase+'</span><span class="stored">'+I('Check')+' Remembered</span>'
   }
   if(receive&&beat>=1.56&&turn!==note){
     note=turn
     if(!still)soundscape.tap([660,784,880,988][index],.37,.033)
   }
   const impact=receive&&beat>=1.56&&!still?beat-1.56:10
   const happy=goal===1?progress:0
   const restAngle=visible*sleep
   const landing=visible*slide
   const flip=still?0:Math.sin(Math.PI*slide)*visible
   const info={sleep:restAngle,light:happy,impact,look:receive&&!still?Math.sin(Math.PI*ease(0,1.66,beat)):0,side:index%2?1:-1,still}
   view={t,mobile,visible,centre,edge,top,room,bottom,progress,shut,receive,beat,impact,
     asleep,landing,flip,info,still,restAngle,light:happy}
   return view
 }
 function place(bx,by,size){
   const {centre,top,room,bottom,landing,flip,progress,visible,mobile,restAngle}=view
   const openSize=Math.min(size*(mobile?.66:.85),room*(mobile?.58:.72))
   const sleepSize=Math.min(size*.76,room*(mobile?.55:.62))
   const s=blend(blend(size,openSize,progress),sleepSize,landing)
   const x=blend(bx,centre,(mobile?0:.61)*visible)-flip*s*.073
   let y=blend(by,top+room*(mobile?.596:.546),progress)
   // Keep a clear landing strip beneath the control and above the sill.
   if(mobile)y=blend(y,top+room*(.6-.006*progress),visible)
   y=blend(y,bottom-s*.36-(mobile?6:4),landing)
   show(shadow,x,bottom-(mobile?6:3),landing)
   if(landing)shadow.style.width=(s*.68)+'px'
   show(dream,x+s*.225,y-s*.169,restAngle)
   show(quiet,centre,top+room*(mobile?.361:.321),restAngle)
   const caption=bottom-(mobile?Math.max(22,room*.088):Math.max(42,room*.1))
   Object.assign(view,{x,y,size:s,caption})
   return [x,y,s]
 }
 function bead(x,y,r,alpha,gold){
   light.globalAlpha=alpha
   light.fillStyle=gold?'#ffdfa0':'#96f9ff'
   light.shadowColor=gold?'#ffbe47':'#2bafff';light.shadowBlur=r*1.7
   light.beginPath();light.ellipse(x,y,r,r*1.35,.08,0,circle);light.fill()
   light.shadowBlur=0;light.strokeStyle='#ffffff';light.lineWidth=1.2;light.stroke()
   light.fillStyle='#fff';light.beginPath();light.arc(x-.26*r,y-.54*r,.31*r,0,circle);light.fill()
 }
 function paint(){
   const {mobile,progress,t,centre,room,top,caption,info,receive,impact,beat,x,y,size:s,still,light:happy}=view
   // Transfer the real rain texture to the moving glass. The opening stays clear.
   if(progress>0&&(t-lastCopy>.033||lastCopy<0||still)){
     const sx=mobile?0:Math.floor(rain.width*.51),sy=mobile?Math.floor(rain.height*.48):0
     const w=rain.width-sx,h=rain.height-sy
     if(copy.width!==w||copy.height!==h){copy.width=w;copy.height=h}
     pane.clearRect(0,0,w,h);pane.drawImage(rain,sx,sy,w,h,0,0,w,h);lastCopy=t
   }else if(!progress)lastCopy=-1
   if(!happy||!receive){
     show(label,0,0,0);show(drop,0,0,0)
     return
   }
   const catchX=x+s*(info.side===1?.07:-.151),catchY=y-s*.219
   const approach=ease(0,1.56,beat),side=info.side
   const radius=mobile?Math.min(s*.51,centre*.50):s*.391
   const dx=catchX+side*radius*(1-approach),dy=blend(top+room*.185,catchY,approach)
   const strength=ease(0,.34,beat)*(1-ease(1.39,1.61,beat))
   show(drop,dx,dy,happy*strength,.65+.42*strength,side*8*(1-approach))
   show(label,centre,caption+(1-ease(0,.28,beat))*9,happy*ease(.07,.32,beat)*(1-ease(3.04,3.39,beat)))
   label.classList.toggle('got',beat>=1.56)
   if(still)return
   light.save()
   // Several thin streams of light bend into the droplet rather than falling
   // through it. The more prominent drop has a corresponding caption.
   for(let j=0;j<19;j++){
     const f=(t*(.33+j%4*.055)+j*.382)%1
     const a=(((j*1.618)%1)-.5)*1.19
     const endX=x+s*a*.32,endY=y-s*(.28-.08*a)
     const startX=x+a*s*.94,offset=Math.sin(f*3.14+j)*s*.046
     const x1=blend(startX,endX,f*f)+offset,y1=blend(top,endY,f**1.32)
     const vis=Math.sin(f*Math.PI)*.89*happy
     light.globalAlpha=vis*.76;light.strokeStyle='#fbffff';light.lineWidth=1.45
     light.beginPath();light.moveTo(x1,y1);light.lineTo(x1+(startX-endX)*.14*f,y1-s*.055);light.stroke()
     bead(x1,y1,Math.max(1.5,s*(.005+j%4*.0026)),vis,j%3===0)
   }
   if(impact<1){
     const radius=s*(.04+.28*ease(0,1,impact))
     light.strokeStyle='#efffff';light.globalAlpha=(1-impact)*.89;light.lineWidth=1.6
     light.beginPath();light.arc(catchX,catchY,radius,0,circle);light.stroke()
     for(let i=0;i<13;i++){
       const a=circle*i/13+impact*.35,r=radius*(.75+i%4*.21)
       const X=catchX+Math.cos(a)*r,Y=catchY+Math.sin(a)*r
       const len=s*(.008+.005*(i%3))*(1-impact)
       light.globalAlpha=1-impact;light.fillStyle=i%2?'#fff':'#ffde87'
       light.beginPath()
       for(let j=0;j<8;j++){
         const b=j*circle/8,v=j%2?.28:1
         light.lineTo(X+Math.cos(b)*len*v,Y+Math.sin(b)*len*v)
       }
       light.fill()
     }
   }
   light.restore()
 }
 function sleepingAt(x,y){return view?.asleep&&(view.mobile?y>view.top:x>view.edge)}
 return {update,place,paint,reset,sleepingAt}
}
