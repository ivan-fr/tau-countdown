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
el('sound').onclick=()=>{
  mirror()
  observer.observe(el('n'),{attributes:true,attributeFilter:['aria-label']})
  deck.showModal()
  deck.querySelector('.tracks').scrollTop=0
}
el('prev').onclick=()=>play(active-1)
el('next').onclick=()=>play(active+1)
el('stop').onclick=()=>deck.close()
deck.onclose=()=>{
  observer.disconnect()
  el('screen').replaceChildren()
  el('screen').hidden=el('transport').hidden=true
  el('hint').hidden=false
  rows.forEach(row=>row.removeAttribute('aria-current'))
}
