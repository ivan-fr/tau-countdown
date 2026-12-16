function randomSequence(seed) {
  return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
}
const rain=document.getElementById('rain'),r=rain.getContext('2d')
const alphabet=Array.from('01アイウエオカキクケコサシスセソタチツテトヌネノハヒフミヤリワλΣΦΨΩτ∇≡⊕×0123479')
let w,h,columns
function resize(){
  w=innerWidth;h=innerHeight
  const scale=Math.min(1.5,devicePixelRatio)
  rain.width=w*scale;rain.height=h*scale;r.setTransform(scale,0,0,scale,0,0)
  const rand=randomSequence(1327)
  const spacing=w<600?14:18
  columns=Array.from({length:Math.ceil(w/spacing)},(_,i)=>({
    x:i*spacing+rand()*5,y:rand()*(h+440),speed:30+rand()*90,size:10+rand()*(spacing-9),
    a:.38+rand()*.6,shade:rand()<.16?1:0,run:16+Math.floor(rand()*25),seed:Math.floor(rand()*997)
  }))
}
resize();addEventListener('resize',resize)
function cascade(t,heat){
  r.clearRect(0,0,w,h)
  const colors=['rgb(255,'+Math.round(165-136*heat)+',26)',
    'rgb('+Math.round(184+71*heat)+', '+Math.round(121-94*heat)+','+Math.round(255-211*heat)+')']
  r.textAlign='center'
  for(const col of columns){
    for(let jStream=0;jStream<2;jStream++){
    const loop=h+col.run*col.size
    const y=(col.y+col.speed*t*.001+loop*jStream/2)%loop
    const head=Math.floor(y/col.size)
    r.font=col.size+'px monospace'
    for(let j=0;j<col.run;j++){
      const row=head-j,py=row*col.size
      if(py<0||py>h+col.size)continue
      const index=(col.seed+row*13+Math.floor(t/(640+col.seed)+row*2.7))%alphabet.length
      r.globalAlpha=col.a*(1-j/col.run)**1.35*(j===0?1:.89)*(jStream ? .68:1)
      r.fillStyle=j===0?'rgb(255,'+Math.round(240-57*heat)+',190)':colors[col.shade]
      r.fillText(alphabet[index],col.x,py)
    }
    }
  }
}
// Fine embers around the dial. Their hue tracks the calendar just like the rain.
const random=randomSequence(2027)
const dust=Array.from({length:160},()=>[random(),random(),random(),random()])
function embers(t,heat){
  const dial=triangle.getBoundingClientRect()
  const cx=dial.x+dial.width/2, cy=dial.y+dial.height*2/3
  const spread=dial.width
  r.fillStyle='rgb(255,'+Math.round(192-145*heat)+',76)'
  for(const [a,b,c,d] of dust){
    const x=cx+(a-.5)*spread*3.1
    const y=cy+(((b+t*(d+1)/62000)%1)-.5)*spread*1.65
    const distance=Math.hypot(x-cx,y-cy)/spread
    if(distance<.44||distance>1.55)continue
    r.globalAlpha=(.45+.35*Math.cos(c*23+t/1600))*(1.55-distance)*Math.sin(Math.PI*((b+t*(d+1)/62000)%1))
    r.beginPath();r.arc(x,y,.4+c*.8,0,Math.PI*2);r.fill()
  }
  r.globalAlpha=1
}
const triangle=document.getElementById('triangle')
export function paint(t,heat,done){
  const light=done ? .55:.94+.06*Math.cos(t/1200)
  triangle.style.opacity=light

  cascade(t,heat)
  embers(t,heat)
}
