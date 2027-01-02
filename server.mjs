import { spawn } from 'node:child_process';
// Cold Hollow crew relay. The host's browser runs the simulation.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { randomBytes } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';

const html = readFileSync(new URL('./index.html', import.meta.url));
const remoteMode=process.argv.includes('--internet');
let publicURL='',tunnel;
// The launcher can pair a tab on the public game origin. The one-time
// owner key is separate from every room's guest ticket and resume tokens.
const game='https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/';
let pairing=remoteMode?randomBytes(32).toString('hex'):null;
const files=new Map([['/internet.js','text/javascript'],['/crew-check.html','text/html']]);
const port = Number(process.env.PORT || 8080);
let interfaces = {};
try { interfaces=networkInterfaces() } catch { console.warn('Automatic LAN address detection unavailable.') }
const addresses = Object.values(interfaces).flat()
  .filter(a => a.family === 'IPv4' && !a.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
  .map(a => 'http://' + a.address + ':' + port);
const server = createServer((req,res) => {
  const path = req.url.split('?')[0];
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Cache-Control','no-store');
  if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  if (path === '/health') return res.writeHead(200,{'Content-Type':'text/plain'}).end('OK');
  if(files.has(path)){
    const data=readFileSync(new URL('.'+path,import.meta.url));
    res.writeHead(200,{'Content-Type':files.get(path)+'; charset=utf-8','Content-Length':data.length});
    return res.end(req.method==='HEAD'?undefined:data)
  }
  if (!['/','/index.html'].includes(path)) return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':html.length});
  res.end(req.method === 'HEAD' ? undefined : html);
});
const hub = new WebSocketServer({noServer:true, maxPayload:65536, perMessageDeflate:false});
const rooms = new Map();
server.on('upgrade',(req,socket,head)=>{
  let origin;
  try { origin = new URL(req.headers.origin); } catch { return socket.destroy(); }
  if (req.url !== '/crew' || !['http:','https:'].includes(origin.protocol) ||
      (!remoteMode && origin.host !== req.headers.host) || hub.clients.size>=256) return socket.destroy();
  if(remoteMode){
    const host=req.headers.host;
    req.owner=origin.host===host&&(host==='localhost:'+port||host==='127.0.0.1:'+port)&&
      !req.headers['cf-connecting-ip']&&!req.headers['x-forwarded-for'];
    const tunnelHost=publicURL&&host===new URL(publicURL).host;
    req.pages=!!tunnelHost&&origin.origin===new URL(game).origin;
    if(!req.owner&&!req.pages&&!(tunnelHost&&origin.origin===publicURL))return socket.destroy()
  }
  hub.handleUpgrade(req,socket,head,ws=>hub.emit('connection',ws,req));
});
function send(ws,msg){
  if(ws.readyState!==WebSocket.OPEN)return;
  if(ws.bufferedAmount>1024*1024)return ws.terminate();
  ws.send(JSON.stringify(msg));
}
function fail(ws,error){
  send(ws,{error});
  ws.close(1008,error);
}
const hostKeys = new Set(['E','nm','ci','m','S','V','W','D','X','R','C','d','dr']);
const guestKeys = new Set(['nm','ci','m','k','a','g']);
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
// A room owns its seats. A short interruption replaces only the transport.
const grace=30000;
function broadcast(room,msg,skip){
  for(const peer of room.values())if(peer!==skip&&peer.socket)send(peer.socket,msg);
}
function release(seat){
  const {room,code,id,host}=seat;
  if(room.get(id)!==seat)return;
  clearTimeout(seat.timer);room.delete(id);
  if(!host){broadcast(room,{left:id});return}
  rooms.delete(code);
  for(const peer of room.values()){
    clearTimeout(peer.timer);
    if(peer.socket){send(peer.socket,{error:'ended'});peer.socket.close(1000,'ended')}
  }
  room.clear();
}
hub.on('connection',(ws,req)=>{
  let seat,started=Date.now(),count=0,final=false;
  ws.alive=true;
  ws.on('pong',()=>ws.alive=true);
  ws.on('error',()=>ws.terminate());
  const timer=setTimeout(()=>ws.terminate(),10000);
  function reject(reason){final=true;fail(ws,reason)}
  ws.on('message',(buf,binary)=>{
    if(ws.readyState!==WebSocket.OPEN||final)return;
    if(Date.now()-started>=1000){started=Date.now();count=0}
    if(binary||++count>60)return reject('limit');
    let msg;
    try {msg=JSON.parse(buf.toString())}catch{return reject('invalid')}
    if(!msg||typeof msg!=='object'||Array.isArray(msg))return reject('invalid');
    if(!seat){
      if(msg.v!==4)return reject('old');
      const code=msg.code,host=msg.role==='h';
      if(!host&&msg.role!=='c')return reject('invalid');
      if(typeof code!=='string'||!/^[A-Z0-9]{5}$/.test(code))return reject('empty');
      let room=rooms.get(code);
      if(remoteMode){
        if(host&&!req.owner&&!(req.pages&&pairing&&msg.pair===pairing)&&
           !(req.pages&&msg.resume!==undefined))return reject('invite');
        if(!publicURL)return reject('notready');
        if(!host&&!req.owner&&room&&msg.resume===undefined&&msg.ticket!==room.ticket)return reject('invite')
      }
      if(msg.resume!==undefined){
        const saved=room?.get(msg.id);
        if(!saved||saved.host!==host||typeof msg.resume!=='string'||msg.resume!==saved.token)return reject('expired');
        seat=saved;clearTimeout(seat.timer);
        const old=seat.socket;seat.socket=ws;
        if(old)old.terminate();
      }else{
        if(host&&room)return reject('busy');
        if(!host&&!room)return reject('empty');
        if(host&&rooms.size>=64)return reject('limit');
        if(!host&&room.size>=8)return reject('full');
        if(!host&&[...room.values()].some(p=>p.host&&!p.socket))return reject('away');
        if(host){room=new Map();if(remoteMode)room.ticket=randomBytes(24).toString('hex');rooms.set(code,room)}
        if(host&&req.pages){
          // Exchange the launcher key once for a tab-only capability.
          // Reopening a room remains possible without reusing the launch link.
          pairing=randomBytes(32).toString('hex');
        }
        const id=randomBytes(8).toString('hex');
        const presence={r:host?'h':'c',v:4,nm:typeof msg.nm==='string'?msg.nm.slice(0,14):'Engineer',ci:Number.isInteger(msg.ci)?msg.ci:0};
        seat={id,room,host,code,presence,token:randomBytes(32).toString('hex'),socket:ws};
        room.set(id,seat);
      }
      clearTimeout(timer);ws.joined=true;
      const local=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
      // Only this socket receives its own recovery token.
      send(ws,{me:seat.id,heartbeat:true,resume:seat.token,lan:local&&!remoteMode?addresses:[],
        ...(req.pages&&seat.host&&msg.resume===undefined?{pair:pairing}:{}),
        ...(remoteMode&&seat.host?{remote:publicURL,ticket:room.ticket}:{}),people:[...room].map(([key,p])=>[key,p.presence,!p.socket])});
      broadcast(room,{id:seat.id,patch:seat.presence,away:false},seat);
      return;
    }
    const {host,room,id}=seat;
    if(seat.socket!==ws||room.get(id)!==seat)return;
    if(msg.leave===true){final=true;release(seat);ws.close(1000,'left');return}
    if(!host&&buf.length>8192)return reject('limit');
    const keys=host?hostKeys:guestKeys;
    const state={...seat.presence};
    for(const [k,v] of Object.entries(msg)){
      if(!keys.has(k)||(!host&&!validGuest(k,v)))return reject('invalid');
      if(k==='nm'&&typeof v!=='string'||k==='ci'&&!Number.isInteger(v))return reject('invalid');
      if(v===null)delete state[k];else state[k]=v;
    }
    if(Buffer.byteLength(JSON.stringify(state))>(host?64000:12000))return reject('limit');
    seat.presence=state;
    broadcast(room,{id,patch:msg},seat);
  });
  ws.once('close',()=>{
    clearTimeout(timer);
    if(!seat||seat.socket!==ws||seat.room.get(seat.id)!==seat)return;
    if(final){release(seat);return}
    seat.socket=null;
    if(!seat.host){delete seat.presence.k;delete seat.presence.m}
    else for(const other of seat.room.values())delete other.presence.k;
    broadcast(seat.room,{id:seat.id,away:true},seat);
    seat.timer=setTimeout(()=>release(seat),grace);
  });
});
setInterval(()=>{
  for(const ws of hub.clients){
    if(!ws.alive){ws.terminate();continue}
    ws.alive=false;
    ws.ping();
    if(ws.joined)send(ws,{pulse:true});
  }
},10000).unref();
const testing=process.argv.includes('--test-local');
server.listen(testing?0:port,testing||remoteMode?'127.0.0.1':'0.0.0.0',()=>{
  if(testing){console.log('localhost:'+server.address().port);return}
  if(remoteMode){
    console.log('Opening a temporary Cloudflare relay for this game. Close this window to stop sharing.');
    tunnel=spawn('cloudflared',['tunnel','--url','http://127.0.0.1:'+port],{stdio:['ignore','pipe','pipe'],windowsHide:true});
    let out='',opened=false;
    const watch=data=>{
      out=(out+data.toString()).slice(-4096);
      const m=out.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/);
      if(!m||opened)return;
      opened=true;publicURL=m[0];
      const local='http://localhost:'+port+'/?relay=1';
      const launch=game+'#bridge='+new URL(publicURL).hostname.split('.')[0]+'&pair='+pairing;
      console.log('Private launcher link for your GitHub Pages saves (never share this link):');
      console.log(launch);
      console.log('Host at '+local+' instead for saves on this computer’s local server.');
      console.log('Select Host via relay. Only send your friend the Copy invite link inside the game.');
      if(process.platform==='win32'&&process.argv.includes('--open'))spawn('explorer.exe',[launch],{stdio:'ignore'}).on('error',()=>{});
    };
    tunnel.stdout.on('data',watch);tunnel.stderr.on('data',watch);
    tunnel.on('error',()=>{console.error('Install cloudflared from Cloudflare, then restart the launcher.');process.exit(1)});
    tunnel.on('exit',()=>{console.error('Internet relay stopped. Reopen the launcher for a new link.');process.exit(1)});
    process.once('exit',()=>{if(tunnel.pid)tunnel.kill()});
    for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>process.exit(0));
    setTimeout(()=>{if(!opened){console.error('Could not start the relay. Check your connection and cloudflared configuration.');process.exit(1)}},60000).unref();
    return
  }
  console.log('Cold Hollow is ready. Keep this window open while playing.');
  if(process.platform==='win32'&&process.argv.includes('--open'))spawn('explorer.exe',['http://localhost:'+port],{stdio:'ignore'}).on('error',()=>console.log('Open the address above in your browser.'));
  console.log('On this computer     http://localhost:'+port);
  for(const a of addresses)console.log('On your Wi-Fi        '+a);
});
