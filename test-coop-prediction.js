'use strict';
const assert=require('node:assert/strict'),{handle,stages}=require('./coop-server'),{step}=require('./coop-physics');
let clock=100000;const real=Date.now;Date.now=()=>clock;
try{
 const students=[0,1].map(i=>({id:String(i),name:'Aluno '+i,role:'Aluno',x:23,z:-8.5,seen:clock}));const r={makerOpen:true,players:new Map(students.map(p=>[p.id,p]))};
 function call(i,route,b={}){let out;handle({route,r,p:students[i],b,json:(_,code,data)=>{assert.equal(code,200,JSON.stringify(data));out=data;},res:null});return out;}
 call(0,'coop-join');let v=call(1,'coop-join');let q={...v.players[0]},seq=0;
 function drive(i,dir,jump,n=6){clock+=n*1000/60;students.forEach(p=>p.seen=clock);const self=v.players.find(p=>p.id===String(i));const frames=Array.from({length:n},(_,j)=>({seq:self.seq+j+1,dir,jump}));v=call(i,'coop-tick',{stage:v.stage,frames});return frames;}
 for(let i=0;i<6;i++)step(q,stages[0],false,1,false,1/60);
 const batch=drive(0,1,false);assert.ok(Math.abs(v.players[0].x-q.x)<1e-7);const x=v.players[0].x;v=call(0,'coop-tick',{stage:0,frames:batch});assert.equal(v.players[0].x,x);
 // A porta deve impedir a passagem mesmo quando o cliente continua a enviar movimento.
 for(let k=0;k<100;k++)drive(0,1,false);assert.ok(v.players[0].x<=288);assert.equal(v.level[7].opened,0);
 console.log('OK: previsão idêntica ao servidor, comandos duplicados ignorados e porta bloqueada.');
}finally{Date.now=real;}
