'use strict';
// Arena recreativa 3D, estado autoritativo por turma.
const arenas=new WeakMap(), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), num=v=>Number.isFinite(v)?v:0;
const mapWidth=60,mapDepth=56;
// Planta original inspirada na referência: pátios A/B, centro e rotas laterais.
const rooms=[[-28,-26,-12,-12],[-28,-28,-22,-24],[-16,-22,-4,-14],[-6,-24,7,-11],[5,-24,15,-17],[14,-26,27,-12],[23,-28,29,10],[-26,-14,-20,-4],[-24,-8,-8,-2],[-12,-14,-4,0],[-7,-14,5,13],[3,-12,16,-6],[13,-13,23,-7],[15,-9,29,1],[17,-1,29,12],[12,8,24,20],[4,13,17,25],[-6,9,6,25],[-13,19,12,28],[-28,7,-16,26],[-28,22,-10,28],[-24,-4,-18,10],[-18,2,-10,8],[-13,1,-5,8]];
const open=(x,z)=>rooms.some(([l,t,r,b])=>x>=l&&x<r&&z>=t&&z<b);
const blocks=[];
// Os sólidos fora dos corredores são agrupados por faixa, evitando centenas de meshes.
for(let z=-28;z<28;z+=2){let start=null;for(let x=-30;x<=30;x+=2){const solid=x<30&&!open(x+1,z+1);if(solid&&start===null)start=x;if(!solid&&start!==null){blocks.push([(start+x)/2,z+1,x-start,5.2,2]);start=null;}}}
const architectureCount=blocks.length;
const props=[[-24,-21,2,1.8,2],[-15,-17,2,2.2,2],[19,-20,2.4,2.2,2],[26,-15,1.6,1.5,2],[-1,-20,2,2,2],[0,4,2,1.6,2],[-23,16,2.2,1.6,2],[-17,24,1.6,1.8,2],[20,5,2,1.8,2],[9,20,2,1.8,2],[-2,24,2,1.7,2]];blocks.push(...props);
const spawnPoints=[[-24,-24],[-19,-19],[-2,-16],[21,-23],[-23,11],[-24,24],[3,25],[13,19]];
const blocked=(x,z)=>Math.abs(x)>29.5||Math.abs(z)>27.5||blocks.some(([a,b,w,h,d])=>Math.abs(x-a)<w/2+.38&&Math.abs(z-b)<d/2+.38);
function spawn(a){return spawnPoints.filter(([x,z])=>!blocked(x,z)).map(([x,z])=>({x,z})).sort((u,v)=>distance(v)-distance(u))[0];function distance(s){return Math.min(999,...[...a.players.values()].map(p=>Math.hypot(p.x-s.x,p.z-s.z)));}}
function get(r,now){let a=arenas.get(r);if(!a||now>=a.end+15000){a={end:now+300000,players:new Map(),beams:[]};arenas.set(r,a);}for(const [id,v] of a.players)if(now-v.last>10000||![...r.players.values()].some(p=>p.id===id&&p.role==='Aluno'&&now-p.seen<45000))a.players.delete(id);a.beams=a.beams.filter(b=>now-b.time<400);return a;}
function wallDistance(x,z,ux,uz){for(let t=.08;t<45;t+=.08){if(blocked(x+ux*t,z+uz*t))return t;}return 45;}
// Volumes de colisão dos robôs virtuais, no mesmo sistema de coordenadas da cena.
function rayBox(o,d,center,half){let near=0,far=45;for(let i=0;i<3;i++){const lo=center[i]-half[i],hi=center[i]+half[i];if(Math.abs(d[i])<1e-8){if(o[i]<lo||o[i]>hi)return Infinity;continue;}let a=(lo-o[i])/d[i],b=(hi-o[i])/d[i];if(a>b)[a,b]=[b,a];near=Math.max(near,a);far=Math.min(far,b);if(near>far)return Infinity;}return near;}
function trace(o,d,targets,now,team){let dist=45,hit=null,zone=null;for(const [x,z,w,h,dep] of blocks)dist=Math.min(dist,rayBox(o,d,[x,h/2,z],[w/2,h/2,dep/2]));for(const [x,z,w,h,dep] of [[-30.5,0,1,5,58],[30.5,0,1,5,58],[0,-28.5,62,5,1],[0,28.5,62,5,1],[0,0,60,.3,56]])dist=Math.min(dist,rayBox(o,d,[x,dep===56?-.15:h/2,z],[w/2,h/2,dep/2]));for(const q of targets){if(q.respawn||q.protect>now||q.team===team)continue;const j=q.jump&&now-q.jump<1000?Math.sin(Math.PI*(now-q.jump)/1000)*.6:0;const ang=-(q.yaw||0),c=Math.cos(ang),sn=Math.sin(ang);const x=o[0]-q.x,z=o[2]-q.z;const ro=[c*x-sn*z,o[1]-j,sn*x+c*z],rd=[c*d[0]-sn*d[2],d[1],sn*d[0]+c*d[2]];for(const [part,center,half] of [['head',[0,1.72,0],[.31,.25,.275]],['body',[0,1.08,0],[.35,.34,.21]],...[-1,1].flatMap(k=>[['limb',[k*.47,1.02,0],[.11,.315,.125]],['limb',[k*.22,.37,0],[.11,.32,.125]],['limb',[k*.22,.09,-.08],[.14,.075,.21]]])]){const t=rayBox(ro,rd,center,half);if(t<dist){dist=t;hit=q;zone=part;}}}return {dist,hit,zone};}
const damageFor=zone=>zone==='head'?100:zone==='body'?34:20;
async function handle({route,r,p,b,persist,code,json,res}){
 const now=Date.now();
 if(route==='maker-control'){if(p.role!=='Professor')return json(res,403,{error:'Somente o professor pode liberar a Sala Maker'});if(typeof b.open!=='boolean')return json(res,400,{error:'Estado inválido'});r.makerOpen=b.open;if(!b.open){arenas.delete(r);require('./coop-server').clear(r);}await persist(code);return json(res,200,{open:r.makerOpen});}
 if(route==='maker-status')return json(res,200,{open:r.makerOpen===true});
 if(route==='maker-score'&&p.role==='Professor'){const a=arenas.get(r);return json(res,200,{remaining:a?Math.max(0,a.end-now):0,players:a?[...a.players.values()].map(({name,score,team})=>({name,score,team})):[]});}
 if(p.role!=='Aluno'||r.makerOpen!==true||now-p.seen>=45000)return json(res,403,{error:'Sala Maker fechada ou acesso não autorizado'});
 if(route==='maker-leave'){arenas.get(r)?.players.delete(p.id);return json(res,200,{ok:true});}
 if(route!=='maker-play'&&route!=='maker-lobby')return json(res,404,{error:'Rota Maker inválida'});
 if(p.x<19.15||p.x>32.85||p.z<-11.85||p.z>-2.1)return json(res,403,{error:'Entre na Sala Maker primeiro'});
 const a=get(r,now);let v=a.players.get(p.id);const counts={police:0,terror:0};for(const q of a.players.values())counts[q.team]++;if(route==='maker-lobby')return json(res,200,{name:p.name,team:v?.team||null,counts,remaining:Math.max(0,a.end-now)});
 if(!v){if(!['police','terror'].includes(b.team))return json(res,400,{error:'Escolha uma equipe'});if(counts[b.team]>counts[b.team==='police'?'terror':'police'])return json(res,409,{error:'Equipe com mais jogadores. Escolha a outra equipe.'});if(a.players.size>=16)return json(res,409,{error:'Arena cheia (16 jogadores)'});if(!a.players.size)a.end=now+300000;v={id:p.id,name:p.name,team:b.team,...spawn(a),hp:100,score:0,last:now,shot:0,protect:now+1500,yaw:0,ammo:24,reload:0,respawn:0,jump:0};a.players.set(p.id,v);}
 const elapsed=clamp((now-v.last)/1000,0,.35);v.last=now;v.yaw=num(b.yaw)%(Math.PI*2);
 if(now<a.end){if(v.respawn&&now>=v.respawn){Object.assign(v,spawn(a),{hp:100,ammo:24,respawn:0,protect:now+1500});}
 if(!v.respawn){if(v.reload&&now>=v.reload){v.ammo=24;v.reload=0;}if(b.reload===true&&v.ammo<24&&!v.reload)v.reload=now+1300;
 const dx=clamp(num(b.dx),-1,1),dz=clamp(num(b.dz),-1,1),n=Math.max(1,Math.hypot(dx,dz)),speed=b.run===true?6:4;const sx=dx/n*speed*elapsed,sz=dz/n*speed*elapsed;
 const steps=Math.max(1,Math.ceil(Math.hypot(sx,sz)/.12));for(let i=0;i<steps;i++){if(!blocked(v.x+sx/steps,v.z))v.x+=sx/steps;if(!blocked(v.x,v.z+sz/steps))v.z+=sz/steps;}
 if(b.jump===true&&now-v.jump>1000)v.jump=now;
 if(b.fire===true&&!v.reload&&v.ammo>0&&now-v.shot>=320){v.shot=now;v.ammo--;const pitch=clamp(num(b.pitch),-.65,.65),j=v.jump&&now-v.jump<1000?Math.sin(Math.PI*(now-v.jump)/1000)*.6:0,o=[v.x,1.65+j,v.z],d=[Math.sin(v.yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(v.yaw)*Math.cos(pitch)];const {dist,hit,zone}=trace(o,d,[...a.players.values()].filter(q=>q!==v),now,v.team);a.beams.push({x:o[0],y:o[1],z:o[2],ex:o[0]+d[0]*dist,ey:o[1]+d[1]*dist,ez:o[2]+d[2]*dist,time:now,hit:hit?.id||null,zone,shooter:v.id});if(hit){hit.hp=Math.max(0,hit.hp-damageFor(zone));if(!hit.hp){v.score++;hit.respawn=now+5000;}}}
 }}
 return json(res,200,{self:p.id,remaining:Math.max(0,a.end-now),blocks,architectureCount,players:[...a.players.values()].map(({id,name,team,x,z,hp,score,yaw,ammo,reload,respawn,jump})=>({id,name,team,x,z,hp,score,yaw,ammo,reload:Math.max(0,reload-now),respawn:Math.max(0,respawn-now),jump:Math.max(0,1000-(now-jump))})),beams:a.beams});
}
module.exports={handle,blocked,wallDistance,blocks,trace,damageFor,spawnPoints};
