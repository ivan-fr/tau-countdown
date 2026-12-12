import {EPOCH,instant} from '../tau.mjs'
// Midnight on 1 January 2027 in Europe/Paris (CET).
export const target=Date.parse('2027-01-01T00:00:00+01:00')
export function remaining(now){
  const ms=Math.max(0,target-now)
  const [year,m,u,n,p,f]=instant(EPOCH+ms)
  const whole=(Number(year)-2000)*1000+Number(m)
  return {ended:ms===0,tau:[String(whole).padStart(3,'0'),u,n,p,f]}
}
// A single calendar timeline for every visit, independent of animation playback.
const start=Date.parse('2026-12-12T00:00:00+01:00')
export function heat(now){
  return Math.max(0,Math.min(1,(now-start)/(target-start)))
}
