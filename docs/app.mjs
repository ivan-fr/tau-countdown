import {pad,blocks,clock,instant,dayTime,MICRO,draw,badge,phase,validSession,validUnits} from './tau.mjs?v=english1'
const $=id=>document.getElementById(id)
const key='tau-countdown.session.v1'
let frozen=false,mode='random',session,lastPhase,previousClock='',previousUtc=''
const fields={}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function clearError(){
  $('notice').textContent=''
  for(const field of Object.values(fields)){
    field.removeAttribute('aria-invalid')
    field.setAttribute('aria-describedby','unitsHint')
  }
}
// A validation error on tap must not summon the soft keyboard.
let pointerLaunch=false
$('launch').addEventListener('click',event=>{pointerLaunch=event.detail>0})
function invalid(field,text){
  field.setAttribute('aria-invalid','true')
  field.setAttribute('aria-describedby','notice unitsHint')
  $('notice').textContent=text
  if(!pointerLaunch)field.focus({preventScroll:true})
}
function read(field){
  return /^\d{1,4}$/.test(field.value)?Number(field.value):NaN
}
function numberField(group,id,label,value){
  const box=document.createElement('div')
  box.className='field'
  box.innerHTML='<label for="'+id+'">'+label+' (µTau)</label><div class="step"><button type="button" aria-label="Decrease '+label+'">−</button><input id="'+id+'" inputmode="numeric" aria-describedby="unitsHint" required maxlength="4" autocomplete="off"><button type="button" aria-label="Increase '+label+'">+</button></div>'
  $(group+'Fields').append(box)
  const input=$(id)
  fields[id]=input
  input.value=pad(value)
  input.onfocus=()=>input.select()
  input.oninput=clearError
  input.onblur=()=>{if(validUnits(read(input)))input.value=pad(read(input))}
  const change=by=>{
    input.value=pad(Math.min(1000,Math.max(1,(read(input)||0)+by)))
    clearError()
    $('feedback').textContent=label+' '+input.value+(read(input)===1?' microtau':' microtaus')
  }
  box.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>change(i?1:-1))
  input.onkeydown=e=>{
    if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();change(e.key==='ArrowUp'?1:-1)}
  }
}
function create(mode,min,max,manual){
  const units=mode==='random'?draw(min,max):mode==='manual'?manual:7
  return {id:badge(),mode,min,max,units,start:Date.now()}
}
function save(){
  try{
    if($('pin').checked)localStorage.setItem(key,JSON.stringify(session))
    else localStorage.removeItem(key)
  }catch{
    $('pin').checked=false
    $('notice').textContent='Browser storage is unavailable. This session will only last until you reload.'
  }
}
try {
  const prior=JSON.parse(localStorage.getItem(key))
  if(validSession(prior)){session=prior;$('pin').checked=true}
}catch{}
session??=create('random',15,250,60)
numberField('random','min','Minimum',session.min)
numberField('random','max','Maximum',session.max)
numberField('manual','manual','Duration',session.mode==='manual'?session.units:60)
function select(next){
  mode=next
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  for(const name of ['random','manual','cycle']) {
    const group=$(name+'Fields')
    group.hidden=false
    group.inert=mode!==name
  }
  const [icon,label]={random:['shuffle','New random countdown'],manual:['go','Start countdown'],cycle:['loop','Start 7–3 cycle']}[mode]
  $('actionLabel').textContent=label
  $('actionIcon').setAttribute('href','#'+icon)
  clearError()
}
select(session.mode)
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>select(b.dataset.mode))
$('pin').onchange=()=>{clearError();save()}
$('settings').onsubmit=e=>{
  e.preventDefault()
  clearError()
  const ids=mode==='manual'?['manual']:mode==='random'?['min','max']:[]
  for(const id of ids){
    if(!validUnits(read(fields[id])))return invalid(fields[id],'Enter a whole number from 001 to 1 000 µTau.')
  }
  const min=mode==='random'?read(fields.min):session.min
  const max=mode==='random'?read(fields.max):session.max
  const manual=read(fields.manual)
  if(min>max)return invalid(fields.min,'Minimum must not exceed maximum.')
  session=create(mode,min,max,manual)
  lastPhase=undefined
  if($('pin').checked)save()
  render(now())
  $('feedback').textContent='Session '+session.id+' started with '+session.units+(session.units===1?' microtau.':' microtaus.')
}
function stamp(offset){
  const [y,m,u]=instant(session.start,offset)
  return y+' · '+m+' <small>mTau</small> · '+u+' <small>µTau</small>'
}
const dayDigits=document.querySelectorAll('#tauDay b')
const digits=['year','m','u','n','p','f'].map($)
const hand=$('hand'),arc=$('arc'),bar=$('progress')
for(let i=0;i<120;i++){
  const mark=document.createElementNS('http://www.w3.org/2000/svg','line')
  const major=i%5===0
  for(const [k,v] of Object.entries({x1:250,y1:23,x2:250,y2:major?35:29,stroke:major?'#a1cfdb':'#45627b','stroke-width':major?2:1,transform:'rotate('+i*3+' 250 250)'}))mark.setAttribute(k,v)
  $('ticks').append(mark)
}
let anchor=performance.timeOrigin
function resetTime(){anchor=Date.now()-performance.now()}
function now(){
  const p=performance.now()
  if(Math.abs(anchor+p-Date.now())>50)resetTime()
  return anchor+p
}
let arcStep=-1
function render(t){
  const sec=Math.floor(t/1000)
  if(reduced.matches&&sec===previousUtc&&lastPhase!==undefined)return
  const values=instant(t)
  for(let i=0;i<(frozen?4:6);i++){
    if(digits[i].textContent!==values[i])digits[i].firstChild.data=values[i]
  }
  const pos=(Number(values[3])+Number(values[4])/1000+Number(values[5])/1e6)/1000
  hand.style.transform='rotate('+pos*360+'deg)'
  if(Math.floor(pos*250)!==arcStep){
    arcStep=Math.floor(pos*250)
    arc.setAttribute('stroke-dasharray',pos+' 1')
  }
  if(sec!==previousUtc){
    // A readable snapshot, separate from the rapidly changing graphical digits.
    const units=['millitaus','microtaus','nanotaus','picotaus','femtotaus']
    $('reading').textContent='Year '+values[0]+', '+digits.slice(1).map((v,i)=>v.textContent+' '+units[i]).join(', ')
    $('utc').textContent=new Date(sec*1000).toISOString().slice(11,19)
    dayTime(t).forEach((value,i)=>dayDigits[i].textContent=value)
    previousUtc=sec
  }
  const {offset,part,units,end}=phase(session,t)
  const left=Math.max(0,end-t)
  if(lastPhase!==offset){
    if(lastPhase!==undefined)$('feedback').textContent='Cycle interval '+part+' of 2, '+units+' microtaus.'
    $('badge').textContent='SESSION #'+session.id
    $('duration').textContent=blocks(units)
    $('begin').innerHTML=stamp(offset)
    $('end').innerHTML=stamp(offset+units)
    $('sessionLabel').textContent=part?'7–3 cycle · interval '+part+'/2':session.mode==='manual'?'Selected duration':'Random duration for this session'
    lastPhase=offset
    previousClock=''
  }
  if(previousClock!==Math.ceil(left/1000)){
    $('clock').innerHTML=clock(left).join('<span>:</span>')
    $('status').textContent=left?'Time left':'Countdown complete'
    if(!left)$('feedback').textContent='Countdown complete.'
    previousClock=Math.ceil(left/1000)
  }
  bar.style.transform='scaleX('+Math.min(1,left/(units*MICRO))+')'
}
let nextFrame, nextSecond
function frame(){
  render(now())
  if(reduced.matches)nextSecond=setTimeout(frame,Math.max(20,1005-Date.now()%1000))
  else nextFrame=requestAnimationFrame(frame)
}
function restart(){
  clearTimeout(nextSecond)
  cancelAnimationFrame(nextFrame)
  previousUtc=''
  frame()
}
reduced.addEventListener('change',restart)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){resetTime();render(now())}})
addEventListener('pageshow',()=>render(now()))
$('freeze').onclick=()=>{
  frozen=!frozen
  previousUtc=''
  render(now())
  $('freeze').setAttribute('aria-pressed',String(frozen))
  $('freezeLabel').textContent=frozen?'Resume pTau and fTau':'Freeze pTau and fTau'
  $('freezeIcon').textContent=frozen?'▶':'Ⅱ'
}
$('help').onclick=()=>{$('about').showModal();$('about').scrollTop=0}
$('about').onclose=()=>$('help').focus({preventScroll:true})
$('close').onclick=()=>$('about').close()
$('about').onclick=e=>{if(e.target===$('about') && e.clientX<$('about').getBoundingClientRect().left)$('about').close()}
document.addEventListener('fullscreenchange',()=>{
  const text=document.fullscreenElement?'Exit full screen':'Full screen'
  $('full').title=text
  $('full').setAttribute('aria-label',text)
})
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()}
  catch{$('notice').textContent='Full screen is unavailable in this browser.'}
}
frame()
