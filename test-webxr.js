const assert=require('node:assert/strict');
const {axes}=require('./webxr');
assert.deepEqual(axes(),{x:0,z:0});
assert.deepEqual(axes({axes:[.1,-.17]}),{x:0,z:0});
assert.deepEqual(axes({axes:[0,0,.7,-.8]}),{x:.7,z:-.8});
assert.deepEqual(axes({axes:[-.8,.6]}),{x:-.8,z:.6});
const fs=require('node:fs');
for(const file of ['index.html','carregador-canva.js','server.js'])assert.ok(fs.readFileSync(file,'utf8').includes('webxr.js'));
assert.equal(require('./package.json').version,'5.8.42');
console.log('OK: eixos WebXR, zona morta, carregadores, rota estática e versão. Sessão XR real não testada.');
const {clearPath,groundHit,forwardTarget}=require('./webxr');
assert.equal(clearPath({x:0,z:0},{x:5,z:0},()=>false),true);
assert.equal(clearPath({x:0,z:0},{x:5,z:0},(x)=>x>2&&x<3),false);
assert.equal(clearPath({x:0,z:0},{x:8,z:0},()=>false),false);
assert.equal(clearPath({x:0,z:0},{x:0,z:0},()=>false),false);
assert.deepEqual(groundHit({x:0,y:2,z:0},{x:0,y:-1,z:-1}),{x:0,z:-2});
assert.equal(groundHit({x:0,y:2,z:0},{x:0,y:1,z:-1}),null);
console.log('OK: teletransporte limitado, trajetória bloqueada e interseção com piso.');

assert.deepEqual(forwardTarget({x:1,y:1.7,z:2},{x:0,y:0,z:-1},4),{x:1,z:-2});
assert.equal(forwardTarget({x:0,y:0,z:0},{x:0,y:0,z:0},4),null);
console.log('OK: alvo frontal de teletransporte quando o controle está nivelado.');

const {speedFor,moveStep}=require('./webxr');
assert.equal(speedFor('normal'),3.8);assert.equal(speedFor('fast'),5);assert.equal(speedFor('comfort'),2.2);
let p={x:0,z:0};moveStep(p,0,-1,5,.1,()=>false);assert.ok(Math.abs(p.z+.5)<1e-9);
p={x:0,z:0};moveStep(p,1,0,5,.12,x=>x>=.2&&x<=.4);assert.ok(p.x<.2);
assert.ok(fs.readFileSync('simulador.js','utf8').includes("APP_VERSION='v5.8.42'"));
assert.equal(require('./package-lock.json').version,'5.8.42');
console.log('OK: perfis VR, deslocamento em frames lentos, colisões em subpassos e versões.');

const {menuAction}=require('./webxr');
assert.equal(menuAction({x:.5,y:.80}),'map');
assert.equal(menuAction( {x:.5,y:.65}),'speed');
assert.equal(menuAction({x:.5,y:.27}),'close');
assert.equal(menuAction({x:.03,y:.70}),null);
assert.equal(menuAction({x:.95,y:.70}),null);
assert.equal(menuAction(null),null);
console.log('OK: zonas de seleção do menu VR revisado.');

const {stepMenu}=require('./webxr');assert.equal(stepMenu('map',1),'speed');assert.equal(stepMenu('speed',1),'ranking');assert.equal(stepMenu('close',1),'map');assert.equal(stepMenu('map',-1),'close');
const {canSnap}=require("./webxr");assert.equal(canSnap(.1,.3),true);assert.equal(canSnap(.2,.3),false);assert.equal(canSnap(.1,2),false);assert.equal(canSnap(NaN,0),false);assert.equal(menuAction({x:.5,y:.50}),"ranking");assert.equal(stepMenu("ranking",1),"2d");console.log("OK: seleção do treino VR e limites de encaixe.");

assert.equal(menuAction({x:.5,y:.37}),"2d");assert.equal(stepMenu("2d",1),"close");
assert.ok(fs.readFileSync("simulador.js","utf8").includes("if(vr.active||!state.running||state.dialog)"));

const {keyboardAxes}=require('./webxr');
assert.deepEqual(keyboardAxes(new Set(['w'])),{x:0,z:-1});
assert.deepEqual(keyboardAxes(new Set(['a','s'])),{x:-1,z:1});
assert.deepEqual(keyboardAxes(new Set(['w','s'])),{x:0,z:0});
assert.deepEqual(keyboardAxes(new Set(['e'])),{x:0,z:0});
console.log('OK: fallback WASD VR sem acionar interação 2D.');

const {zoomScale}=require('./webxr');assert.ok(zoomScale(1,-1,.1)>1);assert.equal(zoomScale(1.65,-1,.1),1.65);assert.equal(zoomScale(.65,1,.1),.65);console.log('OK: zoom de inspeção limitado.');

const {quizAction}=require('./webxr');for(let i=0;i<3;i++)assert.equal(quizAction({x:.5,y:1-(520+i*128)/1200},3,false),i);assert.equal(quizAction({x:.82,y:1-1060/1200},3,true),'next');assert.equal(quizAction({x:.5,y:1-588/1200},3,false),null);assert.equal(quizAction({x:.01,y:.5},3,false),null);assert.equal(quizAction(null,3,false),null);console.log('OK: seleção das respostas e botão Próximo por laser.');

