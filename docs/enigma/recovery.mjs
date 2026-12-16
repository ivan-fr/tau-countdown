// One recovery budget per track. YouTube owns normal playlist transitions.
export function monitor(queue, notify, now=()=>performance.now()){
  let resumeAt=0
  let index=-1, last=0, changed=now(), retried=false, failures=0
  let paused=false, waiting=false, ended=null, recovering=false, goodSince=null
  function reset(i){
    resumeAt=0; index=i; last=0; changed=now(); retried=false; ended=null
    paused=waiting=recovering=false; goodSince=null
    notify('')
  }
  function block(){
    waiting=true
    notify('Resume playback')
  }
  function advance(p){
    if(++failures>=queue.length)return block()
    const next=(index+1)%queue.length
    reset(next)
    recovering=true
    notify('Loading next track')
    p.playVideoAt(next)
  }
  function recover(p){
    if(retried)return advance(p)
    retried=recovering=true
    changed=now()
    goodSince=null
    notify('Reconnecting')
    // Reload the queue, not a single video, so looping survives a decoder error.
    // A playlist startSeconds offset also affects later tracks. Seek only once.
    resumeAt=Math.max(0,last-1)
    p.loadPlaylist(queue,index,0)
    p.setLoop(true)
  }
  function tick(p,error=0){
    const state=p.getPlayerState(), i=p.getPlaylistIndex()
    const time=p.getCurrentTime()||0, stamp=now()
    if(i>=0&&i!==index)reset(i)
    if(index<0)return
    if(state===2){resumeAt=0;paused=true; changed=stamp; goodSince=null; return}
    if(state===1){paused=waiting=false}
    if(paused||waiting||state===5)return
    if(error){
      if([2,100,101,150].includes(error))return advance(p)
      if(error!==5)return block()
      if(time>0)last=time
      return recover(p)
    }
    if(state===1&&resumeAt){
      const offset=resumeAt
      resumeAt=0
      changed=stamp
      if(time<offset-1)p.seekTo(offset,true)
      return
    }
    if(state===0){
      ended??=stamp
      if(stamp-ended>=4000)advance(p)
      return
    }
    ended=null
    if(Math.abs(time-last)>.05){
      last=time;changed=stamp
      if(state===1){
        goodSince??=stamp
        if(stamp-goodSince>=10000)failures=0
        recovering=false
        notify('')
      }
      return
    }
    if(stamp-changed>=15000&&(state===3||state===1||state===-1&&(last>0||recovering)))recover(p)
  }
  return {tick,block,select(i){failures=0;reset(i)}}
}
