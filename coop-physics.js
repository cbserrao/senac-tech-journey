/* Física compartilhada: previsão local e validação no servidor. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.STJCoopPhysics=factory();})(typeof window==='object'?window:this,function(){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function liftActive(q,st){const m=st[5];return !!m&&q.role===m.operator&&q.ground&&q.y>=449&&Math.abs(q.x-m.switchX)<28;}
 function surfaces(st,lift){const m=st[5];return [...st[3],...(m&&lift?[[m.x,m.y,m.w,16]]:[]),...(st[6]?[[st[6].x,st[6].y,st[6].w,12]]:[]),[0,450,960]];}
 function step(q,st,gate,dir,jump,dt,lift=false){
  if(jump&&!q.jumpHeld&&q.ground){q.vy=-440;q.ground=false;}q.jumpHeld=jump;
  for(let t=dt;t>0.000001;){const d=Math.min(t,1/120);t-=d;const prev=q.y;const nx=clamp(q.x+dir*220*d,18,942);const section=st[7];const limit=section&&section.opened<3?section.sectors[section.opened].door-12:850;q.x=gate?nx:Math.min(nx,limit);q.vy+=980*d;q.y+=q.vy*d;q.ground=false;
   for(const [x,y,w] of surfaces(st,lift))if(q.vy>=0&&prev<=y&&q.y>=y&&q.x>x-10&&q.x<x+w+10){q.y=y;q.vy=0;q.ground=true;break;}
   if(section&&q.ground&&q.y>=449){const hazard=section.sectors.find(v=>q.x>v.hazard[0]&&q.x<v.hazard[1]);if(hazard){const checkpoint=Math.min(2,section.opened)*300;q.x=checkpoint+45+q.role*48;q.y=450;q.vy=0;q.ground=true;}}
   if(q.y>480){q.y=450;q.x=45+q.role*48;q.vy=0;q.ground=true;}
  }
 }
 const pads=[755,820];
 function onPad(q){return q.collected&&Math.abs(q.x-pads[q.role])<24&&q.y>440&&q.ground;}
 return {step,pads,onPad,clamp,liftActive,surfaces};
});
