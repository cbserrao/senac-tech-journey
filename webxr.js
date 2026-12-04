/* WebXR experimental: exploração do campus, sem alterar os simuladores HTML. */
(function(g){'use strict';
const speeds=Object.freeze({comfort:2.2,normal:3.8,fast:5.0});
const menuButtons=Object.freeze([
  {id:'speed',label:'Velocidade',hint:'Alterar entre Conforto, Ágil e Rápida',y0:.22,y1:.40,color:'#4ea6ff'},
  {id:'interact',label:'Abrir atividade / interação',hint:'Sair do VR e abrir a interação atual (2D)',y0:.44,y1:.62,color:'#f7941d'},
  {id:'close',label:'Fechar menu',hint:'Voltar para a exploração em VR',y0:.66,y1:.84,color:'#44c28a'}
]);
function speedFor(profile){return speeds[profile]||speeds.normal;}
function speedLabel(profile){return ({comfort:'Conforto',normal:'Ágil',fast:'Rápida'})[profile]||'Ágil';}
function moveStep(p,x,z,speed,dt,blocked){const d=Math.min(.12,Math.max(0,dt))*speed;const n=Math.max(1,Math.ceil(d/.16));let walked=0;for(let i=0;i<n;i++){const ox=p.x,oz=p.z,nx=ox+x*d/n,nz=oz+z*d/n;if(!blocked(nx,oz))p.x=nx;if(!blocked(p.x,nz))p.z=nz;walked+=Math.hypot(p.x-ox,p.z-oz);}return walked;}
function axes(gamepad){const a=gamepad?.axes||[];const dead=v=>Math.abs(v||0)>.18?v:0;return {x:dead(a.length>=4?a[2]:a[0]),z:dead(a.length>=4?a[3]:a[1])};}
function clearPath(from,to,blocked,max=7){const d=Math.hypot(to.x-from.x,to.z-from.z);if(!Number.isFinite(d)||d<.2||d>max)return false;const n=Math.ceil(d/.15);for(let i=1;i<=n;i++){const t=i/n;if(blocked(from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t))return false;}return true;}
function groundHit(origin,direction){if(direction.y>=-.08)return null;const t=-origin.y/direction.y;if(t<=0||t>12)return null;return {x:origin.x+direction.x*t,z:origin.z+direction.z*t};}
function forwardTarget(origin,direction,dist=4){const len=Math.hypot(direction.x,direction.z);if(len<.001)return null;return {x:origin.x+direction.x/len*dist,z:origin.z+direction.z/len*dist};}
function menuAction(uv){if(!uv||uv.x<.08||uv.x>.92)return null;const y=1-uv.y;for(const b of menuButtons)if(y>=b.y0&&y<=b.y1)return b.id;return null;}
function stepMenu(current,delta){const i=menuButtons.findIndex(b=>b.id===current);return menuButtons[((i<0?0:i)+delta+menuButtons.length)%menuButtons.length].id;}
function create({T,renderer,scene,root,ready,position,notice,resize,onInteract,blocked,avatar,mission}){
 const rig=new T.Group(), camera=new T.PerspectiveCamera(65,1,.05,190);rig.add(camera);scene.add(rig);
 const button=document.createElement('button');button.textContent='VR · verificar';button.style.cssText='position:absolute;left:50%;top:100px;transform:translateX(-50%);z-index:9;padding:10px;background:#102849;color:white;border:1px solid #f7941d;border-radius:8px;font:bold 13px Arial;display:none';root.append(button);
 let profile='normal';try{const v=localStorage.getItem('stj-vr-speed');if(Object.hasOwn(speeds,v))profile=v;}catch{}
 let supported=false,session=null,pending=false,turnLatch=false,oldShadow=true,ending=false;
 const forward=new T.Vector3(), right=new T.Vector3(), origin=new T.Vector3(), direction=new T.Vector3();
 const q=new T.Quaternion();
 let aiming=false,target=null,rightSource=null,hover=null,menuOpen=false,menuLatch=false,navLatch=false,confirmLatch=false,missionCache='',panelPending=false,requireNeutral=false,lastLaser=null;
 const raycaster=new T.Raycaster();
 const marker=new T.Mesh(new T.RingGeometry(.22,.36,32),new T.MeshBasicMaterial({color:0x38ddaa,side:T.DoubleSide,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
 const aimLine=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0x38ddaa}));aimLine.frustumCulled=false;aimLine.visible=false;scene.add(aimLine);
 const grips=[];
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768;const ctx=canvas.getContext('2d');
 const tex=new T.CanvasTexture(canvas);
 const wrist=new T.Mesh(new T.PlaneGeometry(.88,.66),new T.MeshBasicMaterial({map:tex,side:T.FrontSide,transparent:false,depthTest:false,depthWrite:false,toneMapped:false}));
 wrist.visible=false;wrist.renderOrder=1000;rig.add(wrist);
 function drawButton(b){const x=82,w=860,y=b.y0*768,h=(b.y1-b.y0)*768;const active=hover===b.id;ctx.fillStyle=active?'#ffe09a':'#183d67';ctx.fillRect(x,y,w,h);ctx.strokeStyle=active?'#f7941d':'#6fa4d3';ctx.lineWidth=active?8:4;ctx.strokeRect(x,y,w,h);ctx.fillStyle=b.color;ctx.fillRect(x+18,y+18,18,h-36);ctx.fillStyle=active?'#102849':'#ffffff';ctx.font='bold 34px Arial';ctx.fillText(b.id==='speed'?`${b.label}: ${speedLabel(profile)}`:b.label,x+54,y+46);ctx.fillStyle=active?'#24425c':'#bdd6ee';ctx.font='22px Arial';ctx.fillText(b.hint,x+54,y+78);if(active){ctx.fillStyle='#f7941d';ctx.beginPath();ctx.moveTo(x+w-42,y+h/2);ctx.lineTo(x+w-22,y+h/2-12);ctx.lineTo(x+w-22,y+h/2+12);ctx.closePath();ctx.fill();}}
 function wrapText(text,x,y,maxWidth,lineHeight,maxLines){let line='',lines=0;for(const word of String(text||'').split(' ')){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){ctx.fillText(line,x,y);line=word;y+=lineHeight;lines++;if(lines>=maxLines)return;}else line=test;}if(line&&lines<maxLines)ctx.fillText(line,x,y);} 
 function drawPanel(){ctx.clearRect(0,0,1024,768);ctx.fillStyle='#102849';ctx.fillRect(0,0,1024,768);ctx.strokeStyle='#f7941d';ctx.lineWidth=8;ctx.strokeRect(6,6,1012,756);ctx.fillStyle='#ffffff';ctx.font='bold 42px Arial';ctx.fillText('SENAC • VR',34,58);ctx.font='24px Arial';ctx.fillStyle='#c6def5';
 if(!menuOpen){ctx.fillText('X ou gatilho: abrir menu • use o laser para selecionar',34,98);ctx.fillStyle='#173759';ctx.fillRect(48,138,928,524);ctx.strokeStyle='#48739d';ctx.lineWidth=4;ctx.strokeRect(48,138,928,524);ctx.fillStyle='#ffffff';ctx.font='bold 34px Arial';ctx.fillText('Exploração em VR',76,186);ctx.font='26px Arial';['Analógico esquerdo: caminhar','Analógico direito lateral: girar 30°','Analógico direito para frente: teletransporte','Gatilho: interagir / abrir seleção'].forEach((v,i)=>ctx.fillText('• '+v,82,250+i*72));ctx.fillStyle='#9ed0f7';ctx.font='bold 28px Arial';ctx.fillText(`Velocidade atual: ${speedLabel(profile)} (${speedFor(profile).toFixed(1)} u/s)`,82,572);ctx.fillStyle='#bdd6ee';ctx.font='22px Arial';ctx.fillText('Abra o menu para opções rápidas com o laser.',82,614);} else {ctx.fillText('Analógico: escolher • Gatilho ou A: confirmar • X/B: fechar',34,98);for(const b of menuButtons)drawButton(b);ctx.fillStyle='#b9d9f4';ctx.font='23px Arial';wrapText(missionCache||'Objetivo atual: explore o campus.',34,708,948,26,2);if(hover){ctx.fillStyle='#f7c76b';ctx.font='22px Arial';ctx.fillText('Opção selecionada: aperte o gatilho ou A.',34,676);}else{ctx.fillStyle='#87b5da';ctx.font='22px Arial';ctx.fillText('Use o analógico para escolher uma opção.',34,676);}}}
 function redraw(){drawPanel();tex.needsUpdate=true;}
 redraw();
 function clearAim(){aiming=false;target=null;marker.visible=false;aimLine.visible=false;}
 function toggleMenu(value){menuOpen=value;hover=value?'speed':null;wrist.visible=false;panelPending=value;navLatch=true;confirmLatch=true;requireNeutral=true;lastLaser=null;clearAim();redraw();}
 function positionPanel(frame){if(!panelPending)return;const pose=frame?.getViewerPose(renderer.xr.getReferenceSpace());if(!pose)return;const o=pose.transform.orientation,p=pose.transform.position;const heading=new T.Vector3(0,0,-1).applyQuaternion(new T.Quaternion(o.x,o.y,o.z,o.w));heading.y=0;if(heading.lengthSq()<.001)heading.set(0,0,-1);heading.normalize();wrist.position.set(p.x+heading.x*1.35,p.y-.08,p.z+heading.z*1.35);wrist.rotation.set(0,Math.atan2(-heading.x,-heading.z),0);wrist.updateWorldMatrix(true,false);panelPending=false;wrist.visible=true;}
 function hitMenu(controller){if(!menuOpen||panelPending||!controller)return null;wrist.updateWorldMatrix(true,false);controller.updateWorldMatrix(true,false);controller.getWorldPosition(origin);controller.getWorldQuaternion(q);direction.set(0,0,-1).applyQuaternion(q);raycaster.set(origin,direction);const hit=raycaster.intersectObject(wrist,false)[0];return menuAction(hit?.uv);}
 function applyAction(action){if(action==='speed'){profile=({comfort:'normal',normal:'fast',fast:'comfort'})[profile];try{localStorage.setItem('stj-vr-speed',profile);}catch{}redraw();return;}if(action==='close'){toggleMenu(false);return;}if(action==='interact'){toggleMenu(false);exit().then(()=>onInteract()).catch(e=>notice('VR: '+e.message));}}
 function selectMenu(controller){if(!session||ending||aiming)return;if(!menuOpen){toggleMenu(true);return;}const action=hover;if(action)applyAction(action);}
 renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(.65);
 const controllers=[0,1].map(i=>{const c=renderer.xr.getController(i);const ray=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-2)]),new T.LineBasicMaterial({color:0x6ae7ff}));c.add(ray);c.userData.ray=ray;rig.add(c);c.visible=false;
 const grip=renderer.xr.getControllerGrip(i);rig.add(grip);grip.visible=false;const hand=new T.Group();grip.add(hand);
 const skin=new T.MeshStandardMaterial({color:0xc9956e,roughness:.85});const sleeve=new T.MeshStandardMaterial({color:0xf7941d,roughness:.9});
 const cube=(w,h,d,x,y,z,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);hand.add(m);};
 cube(.085,.075,.115,0,0,-.035,skin);cube(.028,.05,.065,.05,0,-.025,skin);cube(.09,.08,.12,0,0,.08,sleeve);grips.push({grip,skin,sleeve,ray});
 c.addEventListener('connected',e=>{grip.visible=true;if(e.data.handedness==='right')rightSource=c;});
 c.addEventListener('disconnected',()=>{grip.visible=false;if(rightSource===c){rightSource=null;clearAim();}});
 c.addEventListener('select',()=>selectMenu(c));
 return c;});
 async function exit(){if(session&&!ending){ending=true;try{await session.end();}finally{ending=false;}}}
 function reset(){requireNeutral=false;session=null;ending=false;turnLatch=false;menuLatch=false;toggleMenu(false);requireNeutral=false;rightSource=null;grips.forEach(v=>v.grip.visible=false);controllers.forEach(c=>c.visible=false);renderer.shadowMap.enabled=oldShadow;setTimeout(resize,0);notice('Modo convencional restaurado.');}
 async function start(){if(!ready()||pending||session)return;pending=true;let s;try{s=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});session=s;oldShadow=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;rig.rotation.y=0;camera.position.set(0,0,0);camera.quaternion.identity();place();s.addEventListener('end',reset,{once:true});await renderer.xr.setSession(s);controllers.forEach(c=>c.visible=true);}catch(e){if(s)try{await s.end();}catch{}notice('Não foi possível iniciar VR: '+e.message);}finally{pending=false;}}
 button.onclick=()=>{if(!supported){notice('VR requer navegador WebXR e HTTPS. Abra diretamente no Meta Quest.');return;}start();};
 if(g.isSecureContext&&navigator.xr){navigator.xr.isSessionSupported('immersive-vr').then(v=>{supported=v;button.textContent=v?'🥽 Entrar em VR':'VR indisponível';}).catch(()=>{button.textContent='VR indisponível';});}else button.textContent='VR indisponível';
 function place(){const p=position();rig.position.set(p.x,0,p.z);} 
 function cameraBasis(frame){const pose=frame?.getViewerPose(renderer.xr.getReferenceSpace());if(pose){const o=pose.transform.orientation;q.set(o.x,o.y,o.z,o.w);q.premultiply(rig.quaternion);}else{q.copy(camera.quaternion).premultiply(rig.quaternion);}forward.set(0,0,-1).applyQuaternion(q);forward.y=0;if(forward.lengthSq()<.001)forward.set(-Math.sin(rig.rotation.y),0,-Math.cos(rig.rotation.y));forward.normalize();right.set(-forward.z,0,forward.x);}
 function input(frame){let moveX=0,moveZ=0,turn=0,tele=0,menuPressed=false,confirmPressed=false;for(const source of session?.inputSources||[]){const a=axes(source.gamepad);if(source.handedness==='left'||source.handedness==='none'){moveX=a.x;moveZ=a.z;menuPressed=menuPressed||!!source.gamepad?.buttons?.[4]?.pressed;}else if(source.handedness==='right'){turn=a.x;tele=a.z;confirmPressed=!!source.gamepad?.buttons?.[4]?.pressed;menuPressed=menuPressed||!!source.gamepad?.buttons?.[5]?.pressed;}}
 if(menuPressed&&!menuLatch)toggleMenu(!menuOpen);menuLatch=menuPressed;
 if(menuOpen){positionPanel(frame);const vertical=Math.abs(moveZ)>Math.abs(tele)?moveZ:tele;const h=hitMenu(rightSource);if(h&&h!==lastLaser){hover=h;redraw();}lastLaser=h;if(Math.abs(vertical)<.25)navLatch=false;if(Math.abs(vertical)>.55&&!navLatch){hover=stepMenu(hover,Math.sign(vertical));navLatch=true;redraw();}if(confirmPressed&&!confirmLatch)applyAction(hover);confirmLatch=confirmPressed;if(rightSource?.userData?.ray)rightSource.userData.ray.material.color.setHex(h?0x7cff89:0x6ae7ff);return {x:0,z:0};}
 if(requireNeutral){if(Math.max(Math.abs(moveX),Math.abs(moveZ),Math.abs(turn),Math.abs(tele))>.25)return {x:0,z:0};requireNeutral=false;}
 if(rightSource?.userData?.ray)rightSource.userData.ray.material.color.setHex(0x6ae7ff);
 cameraBasis(frame);
 if(tele<-.45&&rightSource){aiming=true;rightSource.updateWorldMatrix(true,false);rightSource.getWorldPosition(origin);rightSource.getWorldQuaternion(q);direction.set(0,0,-1).applyQuaternion(q);const hit=groundHit(origin,direction)||forwardTarget(origin,direction,4.5)||forwardTarget(origin,forward,4.5);target=hit&&clearPath(position(),hit,blocked)?hit:null;marker.visible=!!hit;aimLine.visible=!!hit;if(hit){const color=target?0x38ddaa:0xff534d;marker.position.set(hit.x,.045,hit.z);marker.material.color.setHex(color);aimLine.material.color.setHex(color);const a=aimLine.geometry.attributes.position;a.setXYZ(0,origin.x,origin.y,origin.z);a.setXYZ(1,hit.x,.045,hit.z);a.needsUpdate=true;}return {x:0,z:0};}
 if(aiming){if(tele>-.18){if(target&&clearPath(position(),target,blocked)){const p=position();p.x=target.x;p.z=target.z;place();}clearAim();}return {x:0,z:0};}
 if(Math.abs(turn)>.65&&!turnLatch){rig.rotation.y-=Math.sign(turn)*Math.PI/6;turnLatch=true;cameraBasis(frame);}if(Math.abs(turn)<.25)turnLatch=false;
 const forwardScale=-moveZ;return {x:right.x*moveX + forward.x*forwardScale, z:right.z*moveX + forward.z*forwardScale};}
 return {camera,place,input,exit,get speed(){return speedFor(profile);},get profile(){return profile;},setProfile(v){if(!Object.hasOwn(speeds,v))return;profile=v;try{localStorage.setItem('stj-vr-speed',v);}catch{}redraw();},get active(){return !!session&&renderer.xr.isPresenting;},update(){if(session){const m=mission?.()||'';if(m!==missionCache){missionCache=m;redraw();}const a=avatar?.();if(a)grips.forEach(v=>{v.skin.color.setHex(a.skin);v.sleeve.color.setHex(a.shirt);});}button.style.display=ready()&&!session?'block':'none';if(session&&!ready())exit().catch(()=>{});}};
}
g.STJXR={create,axes,moveStep};if(typeof module!=='undefined')module.exports={axes,clearPath,groundHit,forwardTarget,speedFor,moveStep,menuAction,stepMenu};
})(typeof window!=='undefined'?window:globalThis);
