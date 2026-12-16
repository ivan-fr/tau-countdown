const tracks = [
  ['N8RovtpUdUA','Lxzt','HEXSTORM','Slowed + Reverb'],
  ['ZnkLaYzbaLM','Mareux','The Perfect Girl','Slowed + Reverb'],
  ['e62M0YbkY-U','Lxzt','Apathetic'],
  ['DTiHOO6lIs4','Lxzt','YVVN'],
  ['Kii1mdfiX3Y','INTERWORLD','METAMORPHOSIS','Slowed + Reverb'],
  ['8DM0fweRLLo','Hensonn','Sahara'],
  ['S8-z26rBPLw','DVRST','Close Eyes','Slowed + Reverb'],
  ['oDwQEHHw4Fs','Kordhell','Land of Fire','Slowed + Reverb'],
  ['wW6L7GGW2Aw','Crystal Castles','Kerosene','Slowed + Reverb'],
  ['cLupeDNMauk','akiaura, LONOWN, STM','Sleepwalker'],
  ['SNj9gm59Wc4','Pastel Ghost','Dark Beach','Slowed + Reverb']
]
const el = id => document.getElementById(id)
const deck = el('deck')
let active = -1
const rows = tracks.map(([,artist,title,mix='Slowed'],index)=>{
  const row = document.createElement('button')
  row.className='track'
  row.innerHTML='<small></small><span><strong></strong><span></span></span><i aria-hidden="true">▷</i>'
  row.querySelector('small').textContent=index ? String(index).padStart(2,'0') : 'REF'
  row.querySelector('strong').textContent=title
  row.querySelector('span span').textContent=artist+' · '+mix
  row.onclick=()=>play(index)
  el(index?'queue':'reference').append(row)
  return row
})
function play(i) {
  active=(i+tracks.length)%tracks.length
  const [id,artist,title]=tracks[active]
  rows.forEach((row,n)=>row.setAttribute('aria-current',String(n===active)))
  const frame=document.createElement('iframe')
  el('fold').hidden=false
  el('grip').querySelector('span').textContent=title
  frame.title=artist+' — '+title
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.src='https://www.youtube.com/embed/'+id+'?playsinline=1&autoplay=1&loop=1&playlist='+id
  el('watch').href='https://www.youtube.com/watch?v='+id
  el('screen').replaceChildren(frame)
  el('screen').hidden=el('transport').hidden=false
  el('hint').hidden=true
  rows[active].scrollIntoView({block:'nearest'})
  deck.scrollTop=0
  deck.querySelector(".console").scrollTop=0
  el('watch').focus({preventScroll:true})
}
// Mirror the main clock without starting another timer.
function mirror(){
  el('mini').textContent=['m','u','n'].map((id,i)=>
    el(id).getAttribute('aria-label')+[' mτ',' µτ',' nτ'][i]).join(' · ')
}
const observer=new MutationObserver(mirror)
// Keep the same iframe attached and visible across both layouts.
const grip=el('grip'), fold=el('fold')
const floating=()=>deck.classList.contains('floating')
const background=document.querySelectorAll('body > header,body > main,body > .token')
function modal(on){
  for(const node of background)node.inert=on
  deck.setAttribute('aria-modal',String(on))
  if(on){
    mirror()
    observer.observe(el('n'),{attributes:true,attributeFilter:['aria-label']})
  }else observer.disconnect()
}
let position=null, drag=null
function limits(){
  const b=el('safeBounds').getBoundingClientRect()
  return {x:b.left,y:b.top,w:Math.max(0,b.width-deck.offsetWidth),h:Math.max(0,b.height-deck.offsetHeight)}
}
function place(x,y){
  deck.style.setProperty('--x',Math.round(x)+'px')
  deck.style.setProperty('--y',Math.round(y)+'px')
}
function restore(){
  if(!floating())return
  const b=limits()
  const pos=position||{x:matchMedia('(orientation:landscape) and (max-height:650px)').matches?0:1,y:1}
  place(b.x+b.w*pos.x,b.y+b.h*pos.y)
}
function move(x,y){
  const b=limits()
  const clamp=n=>Math.max(0,Math.min(1,n))
  position={x:b.w?clamp((x-b.x)/b.w):1,y:b.h?clamp((y-b.y)/b.h):1}
  restore()
}
grip.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  const rect=deck.getBoundingClientRect()
  drag={id:e.pointerId,x:e.clientX-rect.x,y:e.clientY-rect.y}
  grip.setPointerCapture(e.pointerId)
}
grip.onpointermove=e=>{
  if(drag?.id===e.pointerId)move(e.clientX-drag.x,e.clientY-drag.y)
}
grip.onlostpointercapture=()=>{drag=null}
grip.onkeydown=e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(!delta)return
  e.preventDefault()
  const rect=deck.getBoundingClientRect()
  move(rect.left+delta[0]*20,rect.top+delta[1]*20)
}
new ResizeObserver(restore).observe(el('safeBounds'))
window.addEventListener('resize',restore)
function setFloating(on){
  deck.classList.toggle('floating',on)
  modal(!on)
  fold.textContent=on?'↗':'−'
  fold.title=on?'Open playlist':'Minimize player'
  fold.setAttribute('aria-label',fold.title)
  deck.setAttribute('aria-labelledby',on?'grip':'deckTitle')
  if(on)restore()
  else if(active>=0)rows[active].scrollIntoView({block:'nearest'})
  fold.focus({preventScroll:true})
}
fold.onclick=()=>setFloating(!floating())
el('sound').onclick=()=>{
  if(floating())return setFloating(false)
  deck.show()
  modal(true)
  deck.querySelector('.tracks').scrollTop=0
  el('stop').focus()
}
el('prev').onclick=()=>play(active-1)
el('next').onclick=()=>play(active+1)
function stop(){
  modal(false)
  deck.close()
  deck.classList.remove('floating')
  el('screen').replaceChildren()
  el('screen').hidden=el('transport').hidden=fold.hidden=true
  el('hint').hidden=false
  rows.forEach(row=>row.removeAttribute('aria-current'))
  active=-1
  fold.textContent='−'
  fold.title='Minimize player'
  fold.setAttribute('aria-label',fold.title)
  deck.setAttribute('aria-labelledby','deckTitle')
  el('sound').focus({preventScroll:true})
}
el('stop').onclick=stop
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&deck.open){
    if(active>=0&&!floating())setFloating(true)
    else stop()
  }
})
