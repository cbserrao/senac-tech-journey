'use strict';
// Estado recreativo, separado do progresso pedagógico. Uma arena por turma.
const arenas=new WeakMap();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=v=>Number.isFinite(v)?v:0;
const spawn=i=>({x:80+(i%4)*180,y:90+Math.floor(i%8/4)*360});
function get(r,now){let a=arenas.get(r);if(!a||now>=a.end+15000){a={end:now+180000,players:new Map(),beams:[]};arenas.set(r,a);}for(const [id,v] of a.players)if(now-v.last>10000||![...r.players.values()].some(p=>p.id===id&&p.role==='Aluno'&&now-p.seen<45000))a.players.delete(id);a.beams=a.beams.filter(b=>now-b.time<350);return a;}
async function handle({route,r,p,b,persist,code,json,res}){
 const now=Date.now();
 if(route==='maker-control'){
  if(p.role!=='Professor')return json(res,403,{error:'Somente o professor pode liberar a Sala Maker'});
  if(typeof b.open!=='boolean')return json(res,400,{error:'Estado inválido'});
  r.makerOpen=b.open;if(!b.open)arenas.delete(r);await persist(code);return json(res,200,{open:r.makerOpen});
 }
 if(route==='maker-status')return json(res,200,{open:r.makerOpen===true});
 if(p.role!=='Aluno'||r.makerOpen!==true||now-p.seen>=45000)return json(res,403,{error:'Sala Maker fechada ou acesso não autorizado'});
 if(route==='maker-leave'){arenas.get(r)?.players.delete(p.id);return json(res,200,{ok:true});}
 if(route!=='maker-play')return json(res,404,{error:'Rota Maker inválida'});
 // Entrada e movimento exigem presença no laboratório físico.
 if(p.x<9.7||p.x>22.3||p.z<24.7||p.z>33.3)return json(res,403,{error:'Entre na Sala Maker primeiro'});
 const a=get(r,now);let v=a.players.get(p.id);
 if(!v){if(a.players.size>=16)return json(res,409,{error:'Arena cheia (16 jogadores)'});v={id:p.id,name:p.name,...spawn(a.players.size),hp:3,score:0,last:now,shot:0,protect:now+1200};a.players.set(p.id,v);}
 const elapsed=clamp((now-v.last)/1000,0,.25);v.last=now;
 if(now<a.end){const dx=clamp(num(b.dx),-1,1),dy=clamp(num(b.dy),-1,1),n=Math.max(1,Math.hypot(dx,dy));v.x=clamp(v.x+dx/n*210*elapsed,24,776);v.y=clamp(v.y+dy/n*210*elapsed,24,476);
 if(b.fire===true&&now-v.shot>=500){v.shot=now;const angle=num(b.angle),ux=Math.cos(angle),uy=Math.sin(angle);let hit=null,dist=320;for(const q of a.players.values()){if(q===v||q.protect>now)continue;const x=q.x-v.x,y=q.y-v.y,t=x*ux+y*uy,side=Math.abs(x*uy-y*ux);if(t>0&&t<dist&&side<20){dist=t;hit=q;}}a.beams.push({x:v.x,y:v.y,ex:v.x+ux*dist,ey:v.y+uy*dist,time:now});if(hit&&--hit.hp<=0){v.score++;Object.assign(hit,spawn(Math.floor(Math.random()*8)),{hp:3,protect:now+1500});}}}
 return json(res,200,{self:p.id,remaining:Math.max(0,a.end-now),players:[...a.players.values()].map(({id,name,x,y,hp,score})=>({id,name,x,y,hp,score})),beams:a.beams});
}
module.exports={handle};
