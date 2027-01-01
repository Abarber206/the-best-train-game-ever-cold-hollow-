import { spawn } from 'node:child_process';
// Cold Hollow crew relay. The host's browser runs the simulation.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { randomBytes } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';

const html = readFileSync(new URL('./index.html', import.meta.url));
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
      origin.host !== req.headers.host || hub.clients.size>=256) return socket.destroy();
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
hub.on('connection',(ws,req)=>{
  let room,id,code,host=false,started=Date.now(),count=0;
  ws.alive=true;
  ws.on('pong',()=>ws.alive=true);
  ws.on('error',()=>ws.terminate());
  const timer=setTimeout(()=>ws.terminate(),10000);
  const others=msg=>{for(const peer of room.values())if(peer!==ws)send(peer,msg)};
  ws.on('message',(buf,binary)=>{
    if(ws.readyState!==WebSocket.OPEN)return;
    if(Date.now()-started>=1000){started=Date.now();count=0}
    if(binary||++count>60)return fail(ws,'limit');
    let msg;
    try {msg=JSON.parse(buf.toString())}catch{return fail(ws,'invalid')}
    if(!msg||typeof msg!=='object'||Array.isArray(msg))return fail(ws,'invalid');
    if(!room){
      if(msg.v!==3)return fail(ws,'old');
      if(typeof msg.code!=='string'||!/^[A-Z0-9]{5}$/.test(msg.code))return fail(ws,'empty');
      code=msg.code;
      host=msg.role==='h';
      if(host&&rooms.has(code))return fail(ws,'busy');
      if(!host&&!rooms.has(code))return fail(ws,'empty');
      if(host&&rooms.size>=64)return fail(ws,'limit');
      if(!host&&rooms.get(code).size>=8)return fail(ws,'full');
      if(host)rooms.set(code,new Map());
      room=rooms.get(code);
      clearTimeout(timer);
      id=randomBytes(8).toString('hex');
      ws.presence={r:host?'h':'c',v:3,nm:typeof msg.nm==='string'?msg.nm.slice(0,14):'Engineer',ci:Number.isInteger(msg.ci)?msg.ci:0};
      room.set(id,ws);
      const local=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
      send(ws,{me:id,lan:local?addresses:[],people:[...room].map(([key,p])=>[key,p.presence])});
      others({id,patch:ws.presence});
      return;
    }
    if(!host&&buf.length>8192)return fail(ws,'limit');
    const keys=host?hostKeys:guestKeys;
    const state={...ws.presence};
    for(const [k,v] of Object.entries(msg)){
      if(!keys.has(k)||(!host&&!validGuest(k,v)))return fail(ws,'invalid');
      if(k==='nm'&&typeof v!=='string'||k==='ci'&&!Number.isInteger(v))return fail(ws,'invalid');
      if(v===null)delete state[k];else state[k]=v;
    }
    if(Buffer.byteLength(JSON.stringify(state))>(host?64000:12000))return fail(ws,'limit');
    ws.presence=state;
    others({id,patch:msg});
  });
  ws.once('close',()=>{
    clearTimeout(timer);
    if(!room)return;
    room.delete(id);
    if(host){
      rooms.delete(code);
      for(const peer of room.values()){send(peer,{error:'ended'});peer.close(1000,'ended')}
    }else others({left:id});
  });
});
setInterval(()=>{
  for(const ws of hub.clients){
    if(!ws.alive){ws.terminate();continue}
    ws.alive=false;
    ws.ping();
  }
},45000).unref();
server.listen(port,'0.0.0.0',()=>{
  console.log('Cold Hollow is ready. Keep this window open while playing.');
  if(process.platform==='win32'&&process.argv.includes('--open'))spawn('explorer.exe',['http://localhost:'+port],{stdio:'ignore'}).on('error',()=>console.log('Open the address above in your browser.'));
  console.log('On this computer     http://localhost:'+port);
  for(const a of addresses)console.log('On your Wi-Fi        '+a);
});
