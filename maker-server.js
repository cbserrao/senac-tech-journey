'use strict';
// Arena recreativa 3D, estado autoritativo por turma.
const arenas=new WeakMap(), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), num=v=>Number.isFinite(v)?v:0;
const blocks=[[-8,-5,4,3,3],[8,5,4,3,3],[-8,7,3,3,4],[8,-7,3,3,4],[0,0,5,3,2],[-15,0,2,3,6],[15,0,2,3,6],[-3,-11,5,2,2],[3,11,5,2,2]];
const spawnPoints=[[-17,-12],[17,12],[-17,12],[17,-12],[0,-14],[0,14],[-18,4],[18,-4]];
const blocked=(x,z)=>Math.abs(x)>19.5||Math.abs(z)>15.5||blocks.some(([a,b,w,h,d])=>Math.abs(x-a)<w/2+.38&&Math.abs(z-b)<d/2+.38);
function spawn(a){return spawnPoints.map(([x,z])=>({x,z})).sort((u,v)=>distance(v)-distance(u))[0];function distance(s){return Math.min(999,...[...a.players.values()].map(p=>Math.hypot(p.x-s.x,p.z-s.z)));}}
function get(r,now){let a=arenas.get(r);if(!a||now>=a.end+15000){a={end:now+300000,players:new Map(),beams:[]};arenas.set(r,a);}for(const [id,v] of a.players)if(now-v.last>10000||![...r.players.values()].some(p=>p.id===id&&p.role==='Aluno'&&now-p.seen<45000))a.players.delete(id);a.beams=a.beams.filter(b=>now-b.time<400);return a;}
function wallDistance(x,z,ux,uz){for(let t=.08;t<45;t+=.08){if(blocked(x+ux*t,z+uz*t))return t;}return 45;}
async function handle({route,r,p,b,persist,code,json,res}){
 const now=Date.now();
 if(route==='maker-control'){if(p.role!=='Professor')return json(res,403,{error:'Somente o professor pode liberar a Sala Maker'});if(typeof b.open!=='boolean')return json(res,400,{error:'Estado inválido'});r.makerOpen=b.open;if(!b.open)arenas.delete(r);await persist(code);return json(res,200,{open:r.makerOpen});}
 if(route==='maker-status')return json(res,200,{open:r.makerOpen===true});
 if(route==='maker-score'&&p.role==='Professor'){const a=arenas.get(r);return json(res,200,{remaining:a?Math.max(0,a.end-now):0,players:a?[...a.players.values()].map(({name,score})=>({name,score})):[]});}
 if(p.role!=='Aluno'||r.makerOpen!==true||now-p.seen>=45000)return json(res,403,{error:'Sala Maker fechada ou acesso não autorizado'});
 if(route==='maker-leave'){arenas.get(r)?.players.delete(p.id);return json(res,200,{ok:true});}
 if(route!=='maker-play')return json(res,404,{error:'Rota Maker inválida'});
 if(p.x<9.2||p.x>23.3||p.z<-14.3||p.z>-2)return json(res,403,{error:'Entre na Sala Maker primeiro'});
 const a=get(r,now);let v=a.players.get(p.id);
 if(!v){if(a.players.size>=16)return json(res,409,{error:'Arena cheia (16 jogadores)'});v={id:p.id,name:p.name,...spawn(a),hp:100,score:0,last:now,shot:0,protect:now+1500,yaw:0,ammo:24,reload:0,respawn:0,jump:0};a.players.set(p.id,v);}
 const elapsed=clamp((now-v.last)/1000,0,.35);v.last=now;v.yaw=num(b.yaw)%(Math.PI*2);
 if(now<a.end){if(v.respawn&&now>=v.respawn){Object.assign(v,spawn(a),{hp:100,ammo:24,respawn:0,protect:now+1500});}
 if(!v.respawn){if(v.reload&&now>=v.reload){v.ammo=24;v.reload=0;}if(b.reload===true&&v.ammo<24&&!v.reload)v.reload=now+1300;
 const dx=clamp(num(b.dx),-1,1),dz=clamp(num(b.dz),-1,1),n=Math.max(1,Math.hypot(dx,dz)),speed=b.run===true?6:4;const sx=dx/n*speed*elapsed,sz=dz/n*speed*elapsed;
 const steps=Math.max(1,Math.ceil(Math.hypot(sx,sz)/.12));for(let i=0;i<steps;i++){if(!blocked(v.x+sx/steps,v.z))v.x+=sx/steps;if(!blocked(v.x,v.z+sz/steps))v.z+=sz/steps;}
 if(b.jump===true&&now-v.jump>1000)v.jump=now;
 if(b.fire===true&&!v.reload&&v.ammo>0&&now-v.shot>=320){v.shot=now;v.ammo--;const ux=Math.sin(v.yaw),uz=-Math.cos(v.yaw);let dist=wallDistance(v.x,v.z,ux,uz),hit=null;for(const q of a.players.values()){if(q===v||q.respawn||q.protect>now)continue;const x=q.x-v.x,z=q.z-v.z,t=x*ux+z*uz,side=Math.abs(x*uz-z*ux);if(t>0&&t<dist&&side<.55){dist=t;hit=q;}}a.beams.push({x:v.x,z:v.z,ex:v.x+ux*dist,ez:v.z+uz*dist,time:now});if(hit){hit.hp=Math.max(0,hit.hp-25);if(!hit.hp){v.score++;hit.respawn=now+5000;}}}
 }}
 return json(res,200,{self:p.id,remaining:Math.max(0,a.end-now),blocks,players:[...a.players.values()].map(({id,name,x,z,hp,score,yaw,ammo,reload,respawn,jump})=>({id,name,x,z,hp,score,yaw,ammo,reload:Math.max(0,reload-now),respawn:Math.max(0,respawn-now),jump:Math.max(0,1000-(now-jump))})),beams:a.beams});
}
module.exports={handle,blocked,wallDistance,blocks};
