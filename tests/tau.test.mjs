import test from 'node:test'
import assert from 'node:assert/strict'
import {MICRO,EPOCH,instant,dayTime,phase,draw,blocks,validSession,clock} from '../docs/tau.mjs'

test('Tranches, zéro, valeurs extrêmes',()=>{
  assert.equal(blocks(0),'000 µTau')
  assert.equal(blocks(8),'008 µTau')
  assert.equal(blocks(12),'012 µTau')
  assert.equal(blocks(1000),'001 mTau')
  assert.equal(blocks(2012),'002 mTau · 012 µTau')
  assert.deepEqual(clock(1000*MICRO),['08','45','57'])
  assert.deepEqual(clock(-1),['00','00','00'])
})
test('Tranches rapides, franchissement des bornes et conversion entière',()=>{
  assert.deepEqual(instant(EPOCH),['2000','000','000','000','000','000'])
  assert.deepEqual(instant(EPOCH-1).slice(0,3),['1999','999','999'])
  assert.deepEqual(instant(EPOCH+31556926080),['2001','000','000','000','000','000'])
  assert.deepEqual(instant(EPOCH,999999).slice(0,3),['2000','999','999'])
  assert.deepEqual(instant(EPOCH,1000000).slice(0,3),['2001','000','000'])
  assert.deepEqual(instant(EPOCH+1).slice(3),['000','031','688'])
  for(let i=0;i<1000;i++){
    const t=EPOCH+i*981027375
    const [y,...a]=instant(t)
    const total=BigInt(y-2000)*10n**15n+BigInt(a.join(''))
    assert.equal(total,BigInt(t-EPOCH)*10n**15n/31556926080n)
  }
})
test('Bornes inclusives et rejet du biais modulo',()=>{
  assert.equal(draw(15,250,()=>0),15)
  assert.equal(draw(15,250,()=>235),250)
  const v=[4294967295,2]
  assert.equal(draw(1,3,()=>v.shift()),3)
  assert.equal(draw(1000,1000),1000)
  for(const [a,b] of [[0,2],[8,7],[1,1001],[1.5,2]])assert.throws(()=>draw(a,b))
})
test('Restauration et expiration',()=>{
  const s={id:'0123ABCD',start:EPOCH,min:15,max:250,units:123,mode:'random'}
  const copy=JSON.parse(JSON.stringify(s))
  assert.ok(validSession(copy))
  for(const x of [{id:'!'}, {start:NaN},{units:333},{min:-1},{mode:'other'}])assert.ok(!validSession({...s,...x}))
  assert.equal(phase(s,s.start).end,phase(copy,s.start+1e8).end)
})
test('Cycle 7-3, transitions exactes et reprise après veille',()=>{
  const s={mode:'cycle',start:EPOCH,units:7}
  for(const count of [0,1,13,523800]){
    const cut=s.start+(10*count+7)*MICRO
    assert.equal(phase(s,cut-1).part,1)
    assert.equal(phase(s,cut).part,2)
    assert.equal(phase(s,cut).end,s.start+(count+1)*10*MICRO)
    assert.equal(phase(s,phase(s,cut).end).part,1)
  }
})
test('Heure Tau depuis minuit UTC, synchronisée à la seconde',()=>{
  const t=Date.UTC(2026,11,12,12,46,54)
  assert.deepEqual(dayTime(t),['532','569','444'])
  assert.deepEqual(dayTime(Date.UTC(2026,11,12,12)),['500','000','000'])
  assert.deepEqual(dayTime(-1),['999','988','425'])
  assert.deepEqual(dayTime(t+999.9),dayTime(t))
  assert.deepEqual(dayTime(t+86400000),dayTime(t))
  assert.deepEqual(dayTime(Date.UTC(2027,0,1)),['000','000','000'])
  for(let sec=0;sec<86400;sec++){
    assert.equal(BigInt(dayTime(sec*1000).join('')),BigInt(sec)*1000000000n/86400n)
  }
})
