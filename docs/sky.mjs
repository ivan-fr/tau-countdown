// Fixed star field, rendered only on resize. All countdown frames stay independent.
const sky=document.getElementById('sky')
let size=0
function paint(){
 const w=innerWidth,h=innerHeight
 const ratio=Math.min(2,devicePixelRatio)
 sky.width=w*ratio;sky.height=h*ratio
 const ctx=sky.getContext('2d')
 ctx.scale(ratio,ratio)
 let seed=8123
 function next(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<w*h/1700;i++){
   const x=next()*w,y=next()*h,r=next()**5+.32
   ctx.globalAlpha=.18+next()*.57
   ctx.fillStyle=next()<.5?'#b4d2ff':'#b0e8f4'
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
   if(r>1.28){
     ctx.globalAlpha=.32
     ctx.fillRect(x-4,y-.4,8,.8);ctx.fillRect(x-.4,y-4,.8,8)
   }
 }
}
paint()
addEventListener('resize',()=>{cancelAnimationFrame(size);size=requestAnimationFrame(paint)})
