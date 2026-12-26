import {remaining,heat} from './time.mjs'
import {paint} from './vision.mjs?v=dense1'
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
  if(digits[i].dataset.value===str)return
  digits[i].dataset.value=str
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
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches, lastSecond=-1
reduced.addEventListener('change',e=>{paused=e.matches;motion();lastPaint=-Infinity})
let lastPaint=-Infinity,lastTime=0,visual=0,finished=false
function motion(){
  document.body.classList.toggle('paused',paused)
  const text=paused?'Resume animation':'Pause animation'
  $('motion').setAttribute('aria-pressed',String(paused))
  $('motion').setAttribute('aria-label',text);$('motion').title=text
}
$('motion').onclick=()=>{paused=!paused;motion();lastPaint=-Infinity}
motion()
const ENIGMA_DEST='https://ivanbesevic.com/enigma/'
const REDIRECT_SECONDS=3
let redirectTimer=null
function cancelRedirect(){
  if(redirectTimer){clearInterval(redirectTimer);redirectTimer=null}
  const note=$('redirectNote')
  if(note)note.textContent='Portal open'
  const stay=$('stay')
  if(stay)stay.hidden=true
}
if($('stay'))$('stay').onclick=cancelRedirect
function finish(){
  finished=true
  document.body.classList.add('ended')
  $('motion').hidden=true
  const portal=$('portal')
  if(portal){
    portal.hidden=false
    let left=REDIRECT_SECONDS
    const note=$('redirectNote')
    if(note)note.textContent=`Redirecting in ${left}s…`
    redirectTimer=setInterval(()=>{
      left-=1
      if(left>0){
        if(note)note.textContent=`Redirecting in ${left}s…`
      }else{
        clearInterval(redirectTimer);redirectTimer=null
        if(note)note.textContent='Opening Enigma…'
        location.assign(ENIGMA_DEST)
      }
    },1000)
  }
}
function frame(t){
  if(finished)return
  const now=anchorTime()
  const {ended,tau}=remaining(now)
  // Expose one readable snapshot without flooding assistive technology.
  const second=Math.floor(now/1000)
  if(ended||second!==lastSecond){
    $('spoken').textContent=ended?'Countdown complete':tau.map((v,i)=>
      v+' '+['millitau','microtau','nanotau','picotau','femtotau'][i]).join(', ')
  }
  if(paused&&!ended&&lastSecond===second&&lastPaint>=0)return
  lastSecond=second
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
  if(!document.hidden)frame(performance.now())
})
tick(performance.now())
