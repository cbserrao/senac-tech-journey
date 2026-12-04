/* WebXR experimental: exploração do campus, sem alterar os simuladores HTML. */
(function(g){'use strict';
function axes(gamepad){const a=gamepad?.axes||[];const dead=v=>Math.abs(v||0)>.18?v:0;return {x:dead(a.length>=4?a[2]:a[0]),z:dead(a.length>=4?a[3]:a[1])};}
// Reject teleport routes crossing walls, closed doors or restricted zones.
function clearPath(from,to,blocked,max=7){const d=Math.hypot(to.x-from.x,to.z-from.z);if(!Number.isFinite(d)||d<.2||d>max)return false;const n=Math.ceil(d/.15);for(let i=1;i<=n;i++){const t=i/n;if(blocked(from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t))return false;}return true;}
function groundHit(origin,direction){if(direction.y>=-.08)return null;const t=-origin.y/direction.y;if(t<=0||t>12)return null;return {x:origin.x+direction.x*t,z:origin.z+direction.z*t};}
function forwardTarget(origin,direction,dist=4){const len=Math.hypot(direction.x,direction.z);if(len<.001)return null;return {x:origin.x+direction.x/len*dist,z:origin.z+direction.z/len*dist};}
function create({T,renderer,scene,root,ready,position,notice,resize,onInteract,blocked,avatar}){
 const rig=new T.Group(), camera=new T.PerspectiveCamera(65,1,.05,190);rig.add(camera);scene.add(rig);
 const button=document.createElement('button');button.textContent='VR · verificar';button.style.cssText='position:absolute;left:50%;top:100px;transform:translateX(-50%);z-index:9;padding:10px;background:#102849;color:white;border:1px solid #f7941d;border-radius:8px;font:bold 13px Arial;display:none';root.append(button);
 let supported=false,session=null,pending=false,turnLatch=false,oldShadow=true,ending=false;const forward=new T.Vector3(), right=new T.Vector3();
 let aiming=false,target=null,rightSource=null;const origin=new T.Vector3(), direction=new T.Vector3(), q=new T.Quaternion();
 const marker=new T.Mesh(new T.RingGeometry(.22,.36,32),new T.MeshBasicMaterial({color:0x38ddaa,side:T.DoubleSide,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
 const aimLine=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0x38ddaa}));aimLine.frustumCulled=false;aimLine.visible=false;scene.add(aimLine);
 const grips=[];const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#102849';ctx.fillRect(0,0,512,256);ctx.strokeStyle='#f7941d';ctx.lineWidth=8;ctx.strokeRect(4,4,504,248);ctx.fillStyle='#ffffff';ctx.font='bold 29px Arial';ctx.fillText('SENAC • VR',22,48);ctx.font='23px Arial';['Esq: caminhar (direção da cabeça)','Dir: girar / frente: mirar teleport','Solte o stick: teletransporte','Gatilho: interagir (modo normal)'].forEach((v,i)=>ctx.fillText(v,22,94+i*42));const tex=new T.CanvasTexture(canvas);const wrist=new T.Mesh(new T.PlaneGeometry(.28,.14),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));wrist.position.set(0,.09,.03);wrist.rotation.x=-Math.PI/2;
 function clearAim(){aiming=false;target=null;marker.visible=false;aimLine.visible=false;}
 renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(.75);
 const controllers=[0,1].map(i=>{const c=renderer.xr.getController(i);const ray=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1.5)]),new T.LineBasicMaterial({color:0xffc04a}));c.add(ray);rig.add(c);c.visible=false;
 const grip=renderer.xr.getControllerGrip(i);rig.add(grip);grip.visible=false;const hand=new T.Group();grip.add(hand);const skin=new T.MeshStandardMaterial({color:0xc9956e,roughness:.85});const sleeve=new T.MeshStandardMaterial({color:0xf7941d,roughness:.9});const cube=(w,h,d,x,y,z,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);hand.add(m);};cube(.085,.075,.115,0,0,-.035,skin);cube(.028,.05,.065,.05,0,-.025,skin);cube(.09,.08,.12,0,0,.08,sleeve);grips.push({grip,skin,sleeve});
 c.addEventListener('connected',e=>{grip.visible=true;if(e.data.handedness==='right')rightSource=c;if(e.data.handedness==='left')grip.add(wrist);});c.addEventListener('disconnected',()=>{grip.visible=false;if(rightSource===c){rightSource=null;clearAim();}if(wrist.parent===grip)grip.remove(wrist);});
 c.addEventListener('select' ,()=>{if(session&&!ending&&!aiming)exit().then(()=>onInteract()).catch(e=>notice('VR: '+e.message));});return c;});
 async function exit(){if(session&&!ending){ending=true;try{await session.end();}finally{ending=false;}}}
 function reset(){session=null;ending=false;turnLatch=false;clearAim();rightSource=null;grips.forEach(v=>v.grip.visible=false);controllers.forEach(c=>c.visible=false);renderer.shadowMap.enabled=oldShadow;setTimeout(resize,0);notice('Modo convencional restaurado.');}
 async function start(){if(!ready()||pending||session)return;pending=true;let s;try{s=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});session=s;oldShadow=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;rig.rotation.y=0;camera.position.set(0,0,0);camera.quaternion.identity();place();s.addEventListener('end',reset,{once:true});await renderer.xr.setSession(s);controllers.forEach(c=>c.visible=true);}catch(e){if(s)try{await s.end();}catch{}notice('Não foi possível iniciar VR: '+e.message);}finally{pending=false;}}
 button.onclick=()=>{if(!supported){notice('VR requer navegador WebXR e HTTPS. Abra diretamente no Meta Quest.');return;}start();};
 if(g.isSecureContext&&navigator.xr){navigator.xr.isSessionSupported('immersive-vr').then(v=>{supported=v;button.textContent=v?'🥽 Entrar em VR':'VR indisponível';}).catch(()=>{button.textContent='VR indisponível';});}else button.textContent='VR indisponível';
 function place(){const p=position();rig.position.set(p.x,0,p.z);}
 function cameraBasis(){const xrCam=renderer.xr.getCamera(camera);xrCam.getWorldQuaternion(q);forward.set(0,0,-1).applyQuaternion(q);forward.y=0;if(forward.lengthSq()<.001)forward.set(0,0,-1);forward.normalize();right.set(1,0,0).applyQuaternion(q);right.y=0;if(right.lengthSq()<.001)right.set(1,0,0);right.normalize();}
 function input(){let moveX=0,moveZ=0,turn=0,tele=0;for(const source of session?.inputSources||[]){const a=axes(source.gamepad);if(source.handedness==='left'||source.handedness==='none'){moveX=a.x;moveZ=a.z;}else if(source.handedness==='right'){turn=a.x;tele=a.z;}}
 cameraBasis();
 if(tele<-.45&&rightSource){aiming=true;rightSource.updateWorldMatrix(true,false);rightSource.getWorldPosition(origin);rightSource.getWorldQuaternion(q);direction.set(0,0,-1).applyQuaternion(q);
 const hit=groundHit(origin,direction) || forwardTarget(origin,direction,4.5) || forwardTarget(origin,forward,4.5);
 target=hit&&clearPath(position(),hit,blocked)?hit:null;marker.visible=!!hit;aimLine.visible=!!hit;if(hit){const color=target?0x38ddaa:0xff534d;marker.position.set(hit.x,.045,hit.z);marker.material.color.setHex(color);aimLine.material.color.setHex(color);const a=aimLine.geometry.attributes.position;a.setXYZ(0,origin.x,origin.y,origin.z);a.setXYZ(1,hit.x,.045,hit.z);a.needsUpdate=true;}return {x:0,z:0};}
 if(aiming){if(tele>-.18){if(target&&clearPath(position(),target,blocked)){const p=position();p.x=target.x;p.z=target.z;place();}clearAim();}return {x:0,z:0};}
 if(Math.abs(turn)>.65&&!turnLatch){rig.rotation.y-=Math.sign(turn)*Math.PI/6;turnLatch=true;}if(Math.abs(turn)<.25)turnLatch=false;
 const forwardScale=-moveZ; // stick para frente deve seguir a direção da cabeça.
 return {x:right.x*moveX + forward.x*forwardScale, z:right.z*moveX + forward.z*forwardScale};}
 return {camera,place,input,exit,get active(){return !!session&&renderer.xr.isPresenting;},update(){if(session){const a=avatar?.();if(a)grips.forEach(v=>{v.skin.color.setHex(a.skin);v.sleeve.color.setHex(a.shirt);});}button.style.display=ready()&&!session?'block':'none';if(session&&!ready())exit().catch(()=>{});}};
}
g.STJXR={create,axes};if(typeof module!=='undefined')module.exports={axes,clearPath,groundHit,forwardTarget};
})(typeof window!=='undefined'?window:globalThis);
