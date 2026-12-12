import {chapters} from './chapters.js'
import {makeEffects} from './particles.js'
import {artifacts} from './models.js'
import {soundscape} from './sound.js'

const one = sel=>document.querySelector(sel)
const all = sel=>[...document.querySelectorAll(sel)]
const num = i=>String(i+1).padStart(2,'0')
const arrow = '<svg aria-hidden="true" width="34" height="16" viewBox="0 0 34 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 8h31m-7-6 7 6-7 6"/></svg>'
const compass = `<svg class="compass" viewBox="0 0 500 500" fill="none" stroke="currentColor" aria-hidden="true">
  <circle cx="250" cy="250" r="240" stroke-width=".5"/><circle cx="250" cy="250" r="234" stroke-dasharray="1 9" stroke-width="5"/>
  <circle cx="250" cy="250" r="220" stroke-dasharray="107 9" stroke-width=".65"/><circle cx="250" cy="250" r="194" stroke-width=".55"/>
  ${Array.from({length:12},(_,i)=>'<path transform="rotate('+(i*30)+' 250 250)" d="M244 22l6-18 6 18-6 18Z M250 50v26M243 46h14"/>').join('')}
  <path opacity=".45" d="M250 32 61 359H439ZM250 468 61 141H439Z"/></svg>`
