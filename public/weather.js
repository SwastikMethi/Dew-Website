'use strict'
const clamp01=n=>Math.max(0,Math.min(1,n)), blend=(a,b,n)=>a+(b-a)*n
function ease(a,b,v){let n=clamp01((v-a)/(b-a));return n*n*(3-2*n)}
const circle=2*Math.PI
const soundscape=(()=>{
 const control=$('#audioEnable'),audio=new Audio(),icon=$('i',control)
 audio.loop=true;audio.preload='none';audio.volume=.68
 let enabled=false,ac=null,quiet=false,power=.7
 function label(){
   control.setAttribute('aria-pressed',enabled)
   icon.innerHTML=enabled?I('Volume2'):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/></svg>'
   $('span',control).textContent=enabled?'Sound on':'Sound off'
 }
 function sync(){
   if(!enabled||quiet||document.hidden){audio.pause();return}
   if(!audio.src)audio.src='./media/rain.mp3'
   audio.play().catch(e=>{if(e.name!=='AbortError'){enabled=false;label()}})
 }
 function tap(pitch=480,pan=0,gain=.046){
  if(!enabled||quiet||!ac||document.hidden||ac.state!=='running')return
  const now=ac.currentTime
  const p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain()
  if(p.pan)p.pan.value=pan
  p.connect(ac.destination)
  ;[[1,1,.19],[2.02,.18,.29],[3.77,.048,.08]].forEach(([o,vol,len])=>{
    let osc=ac.createOscillator(),g=ac.createGain()
    osc.frequency.setValueAtTime(pitch*o*.79,now)
    osc.frequency.exponentialRampToValueAtTime(pitch*o*1.07,now+.033)
    osc.frequency.exponentialRampToValueAtTime(pitch*o,now+.12)
    g.gain.setValueAtTime(.00001,now)
    g.gain.linearRampToValueAtTime(gain*vol,now+.007)
    g.gain.exponentialRampToValueAtTime(.00001,now+len*2)
    osc.connect(g);g.connect(p);osc.start(now);osc.stop(now+len*2+.02)
  })
  setTimeout(()=>p.disconnect(),850)
 }
 control.onclick=()=>{
   enabled=!enabled;label()
   if(enabled&&(window.AudioContext||window.webkitAudioContext)){
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)()
    ac.resume().then(()=>tap(594,0,.049)).catch(()=>{})
   }else if(ac)ac.suspend()
   sync()
 }
 label()
 new MutationObserver(()=>{quiet=!overlay.hidden;sync()}).observe(overlay,{attributes:true,attributeFilter:['hidden']})
 document.addEventListener('visibilitychange',sync)
 return {tap, mix(v){if(Math.abs(power-v)>.01){power=v;audio.volume=v}}}
})()
const weather=(()=>{
 const glass=$('#rain'),rain=glass.getContext('2d'),veil=$('#magic'),fx=veil.getContext('2d')
 const sprites=[],moving=[],drops=[],ripples=[],tracks=[]
 let w=1,h=1,ratio=1,seed=151,temp=0,last=0
 function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 function makeLens(n){
   const c=document.createElement('canvas'),s=n===0?420:98;c.width=c.height=s
   const g=c.getContext('2d')
   g.translate(s*.5,s*.5);g.scale(s*.39,s*.39)
   const path=new Path2D()
   for(let i=0;i<=80;i++){
    const a=i/80*circle
    const r=1+(n?.037*Math.cos(3*a+n)+.025*Math.sin(5*a-n)+.012*Math.sin(9*a+2*n):0)
    path.lineTo(r*Math.cos(a),r*Math.sin(a))
   }
   path.closePath()
   let sh=g.createRadialGradient(0,.19,.54,0,.19,1.1)
   sh.addColorStop(0,'#1e4f7800');sh.addColorStop(.72,'#102a4840');sh.addColorStop(1,'#193e6000')
   g.fillStyle=sh;g.fillRect(-1.2,-1.2,2.4,2.5)
   g.clip(path)
   const sky=g.createLinearGradient(0,-1,0,1)
   ;[[0,'#051b3c99'],[.17,'#0e3159b5'],[.30,'#254f7b9c'],[.46,'#416f948c'],[.54,'#659ec488'],[.61,'#c1e8ff35'],[.79,'#f1fbff88'],[1,'#c1e7ffcc']].forEach(([i,c])=>sky.addColorStop(i,c))
   g.fillStyle=sky;g.fillRect(-1.2,-1.2,2.4,2.4)
   const rim=g.createRadialGradient(0,0,.52,0,0,1.05)
   ;[[0,'#d3eeff00'],[.45,'#d3faff17'],[.66,'#1838573f'],[.85,'#092649a3'],[.93,'#c8edffae'],[1,'#ffffffdb']].forEach(([i,c])=>rim.addColorStop(i,c))
   g.fillStyle=rim;g.fillRect(-1.1,-1.1,2.2,2.2)
   function spot(x,y,sx,sy,r,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,sx,sy,r,0,circle);g.fill()}
   spot(-.34,-.63,.27,.095,-.51,'#ffffffdf')
   spot(-.08,-.699,.035,.031,-.51,'#ffffffee')
   spot(.41,.53,.26,.071,-.6,'#fff9')
   spot(.60,.39,.055,.045,0,'#fffc')
   g.beginPath();g.arc(-.02,-.03,.91,.35,2.42);g.lineWidth=.073;g.strokeStyle='#ffffffc2';g.stroke()
   g.beginPath();g.arc(0,.015,.96,3.44,4.82);g.lineWidth=.029;g.strokeStyle='#ffffffb8';g.stroke()
   return c
 }
 for(let i=0;i<6;i++)sprites.push(makeLens(i))
 const glow=document.createElement('canvas');glow.height=glow.width=120
 const glowG=glow.getContext('2d'),light=glowG.createRadialGradient(60,60,0,60,60,60)
 ;[[0,'#fff'],[.09,'#e4ffffed'],[.34,'#74e6ffc0'],[1,'#1a9cff00']].forEach(([p,c])=>light.addColorStop(p,c))
 glowG.fillStyle=light;glowG.fillRect(0,0,120,120)
 const dew=(g,x,y,r,a=1,v=1)=>{const q=r*1.28;g.drawImage(sprites[v],x-q,y-q*a,q*2,q*2*a)}
 function born(ev){let x=random();return {x,y:ev?random():-.05,r:random()**1.85*6+1.5,phase:random()*6,v:random()*.14+0.045,kind:Math.ceil(random()*5)}}
 function resize(width,height){
  w=width;h=height;ratio=Math.min(1.32,devicePixelRatio,1620/w)
  for(let c of [glass,veil]){c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);c.getContext('2d').setTransform(ratio,0,0,ratio,0,0)}
  drops.length=moving.length=tracks.length=0;seed=672
  for(let i=0;i<Math.min(1180,Math.floor(w*h/902)+204);i++)drops.push({x:random(),y:random(),r:.54+Math.pow(random(),5)*4.4,f:random(),k:1+(i%5)})
  for(let i=0;i<Math.min(52,Math.floor(w/32)+7);i++)moving.push(born(true))
 }
 let mx=-300,my=-300,cleared=false
 function drawRain(t,macro,mist,progress,pointerX,pointerY,mobile){
   if(t-last<.027&&t>=last&&!reduced.matches&&Math.abs(macro-temp)<.02)return
   const dt=reduced.matches?0:Math.max(0,Math.min(.055,t-last));last=t;temp=macro
   if(progress>.94&&cleared)return
   rain.clearRect(0,0,w,h);cleared=progress>.94
   if(cleared)return
   const mag=1+macro*1.22
   const fall=.8+macro*.35
   const xshift=(pointerX-.5)*.007*w,yshift=(pointerY-.5)*.006*h
   const dry=(x,y)=>{
    let clear=mobile?ease(.43,.3,y/h):ease(.52,.28,x/w)*ease(.43,.32,Math.abs(y/h-.49))
    let r=1-(.94*clear)*(1-macro)
    r*=1-ease(0,.8,progress)*.4
    r*=1-mist*.90*ease(1,.24,Math.hypot((x/w-.5)*1.65,(y/h-.5)*1.45))
    return r
   }
   // Fine rain falls out of focus beyond the near glass.
   rain.strokeStyle='rgba(245,252,255,.42)';rain.lineWidth=.87;rain.beginPath()
   for(let i=0;i<104;i++){
     let y=((i*.4348+t*(.62+(i%9)*.047))%1)*h
     let x=((i*.754877666+w*.1)%1)*w-.042*y
     rain.moveTo(x,y);rain.lineTo(x-1.8,y+14+(i%6)*3)
   }rain.stroke()
   for(const a of drops){
    const x=(a.x-.5)*w*(1+macro*.62)+w*.5+xshift,y=(a.y-.5)*h*(1+macro*.62)+h*.5+yshift
    if(x<-10||x>w+10||y<-10||y>h+10)continue
    const r=a.r*mag*(mobile?.74:1)*(1+Math.sin(t*.86+a.f*77)*.057)
    rain.globalAlpha=(.28+.49*a.f)*dry(x,y)
    dew(rain,x,y,r,1+.33*a.f,a.k)
   }
   for(let j=tracks.length-1;j>=0;j--){
     let tr=tracks[j],fade=1-(t-tr.time)/1.5
     if(fade<=0){tracks.splice(j,1);continue}
     rain.globalAlpha=fade*tr.alpha*.22
     dew(rain,tr.x,tr.y,tr.r*fade,1.8,2)
   }
   for(let i=0;i<moving.length;i++){
     let a=moving[i],speed=Math.pow(Math.max(.08,.51+.58*Math.sin(t*2.1+a.phase)),2)*a.v*fall
     a.y+=speed*dt
     const y=a.y*h,x=a.x*w+Math.sin(28*a.y+a.phase)*2.9+Math.sin(127*a.y+a.phase)*.78-y*.009
     const r=a.r*(1+.6*macro)*(mobile?.75:1)
     rain.globalAlpha=.89*dry(x,y);dew(rain,x,y,r,1.12+speed*1.95,a.kind)
     if(dt>0&&speed>.041&&random()<.33)tracks.push({x,y:y-r,r:r*(.14+.25*random()),time:t,alpha:rain.globalAlpha})
     if(a.y>1.04)moving[i]=born(false)
   }
   if(mobile||pointerX<0||reduced.matches){mx=-300;my=-300}
   else{mx+=(pointerX*w-mx)*.18;my+=(pointerY*h-my)*.18}
   rain.globalCompositeOperation='destination-out'
   rain.globalAlpha=.79;let fog=rain.createRadialGradient(mx,my,0,mx,my,95)
   fog.addColorStop(0,'black');fog.addColorStop(1,'#0000');rain.fillStyle=fog;rain.fillRect(mx-94,my-94,188,188)
   rain.globalCompositeOperation='source-over';rain.globalAlpha=1
 }
 function ring(x,y,r,a,thickness=1,color='#fff'){
  fx.globalAlpha=clamp01(a);fx.strokeStyle=color;fx.lineWidth=thickness
  fx.beginPath();fx.arc(x,y,r,0,circle);fx.stroke()
 }
 function spark(x,y,size,opacity){
   fx.globalAlpha=clamp01(opacity);fx.drawImage(glow,x-size*.5,y-size*.5,size,size)
 }
 const bits=Array.from({length:78},(_,i)=>({a:i*2.3999,r:(.25+random()*.44),s:random()**2,delay:random()*.6,k:Math.floor(random()*5)+1}))
 let empty=false
 function magic(t,age,bx,by,radius,travel,phase){
   // Clear the last sparkle once. A reverse scroll or new splash resumes drawing.
   const idle=age>=7.65&&phase>=4&&!ripples.length
   if(idle&&empty)return
   empty=idle
   fx.clearRect(0,0,w,h)
   const m=Math.min(w,h)
   if(age<7.65){
    const cx=w*.5,cy=h*blend(.5,.465,ease(1.5,4.25,age))
    const gather=ease(1.15,4.06,age),release=ease(4.32,5.58,age)
    const charge=ease(2.2,4.5,age),bright=1-ease(4.65,5.9,age)
    for(let i=0;i<bits.length;i++){
      const q=bits[i],f=ease(.54+q.delay*2,3.35+q.delay*1.53,age)
      const r=(1-f)*m*q.r
      const theta=q.a+f*(.5+.95*q.s)+age*.02
      const x=cx+Math.cos(theta)*r*1.28,y=cy+Math.sin(theta)*r*.8-(1-f)*h*.092*(1-ease(0,1.2,age))
      const s=m*(.005+.016*q.s)*(1-f*.28)
      if(f>.999||age>4.56)continue
      fx.globalAlpha=(1-ease(.87,1,f))*(.6+q.s*.38)
      dew(fx,x,y,s,1.06,q.k)
      if(f>.02){
       let head=fx.globalAlpha
       spark(x,y,s*4,head*f)
       fx.strokeStyle='#faffff';fx.lineCap='round';fx.lineWidth=1+q.s
       fx.globalAlpha=head*f*.84;fx.beginPath();fx.moveTo(x,y)
       for(let j=1;j<=7;j++){
         const a=theta-j*.009,dist=r+j*m*.006
         fx.lineTo(cx+Math.cos(a)*dist*1.28,cy+Math.sin(a)*dist*.8)
       }
       fx.stroke()
      }
    }
    let main=m*(.023+.075*gather+.047*charge)*(1+.045*Math.sin(age*9))
    if(age<5.38){
      spark(cx,cy,main*5.3,.15+.84*charge)
      fx.globalAlpha=.95*(1-ease(4.14,5.15,age))
      dew(fx,cx,cy,main,1.004,0)
      fx.globalAlpha=1
      let orb=fx.createRadialGradient(cx-main*.38,cy-main*.4,.12*main,cx,cy,main)
      orb.addColorStop(0,'#cdffffee');orb.addColorStop(.25,'#14cdffa0');orb.addColorStop(.69,'#0040edba');orb.addColorStop(.93,'#38eaffd4');orb.addColorStop(1,'#fffd')
      fx.fillStyle=orb;fx.globalAlpha=charge*(1-ease(4.26,5.0,age))
      fx.beginPath();fx.arc(cx,cy,main,0,circle);fx.fill()
    }
    for(let j=0;j<4;j++){
     const g=ease(2.6+j*.55,4.69+j*.67,age)
     ring(cx,cy,m*(.03+g*.42),Math.sin(g*Math.PI)*.78,1.62)
     if(g>0&&g<1)ring(cx,cy,m*(.04+g*.43),Math.sin(g*Math.PI)*.41,3,'#78ceff')
    }
    let flash=Math.exp(-((age-4.61)**2)/.109)
    if(flash>.01){spark(cx,cy,m*2,flash);fx.globalAlpha=flash*.72;fx.fillStyle='#eeffff';fx.fillRect(0,0,w,h)}
    for(const q of bits){
      let f=ease(3.9+q.delay,6.4+q.delay*2,age),angle=q.a+f*.87
      if(f>0&&f<1){
       let d=m*(.055+q.r*f)
       spark(cx+Math.cos(angle)*d,cy+Math.sin(angle)*d,(6+q.s*24),Math.sin(f*Math.PI))
      }
    }
   }
   if(age>4.6&&phase<4){
    const opacity=clamp01(.42+Math.abs(travel))*ease(4.6,5.1,age)*(1-ease(3.1,4,phase))
    for(let i=0;i<20;i++){
     const q=bits[i], a=q.a+t*.21,d=radius*(.92+q.r*.91)+Math.sin(t+q.a)*8
     const x=bx+Math.cos(a)*d,y=by+Math.sin(a)*d*.94
     spark(x,y,4+q.s*16,(.5+.5*Math.cos(i+t*1.9))*opacity)
    }
   }
   for(let i=ripples.length-1;i>=0;i--){
    const q=ripples[i],age=(t-q.t)/q.duration
    if(age>1){ripples.splice(i,1);continue}
    if(q.glint)spark(q.x+q.dx*age,q.y+q.dy*age+age*age*23,q.s*(1-age),1-age)
    else {ring(q.x,q.y,8+ease(-.2,1,age)*q.s,1-age,1.7);ring(q.x,q.y,3+ease(-.15,1.06,age)*q.s*.89,.72*(1-age),1,'#72caff')}
   }
   fx.globalAlpha=1
 }
 function splash(t,x,y,small=false){
   if(small){ripples.push({x,y,t,s:20+random()*13,dx:random()*30-15,dy:random()*48-16,glint:true,duration:.71})}
   else{ripples.push({x,y,t,s:113,duration:1.35});for(let i=0;i<13;i++)ripples.push({x,y,t,s:11+random()*22,dx:random()*164-82,dy:random()*165-105,glint:true,duration:.85+random()*.7})}
 }
 return {resize,drawRain,magic,splash}
})()

