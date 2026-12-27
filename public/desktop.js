'use strict'
const deskHost=$('#playground')
putDesk(deskHost)
let haltDemo=()=>{}
$('#tasks').innerHTML=tasks.map((t,i)=>`<button data-task="${i}" aria-pressed="false">${I(t.icon)} ${t.name}</button>`).join('')
function runTask(i){
 haltDemo();putDesk(deskHost)
 $$('#tasks button').forEach((e,j)=>e.setAttribute('aria-pressed',j===i))
 if(i<0){$('#outcome').textContent='Your own files and apps stay untouched.';return}
 haltDemo=demo(deskHost,i,str=>$('#outcome').textContent=str)
}
$$('#tasks button').forEach((el,i)=>el.onclick=()=>runTask(i))
$('#replay').onclick=()=>runTask(-1)

