// Run with npm test. The relay binds only to loopback during this test.
import {WebSocket as Socket} from 'ws';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
const service=spawn(process.execPath,[fileURLToPath(new URL('./server.mjs',import.meta.url)),'--test-local'],{stdio:['ignore','pipe','inherit']});
const port=await new Promise((resolve,reject)=>{
 service.stdout.on('data',buf=>{const m=String(buf).match(/localhost:(\d+)/);if(m)resolve(Number(m[1]))});
 service.on('error',reject);service.on('exit',()=>reject(new Error('Relay failed to start')))
});
const connect=async(role,extra={},code='TRN44')=>{
 const s=new Socket(`ws://127.0.0.1:${port}/crew`,{origin:`http://127.0.0.1:${port}`});
 s.box=[];s.on('message',raw=>s.box.push(JSON.parse(raw)));
 s.on('open',()=>s.send(JSON.stringify({code,v:4,role,...extra})));
 s.pick=async(f=(m=>true),max=3000)=>{
   const t=Date.now();while(Date.now()-t<max){const i=s.box.findIndex(f);if(i>-1)return s.box.splice(i,1)[0];await sleep(15)}throw Error('Message missing')
 };
 s.hello=await s.pick();s.put=o=>s.send(JSON.stringify(o));return s;
};
try{
 const a=await connect('h'),b=await connect('c'),c=await connect('c'),id=b.hello.me;
 assert.equal(c.hello.people.length,3);
 assert(!JSON.stringify(c.hello).includes(b.hello.resume));
 b.put({k:[5,0,0,[3,1]]});await a.pick(x=>x.patch?.k);
 b.terminate();await a.pick(x=>x.away&&x.id===id);
 const b2=await connect('c',{id,resume:b.hello.resume});
 assert.equal(b2.hello.me,id);assert.equal(b2.hello.people.length,3);
 assert(!b2.hello.people.some(p=>p[1].k));
 await c.pick(x=>x.id===id&&x.away===false&&!x.patch.k);
 b2.put({leave:true});await c.pick(x=>x.left===id);
 a.put({W:[1,0,0,'new-map']});await c.pick(x=>x.patch?.W?.[3]==='new-map');
 console.log('PASS 3 clients, private recovery, stale throttle removed, guest leave, ongoing updates');
 a.terminate();await c.pick(x=>x.away);
 const a2=await connect('h',{id:a.hello.me,resume:a.hello.resume});
 assert.equal(a2.hello.me,a.hello.me);
 assert.deepEqual(a2.hello.people.map(p=>p[0]),[a.hello.me,c.hello.me]);
 console.log('PASS host recovery, no extra seats');
 const t=Date.now();c.terminate();await a2.pick(x=>x.left===c.hello.me,34000);
 assert(Date.now()-t>=29500);
 const d=await connect('c');a2.put({leave:true});await d.pick(x=>x.error==='ended');
 console.log('PASS seat expires after 30 seconds, explicit host exit ends guest session');
}finally{service.kill()}
