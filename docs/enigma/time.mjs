import {EPOCH,instant} from '../tau.mjs'
// Midnight on 1 January 2027 in Europe/Paris (CET).
export const target=Date.parse('2027-01-01T00:00:00+01:00')
export function remaining(now){
  const ms=Math.max(0,target-now)
  const [year,m,u,n,p,f]=instant(EPOCH+ms)
  const whole=(Number(year)-2000)*1000+Number(m)
  return {ended:ms===0,tau:[String(whole).padStart(3,'0'),u,n,p,f]}
}
export function heat(elapsedMs){
  const u=Math.max(0,Math.min(1,elapsedMs/60000))
  return u*u*(3-2*u)
}
