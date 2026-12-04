'use strict';
const assert=require('node:assert/strict'),{handle}=require('./coop-server'),{step,liftActive}=require('./coop-physics');
let clock=100000;const real=Date.now;Date.now=()=>clock;
try{
 const students=[0,1].map(i=>({id:String(i),name:'Aluno '+i,role:'Aluno',x:23,z:-8.5,seen:clock}));const r={makerOpen:true,players:new Map(students.map(p=>[p.id,p]))};
 function call(i,route,b={}){let out;handle({route,r,p:students[i],b,json:(_,code,data)=>{assert.equal(code,200,JSON.stringify(data));out=data;},res:null});return out;}
 call(0,'coop-join');let v=call(1,'coop-join');
 function drive(i,dir,jump,n=6){clock+=n*1000/60;students.forEach(p=>p.seen=clock);const self=v.players[i];v=call(i,'coop-tick',{stage:v.stage,frames:Array.from({length:n},(_,j)=>({seq:self.seq+j+1,dir,jump}))});v=call(1-i,'coop-tick',{stage:v.stage,frames:[]});}
 function go(i,goal){const st=v.level, gate=v.gate,lift=v.lift;const root={q:{...v.players[i]},prev:null};const queue=[root],seen=new Set();let end=null;for(let k=0;k<queue.length&&k<180000;k++){const a=queue[k];if(goal(a.q)){end=a;break;}for(const dir of [-1,0,1])for(const jump of [false,true]){if(jump&&(!a.q.ground||a.q.jumpHeld))continue;const q={...a.q};for(let j=0;j<6;j++)step(q,st,gate,dir,jump,1/60,lift);const key=[Math.round(q.x/5),Math.round(q.y/5),Math.round(q.vy/35),q.ground,q.jumpHeld].join(',');if(seen.has(key))continue;seen.add(key);queue.push({q,prev:a,dir,jump});}}
 if(!end)throw Error('Sem caminho: fase '+(v.stage+1)+' jogador '+i+' '+JSON.stringify(v.players[i]));const moves=[];while(end.prev){moves.push(end);end=end.prev;}for(const a of moves.reverse()){const old=v.stage;drive(i,a.dir,a.jump);if(v.stage!==old||v.done)return;} }
 function collect(i,j){const {x,y}=v.level[7].sectors[j].items.find(t=>t.role===i);go(i,q=>Math.abs(q.x-x)<20&&Math.abs(q.y-18-y)<24);assert.ok(v.players[i].items.includes(j),JSON.stringify({p:v.players[i],x,y,level:v.level[6]})+' coleta fase '+v.stage+' setor '+j+' papel '+i);}
 function ground(i,x){go(i,q=>Math.abs(q.x-x)<15&&q.ground&&q.y>=449);}
 for(let stage=0;stage<5;stage++){assert.equal(v.stage,stage);for(let j=0;j<3;j++){assert.equal(v.level[7].opened,j);collect(0,j);collect(1,j);const pads=v.level[7].sectors[j].pads;ground(0,pads[0]);assert.equal(v.level[7].opened,j);ground(1,pads[1]);assert.equal(v.level[7].opened,j+1);console.log('OK fase '+(stage+1)+' setor '+(j+1));}assert.ok(v.gate);ground(0,900);ground(1,900);assert.ok(v.done||v.stage===stage+1);}
 assert.ok(v.done);assert.equal(v.stageTimes.length,5);console.log('OK: cinco fases completas via API, coleta, terminais e saída.');
}finally{Date.now=real;}
