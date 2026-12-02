'use strict';
const {randomUUID}=require('node:crypto');
const rooms=new WeakMap();
const {step,onPad,clamp,liftActive}=require('./coop-physics');
const stages=[
 ['Montagem do PC','CPU','Memória RAM',[[160,390,170,16],[400,320,180,16]],[[235,360],[490,290]]],
 ['Rede local','Cabo RJ45','Switch',[[125,410,150,16],[325,340,150,16],[530,270,150,16]],[[190,380],[600,240]],{operator:0,switchX:245,x:465,y:305,w:75,label:'Ponte de rede'}],
 ['Energia elétrica','Fusível virtual','Fonte DC',[[120,365,160,16],[340,410,160,16],[560,270,160,16]],[[200,335],[640,240]],{operator:0,switchX:300,x:515,y:350,w:95,label:'Elevador elétrico'}],
 ['Diagnóstico','SSD','Testador de rede',[[130,410,150,16],[330,340,150,16],[530,410,150,16],[735,340,140,16]],[[400,310],[800,310]],{operator:1,switchX:305,x:285,y:370,w:80,label:'Plataforma de diagnóstico'}],
 ['Integração do laboratório','Computador','Roteador',[[125,390,150,16],[325,320,150,16],[525,250,150,16],[730,320,150,16]],[[195,360],[800,290]],{operator:0,switchX:300,x:470,y:285,w:85,label:'Ponte de integração'}]
];

function reset(q,i){Object.assign(q,{x:45+i*48,y:450,vy:0,ground:true,jumpHeld:false,collected:false,last:Date.now(),budget:.12,seq:q.seq||0});}
// Elevador auxiliar: posição autoritativa, transporte dos passageiros e retorno suave.
function movingLevel(a,now){const st=stages[a.stage];if(!st[5])return st;
 const e=a.elevator||(a.elevator={stage:a.stage,x:68,w:48,y:450,last:now});
 if(e.stage!==a.stage){Object.assign(e,{stage:a.stage,y:450,last:now});}
 const active=a.players.some(v=>liftActive(v,st)),old=e.y;
 const dt=clamp((now-e.last)/1000,0,.75),target=active?365:450;e.last=now;
 e.y=old+Math.sign(target-old)*Math.min(Math.abs(target-old),dt*85);
 for(const q of a.players)if(q.ground&&Math.abs(q.y-old)<.01&&q.x>e.x+2&&q.x<e.x+e.w-2){q.y=e.y;}
 return [...st,{x:e.x,w:e.w,y:e.y,active}];
}
function clear(r){rooms.delete(r);}
function handle({route,r,p,b,json,res}){
 const now=Date.now();if(p.role!=='Aluno'||r.makerOpen!==true||now-p.seen>=45000)return json(res,403,{error:'Sala Maker indisponível'});
 if(p.x<9.2||p.x>23.3||p.z<-14.3||p.z>-2)return json(res,403,{error:'Entre na Sala Maker primeiro'});
 let list=rooms.get(r);if(!list)rooms.set(r,list=[]);
 for(let i=list.length-1;i>=0;i--){const a=list[i];if(a.players.some(q=>now-q.last>25000||![...r.players.values()].some(v=>v.id===q.id&&v.role==='Aluno'&&now-v.seen<45000)))list.splice(i,1);}
 let a=list.find(a=>a.players.some(q=>q.id===p.id));
 if(route==='coop-leave'){if(a)list.splice(list.indexOf(a),1);return json(res,200,{ok:true});}
 if(route==='coop-join'&&!a){a=list.find(a=>a.players.length===1&&!a.started);if(!a){if(list.length>=64)return json(res,409,{error:'Limite de partidas atingido'});a={id:randomUUID(),stage:0,players:[],started:false,done:false,gate:false,startedAt:0,finishedAt:0,stageTimes:[]};list.push(a);}const q={id:p.id,name:p.name,role:a.players.length};reset(q,q.role);a.players.push(q);if(a.players.length===2){a.started=true;a.startedAt=now;a.stageStarted=now;a.players.forEach(reset);}}
 if(!a)return json(res,409,{error:'Dupla desconectada. Volte ao lobby.'});
 if(!['coop-join','coop-tick'].includes(route))return json(res,404,{error:'Rota inválida'});
 const q=a.players.find(q=>q.id===p.id),dt=clamp((now-q.last)/1000,0,.75);q.last=now;
 if(a.started&&!a.done){const st=movingLevel(a,now);const lift=a.players.some(v=>liftActive(v,st));
  if(Array.isArray(b.frames)){
   q.budget=Math.min(.75,(q.budget||0)+dt);
   if(b.stage===a.stage)for(const f of b.frames.slice(0,45)){
    if(!f||!Number.isSafeInteger(f.seq)||f.seq<=q.seq)continue;
    if(f.seq!==q.seq+1||q.budget+1e-8<1/60)break;
    step(q,st,a.gate,clamp(Number(f.dir)||0,-1,1),f.jump===true,1/60,lift);q.seq=f.seq;q.budget-=1/60;
    const [ix,iy]=st[4][q.role];if(Math.abs(q.x-ix)<30&&Math.abs(q.y-18-iy)<35)q.collected=true;
   }
  }else if(route==='coop-tick'){
   step(q,st,a.gate,Number(b.right===true)-Number(b.left===true),b.jump===true,dt,lift);
   const [ix,iy]=st[4][q.role];if(Math.abs(q.x-ix)<30&&Math.abs(q.y-18-iy)<35)q.collected=true;
  }
  if(a.players.every(onPad))a.gate=true;
  if(a.gate&&a.players.every(v=>v.collected&&v.x>875&&v.y>405)){
   a.stageTimes.push(Math.round((now-a.stageStarted)/1000));
   if(a.stage===4){a.done=true;a.finishedAt=now;}else{a.stage++;a.gate=false;a.stageStarted=now;a.players.forEach(reset);}
  }
 }

 return json(res,200,{id:a.id,self:p.id,stage:a.stage,started:a.started,done:a.done,gate:a.gate,elapsed:Math.round(((a.finishedAt||now)-(a.startedAt||now))/1000),stageTimes:a.stageTimes,level:movingLevel(a,now),lift:a.players.some(v=>liftActive(v,stages[a.stage])),players:a.players.map(({id,name,role,x,y,collected,vy,ground,jumpHeld,seq})=>({id,name,role,x,y,collected,vy,ground,jumpHeld,seq}))});
}
module.exports={handle,clear,stages};
