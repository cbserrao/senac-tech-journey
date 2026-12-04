'use strict';
const {randomUUID}=require('node:crypto');
const rooms=new WeakMap();
const {step,onPad,clamp,liftActive}=require('./coop-physics');
// Três setores por missão. As portas só abrem após ambas as estações do setor.
const names=[['Montagem do PC','CPU','RAM','SSD','Fonte ATX','Placa-mãe','Cooler'],['Rede local','RJ45','Switch','Patch panel','Testador','Placa de rede','Roteador'],['Energia elétrica','Fusível','Fonte DC','Resistor','Multímetro','Chave','LED'],['Diagnóstico','SSD','Testador','RAM','Cabo de rede','Cooler','Fonte'],['Integração do laboratório','Computador','Roteador','Disjuntor virtual','Switch','Servidor','UPS']];
const stages=names.map((n,i)=>{
 const platforms=[],sectors=[];
 for(let j=0;j<3;j++){
  const base=j*300, h=395-((i+j)%3)*10;
  platforms.push([base+105,h,72,16],[base+190,h-65,88,16]);
  const swap=(i+j)%2;
  sectors.push({label:['Oficina','Conexões','Controle'][j],door:j<2?base+300:862,items:[{role:swap,x:base+142,y:h-30,name:n[1+j*2]},{role:1-swap,x:base+232,y:h-95,name:n[2+j*2]}],pads:[base+62,base+245],hazard:[base+175+(i%2)*6,base+205+(i%2)*6]});
 }
 // Último par de estações junto à saída, ainda dentro do terceiro setor.
 sectors[2].pads=[755,820];
 return [n[0],n[1],n[2],platforms,[[142,365],[232,300]],i?{operator:i%2,switchX:270,x:14,y:365,w:28,label:'Ponte auxiliar'}:null,null,{sectors,opened:0}];
});

function reset(q,i){Object.assign(q,{x:45+i*48,y:450,vy:0,ground:true,jumpHeld:false,collected:false,items:[],last:Date.now(),budget:.12,seq:q.seq||0});}
// Elevador auxiliar: posição autoritativa, transporte dos passageiros e retorno suave.
function movingLevel(a,now){const st=stages[a.stage];if(!st[5])return levelState(a,st);
 const e=a.elevator||(a.elevator={stage:a.stage,x:10,w:26,y:450,last:now});
 if(e.stage!==a.stage){Object.assign(e,{stage:a.stage,y:450,last:now});}
 const active=a.players.some(v=>liftActive(v,st)),old=e.y;
 const dt=clamp((now-e.last)/1000,0,.75),target=active?365:450;e.last=now;
 e.y=old+Math.sign(target-old)*Math.min(Math.abs(target-old),dt*85);
 for(const q of a.players)if(q.ground&&Math.abs(q.y-old)<.01&&q.x>e.x+2&&q.x<e.x+e.w-2){q.y=e.y;}
 return levelState(a,st,{x:e.x,w:e.w,y:e.y,active});
}
function levelState(a,st,e=null){const out=st.slice();out[6]=e;out[7]={...st[7],opened:a.opened||0};return out;}
function collect(q,st,a){const j=a.opened||0;if(j>=3)return;const item=st[7].sectors[j].items.find(v=>v.role===q.role);if(!q.items.includes(j)&&Math.abs(q.x-item.x)<26&&Math.abs(q.y-18-item.y)<30)q.items.push(j);q.collected=q.items.length===3;}
function clear(r){rooms.delete(r);}
function handle({route,r,p,b,json,res}){
 const now=Date.now();if(p.role!=='Aluno'||r.makerOpen!==true||now-p.seen>=45000)return json(res,403,{error:'Sala Maker indisponível'});
 if(p.x<19.15||p.x>32.85||p.z<-11.85||p.z>-2.1)return json(res,403,{error:'Entre na Sala Maker primeiro'});
 let list=rooms.get(r);if(!list)rooms.set(r,list=[]);
 for(let i=list.length-1;i>=0;i--){const a=list[i];if(a.players.some(q=>now-q.last>25000||![...r.players.values()].some(v=>v.id===q.id&&v.role==='Aluno'&&now-v.seen<45000)))list.splice(i,1);}
 let a=list.find(a=>a.players.some(q=>q.id===p.id));
 if(route==='coop-leave'){if(a)list.splice(list.indexOf(a),1);return json(res,200,{ok:true});}
 if(route==='coop-join'&&!a){a=list.find(a=>a.players.length===1&&!a.started);if(!a){if(list.length>=64)return json(res,409,{error:'Limite de partidas atingido'});a={id:randomUUID(),stage:0,players:[],started:false,done:false,gate:false,opened:0,startedAt:0,finishedAt:0,stageTimes:[]};list.push(a);}const q={id:p.id,name:p.name,role:a.players.length};reset(q,q.role);a.players.push(q);if(a.players.length===2){a.started=true;a.startedAt=now;a.stageStarted=now;a.players.forEach(reset);}}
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
    collect(q,st,a);
   }
  }else if(route==='coop-tick'){
   step(q,st,a.gate,Number(b.right===true)-Number(b.left===true),b.jump===true,dt,lift);
   collect(q,st,a);
  }
  const j=a.opened||0;if(j<3&&a.players.every(v=>v.items.includes(j)&&v.ground&&v.y>=449&&Math.abs(v.x-st[7].sectors[j].pads[v.role])<20)){a.opened=j+1;a.gate=a.opened===3;}
  if(a.gate&&a.players.every(v=>v.collected&&v.x>875&&v.y>405)){
   a.stageTimes.push(Math.round((now-a.stageStarted)/1000));
   if(a.stage===4){a.done=true;a.finishedAt=now;}else{a.stage++;a.gate=false;a.opened=0;a.stageStarted=now;a.players.forEach(reset);}
  }
 }

 return json(res,200,{id:a.id,self:p.id,stage:a.stage,started:a.started,done:a.done,gate:a.gate,elapsed:Math.round(((a.finishedAt||now)-(a.startedAt||now))/1000),stageTimes:a.stageTimes,level:movingLevel(a,now),lift:a.players.some(v=>liftActive(v,stages[a.stage])),players:a.players.map(({id,name,role,x,y,collected,items,vy,ground,jumpHeld,seq})=>({id,name,role,x,y,collected,items,vy,ground,jumpHeld,seq}))});
}
module.exports={handle,clear,stages};
