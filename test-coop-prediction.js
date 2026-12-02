'use strict';
const assert=require('node:assert/strict'),{handle,stages}=require('./coop-server'),{step}=require('./coop-physics');
let clock=100000;const real=Date.now;Date.now=()=>clock;
try{
 const students=[0,1].map(i=>({id:String(i),name:'Aluno '+i,role:'Aluno',x:13,z:-10,seen:clock}));const r={makerOpen:true,players:new Map(students.map(p=>[p.id,p]))};
 function call(i,route,b={}){let out;handle({route,r,p:students[i],b,json:(_,code,data)=>{assert.equal(code,200,JSON.stringify(data));out=data;},res:null});return out;}
 call(0,'coop-join');let v=call(1,'coop-join');let q={...v.players[0]},seq=0;
 function drive(i,dir,jump,n=6){clock+=n*1000/60;students.forEach(p=>p.seen=clock);const self=v.players.find(p=>p.id===String(i));const frames=Array.from({length:n},(_,j)=>({seq:self.seq+j+1,dir,jump}));v=call(i,'coop-tick',{stage:v.stage,frames});return frames;}
 for(let i=0;i<6;i++)step(q,stages[0],false,1,false,1/60);
 const batch=drive(0,1,false);assert.ok(Math.abs(v.players[0].x-q.x)<1e-7);const x=v.players[0].x;v=call(0,'coop-tick',{stage:0,frames:batch});assert.equal(v.players[0].x,x);
 // Drive each player through stage 1, collect their assigned item, and activate terminals.
 function walkTo(i,x){const stage=v.stage;for(let k=0;k<300;k++){if(v.stage!==stage)return;const d=x-v.players[i].x;if(Math.abs(d)<4){for(let j=0;j<35;j++)drive(i,0,false,1);return;}drive(i,Math.sign(d),false,1);}throw Error('walk timeout');}
 function leap(i,x){for(let k=0;k<70;k++){let p=v.players[i],d=x-p.x;drive(i,Math.abs(d)>4?Math.sign(d):0,k===0,1);if(k>12&&v.players[i].ground)return;}throw Error('jump timeout');}
 walkTo(0,125);leap(0,230);assert.equal(v.players[0].collected,true);
 walkTo(1,125);leap(1,280);walkTo(1,310);leap(1,440);walkTo(1,490);assert.equal(v.players[1].collected,true);
 walkTo(0,755);assert.equal(v.gate,false);walkTo(1,820);assert.equal(v.gate,true);walkTo(0,900);walkTo(1,900);assert.equal(v.stage,1);assert.equal(v.gate,false);assert.equal(v.stageTimes.length,1);
 console.log('OK: previsão idêntica ao servidor, comandos duplicados ignorados, coleta, terminais cooperativos e avanço de fase.');
}finally{Date.now=real;}
