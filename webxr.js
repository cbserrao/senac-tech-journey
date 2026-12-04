/* WebXR experimental: exploração do campus, sem alterar os simuladores HTML. */
(function(g){'use strict';
function axes(gamepad){const a=gamepad?.axes||[];const dead=v=>Math.abs(v||0)>.18?v:0;return {x:dead(a.length>=4?a[2]:a[0]),z:dead(a.length>=4?a[3]:a[1])};}
function create({T,renderer,scene,root,ready,position,notice,resize,onInteract}){
 const rig=new T.Group(), camera=new T.PerspectiveCamera(65,1,.05,190);rig.add(camera);scene.add(rig);
 const button=document.createElement('button');button.textContent='VR · verificar';button.style.cssText='position:absolute;left:50%;top:100px;transform:translateX(-50%);z-index:9;padding:10px;background:#102849;color:white;border:1px solid #f7941d;border-radius:8px;font:bold 13px Arial;display:none';root.append(button);
 let supported=false,session=null,pending=false,turnLatch=false,oldShadow=true,ending=false;const forward=new T.Vector3();
 renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(.75);
 const controllers=[0,1].map(i=>{const c=renderer.xr.getController(i);const ray=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1.5)]),new T.LineBasicMaterial({color:0xffc04a}));c.add(ray);rig.add(c);c.visible=false;c.addEventListener('select',()=>{if(session&&!ending)exit().then(()=>onInteract()).catch(e=>notice('VR: '+e.message));});return c;});
 async function exit(){if(session&&!ending){ending=true;try{await session.end();}finally{ending=false;}}}
 function reset(){session=null;ending=false;turnLatch=false;controllers.forEach(c=>c.visible=false);renderer.shadowMap.enabled=oldShadow;setTimeout(resize,0);notice('Modo convencional restaurado.');}
 async function start(){if(!ready()||pending||session)return;pending=true;let s;try{s=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});session=s;oldShadow=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;rig.rotation.y=0;camera.position.set(0,0,0);camera.quaternion.identity();place();s.addEventListener('end',reset,{once:true});await renderer.xr.setSession(s);controllers.forEach(c=>c.visible=true);}catch(e){if(s)try{await s.end();}catch{}notice('Não foi possível iniciar VR: '+e.message);}finally{pending=false;}}
 button.onclick=()=>{if(!supported){notice('VR requer navegador WebXR e HTTPS. Abra diretamente no Meta Quest.');return;}start();};
 if(g.isSecureContext&&navigator.xr){navigator.xr.isSessionSupported('immersive-vr').then(v=>{supported=v;button.textContent=v?'🥽 Entrar em VR':'VR indisponível';}).catch(()=>{button.textContent='VR indisponível';});}else button.textContent='VR indisponível';
 function place(){const p=position();rig.position.set(p.x,0,p.z);}
 function input(){let x=0,z=0,turn=0;for(const source of session?.inputSources||[]){const a=axes(source.gamepad);if(source.handedness==='left'||source.handedness==='none'){x=a.x;z=a.z;}else if(source.handedness==='right')turn=a.x;}
 if(Math.abs(turn)>.65&&!turnLatch){rig.rotation.y-=Math.sign(turn)*Math.PI/6;turnLatch=true;}if(Math.abs(turn)<.25)turnLatch=false;
 renderer.xr.getCamera().getWorldDirection(forward);forward.y=0;if(forward.lengthSq()<.01)forward.set(0,0,-1);forward.normalize();return {x:-forward.z*x-forward.x*z,z:forward.x*x-forward.z*z};}
 return {camera,place,input,exit,get active(){return !!session&&renderer.xr.isPresenting;},update(){button.style.display=ready()&&!session?'block':'none';if(session&&!ready())exit().catch(()=>{});}};
}
g.STJXR={create,axes};if(typeof module!=='undefined')module.exports={axes};
})(typeof window!=='undefined'?window:globalThis);
