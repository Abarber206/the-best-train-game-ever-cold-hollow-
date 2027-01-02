// Cold Hollow internet crews. Only load signaling after the player opts in.
// The host tab owns the game. Guests never receive another driver's recovery key.
window.HollowNet=(()=>{
  "use strict";
  const fail=crew=>Object.assign(new Error(crew),{crew});
  const key=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
  const address=code=>'coldhollow-v4-'+code.toLowerCase();
  let loading;
  function ready(){
    if(!window.RTCPeerConnection)return Promise.reject(fail('rtc'));
    if(window.Peer)return Promise.resolve();
    if(!loading)loading=new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      const bad=()=>{clearTimeout(timer);loading=null;s.remove();reject(fail('signal'))};
      const timer=setTimeout(bad,15000);
      s.referrerPolicy='no-referrer';
      s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
      s.onload=()=>{if(!window.Peer)return bad();clearTimeout(timer);resolve()};
      s.onerror=bad;document.head.append(s);
    });
    return loading;
  }
  const options={secure:true,debug:0};
  const connOptions={reliable:true,serialization:'binary',label:'crew-v4'};
  const size=s=>new TextEncoder().encode(s).length;
  const over=c=>(c.dataChannel?.bufferedAmount||0)>1048576||c.bufferSize>128;
  const allowed=new Set(['nm','ci','m','k','a','g']);
