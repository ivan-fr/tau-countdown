import {remaining,heat} from './time.mjs'
import {paint} from './vision.mjs'
const $=id=>document.getElementById(id)
const shapes=['M4 1H48L41 8H11Z','M49 2V40L45 44L42 40V10Z',
 'M49 46V88L42 81V50Z','M4 89H48L41 82H11Z','M3 46L10 50V81L3 88Z',
 'M3 2L10 10V40L7 44L3 40Z','M5 45L11 41H41L47 45L41 49H11Z']
const lights=['012345','12','01643','01623','5612','05623','056432','012','0123456','012356']
function digit(value){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.dataset.value=value
  svg.setAttribute('viewBox','0 0 52 90');svg.setAttribute('aria-hidden','true')
  shapes.forEach((shape,i)=>{
    const segment=document.createElementNS(svg.namespaceURI,'path')
    segment.setAttribute('d',shape)
    if(!lights[value].includes(i))segment.setAttribute('opacity','.075')
    svg.append(segment)
  })
  return svg
}
const digits=['m','u','n'].map($)
function display(i,str){
  if(digits[i].getAttribute('aria-label')===str)return
  digits[i].setAttribute('aria-label',str)
  const container=digits[i]
  if(container.children.length!==str.length){
    container.replaceChildren(...Array.from(str,digit))
  }else{
    for(let j=0;j<str.length;j++){
      const svg=container.children[j]
      if(svg.dataset.value===str[j])continue
      svg.dataset.value=str[j]
      for(let k=0;k<7;k++)svg.children[k].setAttribute('opacity',lights[str[j]].includes(String(k))?'1':'.075')
    }
  }
}
let audio,volume
function mute(){
  if(!audio)return
  const old=audio
  volume.gain.setTargetAtTime(0,old.currentTime,.08)
  setTimeout(()=>old.close(),550)
  audio=null
  $('sound').setAttribute('aria-pressed','false')
}
$('sound').onclick=()=>{
  if(audio){mute();return}
  if(finished)return
  showMusic(false)
  audio=new AudioContext()
  volume=audio.createGain()
  volume.gain.value=0;volume.connect(audio.destination)
  for(const frequency of [55,55.55,82.4,110.2,165.4]){
    const oscillator=audio.createOscillator()
    oscillator.frequency.value=frequency;oscillator.connect(volume);oscillator.start()
  }
  volume.gain.setTargetAtTime(.034,audio.currentTime,.65)
  $('sound').setAttribute('aria-pressed','true')
}
const music=$('music'),player=$('player')
function showMusic(open){
  if(open===!player.hidden)return
  player.hidden=!open
  music.setAttribute('aria-expanded',String(open))
  music.title=open?'Close YouTube player':'Play HEXSTORM by LXZT on YouTube'
  music.setAttribute('aria-label',music.title)
  if(!open){
    player.querySelector('iframe').remove()
    return
  }
  mute()
  const video=document.createElement('iframe')
  video.title='LXZT – HEXSTORM (Slowed/Reverb) · YouTube'
  video.referrerPolicy='strict-origin-when-cross-origin'
  video.allow='autoplay; encrypted-media; fullscreen'
  video.allowFullscreen=true
  const track='N8RovtpUdUA'
  const params=new URLSearchParams({playsinline:1,autoplay:1,loop:1,playlist:track})
  video.src=`https://www.youtube-nocookie.com/embed/${track}?${params}`
  player.append(video)
}
music.onclick=()=>showMusic(player.hidden)
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!player.hidden){
    showMusic(false)
    music.focus()
  }
})
if(!window.AudioContext)$('sound').hidden=true
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{$('full').hidden=true}
}
document.addEventListener('fullscreenchange',()=>{
  const text=document.fullscreenElement?'Exit full screen':'Full screen'
  $('full').title=text;$('full').setAttribute('aria-label',text)
})
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let lastPaint=-Infinity,lastTime=0,visual=0,finished=false
function motion(){
  const text=paused?'Resume animation':'Pause animation'
  $('motion').setAttribute('aria-pressed',String(paused))
  $('motion').setAttribute('aria-label',text);$('motion').title=text
}
$('motion').onclick=()=>{paused=!paused;motion();lastPaint=-Infinity}
motion()
function finish(){
  finished=true
  document.body.classList.add('ended')
  mute();$('sound').hidden=true;$('motion').hidden=true
}
function frame(t){
  if(finished)return
  const now=anchorTime()
  const {ended,tau}=remaining(now)
  for(let i=0;i<3;i++)display(i,tau[i])
  $('p').firstChild.data=tau[3]
  $('f').firstChild.data=tau[4]
  if(ended)finish()
  if(!paused)visual+=t-lastTime
  if(ended||lastPaint<0||t-lastPaint>=(paused?300000:50)){
    paint(visual,heat(now),ended)
    lastPaint=t
  }
  lastTime=t
}
let base=performance.timeOrigin
function anchorTime(){
  const stamp=performance.now(),wall=Date.now()
  if(Math.abs(base+stamp-wall)>30)base=wall-stamp
  return base+stamp
}
function tick(t){frame(t);if(!finished)requestAnimationFrame(tick)}
addEventListener('resize',()=>{lastPaint=-Infinity;if(finished)paint(visual,1,true)})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)mute()
  else frame(performance.now())
})
tick(performance.now())