const {stationNear}=require('./webxr');assert.equal(stationNear({x:0,z:0},{x:1.6,z:0}),true);assert.equal(stationNear({x:0,z:0},{x:1.7,z:0}),false);assert.equal(stationNear({x:0,z:0},null),false);console.log('OK: proximidade da bancada VR.');

const {fingerPose}=require('./webxr');assert.equal(fingerPose().length,5);assert.ok(fingerPose(1,0)[1]>fingerPose(0,0)[1]);assert.ok(fingerPose(0,1).slice(1).every(v=>v>=.9));assert.deepEqual(fingerPose(3,3),fingerPose(1,1));console.log('OK: cinco dedos, resposta de gatilho e grip, limites de curvatura.');

const {activityButtons,nextActivityIndex}=require("./webxr");const items=[{id:"0",name:"Componentes"},{id:"1",name:"Montagem",locked:true},{id:"2",name:"Diagnóstico"},{id:"3",name:"Outra"}];assert.equal(menuAction({x:.5,y:.8},activityButtons(items)),"activity:0");assert.equal(menuAction({x:.5,y:.37},activityButtons(items)),"next");assert.equal(activityButtons(items,1)[0].id,"activity:3");assert.equal(nextActivityIndex(items),0);const items2=[{id:"0",name:"Componentes",done:true},{id:"1",name:"Montagem",locked:true},{id:"2",name:"Diagnóstico"},{id:"3",name:"Outra"}];assert.equal(nextActivityIndex(items2),2);assert.match(activityButtons(items2).find(v=>v.id==='activity:2').hint,/Próxima atividade/);assert.equal(stationNear({x:0,z:0},{x:1.8,z:0,radius:1.85}),true);console.log("OK: menu pessoal separado, próxima atividade, paginação da bancada e alcance configurável.");

const {isVRActivity}=require('./webxr');assert.equal(isVRActivity('1'),true);assert.equal(isVRActivity('2'),false);assert.match(activityButtons([{id:'1',name:'Montagem'}])[0].hint,/Disponível em VR/);console.log('OK: montagem roteada para VR.');

const {snapshotPose}=require('./webxr');const original={transform:{position:{x:1,y:1.6,z:2},orientation:{x:0,y:0,z:0,w:1}}};const saved=snapshotPose(original);original.transform.position.y=99;assert.equal(saved.transform.position.y,1.6);assert.equal(snapshotPose(null),null);assert.ok(!fs.readFileSync('webxr.js','utf8').includes('lastFrame'));console.log('OK: pose XR copiada, sem reutilização de quadro expirado.');

const {assemblyGuide}=require('./webxr');for(let i=0;i<8;i++){const g=assemblyGuide(i,8,false,false,0);assert.equal(g.source,true);assert.equal(g.target,true);assert.equal(g.color,0xffb44f);const h=assemblyGuide(i,8,true,true,1);assert.equal(h.source,false);assert.equal(h.color,0x42db87);assert.ok(h.bob>=0&&h.bob<=.035);assert.equal(assemblyGuide(i,8,true,false,1).color,0xffb44f);}assert.equal(assemblyGuide(8,8,false,false,0).target,false);assert.notEqual(assemblyGuide(0,8,false,false,0).opacity,assemblyGuide(0,8,false,false,.3).opacity);console.log('OK: guias de montagem, pulso, alvo e encerramento.');

const scenarioSource=fs.readFileSync('cenario.js','utf8');assert.ok(scenarioSource.includes('scene.children.slice(deskStart))o.userData.assemblyOriginalDesk=true'));assert.ok(scenarioSource.includes('if(assemblyActive&&o.userData.assemblyOriginalDesk){o.visible=false;continue;}'));assert.ok(fs.readFileSync('simulador.js','utf8').includes('vr.active,vr.assemblyActive)'));assert.ok(fs.readFileSync('webxr.js','utf8').includes('get assemblyActive(){return !!bench&&!!session;}'));console.log('OK: integração da visibilidade da bancada original por quadro (verificação estática).');

const {fasteningPoints}=require('./webxr');assert.equal(fasteningPoints().length,4);assert.equal(new Set(fasteningPoints().map(p=>p.join(','))).size,4);assert.ok(fasteningPoints().every(([x,y,z])=>x>=.25&&x<=.79&&y===.106&&Math.abs(z)<=.31));console.log('OK: quatro pontos de fixação da placa-mãe.');

const powerSource=fs.readFileSync('webxr.js','utf8');assert.ok(powerSource.includes('b.index!==b.pieces.length||b.poweredAt!==null'));assert.ok(powerSource.includes('b.bootReady&&hit?.object===b.panel'));assert.ok(powerSource.includes('fan.rotation.y=elapsed*.014'));console.log('OK: bloqueios de energização e conclusão (verificação estática).');
const rearSource=fs.readFileSync('webxr.js','utf8');
assert.ok(rearSource.includes('slot.rotation.x=Math.PI/2'));
assert.ok(rearSource.includes('for(const o of b.internalObjects)o.visible=false'));
assert.ok(rearSource.includes('b.group.position.lerpVectors(b.focusFrom,b.focusTo'));
assert.ok(rearSource.includes('b.liveCable.geometry.attributes.position.needsUpdate=true'));
console.log('OK: integração estática da aproximação, alvos verticais e cabo dinâmico.');