const dragIcon='<svg width="27" height="20" viewBox="0 0 27 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="M7 14c-9-2-7-10 6-10s17 11 1 11m4-4-5 4 5 4"/></svg>'
const scene = (c,i)=>`<section class="scene c${i+1}" aria-labelledby="title${i}" hidden>
  <div class="scenery" role="img" aria-label="${c.alt}"><div class="art ${c.image||'dark'}"></div><div class="light"></div><div class="shade"></div><div class="mist"></div></div>
  ${c.model?`<div class="relic">${compass}<div class="viewer" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="360" aria-valuenow="0" aria-label="${c.title}. Вращение модели стрелками влево и вправо"></div><span class="hint micro">${dragIcon} Вращайте модель</span></div>`:''}
  <div class="copy">
    ${i===0?`<div class="kanji" lang="ja">${c.jp}</div><h1 id="title0"><img src="assets/title.svg" alt="Берсерк"></h1>
    <p>Мрачная сага Кэнтаро Миуры о&nbsp;человеке, бросившем вызов самой судьбе.</p>
    <button class="start micro" type="button">Начать путь ${arrow}</button>`:
    `<div class="frame"><div class="eyebrow micro">Глава ${num(i)}<i></i><span lang="ja">${c.jp}</span></div>
    <h2 id="title${i}">${c.title}</h2><div class="ornament"></div>
    <p>${c.lead}</p>
    <button class="read micro" type="button" aria-haspopup="dialog">Читать главу ${arrow}</button>
    </div>`}
  </div>
</section>`
const root=one('#journey'), menu=one('#index'), lore=one('#lore')
const last=chapters.length-1
root.innerHTML=chapters.map(scene).join('')+'<canvas class="particles" aria-hidden="true"></canvas><div class="noise"></div>'
const track=document.createElement('div')
track.setAttribute('aria-hidden','true')
track.className='track'
track.innerHTML=chapters.map(c=>'<div id="'+c.id+'"></div>').join('')
document.body.prepend(track)
one('.rail').innerHTML=chapters.map((c,i)=>`<a href="#${c.id}" aria-label="${num(i)}. ${c.title}"><span>${c.title}</span><i></i></a>`).join('')
one('.list').innerHTML=chapters.map((c,i)=>`<a href="#${c.id}"><b>${num(i)}</b><span>${c.title}</span>${arrow}</a>`).join('')
one('.prev').innerHTML=one('.next').innerHTML=arrow
const scenes=all('.scene'),dots=all('.rail a'),links=all('.list a'),audio=one('.audio'),motion=one('.motion')
const effects=makeEffects(one('.particles')), models=artifacts(), music=soundscape()
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
let reduced=systemMotion.matches,active=-1,pos=0,step,changedAt=0,time=0,prevTime,transition=false,px=0,py=0,mx=0,my=0
const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x))
const findHash=()=>Math.max(0,chapters.findIndex(c=>c.id===location.hash.slice(1)))
const dialogOpen=()=>menu.open||lore.open
try {const setting=localStorage.getItem('chronicle-motion');if(setting!==null)reduced=setting==='off'}catch{}
function chooseMotion(){
  document.body.classList.toggle('reduce',reduced)
  motion.innerHTML='<span class="switch"></span>Анимация '+(reduced?'выкл.':'вкл.')
  motion.setAttribute('aria-pressed', String(!reduced))
}
chooseMotion()
motion.onclick=()=>{reduced=!reduced;chooseMotion();try{localStorage.setItem('chronicle-motion',reduced?'off':'on')}catch{}}
systemMotion.onchange=e=>{reduced=e.matches;chooseMotion()}
function resize(){
  const old=step
  step=track.firstElementChild.getBoundingClientRect().height
  if (old&&old!==step) window.scrollTo(0,Math.round(pos)*step)
  effects.resize()
  models.resize()
}
resize()
window.addEventListener('resize',resize)
window.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return
  px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2
  effects.pointer(e)
})
document.addEventListener('pointerleave',()=>{px=py=0})
function switchScene(i){
  if(active===i)return
  active=i;changedAt=time
  const c=chapters[i]
  document.body.dataset.scene=i+1
  document.body.classList.toggle('paper',i===1||i===9)
  document.documentElement.style.setProperty('--amount',(i+1)*10+'%')
  scenes.forEach((s,n)=>{
    s.inert=n!==i
    s.classList.toggle('active',n===i)
    for (const a of [dots[n],links[n]]) {
      if(n===i)a.setAttribute('aria-current','step')
      else a.removeAttribute('aria-current')
    }
  })
  one('.prev').disabled=i===0
  one('.next').disabled=i===last
  one('.counter b').textContent=num(i)
  one('.scroll span:last-child').textContent=i===last?'В начало':'Листайте вниз'
  one('#announce').textContent=num(i)+' — '+c.title
  if (location.hash||i) {
    try{history.replaceState(null,'','#'+c.id)}catch{}
  }
  music.change(i)
}
function go(i){
  if (i<0||i>last||transition)return
  if(dialogOpen()) {menu.close();lore.close()}
  const move=()=>window.scrollTo({top:step*i,behavior:'instant'})
  if(reduced||Math.abs(i-pos)<1.05){
    window.scrollTo({top:step*i,behavior:reduced?'instant':'smooth'})
  }else{
    transition=true
    const veil=document.createElement('div')
    veil.className='veil';document.body.append(veil)
    setTimeout(()=>{move();pos=i;switchScene(i)},300)
    setTimeout(()=>{transition=false;veil.remove()},730)
  }
}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault()
  go(chapters.findIndex(c=>'#'+c.id===a.getAttribute('href')))
}))
one('.prev').onclick=()=>go(active-1)
one('.next').onclick=()=>go(active+1)
one('.scroll').onclick=()=>go((active+1)%chapters.length)
one('.start').onclick=()=>go(1)
one('.contents').onclick=one('.counter').onclick=()=>{menu.showModal();links[active].focus({preventScroll:true});links[active].scrollIntoView({block:'nearest'})}
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
lore.onclick=e=>{if(e.target===lore)lore.close()}
all('.read').forEach((b,j)=>b.addEventListener('click',()=>{
  const i=j+1,c=chapters[i]
  lore.className='story c'+(i+1)
  lore.querySelector('article').innerHTML=`
  <div class="eyebrow micro">Глава ${num(i)}<i></i>${c.title}</div>
  <h2 id="detail-title">${c.heading}</h2>
  ${c.story.map(p=>'<p>'+p+'</p>').join('')}
  <button type="button" class="continue micro">${i===last?'К началу':'Далее · '+chapters[i+1].title} ${arrow}</button>`
  one('.continue').onclick=()=>go((i+1)%chapters.length)
  lore.showModal();one('.sheet').scrollTop=0
}))
audio.onclick=async()=>{
  const playing=await music.toggle(active)
  audio.setAttribute('aria-pressed', String(playing))
  audio.title=playing?'Выключить звук':'Включить звук'
}
// Follow a single-finger vertical gesture. The reading panel retains native
// scrolling, and a horizontal swipe on either artefact only turns the model.
let swipe=null,settling=false
root.addEventListener('touchstart',e=>{
  swipe=null
  if(e.touches.length!==1||transition||dialogOpen()||window.visualViewport?.scale>1.05)return
  const p=e.touches[0]
  swipe={start:active,x:p.clientX,y:p.clientY,axis:null,distance:0}
},{passive:true})
root.addEventListener('touchmove',e=>{
  if(!swipe||e.touches.length!==1)return
  const dx=swipe.x-e.touches[0].clientX,dy=swipe.y-e.touches[0].clientY
  if(!swipe.axis&&Math.hypot(dx,dy)>9)swipe.axis=Math.abs(dy)>Math.abs(dx)?'y':'x'
  if(swipe.axis==='y')swipe.distance=dy
},{passive:true})
root.addEventListener('touchend',e=>{
  if(swipe?.axis==='y'){
    if(e.cancelable)e.preventDefault()
    const dir=Math.abs(swipe.distance)>Math.min(step*.104,53)?Math.sign(swipe.distance):0
    settling=true
    window.scrollTo({top:clamp(swipe.start+dir,0,last)*step,behavior:'instant'})
  }
  swipe=null
},{passive:false})
root.addEventListener('touchcancel',()=>swipe=null)
window.visualViewport?.addEventListener('resize',()=>root.style.touchAction=window.visualViewport.scale>1.05?'auto':'pinch-zoom')
// Small wheel notches normally snap back before half a viewport. Accumulate
// fine deltas, then move a single chapter, ignoring the trackpad's inertia.
let wheelEnergy=0, wheelTime=0, wheelLocked=0, lastDelta=0
window.addEventListener('wheel',e=>{
  if(dialogOpen()||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return
  e.preventDefault()
  const now=performance.now(),delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?step:1)
  const gap=now-wheelTime, reverse=delta*lastDelta<0
  if(gap>170||reverse)wheelEnergy=0
  const drifting=gap<95&&!reverse&&Math.abs(delta)<Math.abs(lastDelta)+2&&Math.abs(delta)<24
  wheelTime=now;lastDelta=delta
  if(transition||now<wheelLocked||drifting&&now-wheelLocked<400)return
  wheelEnergy+=delta
  if(Math.abs(wheelEnergy)<28)return
  go(active+Math.sign(wheelEnergy))
  wheelLocked=now+(reduced?240:680)
  wheelEnergy=0
},{passive:false})
document.addEventListener('keydown',e=>{
  if(dialogOpen()||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('.viewer'))return
  let dest
  if(['ArrowRight','ArrowDown','PageDown'].includes(e.key))dest=active+1
  if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key))dest=active-1
  if(e.key==='Home')dest=0
  if(e.key==='End')dest=last
  if(e.key===' '&&!e.target.closest('button,a'))dest=active+(e.shiftKey?-1:1)
  if(dest!==undefined){e.preventDefault();if(!e.repeat)go(dest)}
})
// A native snap track drives the wipes. Only the current spread and its neighbour are painted.
const contour=Array.from({length:53},(_,n)=>[n*100/52,Math.sin(n*2.6)*1.55+Math.sin(n*6.8)*2+Math.cos(.3*n)*2])
let lastPaint=-1
function paint(){
  const index=Math.round(pos)
  switchScene(index)
  if(pos===lastPaint){
    const model=chapters[index].model
    if(model)models.show(scenes[index].querySelector('.viewer'),model,time,mx,my,reduced||dialogOpen())
    return
  }
  lastPaint=pos
  for(let i=0;i<scenes.length;i++){
    const s=scenes[i], gap=i-pos, dist=Math.abs(gap)
    if(dist>=.9999){if(!s.hidden)s.hidden=true;continue}
    s.hidden=false
    if (gap>0.0001&&!reduced){
      const top=gap*134-17
      s.style.clipPath='polygon(0 100%,100% 100%,'+contour.map(([x,y])=>(100-x).toFixed(2)+'% '+(top+y+(.5-x/100)*22).toFixed(2)+'%').join(',')+')'
    }else s.style.clipPath='none'
    s.style.setProperty('--shift',reduced?'0':gap.toFixed(4))
    s.style.setProperty('--fade',reduced?1:clamp(1-dist*1.6).toFixed(3))
    s.style.setProperty('--dim',reduced?1:(1-dist*.74).toFixed(3))
    if(chapters[i].model&&dist<.68)models.show(s.querySelector('.viewer'),chapters[i].model,time,mx,my,reduced||dialogOpen())
  }
}
function frame(now){
  const dt=Math.min(.1,(now-(prevTime||now-16))/1000)
  prevTime=now
  let to=clamp(scrollY/step,0,last)
  if(swipe?.axis==='y'&&!reduced)to=clamp(swipe.start+clamp(swipe.distance/step*1.15,-1,1),0,last)
  if(reduced)to=Math.round(to)
  if(Math.abs(to-pos)<.015)settling=false
  if(Math.abs(to-pos)<.001||reduced||Math.abs(to-pos)>1.6)pos=to
  else pos+=(to-pos)*(1-Math.exp(-dt*(settling?10:17)))
  if(!reduced&&!dialogOpen()){
    time+=dt
    mx+=(px-mx)*dt*3;my+=(py-my)*dt*3
    root.style.setProperty('--mx',mx.toFixed(3));root.style.setProperty('--my',my.toFixed(3))
  }
  paint()
  if(!dialogOpen())effects.draw(active,time,reduced?0:dt,reduced,time-changedAt)
  requestAnimationFrame(frame)
}
if('scrollRestoration' in history)history.scrollRestoration='manual'
pos=findHash();window.scrollTo(0,pos*step)
paint()
requestAnimationFrame(frame)
