// Fixed Tau-1000 duration. Absolute times use Unix milliseconds at the UI boundary.
export const MICRO = 31556.92608
export const EPOCH = Date.UTC(2000,0,1)
export const pad = x => String(x).padStart(3,'0')
export function blocks(u) {
  const m = Math.floor(u/1000), small = u%1000
  return [m && pad(m)+' mTau', (small || !m) && pad(small)+' µTau'].filter(Boolean).join(' · ')
}
export function instant(ms,offset=0) {
  // Subtract the epoch before scaling. The offset is an integer count of µTau.
  const tick=31556926080n
  const delta=BigInt(Math.floor(ms)-EPOCH)*1000000n + BigInt(Math.floor((ms-Math.floor(ms))*1e6)) + BigInt(offset)*tick
  const r=((delta%tick)+tick)%tick
  const u=Number((delta-r)/tick)
  const year=Math.floor(u/1000000)
  const remainder=u-year*1000000
  const fraction=Number(r*1000000000n/tick)
  return [String(year+2000).padStart(4,'0'), pad(Math.floor(remainder/1000)), pad(remainder%1000),
    pad(Math.floor(fraction/1e6)),pad(Math.floor(fraction/1000)%1000),pad(fraction%1000)]
}
// Same whole second as HH:MM:SS UTC. Start a fresh interval at each UTC midnight.
export function dayTime(ms) {
  const sec=Math.floor(ms/1000)
  const elapsed=((sec%86400)+86400)%86400
  // The header alone uses one Tau per UTC day. Truncate to whole nTau.
  const digits=String(BigInt(elapsed)*1000000000n/86400n).padStart(9,'0')
  return [digits.slice(0,3),digits.slice(3,6),digits.slice(6)]
}
export function clock(ms) {
  const sec = Math.max(0, Math.ceil(ms/1000))
  return [Math.floor(sec/3600), Math.floor(sec/60)%60, sec%60].map(v=>String(v).padStart(2,'0'))
}
export const validUnits = u => Number.isInteger(u) && u>=1 && u<=1000
export function draw(min,max,source=()=>crypto.getRandomValues(new Uint32Array(1))[0]) {
  if (!validUnits(min)||!validUnits(max)||min>max) throw new RangeError('Bornes invalides')
  const count = max-min+1
  const limit = 2**32 - (2**32 % count)
  let r
  do { r=source() } while(r>=limit)
  return min+r%count
}
export function badge() {
  return Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()
}
export function validSession(s) {
  return !!s && ['random','manual','cycle'].includes(s.mode) &&
    validUnits(s.min) && validUnits(s.max) && s.min<=s.max &&
    validUnits(s.units) && (s.mode!=='random'||(s.units>=s.min&&s.units<=s.max)) &&
    (s.mode!=='cycle'||s.units===7) &&
    Number.isSafeInteger(s.start) && s.start>0 && s.start<8640000000000000 &&
    typeof s.id==='string' && /^[0-9A-F]{8}$/.test(s.id)
}
export function phase(s,now) {
  let offset=0,units=s.units,part=0
  if(s.mode==='cycle'){
    const elapsed=Math.max(0,now-s.start)
    let count=Math.floor(elapsed/(10*MICRO))
    if(now>=s.start+(count+1)*10*MICRO) count++
    if(count>0 && now<s.start+count*10*MICRO) count--
    offset=count*10
    part=now>=s.start+(offset+7)*MICRO ? 2 : 1
    if(part===2){offset+=7;units=3}
  }
  return {offset,part,units,end:s.start+(offset+units)*MICRO}
}
