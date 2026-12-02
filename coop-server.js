'use strict';
const {randomUUID}=require('node:crypto');
const rooms=new WeakMap();
const stages=[
 ['Montagem do PC','CPU','Memória RAM',[[160,390,170,16],[400,320,180,16]],[[235,360],[490,290]]],
 ['Rede local','Cabo RJ45','Switch',[[125,410,150,16],[325,340,150,16],[530,270,150,16]],[[190,380],[600,240]]],
 ['Energia elétrica','Fusível virtual','Fonte DC',[[120,365,160,16],[340,410,160,16],[560,365,160,16]],[[200,335],[640,335]]],
 ['Diagnóstico','SSD','Testador de rede',[[130,410,150,16],[330,340,150,16],[530,410,150,16],[735,340,140,16]],[[400,310],[800,310]]],
 ['Integração do laboratório','Computador','Roteador',[[125,390,150,16],[325,320,150,16],[525,250,150,16],[730,320,150,16]],[[195,360],[800,290]]]
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function reset(q,i){Object.assign(q,{x:45+i*48,y:450,vy:0,ground:true,jumpHeld:false,collected:false,last:Date.now()});}
function clear(r){rooms.delete(r);}
function handle({route,r,p,b,json,res}){
 const now=Date.now();if(p.role!=='Aluno'||r.makerOpen!==true||now-p.seen>=45000)return json(res,403,{error:'Sala Maker indisponível'});
 if(p.x<9.2||p.x>23.3||p.z<-14.3||p.z>-2)return json(res,403,{error:'Entre na Sala Maker primeiro'});
 let list=rooms.get(r);if(!list)rooms.set(r,list=[]);
 for(let i=list.length-1;i>=0;i--){const a=list[i];if(a.players.some(q=>now-q.last>25000||![...r.players.values()].some(v=>v.id===q.id&&v.role==='Aluno'&&now-v.seen<45000)))list.splice(i,1);}
 let a=list.find(a=>a.players.some(q=>q.id===p.id));
 if(route==='coop-leave'){if(a)list.splice(list.indexOf(a),1);return json(res,200,{ok:true});}
 if(route==='coop-join'&&!a){a=list.find(a=>a.players.length===1&&!a.started);if(!a){if(list.length>=64)return json(res,409,{error:'Limite de partidas atingido'});a={id:randomUUID(),stage:0,players:[],started:false,done:false};list.push(a);}const q={id:p.id,name:p.name,role:a.players.length};reset(q,q.role);a.players.push(q);if(a.players.length===2){a.started=true;a.players.forEach(reset);}}
 if(!a)return json(res,409,{error:'Dupla desconectada. Volte ao lobby.'});
 if(!['coop-join','coop-tick'].includes(route))return json(res,404,{error:'Rota inválida'});
 const q=a.players.find(q=>q.id===p.id),dt=clamp((now-q.last)/1000,0,.2);q.last=now;
 if(a.started&&!a.done){const st=stages[a.stage];const dir=Number(b.right===true)-Number(b.left===true);if(b.jump===true&&!q.jumpHeld&&q.ground){q.vy=-440;q.ground=false;}q.jumpHeld=b.jump===true;
 for(let t=dt;t>0;){const d=Math.min(t,.016);t-=d;const prev=q.y;q.x=clamp(q.x+dir*220*d,18,942);q.vy+=980*d;q.y+=q.vy*d;q.ground=false;for(const [x,y,w] of [...st[3],[0,450,960]])if(q.vy>=0&&prev<=y&&q.y>=y&&q.x>x-10&&q.x<x+w+10){q.y=y;q.vy=0;q.ground=true;break;}if(q.y>480){q.y=450;q.x=45+q.role*48;q.vy=0;}}
 const [ix,iy]=st[4][q.role];if(Math.abs(q.x-ix)<30&&Math.abs(q.y-18-iy)<35)q.collected=true;
 if(a.players.every(v=>v.collected&&v.x>875&&v.y>405)){if(a.stage===4)a.done=true;else{a.stage++;a.players.forEach(reset);}}
 }
 return json(res,200,{id:a.id,self:p.id,stage:a.stage,started:a.started,done:a.done,level:stages[a.stage],players:a.players.map(({id,name,role,x,y,collected})=>({id,name,role,x,y,collected}))});
}
module.exports={handle,clear,stages};