function validGuest(key,value){
  if (value===null) return true;
  const bounded=x=>Number.isFinite(x)&&Math.abs(x)<=1e7;
  if(key==='m')return value===0 || (Array.isArray(value)&&value.length<=512&&value.slice(0,6).every(bounded)&&Math.abs(value[3])<10000);
  if(key==='k')return Array.isArray(value)&&value.length===4&&Array.isArray(value[3])&&value[3].length<=24&&value[3].every(bounded);
  if(key==='a')return Array.isArray(value)&&value.length<=16&&value.every(a=>Array.isArray(a)&&a.length<=8&&a.every(x=>bounded(x)||typeof x==='string'&&x.length<=64||x===null));
  if(key==='g')return Array.isArray(value)&&typeof value[0]==='string'&&value[0].length<100&&
    (value[1]===1||Array.isArray(value[1])&&value[1].length<=48&&value[1].every(Number.isInteger));
  return true;
}
  function host(code,nm,ci,wake,report=()=>{}){
    return new Promise((resolve,reject)=>{
      const peer=new Peer(address(code),options),seats=new Map(),links=new Set();
      const self={id:key(8),d:{r:'h',v:4,nm,ci},me:true,away:false};
      let active=false,closed=false,why='',retry,beat;
      const limit=setTimeout(()=>end('signal'),18000);
      const list=()=>[self,...Array.from(seats.values(),p=>p.view)];
      function send(c,data){
        if(!c?.open)return;
        try{if(over(c))c.close();else c.send(data)}catch{c.close()}
      }
      function cast(msg,skip){
        const data=JSON.stringify(msg);
        for(const p of seats.values())if(p.c!==skip)send(p.c,data)
      }
      function release(p){
        if(seats.get(p.view.id)!==p)return;
        seats.delete(p.view.id);clearTimeout(p.timer);
        cast({left:p.view.id});wake()
      }
      function end(err){
        if(closed)return;closed=true;why=err;
        clearTimeout(limit);clearTimeout(retry);clearInterval(beat);
        if(!active)reject(fail(err));
        cast({error:'ended'});
        for(const p of seats.values())clearTimeout(p.timer);
        seats.clear();
        // Allow an ordered end message to drain before closing the channels.
        if(links.size)setTimeout(()=>peer.destroy(),250);else peer.destroy();
        wake()
      }
      const link={online:true,internet:true,peers:list,ok:()=>!closed,dead:()=>closed,
        why:()=>why,remaining:()=>0,hostAway:()=>false,close:()=>end('left'),
        signaling:()=>!!peer.disconnected,
        send(patch){
          // Snapshot mutable train/seat arrays before the next simulation tick.
          const raw=JSON.stringify({id:self.id,patch});
          for(const [k,v] of Object.entries(JSON.parse(raw).patch)){
            if(v===null)delete self.d[k];else self.d[k]=v;
          }
          for(const p of seats.values())send(p.c,raw)
        }};
      peer.on('open',()=>{if(closed)return;clearTimeout(limit);clearTimeout(retry);
        if(active)return;
        active=true;resolve(link);
        beat=setInterval(()=>{
          for(const p of seats.values())if(p.c){
            if(Date.now()-p.seen>25000)p.c.close();
            else send(p.c,'{"pulse":true}')
          }
        },8000)
      });
      function reconnect(){
        clearTimeout(retry);
        if(active&&!closed&&peer.disconnected&&!peer.destroyed)
          retry=setTimeout(()=>{if(!closed&&peer.disconnected){try{peer.reconnect()}catch{}reconnect()}},3000)
      }
      peer.on('disconnected',reconnect);
      peer.on('close',()=>end('signal'));
      peer.on('error',e=>{
        if(e.type==='unavailable-id')end(active?'signal':'busy');
        else if(!active||peer.destroyed)end('signal');
        else if(peer.disconnected)reconnect()
      });
      peer.on('call',call=>call.close());
      peer.on('connection',c=>{
        if(closed||!active||links.size>=15||c.label!=='crew-v4'){report('The host declined the connection.');c.close();return}
        report('The host received the request. Opening the data channel…');
        links.add(c);
        let p=null,final=false,start=Date.now(),count=0;
        const deadline=setTimeout(()=>{drop();c.close()},24000);
        function drop(){
          clearTimeout(deadline);
          if(!links.delete(c)||!p||p.c!==c||closed)return;
          p.c=null;p.view.away=true;
          delete p.view.d.k;delete p.view.d.m;
          cast({id:p.view.id,away:true});
          p.timer=setTimeout(()=>release(p),30000);wake()
        }
        function deny(error){final=true;send(c,JSON.stringify({error}));setTimeout(()=>c.close(),150)}
        c.on('close',drop);c.on('error',()=>{drop();c.close()});
        c.on('data',raw=>{
          if(final||closed||!links.has(c))return;
          if(Date.now()-start>=1000){start=Date.now();count=0}
          if(++count>60||typeof raw!=='string'||raw.length>8192||size(raw)>8192)return deny('limit');
          let m;try{m=JSON.parse(raw)}catch{return deny('invalid')}
          if(!m||typeof m!=='object'||Array.isArray(m))return deny('invalid');
          if(!p){
            if(m.code!==code||m.role!=='c'||m.v!==4)return deny('old');
            if(m.resume!==undefined){
              const old=seats.get(m.id);
              if(!old||old.token!==m.resume)return deny('expired');
              p=old;clearTimeout(p.timer);
              const other=p.c;p.c=c;if(other)other.close()
            }else{
              if(seats.size>=7)return deny('full');
              const id=key(8);
              const d={r:'c',v:4,nm:typeof m.nm==='string'?m.nm.slice(0,14):'Engineer',ci:Number.isInteger(m.ci)?m.ci:0};
              p={view:{id,d,me:false},token:key(32),c};
              seats.set(id,p)
            }
            clearTimeout(deadline);p.view.away=false;p.seen=Date.now();
            send(c,JSON.stringify({me:p.view.id,heartbeat:true,resume:p.token,lan:[],people:list().map(v=>[v.id,v.d,v.away])}));
            cast({id:p.view.id,patch:p.view.d,away:false},c);wake();return
          }
          if(p.c!==c||!seats.has(p.view.id))return;
          p.seen=Date.now();
          if(m.leave===true){final=true;release(p);c.close();return}
          if(m.pong===true)return;
          const state={...p.view.d};
          for(const [k,v] of Object.entries(m)){
            if(!allowed.has(k)||!validGuest(k,v)||k==='nm'&&(typeof v!=='string'||v.length>14)||k==='ci'&&!Number.isInteger(v))return deny('invalid');
            if(v===null)delete state[k];else state[k]=v
          }
          if(size(JSON.stringify(state))>12000)return deny('limit');
          p.view.d=state;cast({id:p.view.id,patch:m},c);wake()
        })
      })
    })
  }

  // Use the same ordered stream, layout chunking, reconnect and brake logic
  // as a guest on the Node relay. A new data channel can resume a held seat.
  class Guest {
    constructor(code,report=()=>{}){
      this.readyState=0;
      const peer=this.peer=new Peer('ch-guest-'+key(12),options);
      const lost=why=>{if(this.readyState>=2)return;this.problem=why;this.close();this.onclose?.()};
      peer.on('error',e=>lost(e.type==='peer-unavailable'?'empty':e.type==='network'?'signal':'blocked'));
      peer.on('close',()=>lost('signal'));
      peer.on('connection',c=>c.close());peer.on('call',c=>c.close());
      peer.on('open',()=>{
        if(this.readyState!==0||this.c)return;
        report('Both players registered. Waiting for the host to receive the request…');
        const c=this.c=peer.connect(address(code),{...connOptions});
        if(!c)return lost('blocked');
        const pc=c.peerConnection;
        pc?.addEventListener?.('iceconnectionstatechange',()=>{
          if(this.readyState===0&&pc.iceConnectionState==='checking')report('Both players found each other. Checking network routes…')
        });
        c.on('open',()=>{if(this.readyState!==0)return;this.readyState=1;this.onopen?.()});
        c.on('error',()=>lost('blocked'));c.on('close',()=>lost('lost'));
        c.on('data',data=>{
          if(this.readyState!==1)return;
          if(typeof data!=='string'||data.length>180000)return lost('invalid');
          if(data==='{"pulse":true}')this.send('{"pong":true}');
          try{this.onmessage?.({data})}catch{lost('invalid')}
        })
      })
    }
    get bufferedAmount(){return this.c?.dataChannel?.bufferedAmount||0}
    send(data){if(this.c?.open)this.c.send(data)}
    close(){if(this.readyState>=2)return;this.readyState=3;
      const peer=this.peer;
      if(this.c?.open)setTimeout(()=>peer.destroy(),180);else peer.destroy()
    }
  }
  return {host,Guest,ready}
})();
