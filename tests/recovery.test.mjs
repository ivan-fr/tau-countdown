import test from 'node:test'
import assert from 'node:assert/strict'
import {monitor} from '../docs/enigma/recovery.mjs'
function setup(){
  let now=0
  const queue=['a','b','c']
  const log=[]
  const guard=monitor(queue,()=>{},()=>now)
  const p={index:2,state:1,time:54,
    getPlaylistIndex(){return this.index},getPlayerState(){return this.state},
    getCurrentTime(){return this.time},
    seekTo(t){log.push(['seek',t])},playVideoAt(i){this.index=i;log.push(['play',i])},
    loadPlaylist(...args){log.push(args)},setLoop(v){assert.equal(v,true)}}
  const tick=(ms=0,error=0)=>{now+=ms;guard.tick(p,error)}
  tick()
  return {guard,log,p,tick,queue}
}
test('HTML5 failure reloads at the last position once, then wraps',()=>{
  const {p,log,tick,queue}=setup()
  p.state=-1;p.time=0
  tick(0,5);tick(0,5)
  assert.deepEqual(log,[[queue,2,0],['play',0]])
})
test('leave user pauses and autoplay restrictions alone',()=>{
  const {p,guard,log,tick}=setup()
  p.state=2;tick(30000);tick(30000,5)
  p.state=1;p.time++;tick()
  guard.block();p.state=-1;tick(60000)
  assert.deepEqual(log,[])
})
test('moving clock and ordinary buffering cannot trigger a retry',()=>{
  const {p,log,tick}=setup()
  for(let i=0;i<50;i++){p.time++;tick(1000)}
  p.state=3;tick(14000);assert.equal(log.length,0)
  tick(1000);assert.equal(log.length,1)
  tick(15000);assert.deepEqual(log[1],['play',0])
})
test('allow native transition, recover a stuck end only after grace period',()=>{
  const {p,log,tick}=setup()
  p.state=0;tick();tick(3000)
  p.index=0;p.state=1;tick(2000)
  assert.deepEqual(log,[])
  p.state=0;tick();tick(4000)
  assert.deepEqual(log,[['play',1]])
})
test('unavailable playlist stops after one pass',()=>{
  const {p,log,tick}=setup()
  p.state=-1
  for(let i=0;i<15;i++)tick(1000,150)
  assert.deepEqual(log,[['play',0],['play',1]])
})
test('the recovery offset is applied once and never carried to the next song',()=>{
  const {p,log,tick,queue}=setup()
  p.state=-1;tick(0,5)
  p.state=1;p.time=0;tick(1000)
  p.time=54;tick(1000)
  p.index=0;p.time=0;tick(1000)
  assert.deepEqual(log,[[queue,2,0],['seek',53]])
})
