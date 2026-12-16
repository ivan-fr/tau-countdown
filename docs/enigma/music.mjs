import {monitor} from './recovery.mjs'
const tracks = [
  ['N8RovtpUdUA','Lxzt','HEXSTORM','Slowed + Reverb'],
  ['TnfQPspfD3w','VØJ, Narvent','Memory Reboot','Slowed'],
  ['TM5WWEEuoQU','DVRST','Dream Space','Slowed + Reverb'],
  ['DTiHOO6lIs4','Lxzt','YVVN'],
  ['9GhSoW5MGKI','MoonDeity','NEON BLADE','Slowed + Reverb'],
  ['25_5Acq0gFI','KSLV Noh','Override','Slowed + Reverb'],
  ['cBSkVVh6JxU','Crystal Castles','Transgender','Slowed + Reverb'],
  ['ZKensWMOdAw','Mr.Kitty','After Dark','Slowed + Reverb'],
  ['wW6L7GGW2Aw','Crystal Castles','Kerosene','Slowed + Reverb'],
  ['cLupeDNMauk','akiaura, LONOWN, STM','Sleepwalker'],
  ['9DMw0pa1rtM','Øneheart, reidenshi','snowfall','Slowed + Reverb']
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
// The native YouTube playlist keeps advancing even when the controls are folded.
let player, apiReady, syncTimer, guard
const retry=el('retry')
function status(text){
  if(retry.hidden&&!text)return
  if(text&&retry.title!==text)el('announcement').textContent=text
  if(!text&&document.activeElement===retry)el('fold').focus({preventScroll:true})
  retry.hidden=!text
  retry.title=text
  retry.setAttribute('aria-label',text)
  retry.textContent=text==='Resume playback'?'▷':'↻'
}
retry.onclick=()=>play(active)
function loadAPI(){
  if(window.YT?.Player)return Promise.resolve(window.YT)
  if(!apiReady)apiReady=new Promise(resolve=>{
    window.onYouTubeIframeAPIReady=()=>resolve(window.YT)
    const script=document.createElement('script')
    script.src='https://www.youtube.com/iframe_api'
    script.onerror=()=>{apiReady=null}
    document.head.append(script)
  })
  return apiReady
}
function selectTrack(index,frame){
  active=index
  const [id,artist,title]=tracks[index]
  rows.forEach((row,n)=>row.setAttribute('aria-current',String(n===index)))
  el('grip').querySelector('span').textContent=title
  frame.title=artist+' — '+title
  el('grip').setAttribute('aria-label',title+' — Move player')
  el('announcement').textContent='Selected: '+frame.title
  el('watch').setAttribute('aria-label','YouTube ↗ '+title+' (opens in a new tab)')
  el('watch').href='https://www.youtube.com/watch?v='+id
  if(!floating()&&!deck.querySelector('.tracks :focus'))rows[index].scrollIntoView({block:'nearest'})
}
function play(i) {
  const index=(i+tracks.length)%tracks.length
  const id=tracks[index][0]
  const order=player?.getPlaylist?.()||[]
  if(order.includes(id)){
    guard?.select(order.indexOf(id))
    player.playVideoAt(order.indexOf(id))
    selectTrack(index,el('screen').firstElementChild)
    return
  }
  clearInterval(syncTimer)
  guard=null
  status('')
  player?.destroy()
  player=null
  const frame=document.createElement('iframe')
  const sequence=tracks.slice(index).concat(tracks.slice(0,index)).map(t=>t[0])
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.referrerPolicy='strict-origin-when-cross-origin'
  frame.src='https://www.youtube.com/embed/'+id+'?playsinline=1&autoplay=1&enablejsapi=1&origin='+encodeURIComponent(location.origin)+'&loop=1&playlist='+sequence.join(',')
  el('screen').replaceChildren(frame)
  el('screen').hidden=el('transport').hidden=el('fold').hidden=false
  el('hint').hidden=true
  selectTrack(index,frame)
  deck.scrollTop=0
  deck.querySelector('.console').scrollTop=0
  if(!floating())el('fold').focus({preventScroll:true})
  loadAPI().then(YT=>{
    if(!frame.isConnected)return
    function sync(target){
      if(!frame.isConnected)return
      const current=target.getPlaylist()?.[target.getPlaylistIndex()]
      const n=tracks.findIndex(t=>t[0]===current)
      if(n>=0&&n!==active)selectTrack(n,frame)
    }
    const health=guard=monitor(sequence,status)
    function check(target,error){
      if(!frame.isConnected||health!==guard||document.hidden||!navigator.onLine)return
      sync(target)
      health.tick(target,error)
    }
    player=new YT.Player(frame,{events:{
      onReady({target}){
        if(!frame.isConnected)return
        target.setLoop(true)
        // The playlist index can change without another playback state event.
        syncTimer=setInterval(()=>check(target),1000)
      },
      onStateChange({target}){sync(target)},
      onError({target,data}){check(target,data)},
      onAutoplayBlocked(){if(frame.isConnected)health.block()}
    }})
  })
}
// Mirror the main clock without starting another timer.
function mirror(){
  el('mini').textContent=['m','u','n'].map((id,i)=>
    el(id).dataset.value+[' mτ',' µτ',' nτ'][i]).join(' · ')
}
const observer=new MutationObserver(mirror)
// Keep the same iframe attached and visible across both layouts.
const grip=el('grip'), fold=el('fold')
const floating=()=>deck.classList.contains('floating')
const background=document.querySelectorAll('body > header,body > main,body > .tokenSlot')
function modal(on){
  for(const node of background)node.inert=on
  el('sound').setAttribute('aria-expanded',String(on))
  deck.setAttribute('aria-modal',String(on))
  if(on){
    mirror()
    observer.observe(el('n'),{attributes:true,attributeFilter:['data-value']})
  }else observer.disconnect()
}
let position=null, drag=null, moved=false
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
  moved=false
  drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX-rect.x,y:e.clientY-rect.y}
  grip.setPointerCapture(e.pointerId)
}
grip.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5)moved=true
  if(moved)move(e.clientX-drag.x,e.clientY-drag.y)
}
grip.onlostpointercapture=()=>{drag=null}
// A tap or Enter cycles through the four corners without requiring a drag.
grip.onclick=e=>{
  if(moved&&e.detail){moved=false;return}
  const b=limits(), rect=deck.getBoundingClientRect()
  const right=rect.left>b.x+b.w/2, bottom=rect.top>b.y+b.h/2
  position={x:Number(!bottom),y:Number(right)}
  restore()
  el('announcement').textContent='Player moved '+(position.y?'bottom':'top')+' '+(position.x?'right':'left')
}
grip.onkeydown=e=>{
  if(e.key==='Home'){e.preventDefault();position=null;restore();return}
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
  el('sound').title=on?'Open playlist':'Soundtrack'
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
  el('announcement').textContent=''
  el('sound').title='Soundtrack'
  deck.classList.remove('floating')
  clearInterval(syncTimer)
  guard=null
  status('')
  player?.destroy()
  player=null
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
  if(!deck.open||e.defaultPrevented)return
  if(e.key==='Tab'&&!floating()){
    const items=[...deck.querySelectorAll('button,a[href],iframe')].filter(n=>n.getClientRects().length)
    const edge=e.shiftKey?items[0]:items.at(-1)
    if(document.activeElement===edge){
      e.preventDefault()
      const destination=e.shiftKey?items.at(-1):items[0]
      destination.focus()
    }
  }
  if(e.key==='Escape'){
    if(active>=0&&!floating())setFloating(true)
    else stop()
  }
})

// Keep a keyboard user’s current control visible even after manual positioning.
document.addEventListener('focusin',e=>{
  if(!floating()||deck.contains(e.target)||!e.target.matches(':focus-visible'))return
  const a=e.target.getBoundingClientRect(), b=deck.getBoundingClientRect()
  if(a.right>b.left&&a.left<b.right&&a.top<b.bottom&&a.bottom>b.top){
    position={x:Number(a.left<innerWidth/2),y:Number(a.top<innerHeight/2)}
    restore()
  }
})
