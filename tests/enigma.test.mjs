import test from 'node:test'
import assert from 'node:assert/strict'
import {target,remaining,heat} from '../docs/enigma/time.mjs'
test('Minuit à Paris, indépendamment du fuseau du visiteur',()=>{
  const paris=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'medium',hourCycle:'h23'})
  assert.equal(paris.format(target),'01/01/2027 00:00:00')
  assert.equal(paris.format(target-1),'31/12/2026 23:59:59')
  assert.equal(new Date(target).toISOString(),'2026-12-31T23:00:00.000Z')
})
test('Fin définitive sans valeur négative',()=>{
  assert.deepEqual(remaining(target-1).tau,['000','000','000','031','688'])
  assert.equal(remaining(target-1).ended,false)
  for(const ms of [target,target+1,target+365*86400000]){
    assert.deepEqual(remaining(ms),{ended:true,tau:Array(5).fill('000')})
  }
  assert.deepEqual(remaining(target-90061000).tau,['002','853','921','822','793'])
  assert.deepEqual(remaining(target-31556927).tau.slice(0,3),['001','000','000'])
})
test('Le décor vire progressivement au rouge en une minute',()=>{
  assert.equal(heat(0),0)
  assert.equal(heat(30000),.5)
  assert.equal(heat(60000),1)
  assert.equal(heat(3600000),1)
  for(let i=1;i<=60000;i+=100)assert.ok(heat(i)>=heat(i-1))
})
