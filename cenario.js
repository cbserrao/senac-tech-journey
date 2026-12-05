/* Cenário v0.8 inspirado no Senac RR, com melhorias visuais em árvores, móveis e objetos. */
window.criarCenarioTech = function(T, scene, box, walls, sign){
  const blue=0x07529b, orange=0xf7941d, white=0xe7e5df, gray=0x9ea5ab, dark=0x263747;
  const doorFrames=[];
  // Texturas procedurais locais, sem downloads externos.
  function groundTexture(kind,rx,rz){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');
    let seed=731;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,256,256);
    for(let i=0;i<6500;i++){const v=kind==='grass'?190+Math.floor(rand()*65):212+Math.floor(rand()*43);ctx.fillStyle=`rgb(${v},${v},${v})`;ctx.fillRect(rand()*256,rand()*256,kind==='grass'?2:1+rand()*2,kind==='grass'?3:1+rand()*2);}
    if(kind==='pavers'){ctx.strokeStyle='#a5a5a5';ctx.lineWidth=2;for(let j=0;j<=4;j++){ctx.beginPath();ctx.moveTo(0,j*64);ctx.lineTo(256,j*64);ctx.stroke();if(j<4)for(let i=-1;i<=4;i++){const x=i*64+(j%2)*32;ctx.beginPath();ctx.moveTo(x,j*64);ctx.lineTo(x,(j+1)*64);ctx.stroke();}}}
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(rx,rz);tex.anisotropy=4;return tex;
  }
  function textureFloor(mesh,kind,w,d){mesh.material.map=groundTexture(kind,Math.max(1,w/3),Math.max(1,d/3));mesh.material.needsUpdate=true;return mesh;}

  const localLights=[];
  // Um único mapa de sombra interno, reutilizado entre as luminárias.
  const shadowLamp=new T.SpotLight(0xe2efff,0,18,Math.PI/3,.55,2);
  shadowLamp.castShadow=true;shadowLamp.visible=false;shadowLamp.shadow.bias=-.00025;shadowLamp.shadow.normalBias=.025;
  shadowLamp.shadow.camera.near=.18;shadowLamp.shadow.camera.far=18;
  scene.add(shadowLamp,shadowLamp.target);
  let selectedLamp=null,shadowConfigured=false;
  function updateShadowLight(p,zone,dt,compact){
    if(!shadowConfigured){const res=compact?512:1024;shadowLamp.shadow.mapSize.set(res,res);shadowConfigured=true;}
    if(zone==='outside'){shadowLamp.visible=false;selectedLamp=null;return;}
    const candidates=localLights.filter(e=>e.zone===zone);
    if(!candidates.length){shadowLamp.visible=false;selectedLamp=null;return;}
    const dist=e=>Math.hypot(e.l.position.x-p.x,e.l.position.z-p.z);
    const best=candidates.reduce((a,b)=>dist(a)<dist(b)?a:b);
    if(!selectedLamp||selectedLamp.zone!==zone||dist(best)+.8<dist(selectedLamp))selectedLamp=best;
    const pos=selectedLamp.l.position;
    shadowLamp.position.copy(pos);shadowLamp.target.position.set(pos.x,0,pos.z);shadowLamp.target.updateMatrixWorld();
    shadowLamp.color.copy(selectedLamp.l.color);shadowLamp.intensity=selectedLamp.power*1.65;shadowLamp.visible=true;
    selectedLamp.l.intensity=selectedLamp.power*.22;
  }
  function lamp(x,y,z,zone,warm=false,kind="panel"){
    const fixture=box(kind==="panel"?1.5:.55,.13,kind==="panel"?.55:.55,x,y,z,0x39495a);
    const lens=box(kind==="panel"?1.38:.46,.045,kind==="panel"?.43:.46,x,y-.09,z,0xffffff);
    lens.material=new T.MeshBasicMaterial({color:warm?0xffe4ad:0xe5f5ff});
    fixture.userData.lightFixture=lens.userData.lightFixture=zone;fixture.castShadow=false;lens.castShadow=false;
    const l=new T.PointLight(warm?0xffd6a0:0xe2efff,0,12,2); l.position.set(x,y-.32,z); scene.add(l); localLights.push({l,zone,power:warm?32:38});
  }
  const gate={open:0, leaves:[]};

  function addCollider(x,z,w,d){ walls.push({x,z,w,d}); }
  function solid(w,h,d,x,y,z,c,parent=scene){ const m=box(w,h,d,x,y,z,c,parent); addCollider(x,z,w,d); return m; }
  function glass(w,h,d,x,y,z,parent=scene){
    const g=box(w,h,d,x,y,z,0x8ac6dc,parent);
    g.material = new T.MeshPhongMaterial({color:0xaedced, transparent:true, opacity:0.33, depthWrite:false, shininess:100});
    return g;
  }
  function tile(w,d,x,z,c=0xe4e1d8){ return box(w,.06,d,x,.03,z,c); }

  function shrub(x,z,s=1){ box(.9*s,.45,.9*s,x,.22,z,0x4b8a52); box(.65*s,.4,.65*s,x,.52,z,0x66a668); }
  function tree(x,z,variant=0){
    const trunkColor = variant%2 ? 0x7a5734 : 0x6d4c2c;
    box(.34,2.2,.34,x,1.1,z,trunkColor);
    box(.48,.38,.48,x,2.2,z,0x8a6a43);
    box(1.45,1.05,1.45,x,2.65,z, variant%2 ? 0x4f9152 : 0x467e49);
    box(1.15,.9,1.15,x,3.25,z, variant%2 ? 0x5da75f : 0x5b9958);
    box(.82,.7,.82,x,3.85,z, variant%2 ? 0x75bd73 : 0x6eb36b);
    box(1.05,.55,.62,x+.42,3.05,z+.12,0x5fa35d); box(1.0,.52,.6,x-.42,2.95,z-.1,0x5a9759);
    for(let i=0;i<12;i++){const angle=i*2.39996;const r=.45+(i%3)*.22;const h=2.7+(i%4)*.26;box(.48+(i%2)*.16,.42,.51,x+Math.cos(angle)*r,h,z+Math.sin(angle)*r,[0x45844b,0x639c50,0x83b75d,0x387449][i%4]);}
    for(const side of [-1,1]){const branch=box(.14,.75,.14,x+side*.2,2.0,z,0x795633);branch.rotation.z=-side*.55;}
    shrub(x+.9,z+.9,.75); shrub(x-.85,z-.7,.62);
  }

  function chair(x,z){
    box(.6,.1,.58,x,.5,z,0x1a4671);
    box(.62,.12,.08,x,.95,z-.23,0x1d588e);
    box(.08,.5,.08,x-.22,.73,z-.23,0x1d588e); box(.08,.5,.08,x+.22,.73,z-.23,0x1d588e);
    for(const dx of [-.22,.22]) for(const dz of [-.18,.18]) box(.05,.45,.05,x+dx,.24,z+dz,gray);
    addCollider(x,z,.62,.6);
  }

  function waitingChairRow(x,z,count=4){ for(let i=0;i<count;i++) chair(x+i*.95,z); }

  function deskMonitor(x,y,z){ box(.58,.36,.1,x,y+.38,z,0x202a33); box(.48,.28,.02,x,y+.39,z+.06,0x4aa4c7); box(.12,.12,.12,x,y+.14,z,gray); box(.26,.03,.18,x,y+.02,z,0x2c343d); }

  function marbleDesk(w,h,d,x,y,z){
    const c=document.createElement('canvas'); c.width=128; c.height=128; const ctx=c.getContext('2d');
    ctx.fillStyle='#f9f7f0'; ctx.fillRect(0,0,128,128);
    for(let i=0;i<14;i++){
      ctx.strokeStyle = i%2 ? '#e5d5b9' : '#d8c6aa'; ctx.lineWidth = 1 + (i%3);
      ctx.beginPath(); ctx.moveTo(-10, i*10+5); ctx.bezierCurveTo(30, i*12-10, 75, i*9+22, 138, i*11-15); ctx.stroke();
    }
    const tex=new T.CanvasTexture(c); tex.magFilter=T.NearestFilter; tex.colorSpace=T.SRGBColorSpace;
    const body=box(w,h,d,x,y,z,0xffffff); body.material.map=tex; body.material.color.set(0xffffff);
    const top=box(w+.18,.12,d+.18,x,y+h/2+.08,z,0xffffff); top.material=body.material;
    // frente com faixa azul decorativa
    box(w-.25,.18,.06,x,y+.12,z-d/2-.01,0x184f83);
    box(w-.25,.08,.07,x,y+.29,z-d/2-.01,orange);
    // base recuada
    box(w-.45,h-.18,d-.18,x,y-.02,z,0xf0ebe0);
    addCollider(x,z,w+.22,d+.22);
    return body;
  }

  // Fachada modular inspirada nas coberturas radiais do Senac Roraima.
  const facadeOrange=0xe98a48, facadeBlue=0x173e78;
  const exterior=new T.Group(); exterior.userData.exteriorOnly=true; scene.add(exterior);
  function domeModule(parent,x,z,y,rx,rz,height){
    const ring=new T.Mesh(new T.CylinderGeometry(1,1,.46,20),new T.MeshPhongMaterial({color:facadeOrange}));ring.scale.set(rx+.12,1,rz+.12);ring.position.set(x,y,z);parent.add(ring);
    const cap=new T.Mesh(new T.SphereGeometry(1,48,16,0,Math.PI*2,0,Math.PI/2),new T.MeshPhongMaterial({color:0x315b81,flatShading:false,shininess:85,specular:0x789bb7}));cap.scale.set(rx,height,rz);cap.position.set(x,y+.22,z);parent.add(cap);
    // Arcos em quatro direções e travessas inclinadas, como na referência aérea.
    for(let a=0;a<4;a++)for(let j=0;j<12;j++){
      const angle=a*Math.PI/4;const v=t=>new T.Vector3(x+rx*Math.cos(t)*Math.cos(angle),y+.25+height*Math.sin(t),z+rz*Math.cos(t)*Math.sin(angle));
      const u=v(j*Math.PI/12),v2=v((j+1)*Math.PI/12),mid=u.clone().add(v2).multiplyScalar(.5);
      const rib=box(.19,u.distanceTo(v2)+.025,.19,mid.x,mid.y,mid.z,facadeOrange,parent);rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v2.clone().sub(u).normalize());
    }
    for(let a=0;a<8;a++){const angle=a*Math.PI/4+Math.PI/8;const u=new T.Vector3(x+rx*Math.cos(angle),y+.24,z+rz*Math.sin(angle));const v=new T.Vector3(x+rx*.39*Math.cos(angle),y+.25+height*.92,z+rz*.39*Math.sin(angle));const mid=u.clone().add(v).multiplyScalar(.5);const rib=box(.12,u.distanceTo(v),.12,mid.x,mid.y,mid.z,0xefaa72,parent);rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().sub(u).normalize());}
  }
  function pavilion(x,z){
    const group=new T.Group();exterior.add(group);
    const base=new T.Mesh(new T.CylinderGeometry(3.2,3.2,4.2,40),new T.MeshPhongMaterial({color:white}));base.position.set(x,2.1,z);group.add(base);addCollider(x,z,6.1,6.1);
    domeModule(group,x,z,4.35,3.28,3.28,2.05);
    for(let a=0;a<8;a++){const ang=a*Math.PI/4;const win=box(1.45,1.65,.10,x+3.18*Math.sin(ang),2.25,z+3.18*Math.cos(ang),0x243f5a,group);win.rotation.y=ang;const frame=box(.065,1.65,.13,win.position.x,2.25,win.position.z,white,group);frame.rotation.y=ang;}
  }

  function checkpoint(){return {objects:scene.children.length,walls:walls.length,lights:localLights.length};}
  function relocate(c,sx,sz,tx,tz){
    const matrix=new T.Matrix4().set(sx,0,0,tx,0,1,0,0,0,0,sz,tz,0,0,0,1);
    for(const o of scene.children.slice(c.objects)){if(o.isLight)continue;o.updateMatrix();o.matrix.premultiply(matrix);o.matrix.decompose(o.position,o.quaternion,o.scale);}
    for(const b of walls.slice(c.walls)){b.x=b.x*sx+tx;b.z=b.z*sz+tz;b.w*=sx;b.d*=sz;}
    for(const {l} of localLights.slice(c.lights)){l.position.x=l.position.x*sx+tx;l.position.z=l.position.z*sz+tz;}
  }
  function wallDoor(x1,x2,z,center,gap=3.2,h=4.9){for(const [a,b] of [[x1,center-gap/2],[center+gap/2,x2]])if(b>a)solid(b-a,h,.24,(a+b)/2,h/2,z,white);box(gap,h-3.3,.24,center,3.3+(h-3.3)/2,z,white);}
  function archCover(parent,x1,x2,z1,z2,y=5.15,rise=2.4){
    const n=24,cx=(x1+x2)/2,rx=(x2-x1)/2,cz=(z1+z2)/2,d=z2-z1;
    for(let i=0;i<n;i++){const a=i*Math.PI/n,b=(i+1)*Math.PI/n;const u=new T.Vector3(cx+rx*Math.cos(a),y+rise*Math.sin(a),cz),v=new T.Vector3(cx+rx*Math.cos(b),y+rise*Math.sin(b),cz);const mid=u.clone().add(v).multiplyScalar(.5);const panel=box(u.distanceTo(v)+.055,.16,d,mid.x,mid.y,cz,0x315b81,parent);panel.rotation.z=Math.atan2(v.y-u.y,v.x-u.x);for(const z of [z1+.08,z2-.08]){const rib=box(u.distanceTo(v)+.06,.24,.28,mid.x,mid.y+.10,z,facadeOrange,parent);rib.rotation.z=panel.rotation.z;}}
    for(const x of [x1,x2])box(.25,.32,d,x,y-.05,cz,facadeOrange,parent);
    // Closed end walls fill the curved profile; no gaps between bays.
    for(let i=0;i<24;i++){const x=x1+(i+.5)*(x2-x1)/24;const h=rise*Math.sqrt(Math.max(0,1-((x-cx)/rx)**2));for(const z of [z1,z2])box((x2-x1)/24+.025,h+.1,.13,x,y+h/2,z,0x315b81,parent);}
  }
  // Avenida, canteiro central, calçada e recuo para o estacionamento.
  textureFloor(box(150,.22,125,0,-.15,0,0x70985a),"grass",150,125);
  textureFloor(box(150,.14,11,0,-.02,44,0x50565c),"asphalt",150,11);
  box(150,.08,2.0,0,.02,38.8,0xbab9b5);
  box(150,.10,.85,0,.055,44,0x6c9350);
  for(const z of [41.2,46.8])for(let x=-50;x<50;x+=5)box(2.2,.02,.10,x,.061,z,0xf3ecd0);
  for(const z of [43.48,44.52])box(150,.045,.12,0,.073,z,0xd0cec4);

  // Grade azul com pilares claros; acesso de pedestres e acesso de veículos separados.
  for(let x=-50;x<47;x+=2.4){if((x>-24.5&&x<-17)||(x>-4&&x<3))continue;
    const span=Math.min(2.4,47-x);
    box(.24,1.7,.24,x,.85,37.7,white);box(.30,.10,.30,x,1.75,37.7,0xbcc6cd);
    for(const y of [.24,1.32])box(Math.max(.05,span-.26),.085,.10,x+span/2,y,37.7,facadeBlue);
    for(let k=1;k*.19<span-.12;k++)box(.055,1.45,.075,x+k*.19,.81,37.7,facadeBlue);
    addCollider(x+span/2,37.7,span,.16);
  }
  // Cerca deslocada para x=31: faixa livre de 7,5 unidades junto aos laboratórios.
  for(let z=-18;z<37.7;z+=2.4){const span=Math.min(2.4,37.7-z);box(.24,1.7,.24,47,.85,z,white);for(const y of [.24,1.32])box(.10,.085,span,47,y,z+span/2,facadeBlue);for(let k=1;k*.19<span-.12;k++)box(.075,1.45,.055,47,.81,z+k*.19,facadeBlue);addCollider(47,z+span/2,.16,span);}
  box(.24,1.7,.24,47,.85,37.7,white);
  for(let z=-18;z<37.7;z+=2.4){const span=Math.min(2.4,37.7-z);box(.24,1.7,.24,-50,.85,z,white);for(const y of [.24,1.32])box(.10,.085,span,-50,y,z+span/2,facadeBlue);for(let k=1;k*.19<span-.12;k++)box(.075,1.45,.055,-50,.81,z+k*.19,facadeBlue);addCollider(-50,z+span/2,.16,span);}
  // Entrada principal: pórtico azul, faixa laranja e passeio até a portaria existente.
  textureFloor(tile(4.6,12,0,32.5,0xdedcd4),"pavers",4.6,12);
  for(const side of [-1,1]){solid(.48,4.6,.65,side*2.55,2.3,27.1,facadeBlue);box(.62,.20,.78,side*2.55,.12,27.1,0xc1c5c7);}
  box(5.65,.95,.9,0,4.62,27.1,facadeBlue);box(5.75,.14,.95,0,5.16,27.1,facadeOrange);
  sign('Senac',0,4.64,27.58,4.9,.86);
  textureFloor(tile(3.8,20,0,17.5,0xe7e1cf),"pavers",3.8,20);
  for(let z=9;z<=25;z+=4){for(const side of [-1,1])box(.18,4.2,.18,side*2.15,2.1,z,white);box(4.7,.22,3.6,0,4.26,z,blue);}

  // Estacionamento à esquerda de quem chega pela avenida, com vagas e corredor livre.
  const parking=new T.Group();parking.userData.exteriorOnly=true;scene.add(parking);
  box(22,.085,13,-22,.055,30.9,0x60676d,parking);
  box(22,.12,.18,-22,.09,24.48,0xc9c9c2,parking);
  for(const x of [-31.5,-28.5,-25.5,-22.5,-19.5,-16.5,-13.5]){box(.075,.02,4.8,x,.112,27.35,0xe9e8dc,parking);}
  box(18,.02,.085,-22.5,.112,29.75,0xe9e8dc,parking);
  for(const x of [-30,-27,-24,-21,-18,-15])box(1.7,.11,.24,x,.14,25.12,0xbcc1bc,parking);
  function car(x,z,color){const g=new T.Group();g.position.set(x,0,z);parking.add(g);
    box(1.65,.55,3.7,0,.53,0,color,g);box(1.55,.13,3.62,0,.31,0,0x222d35,g);
    box(1.45,.55,1.94,0,1.02,-.18,0x233b50,g);box(1.48,.12,1.8,0,1.34,-.23,color,g);
    for(const a of [-1,1]){box(.07,.37,1.75,a*.74,1.02,-.18,0x547489,g);box(.09,.36,.08,a*.76,1.02,-.25,color,g);box(.12,.13,.26,a*.91,.94,.51,color,g);for(const b of [-1,1]){const wheel=new T.Mesh(new T.CylinderGeometry(.32,.32,.21,12),new T.MeshPhongMaterial({color:0x1a2025}));wheel.rotation.z=Math.PI/2;wheel.position.set(a*.83,.33,b*1.17);g.add(wheel);const rim=new T.Mesh(new T.CylinderGeometry(.16,.16,.23,12),new T.MeshPhongMaterial({color:0xaab2ba}));rim.rotation.z=Math.PI/2;rim.position.copy(wheel.position);g.add(rim);}box(.38,.16,.08,a*.51,.57,1.86,0xf4f5de,g);box(.31,.14,.08,a*.55,.55,-1.86,0xa63232,g);}
    box(.52,.15,.08,0,.46,1.88,0xe0e2e3,g);addCollider(x,z,1.85,3.85);
  }
  [[-30,27.35,0xe0e4e6],[-27,27.35,0x26333c],[-21,27.35,0xa72f32],[-15,27.35,0xb7bec6]].forEach(v=>car(...v));
  // Cobertura parcial de vagas, deixando o restante da área aberta para visualização.
  for(const x of [-32.4,-24.6])for(const z of [24.8,29.8])box(.14,2.8,.14,x,1.4,z,0xd8dce0,parking);
  const shade=new T.Group();shade.position.set(-28.5,2.88,27.3);parking.add(shade);
  for(const side of [-1,1]){const panel=box(8.1,.09,2.8,0,.22,side*1.34,0xe5e7e8,shade);panel.rotation.x=side*.16;}
  const parkingSign=sign('ESTACIONAMENTO',-22,2.4,36.8,5.6,.65);parkingSign.userData.exteriorOnly=true;
  [[-7,22,0],[27,22,1],[-12,19,1],[27,15,0],[-45,19,0],[44,18,1],[27,18,0],[27,30,1],[-10,32,0]].forEach(v=>tree(v[0],v[1],v[2]));
  [[-4,24],[4,24],[-12,25],[18,22],[9,35],[23,35]].forEach(v=>shrub(v[0],v[1],.95));

  // Guarita/portaria
  tile(4.5,4,-5.9,23,0xe1ddd0);
  solid(4.8,4.5,.2,-5.9,2.25,25,white);
  solid(.2,4.5,4,-8.2,2.25,23,white);
  solid(.2,4.5,1.2,-3.6,2.25,24.4,white);
  solid(.2,4.5,1.2,-3.6,2.25,21.6,white);
  glass(1.4,2.6,.08,-3.55,1.5,22.95);
  box(4.8,.2,4.1,-5.9,4.55,23,blue); box(5,.24,4.3,-5.9,4.8,23,orange);
  sign('PORTARIA',-5.9,4.15,25.11,2.8,.46);
  marbleDesk(1.35,.95,.7,-5.65,.5,23.2); deskMonitor(-5.65,.5,23.35);

  // Fechamento do acesso lateral entre a fachada de TI e a guarita.
  
  // Corredor protegido: somente o portão central permite chegar à recepção pela frente.
  solid(.24,3.2,5.2,-2.35,1.6,18.6,white);
  solid(.24,3.2,5.2,2.35,1.6,18.6,white);
  solid(1.15,3.2,.24,-1.78,1.6,21.2,white);
  solid(1.15,3.2,.24,1.78,1.6,21.2,white);
  // Portão/cancela
  for(const s of [-1,1]){ const g=new T.Group(); g.position.set(s*.55,0,21.2); scene.add(g); box(1.05,2.4,.08,0,1.3,0,0xd3d8dc,g); box(.07,2.48,.1,0.5,1.3,0,gray,g); box(.07,2.48,.1,-0.5,1.3,0,gray,g); gate.leaves.push(g); }
  box(2.6,.18,.26,0,2.56,21.2,blue);

  // Recepção ampliada
  const recStart=checkpoint();
  const recW=18, recD=16, recH=5.5;
  tile(recW+1,recD+1,0,0,0xded9cf);
  for(let x=-8;x<8.5;x++) for(let z=-7.5;z<8;z++) box(.98,.018,.98,x,.074,z, (Math.round(x+z)%2) ? 0xe6e4db : 0xd6d7d2);

  // Paredes exteriores recepção
  solid(6.8,recH,.24,-5.6,recH/2,-8,white); solid(6.8,recH,.24,5.6,recH/2,-8,white);
  solid(6.2,recH,.24,-5.9,recH/2,8,white); solid(7.2,recH,.24,5.4,recH/2,8,white);
  // Abertura lateral esquerda de 3,4 m, no lado do bebedouro, com vidro fixo mais ao fundo.
  solid(.24,recH,6.3,-9,recH/2,-4.85,white);
  glass(.12,recH-1.2,5.5,-9,(recH-1.2)/2+.2,4.45); addCollider(-9,4.45,.12,5.5);
  box(.24,1.0,5.5,-9,5.0,4.45,white);
  solid(.24,recH,.8,-9,recH/2,7.6,white);
  box(.24,1.1,3.4,-9,4.95,0,white);
  solid(.24,recH,.55,-9,recH/2,-1.85,white);
  // Lado direito volta a ser fechado, preservando a sala envidraçada.
  solid(.24,recH,6.2,9,recH/2,-4.9,white);
  solid(.24,recH,6.2,9,recH/2,4.9,white);
  box(.24,1.3,3.6,9,4.85,0,white);
  for(const z of [-8,8]) box(recW,.28,.34,0,recH+.08,z,orange);
  for(const x of [-9,9]) box(.34,.28,recD+.2,x,recH+.08,0,orange);

  // Portas principais maiores e mais integradas às paredes
  function doubleDoor(z, label){
    const leaves=[];
    solid(1.7,recH,.24,-2.65,recH/2,z,white);
    solid(1.7,recH,.24, 2.65,recH/2,z,white);
    box(3.6,1.6,.24,0,4.7,z,white);
    box(.32,3.9,.28,-1.72,1.95,z,white); box(.32,3.9,.28,1.72,1.95,z,white); box(3.75,.34,.28,0,3.76,z,white);
    const baseX=.82, openDist=1.45;
    for(const s of [-1,1]){
      const g=new T.Group(); scene.add(g); g.position.set(s*baseX,0,z);
      glass(1.55,3.45,.08,0,1.75,0,g);
      box(.06,3.5,.1,.76,1.75,0,gray,g); box(.06,3.5,.1,-.76,1.75,0,gray,g);
      box(1.55,.06,.1,0,.05,0,gray,g); box(1.55,.06,.1,0,3.45,0,gray,g);
      box(.07,.38,.12,-s*.18,1.7,.07,gray,g);
      leaves.push(g);
    }
    box(3.85,.18,.26,0,3.55,z,blue);
    if(label){ const labelSign=sign(label,0,4.95,z+0.22,5.2,.62); labelSign.userData.alwaysVisible=true; }
    doorFrames.push({z,leaves,open:0,baseX,openDist,blockHalf:1.72});
  }
  doubleDoor(8,'ATENDIMENTO');
  // Fecha a antiga saída externa dos fundos da recepção.
  solid(4.4,recH,.24,0,recH/2,-8,white);

  // Balcões e objetos
  marbleDesk(3.8,1.08,1.05,-5.2,.56,-2.2); deskMonitor(-5.2,1.18,-1.95);
  marbleDesk(3.8,1.08,1.05, 5.2,.56,-2.2); deskMonitor(5.2,1.18,-1.95);
  waitingChairRow(-6.6,3.8,4); waitingChairRow(3.8,3.8,4);
  // bebedouro mais detalhado
  box(.58,1.18,.48,-8.0,.6,3.35,0xe4e8ea); box(.4,.3,.4,-8.0,1.38,3.35,0x73b5d2); box(.24,.12,.03,-8.0,.86,3.57,dark); box(.18,.05,.14,-8.0,1.58,3.35,0xf4f8fb); box(.3,.07,.3,-8.0,.04,3.35,0xc4cad0); addCollider(-8.0,3.35,.6,.5);

  relocate(recStart,1,2,0,0);
  doorFrames.forEach(d=>d.z*=2);
  // Corredor da recepção para a cantina e sala de TI, agora no lado esquerdo do atendimento.
  tile(16,4,-17,0); lamp(-17,4.3,0,'corridor');
  // Pátio central e dois caminhos contornando a cantina.
  const patioStart=checkpoint();
  tile(15,14,-26.5,0,0xded9cf);
  for(let x=-33.5;x<-19;x++) for(let z=-6.5;z<7;z++) box(.97,.018,.97,x,.074,z,(Math.floor(x+z)%2)?0xe5e2d9:0xd9d8cf);
  solid(15,4.5,.2,-26.5,2.25,-7,white);solid(15,4.5,.2,-26.5,2.25,7,white);
  // Parede compartilhada com TI construída uma única vez abaixo.
  for(const z of [-4.9,4.9]) solid(.2,4.5,4.2,-19,2.25,z,white);
  solid(.2,4.5,14,-34,2.25,0,white);
  // Cantina central, balcão voltado para a chegada pelo corredor esquerdo.
  tile(5,6,-26,0,0xcbbba4);
  solid(5,3.6,.18,-26,1.8,-3,white); solid(5,3.6,.18,-26,1.8,3,white); solid(.18,3.6,6,-28.5,1.8,0,white);
  // Balcão longitudinal na face leste; caminhos livres nos dois lados.
  solid(.75,1.15,5.6,-23.5,.58,0,0xe8dcc6); box(.91,.12,5.8,-23.5,1.2,0,white);
  for(const z of [-1.8,-.9,0,.9,1.8]) {box(.36,.15,.42,-23.5,1.32,z,0xc68a42); box(.32,.14,.35,-23.5,1.46,z,0xe8bb73);}
  box(.08,.65,2.2,-23.05,1.58,0,0x8ac6dc).material=new T.MeshPhongMaterial({color:0xaedced,transparent:true,opacity:.35});
   const cs=sign('CANTINA',-23.35,4.45,0,5.2,.78); cs.rotation.y=Math.PI/2; cs.userData.alwaysVisible=true;
  // Objetos de cozinha da cantina.
  box(.95,1.85,.85,-27.2,.93,-1.9,0x9aa5ab); box(.75,.28,.72,-27.2,1.88,-1.9,0xd9e1e5);
  box(1.15,.9,.72,-26.7,.45,1.95,0xb98155); box(1.15,.12,.72,-26.7,.96,1.95,0x505860); box(.38,.07,.38,-26.96,1.03,1.86,0x212a33); box(.38,.07,.38,-26.44,1.03,2.05,0x212a33);
  box(.9,.8,.62,-26.45,.42,.55,0xcfd7dc); box(.6,.07,.44,-26.45,.84,.55,0x8aa5b3); box(.12,.15,.12,-26.73,.94,.55,0xe7f4fb);
  box(.68,.52,.48,-26.85,1.48,-.25,0x434a52); box(.5,.26,.42,-26.85,1.49,-.23,0x1c2329);
  for(const z of [-1.5,-.5,.5,1.5]){ box(.17,.34,.17,-23.5,1.38,z,0xd9e1e5); box(.19,.02,.19,-23.5,1.56,z,0xc33a39); }
  // Cantina: acabamento em madeira e azulejos, vitrine e equipamentos.
  box(.055,.83,5.45,-23.085,.53,0,0xb67d48);
  for(let j=0;j<19;j++)box(.06,.78,.035,-23.05,.53,-2.6+j*.29,0x805735);
  box(.065,.12,5.6,-23.045,.13,0,0x293d49);
  for(const z of [-2.9,2.9]){
    box(4.8,1.7,.045,-26,1.65,z,0xe4e9e5);
    for(let j=0;j<9;j++)box(.018,1.7,.05,-28.25+j*.55,1.65,z,0xb9c7c7);
    for(let j=0;j<4;j++)box(4.8,.018,.05,-26,.86+j*.51,z,0xb9c7c7);
  }
  // Geladeira: duas portas, puxadores e borracha de vedação.
  box(.045,1.24,.78,-26.7,.68,-1.9,0xdce4e8);box(.045,.46,.78,-26.7,1.54,-1.9,0xc1ccd3);
  box(.075,.032,.82,-26.67,1.31,-1.9,0x5c6d79);
  for(const y of [1.0,1.59])box(.12,.22,.055,-26.62,y,-1.61,0x4c5c68);
  // Fogão, forno e botões.
  box(.06,.45,.55,-26.08,.53,1.95,0x313d45);
  box(.07,.035,.42,-26.03,.76,1.95,0xaab7c0);
  for(let j=0;j<4;j++)box(.07,.09,.08,-26.03,.88,1.72+j*.15,0x35434b);
  // Pia, torneira e utensílios.
  box(.045,.18,.05,-26.7,1.03,.43,gray);box(.28,.045,.05,-26.57,1.12,.43,gray);
  for(let j=0;j<3;j++)box(.045,.26,.05,-28.3,1.45,-.5+j*.26,0xaab7c0);
  // Prateleiras altas com caixas e copos, dentro do balcão.
  for(const y of [2.0,2.65]) {box(.45,.09,2.5,-28.18,y,.35,0xa77d56);for(let j=0;j<5;j++)box(.24,.28,.25,-28.15,y+.18,-.55+j*.43,[0xeab56c,0x8ebbc3,0xf0e5cb][j%3]);}
  // Menu voltado para a área de atendimento.
  const menu=sign('LANCHES  •  SUCOS  •  CAFÉ',-23.2,3.02,0,4.6,.62);menu.rotation.y=Math.PI/2;menu.material.side=T.DoubleSide;
  // Vitrine com vidro, molduras e bandejas de alimentos.
  for(const z of [-1.1,1.1])box(.5,.66,.045,-23.3,1.58,z,0xb2c5d0).material=new T.MeshPhongMaterial({color:0xb8dce8,transparent:true,opacity:.25,depthWrite:false});
  box(.48,.045,2.25,-23.3,1.92,0,0x93a8b3);
  for(const z of [-.7,0,.7]){box(.43,.025,.54,-23.4,1.27,z,0xe1e5e7);box(.26,.12,.3,-23.4,1.35,z,0xc68a42);}

  // Duas mesas redondas no pátio, com circulação nos lados.
  for(const z of [-4.8,4.8]){const m=new T.Mesh(new T.CylinderGeometry(.75,.75,.12,12),new T.MeshLambertMaterial({color:0xc5a67d}));m.position.set(-30.4,.87,z);scene.add(m);box(.18,.8,.18,-30.4,.4,z,gray);addCollider(-30.4,z,1.5,1.5);chair(-31.1,z); box(.16,.28,.16,-30.2,1.08,z-.1,0xd9e1e5); box(.18,.02,.18,-30.2,1.22,z-.1,0xc53f3b); box(.32,.08,.28,-30.58,1.0,z+.15,0xe8bb73); box(.26,.12,.22,-30.58,1.08,z+.15,0x7d4c28); box(.32,.05,.28,-30.58,1.15,z+.15,0xe8bb73);}
  relocate(patioStart,1.6,12/7,5.4,0);
  // Sala de TI ampliada com 10 bancadas.
  const tiStart=checkpoint();
  tile(20,16,-25,15,0xded9cf);
  for(let x=-34.4;x<-15.3;x++) for(let z=7.6;z<22.7;z++) box(.97,.018,.97,x,.074,z,(Math.floor(x+z)%2)?0xe5e2d9:0xd9d8cf);
  solid(.22,4.9,16,-34.9,2.45,15,white); solid(.22,4.9,16,-15.1,2.45,15,white);
  solid(20,4.9,.22,-25,2.45,23.1,white);
  solid(7.6,4.9,.22,-31.2,2.45,7,white); solid(7.6,4.9,.22,-18.8,2.45,7,white);
  // Porta de correr de 4,8 metros, encaixada na parede compartilhada.
  box(4.8,1.5,.24,-25,4.18,7,white);
  for(const x of [-27.4,-22.6]) solid(.16,3.4,.30,x,1.7,7,0x566677);
  box(4.96,.18,.32,-25,3.4,7,0x566677);
  box(4.8,.045,.38,-25,.035,7,0x8998a4);
  box(4.96,.09,.34,-25,3.51,7,blue);
  const tiLeaves=[];
  for(const side of [-1,1]){
    const g=new T.Group();scene.add(g);g.position.set(-25+side*1.18,0,6.96);
    glass(2.3,3.28,.09,0,1.66,0,g);
    for(const x of [-1.12,1.12])box(.06,3.34,.12,x,1.66,0,gray,g);
    for(const y of [.06,3.32])box(2.34,.06,.12,0,y,0,gray,g);
    box(.07,.38,.14,-side*.28,1.5,0,gray,g);tiLeaves.push(g);
  }
  doorFrames.push({x:-25,z:6.96,leaves:tiLeaves,open:0,baseX:1.18,openDist:2.2,blockHalf:2.45});
  const tiSign=sign('SALA DE TI',-25,5.02,6.74,5.8,.88);tiSign.rotation.y=Math.PI;tiSign.userData.alwaysVisible=true;
  // Estação de manutenção: modelos low-poly fixos, sem física extra ou carregamento externo.
  function maintenanceStation(x,z){
    const g=new T.Group();g.name='Bancada de manutenção VR';g.position.set(x,1.095,z);scene.add(g);
    const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));return mats.get(c);}
    function b(w,h,d,x,y,z,c){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);g.add(m);return m;}
    function cyl(r,h,x,y,z,c){const m=new T.Mesh(new T.CylinderGeometry(r,r,h,12),mat(c));m.position.set(x,y,z);g.add(m);return m;}
    function wire(points,c,r=.009){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const m=new T.Mesh(new T.TubeGeometry(path,20,r,5,false),mat(c));g.add(m);}
    const steel=0xa9b7c1,black=0x202c35,green=0x26674b,gold=0xd2ad54;
    // Tapete ESD e gabinete deitado, aberto para inspeção.
    b(1.12,.012,.73,-.70,.008,.12,0x245e74);
    b(.84,.045,.58,-.74,.035,.08,steel);
    for(const dx of [-.405,.405])b(.035,.22,.58,-.74+dx,.15,.08,black);
    for(const dz of [-.275,.275])b(.84,.22,.035,-.74,.15,.08+dz,black);
    b(.48,.025,.43,-.83,.069,.055,green);
    b(.16,.025,.16,-.94,.095,-.02,steel);b(.12,.016,.12,-.94,.116,-.02,0x8499ab);
    for(let i=0;i<4;i++){b(.026,.032,.24,-.73+i*.045,.10,.03,black);b(.016,.009,.22,-.73+i*.045,.12,.03,gold);}
    for(let i=0;i<3;i++)b(.32,.028,.028,-.85,.095,.15+i*.045,0xe2e5dc);
    b(.24,.13,.22,-.42,.10,-.06,black);for(let i=0;i<5;i++)b(.17,.01,.012,-.42,.17,-.14+i*.039,steel);
    // Monitor de bancada, teclado e mouse.
    b(.70,.035,.24,.15,.035,-.38,black);b(.09,.17,.09,.15,.12,-.38,steel);
    b(.70,.43,.075,.15,.39,-.43,black);b(.64,.36,.009,.15,.39,-.387,0x153c59);
    for(let i=0;i<3;i++)b(.39-i*.055,.014,.012,.09,.46-i*.075,-.38,0x7bc8ed);
    b(.46,.027,.16,.12,.025,-.12,black);for(let i=0;i<8;i++)b(.039,.009,.095,-.06+i*.05,.043,-.12,0x657684);
    b(.085,.035,.13,.43,.027,-.10,black);b(.012,.01,.05,.43,.05,-.12,steel);
    // Placa-mãe avulsa e módulos sobre a área de trabalho.
    b(.46,.025,.35,.83,.022,-.29,green);b(.13,.02,.13,.73,.048,-.34,steel);
    for(let i=0;i<3;i++)b(.021,.027,.20,.87+i*.05,.05,-.30,black);
    for(let i=0;i<3;i++)b(.28,.018,.022,.82,.043,-.22+i*.035,0xe4e8db);
    b(.11,.025,.11,.53,.025,.10,green);b(.085,.012,.085,.53,.045,.10,steel);
    for(let i=0;i<2;i++){b(.23,.018,.055,.76,.023,.03+i*.075,green);b(.21,.008,.012,.76,.036,.052+i*.075,gold);for(let k=0;k<4;k++)b(.032,.009,.034,.68+k*.05,.036,.02+i*.075,black);}
    // HD aberto didático, SSD e cooler.
    b(.22,.035,.31,1.10,.03,.10,steel);cyl(.094,.013,1.10,.056,.065,0xdde4e9);cyl(.018,.017,1.10,.067,.065,black);const arm=b(.12,.012,.025,1.10,.071,.16,black);arm.rotation.y=.6;
    b(.17,.023,.24,.82,.024,.31,black);b(.12,.005,.13,.82,.04,.31,steel);
    b(.17,.045,.17,.40,.035,.33,steel);for(let i=0;i<5;i++)b(.15,.055,.012,.40,.085,.27+i*.03,steel);cyl(.065,.025,.40,.13,.33,black);
    // Ferramentas, pasta térmica, parafusos e pulseira ESD.
    for(let i=0;i<2;i++){const z=.43+i*.085; b(.15,.045,.045,-.94,.037,z,i?0xf7941d:0x275b9b);b(.16,.014,.014,-.785,.037,z,steel);b(.035,.012,.026,-.695,.037,z,steel);if(i)b(.012,.027,.012,-.695,.037,z,steel);}
    b(.13,.035,.045,-.39,.03,.46,0xd6dee4);b(.07,.012,.012,-.29,.03,.46,steel);
    b(.15,.035,.065,-.03,.025,.44,0x896342);for(let i=0;i<7;i++)b(.012,.032,.06,.045+i*.012,.027,.44,0xc6a66e);
    b(.23,.02,.13,-.35,.017,.29,0x596777);for(let i=0;i<5;i++){cyl(.013,.035,-.43+i*.04,.045,.29,steel);}
    const strap=new T.Mesh(new T.TorusGeometry(.065,.022,8,20),mat(0x2875bc));strap.rotation.x=Math.PI/2;strap.position.set(-.07,.04,.25);g.add(strap);b(.052,.024,.035,-.07,.045,.18,steel);
    wire([[-.07,.04,.18],[-.16,.035,.12],[-.23,.035,.18],[-.18,.035,.25],[-.27,.035,.34],[-.48,.04,.36]],0x266dc2);b(.07,.03,.035,-.48,.045,.36,steel);
    wire([[.15,.025,.17],[.06,.025,.28],[.16,.025,.36],[.25,.025,.22]],0xc43c35);b(.045,.025,.04,.25,.035,.22,black);
    wire([[-.38,.13,-.13],[-.46,.16,-.18],[-.66,.13,-.14]],0xe0b23c);
  }
  const tiSpots=[];
  for(const x of [-31.2,-27.5,-23.8,-20.1,-16.9]) for(const z of [11.1,15.5]) {
    const maintenance=x===-31.2&&z===15.5;
    const deskStart=scene.children.length;
    if(!maintenance)tiSpots.push({x,z});
    solid(2.7,.15,1.25,x,1.02,z,0xc1a77d);
    for(const dx of [-1.18,1.18]) for(const dz of [-.48,.48]) box(.12,.96,.12,x+dx,.48,z+dz,dark);
    if(maintenance){maintenanceStation(x,z);for(const o of scene.children.slice(deskStart))o.userData.assemblyOriginalDesk=true;continue;}
    box(.9,.58,.12,x+.22,1.53,z-.28,dark);box(.78,.45,.025,x+.22,1.53,z-.205,0x15283d);
    box(.13,.2,.14,x+.22,1.19,z-.28,gray);box(.38,.045,.3,x+.22,1.12,z-.23,dark);
    box(.64,.055,.26,x+.22,1.12,z+.25,dark);for(let k=0;k<7;k++)box(.06,.008,.17,x-.05+k*.08,1.153,z+.25,0x52616e);
    box(.14,.06,.22,x+.72,1.12,z+.25,0x25313d);
    box(.46,.82,.7,x-.92,1.5,z-.02,0x263747);box(.38,.76,.035,x-.92,1.5,z+.31,0x17232e);
    box(.12,.045,.04,x-.92,1.76,z+.34,0x69c78c);for(let k=0;k<4;k++)box(.28,.035,.04,x-.92,1.18+k*.082,z+.34,0x445566);
    chair(x+.18,z+1.1);
  }
  box(7,1.85,.12,-25,2.75,22.5,0xf5f5ef);box(7.2,.08,.16,-25,1.81,22.42,gray);
  solid(3.4,.15,1.1,-25,1.02,21.0,0xc1a77d);for(const dx of [-1.45,1.45])for(const dz of [-.42,.42])box(.12,.95,.12,-25+dx,.48,21+dz,dark);deskMonitor(-25,1.1,21.0);
  // Acabamento da TI: rodapés, faixa institucional, quadro e infraestrutura de rede.
  for(const x of [-34.76,-15.24]) {
    box(.05,.16,15.8,x,.15,15,0x53677b);
    box(.05,.92,15.8,x,.67,15,0xf4f5f7);
    box(.06,.065,15.8,x,1.16,15,orange);
    box(.07,.12,15.8,x,1.65,15,0xffffff);
  }
  box(19.6,.16,.05,-25,.15,22.96,0x53677b);
  box(19.6,.92,.05,-25,.67,22.96,0xf4f5f7);
  box(19.6,.065,.06,-25,1.16,22.95,orange);
  for(const x of [-31.2,-18.8]) {box(7.55,.92,.05,x,.67,7.14,0xf4f5f7);box(7.55,.065,.06,x,1.16,7.14,orange);}
  for(const z of [9.5,13.5,17.5,21.5]) for(const x of [-34.69,-15.31]) {
    box(.045,.19,.28,x,1.55,z,0xe8edf0);box(.055,.07,.09,x,1.55,z-.065,0x273849);box(.055,.07,.09,x,1.55,z+.065,0x273849);
  }
  // Quadro com moldura, bandeja, marcadores e apagador.
  for(const x of [-28.55,-21.45])box(.09,1.95,.19,x,2.75,22.47,gray);
  box(7.2,.08,.19,-25,3.72,22.47,gray);
  for(let j=0;j<3;j++)box(.24,.045,.06,-25.3+j*.35,1.8,22.27,[blue,orange,0x222b35][j]);
  box(.28,.09,.15,-24,1.8,22.3,0x35414e);
  // Relógio de parede e painel didático, sem obstruir a circulação.
  const clock=new T.Mesh(new T.CylinderGeometry(.46,.46,.09,24),new T.MeshLambertMaterial({color:0x273849}));clock.rotation.x=Math.PI/2;clock.position.set(-29.8,3.05,22.82);scene.add(clock);
  const face=new T.Mesh(new T.CylinderGeometry(.39,.39,.025,24),new T.MeshBasicMaterial({color:0xffffff}));face.rotation.x=Math.PI/2;face.position.set(-29.8,3.05,22.76);scene.add(face);
  const hand1=box(.035,.26,.025,-29.8,3.15,22.73,0x273849);hand1.rotation.z=.35;
  const hand2=box(.22,.035,.025,-29.7,3.05,22.73,0x273849);hand2.rotation.z=.2;
  const labPoster=sign('LABORATÓRIO DE INFORMÁTICA',-25,4.15,22.82,9,.62);labPoster.rotation.y=Math.PI;labPoster.material.side=T.DoubleSide;
  // Gabinetes, monitores e organização das bancadas existentes.
  for(const {x,z} of tiSpots){
    box(.84,.49,.028,x+.22,1.53,z-.188,0x102c49);
    box(.62,.07,.03,x+.22,1.69,z-.167,0x2a6b99);
    for(let j=0;j<3;j++)box(.43-j*.07,.026,.03,x+.12,1.48-j*.065,z-.165,0x77b5cc);
    box(.09,.035,.035,x-.92,1.84,z+.355,0x6fe2a1);
    for(let j=0;j<3;j++)box(.055,.05,.035,x-.78-j*.08,1.7,z+.355,0x748592);
    box(.6,.08,.13,x+.2,.89,z-.43,0x4a5865);
  }
  for(const x of [-31,-25,-19])for(const z of [10,19])lamp(x,4.35,z,'ti');
  relocate(tiStart,.8,.625,3,-2.375);
  const tiFrame=doorFrames[doorFrames.length-1];tiFrame.x=-17;tiFrame.z=1.975;tiFrame.baseX*=.8;tiFrame.openDist*=.8;tiFrame.blockHalf*=.8;
  for(const x of [-5,5])for(const z of [-8,8])lamp(x,4.7,z,'reception');
  for(const x of [-29,-45])for(const z of [-8,8])lamp(x,4.05,z,'patio',true);
  for(const z of [10,18,25])lamp(0,3.95,z,'outside');
  // Laboratório de redes: acesso pelo caminho leste da cantina.
  const netStart=checkpoint();
  tile(15,10,-26.5,-12,0xd9e2e8);
  for(let x=-33.5;x<-19;x++)for(let z=-16.5;z<-7;z++)box(.97,.018,.97,x,.074,z,(Math.floor(x+z)%2)?0xdce6eb:0xc6d3de);
  solid(.2,4.5,10,-34,2.25,-12,white);solid(.2,4.5,10,-19,2.25,-12,white);solid(15,4.5,.2,-26.5,2.25,-17,white);
  box(3,1.2,.24,-21.5,3.9,-7,white);box(3.12,.14,.3,-21.5,3.25,-7,blue);
  const netSign=sign('SALA DE REDES',-21.5,4.9,-7,5.5,.8);netSign.userData.alwaysVisible=true;
  const netBack=sign('LABORATÓRIO DE REDES',-26.5,3.85,-16.8,8,.6);netBack.material.side=T.DoubleSide;
  const netLeds=[];
  function netCable(points,color){const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),20,.027,6,false),new T.MeshPhongMaterial({color}));scene.add(m);}
  for(const x of [-32,-29.5,-27]){
    solid(1.65,2.95,1.05,x,1.5,-15.8,0x202b36);
    box(1.48,2.65,.08,x,1.5,-15.22,0x364553);
    for(let j=0;j<6;j++){
      const y=.48+j*.39;box(1.37,.29,.12,x,y,-15.14,j===4?0x566775:0x151f29);
      for(let k=0;k<8;k++){box(.12,.09,.025,x-.56+k*.16,y,-15.06,0x080f16);const led=box(.042,.035,.025,x-.56+k*.16,y+.095,-15.045,0x52e898);led.material=new T.MeshBasicMaterial({color:0x52e898});netLeds.push(led);}
    }
    for(let k=0;k<5;k++){const xx=x-.48+k*.22;netCable([[xx,2.04,-15.03],[xx+.12,1.9,-14.84],[xx+.09,1.65,-14.82],[xx,1.65,-15.03]],[0x237bd1,0xffb52e,0x44a968][k%3]);}
    const label=sign(x===-32?'PATCH / SWITCH':x===-29.5?'SERVIDORES':'RACK 03',x,3.13,-15.12,1.65,.28);label.material.side=T.DoubleSide;
  }
  for(const z of [-10,-13.2]){solid(3.6,.15,1.45,-23,1.02,z,0xa77d56);for(const dx of [-1.6,1.6])for(const dz of [-.6,.6])box(.11,.95,.11,-23+dx,.5,z+dz,dark);for(const x of [-24,-22]){deskMonitor(x,1.1,z-.3);box(.62,.06,.26,x,1.12,z+.3,dark);box(.36,.68,.55,x+.6,1.45,z-.2,dark);} }
  solid(4.8,.15,1.5,-30,1.02,-10,0xa77d56);
  for(const x of [-32,-28])for(const z of [-10.6,-9.4])box(.12,.95,.12,x,.5,z,dark);
  // Router com antenas, switch de bancada, testador e ferramentas.
  box(.85,.18,.55,-31.6,1.2,-10,0x202b36);for(const x of [-31.94,-31.25]){box(.06,.65,.06,x,1.55,-10.2,dark);}
  box(1.1,.17,.58,-30.2,1.19,-10,0x263747);for(let j=0;j<8;j++)box(.09,.07,.04,-30.65+j*.13,1.2,-9.69,0x0a1118);
  box(.32,.16,.55,-28.8,1.18,-10,0xf7941d);box(.17,.035,.25,-28.8,1.28,-10,0x15394b);
  for(const x of [-28.1,-27.94]){const m=box(.12,.07,.5,x,1.15,-9.85,0xc34334);m.rotation.y=(x+28)*2;}
  for(let j=0;j<5;j++)box(.13,.09,.18,-29.4+j*.16,1.13,-9.5,0xc5e6f0);
  for(let j=0;j<3;j++)netCable(Array.from({length:15},(_,k)=>[-31.4+Math.cos(k/14*Math.PI*2)*(.28+j*.06),1.15,-9.5+Math.sin(k/14*Math.PI*2)*(.18+j*.04)]),0x237bd1);
  for(const x of [-31,-25,-21])lamp(x,4.1,-12,'net');
  for(const x of [-32,-29,-26,-23])box(2.8,.13,.12,x,3.25,-16.82,0x8396a5);
  // Close the network room except for the entrance facing the corridor.
  wallDoor(-34,-19,-7,-21.5,3);
  relocate(netStart,16/15,1,11.2666666667,5);
  const marks = {
    doorman:{x:-3.0,z:23.3},
    deskLeft:{x:-5.2,z:-6.5},
    deskRight:{x:5.2,z:-6.5},
    lobby:{x:0,z:0},
    corridorEntry:{x:-9.6,z:0},
    patio:{x:-30.12,z:0},
    tiDoor:{x:-17,z:1.975},
    tiSeat:{x:-15.896,z:8.0125}, vrActivityDesk:{x:-21.96,z:7.3125}, netDoor:{x:-11.6667,z:-2}, netDesk:{x:-16.4667,z:-7}
  };

  const roof=new T.Group();roof.userData.exteriorOnly=true;scene.add(roof);
  for(const [a,b] of [[-49,-41],[-41,-33],[-33,-25],[-25,-17],[-17,-9],[9,19],[19,33],[33,43]])archCover(roof,a,b,-12,12,5.15,2.2);
  archCover(roof,-9,9,-16,16,5.85,2.8);
  for(const [a,b] of [[-49,-9],[9,43]])for(const z of [-12,12])box(b-a,.95,.24,(a+b)/2,4.675,z,white,exterior);
  // Blue/orange façade trim at the continuous perimeter.
  for(const [a,b] of [[-49,-9],[9,43]])for(const z of [-12,12]){box(b-a,.28,.28,(a+b)/2,5.05,z,facadeOrange,exterior);box(b-a,.22,.24,(a+b)/2,.17,z,facadeBlue,exterior);for(let x=a+2;x<b-1;x+=4){box(2.45,1.5,.09,x,2.65,z+Math.sign(z)*.14,0x254863,exterior);for(const dx of [-1.2,0,1.2])box(.065,1.55,.12,x+dx,2.65,z+Math.sign(z)*.2,white,exterior);}}
  // Sesclin: volume ornamental atrás do Senac, fora dos limites jogáveis.
  const clinic=new T.Group();clinic.userData.exteriorOnly=true;scene.add(clinic);
  const cb=(w,h,d,x,y,z,c)=>box(w,h,d,x,y,z,c,clinic);
  const cx=-3, cz=-35, cyan=0x399eb4, deep=0x205d89, pale=0xd8dedd;
  cb(31,.12,19,cx,.03,cz,0x9bb18a);
  cb(27,7.8,11,cx,3.9,cz-1,0x63b2c0);
  cb(27.5,.3,11.5,cx,7.95,cz-1,deep);
  // Torre frontal alta com moldura ciano e painel central recuado.
  cb(10,11.5,5,cx+7,5.75,cz+4,pale);
  cb(.85,11.8,5.4,cx+1.9,5.9,cz+4,cyan);
  cb(.85,11.8,5.4,cx+12.1,5.9,cz+4,cyan);
  cb(11,.85,5.5,cx+7,11.45,cz+4,cyan);
  cb(3.2,10.9,.4,cx+10,5.45,cz+6.7,cyan);
  const column=new T.Mesh(new T.CylinderGeometry(.78,.78,9.3,16),new T.MeshPhongMaterial({color:0xa7bcc1}));column.position.set(cx+5.4,4.65,cz+6.8);clinic.add(column);
  for(let y=.35;y<9.3;y+=.38)cb(1.58,.035,.06,cx+5.4,y,cz+7.59,0x7e969f);
  for(const x of [cx+3.2,cx+7.6])for(const y of [2.4,4.7,7]){cb(1.15,1.25,.12,x,y,cz+6.54,0x29495b);cb(.06,1.25,.14,x,y,cz+6.63,pale);}
  for(let x=cx-12;x<cx+1;x+=2.6){cb(2.1,5.4,.11,x,4.4,cz+4.56,0x397b96);cb(.17,7.4,.25,x-1.15,3.7,cz+4.67,deep);for(let y=2;y<7;y+=.65)cb(2.1,.035,.13,x,y,cz+4.63,0x8bb9c6);}
  function clinicLabel(txt,x,y,z,w,h,bg){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.fillStyle='#ffffff';g.font='bold 76px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,64,490);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(x,y,z);clinic.add(m);}
  clinicLabel('SesClin',cx+10,9.6,cz+6.94,3.1,.9,'#399eb4');
  clinicLabel('Sesc • Saúde',cx+10,8.65,cz+6.94,3.1,.55,'#399eb4');
  clinicLabel('Sesc  Senac',cx+3.6,8.8,cz+6.56,2.4,.65,'#205d89');
  // Jardim, passeio, guarita fechada e grades sem ações ou portas funcionais.
  cb(31,.09,2,cx,.10,cz+9,0xc5c6c1);
  cb(31,.36,.22,cx,.18,cz+8,0xdce1dd);
  for(let x=cx-15;x<=cx+15;x+=2.5){cb(.22,1.7,.22,x,.85,cz+8,pale);}
  for(let x=cx-15;x<cx+15;x+=.23)cb(.055,1.25,.07,x,.95,cz+8,deep);
  for(const y of [.55,1.48])cb(30,.06,.08,cx,y,cz+8,deep);
  for(let x=cx-13;x<cx+14;x+=1.6){cb(1,.45,.65,x,.25,cz+7.3,0x4a8550);cb(.7,.34,.55,x,.58,cz+7.3,0x6fa567);}
  cb(2.5,2.7,2.4,cx+14,1.35,cz+6,cyan);cb(2.7,.18,2.6,cx+14,2.79,cz+6,deep);cb(1.4,.8,.09,cx+14,1.85,cz+7.23,0x29495b);
  clinic.position.set(7,0,-5);clinic.scale.set(1.9,.8,1.1);
  // Prédio ornamental, atrás do campus, sem entrada jogável.
  // Rua lateral direita: passa pelo Senac e pela fachada do SesClin.
  const clinicRoad=new T.Group();clinicRoad.userData.exteriorOnly=true;scene.add(clinicRoad);
  const rb=(w,h,d,x,y,z,c)=>{const m=box(w,h,d,x+22,y,z,c,clinicRoad);m.castShadow=false;return m;};
  rb(8,.14,94,31,-.015,-8,0x50565c);
  for(const x of [26,36]){rb(1.8,.10,94,x,.025,-8,0xbfc2bc);rb(.16,.12,94,x+(x<31?.85:-.85),.04,-8,0xd7d8d0);}
  for(let z=-52;z<37;z+=4.8)rb(.10,.025,2.3,31,.068,z,0xf3e3a6);
  for(const x of [27.4,34.6])rb(.085,.02,90,x,.066,-9,0xe4e5db);
  // Intersection with the main avenue, covering the median only at the junction.
  rb(8,.12,12,31,.075,44,0x50565c);
  for(let i=0;i<7;i++)rb(.55,.02,1.8,28+i,.145,37.6,0xf1efe2);
  for(const z of [-47,-27,-7,13,32]){rb(.13,4.7,.13,36,2.35,z,0x69747a);rb(.85,.12,.12,35.6,4.62,z,0x69747a);rb(.38,.12,.45,35.2,4.56,z,0xe2e5dd);}

  // Entorno urbano decorativo, inspirado nas referências fornecidas.
  const neighborhood=new T.Group();neighborhood.userData.exteriorOnly=true;scene.add(neighborhood);
  const ub=(w,h,d,x,y,z,c,p=neighborhood)=>{const m=box(w,h,d,x,y,z,c,p);m.castShadow=false;return m;};
  // Cada imóvel usa coordenadas locais; frente +Z, ou -Z do outro lado da avenida.
  function lot(x,z,rot){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;neighborhood.add(g);return g;}
  function labelUrban(g,text,x,y,z,w,h,bg){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.fillStyle='#fff';ctx.font='bold 62px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64,490);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);g.add(m);}
  function storefront(g,x,w,h,depth,body,accent,name){const b=(a,c,d,e,f,k,l)=>ub(a,c,d,e,f,k,l,g);b(w,h,depth,x,h/2,-depth/2,body);b(w+.3,.22,depth+.3,x,h+.11,-depth/2,0xd1d0c8);b(w-.4,1.05,.14,x,h-.85,.09,accent);if(name)labelUrban(g,name,x,h-.85,.17,w-.8,.95,'#'+accent.toString(16).padStart(6,'0'));b(w-.9,2.1,.12,x,1.27,.08,0x244452);for(let i=0;i<=4;i++)b(.08,2.12,.19,x-(w-.9)/2+i*(w-.9)/4,1.27,.18,0xc0c9ca);b(.08,1.3,.23,x+.14,1.15,.23,0x9da9ac);b(w,.12,3,x,.06,1.55,0xbfc0ba);}
  // Base ampliada sem alterar a área jogável ou a posição de nascimento.
  ub(150,.18,142,-6,-.29,12,0x77945e);for(const [x,w] of [[-68,26],[62,14]]){ub(w,.14,11,x,-.02,44,0x50565c);ub(w,.10,.85,x,.055,44,0x6c9350);}ub(150,.08,2,-6,.02,50.5,0xc3c2bb);
  // Extensão do asfalto e cruzamento à esquerda da instituição.
  for(const z of [41.2,46.8])for(const x of [-77,-72,-67,-62,-57,57,62,67])ub(2.2,.02,.10,x,.066,z,0xf3ecd0);
  ub(9,.15,85,-65,-.005,20,0x50565c);ub(1.4,.09,35,-59.7,.04,20,0xbdbeb6);ub(1.4,.09,35,-70.3,.04,20,0xbdbeb6);
  for(let z=-15;z<75;z+=5)if(z<37||z>51)ub(.1,.02,2.3,-65,.086,z,0xf4ecd4);
  for(let i=0;i<8;i++){ub(.65,.025,2.1,-68.5+i, .09,38.4,0xf1efe2);ub(.65,.025,2.1,-68.5+i,.09,50,0xf1efe2);}
  for(const [x,z] of [[-59,38],[-71,50]]){ub(.13,4.8,.13,x,2.4,z,0x555f65);ub(.37,1.05,.35,x,4.5,z,0x26323a);for(let i=0;i<3;i++)ub(.22,.22,.04,x,4.82-i*.30,z+.19,[0xd94637,0xe0aa29,0x4ba65a][i]);}
  // Vizinhos do Senac: edifício claro e farmácia na esquina.
  const neighbor=lot(-57,34,0);storefront(neighbor,0,13,4.6,10,0xc1d8db,0x85b7c8,'');
  const pharmacy=lot(-70,34,0);storefront(pharmacy,0,10,4.8,11,0xe9e5d8,0x174c91,'Pague Menos');ub(.9,4.65,.18,4.35,2.32,.16,0xe98b36,pharmacy);ub(.30,.85,.12,-3.9,3.5,.23,0xe9ebed,pharmacy);ub(.85,.30,.12,-3.9,3.5,.24,0xe9ebed,pharmacy);
  // Quatro referências do outro lado da avenida: sequência artística em escala reduzida.
  const construction=lot(21,55,Math.PI);ub(16,.12,12,0,.06,-6,0x829365,construction);ub(16,1.55,.28,0,.78,.1,0x8e8a7a,construction);ub(13,.38,8,0,2.8,-6,0x858786,construction);for(let i=0;i<7;i++)for(const z of [-2.5,-8.5])ub(.30,4.8,.30,-5.7+i*1.9,2.4,z,0xa4a5a0,construction);
  const sushi=lot(5,55,Math.PI);storefront(sushi,0,12,4.7,10,0xe5e0d6,0x2d3035,'');ub(5,1.65,.24,0,3.65,.23,0xb84440,sushi);labelUrban(sushi,'Sushi.Com',0,3.65,.37,4.8,1.3,'#b84440');for(let i=0;i<5;i++)ub(11.5,.07,.08,0,4.35-i*.12,.15,0x8b8e8d,sushi);
  const optical=lot(-6,55,Math.PI);storefront(optical,0,8,4.6,9,0x4ea4b8,0x59b7cd,'Ótica');
  const residence=lot(-18,55,Math.PI);ub(14,3.1,10,0,1.55,-6,0xd0c9bb,residence);ub(14.5,.24,10.5,0,3.23,-6,0x8d8475,residence);ub(14,1.8,.22,0,.9,.1,0xb47d65,residence);ub(3,1.75,.12,-4.8,.9,.24,0xa3a3a0,residence);for(let i=0;i<29;i++)ub(.065,1.05,.1,-2.8+i*.31,1.2,.27,0xbfa49a,residence);
  const office=lot(-35,55,Math.PI);storefront(office,-4,7,3.6,8,0xc3d7de,0x2878ad,'');ub(10,3.2,9,3,1.6,-5,0xe8e5dc,office);ub(10.3,.22,9.4,3,3.28,-5,0x66615a,office);for(const x of [0,2.1,5]){ub(1.4,1.05,.08,x,1.95,-.46,0x5f7376,office);ub(.06,1.05,.1,x,1.95,-.38,0xdadbd5,office);}ub(11,1.05,.20,3,.52,.35,0xe1dfd7,office);for(let i=0;i<35;i++)ub(.055,.65,.07,-2.4+i*.31,1.33,.35,0x707b80,office);
  // Árvores e mobiliário urbano em grupos decorativos.
  for(const [x,z] of [[-51,38],[-39,38],[-27,52],[32,52],[-57,51]]){ub(.42,2.9,.42,x,1.45,z,0x775b40);for(const [dx,dy,dz,s] of [[0,3,0,2.2],[.65,3.6,0,1.8],[-.55,3.5,.25,1.7],[0,4.25,0,1.3]])ub(s,1.15,s,x+dx,dy,z+dz,0x538651);}
  for(const x of [-52,-28,4,31]){ub(.13,5.2,.13,x,2.6,51,0x747a7e);ub(1.05,.13,.15,x,5.1,50.6,0x747a7e);ub(.38,.14,.55,x+.48,5.05,50.6,0xe0e4e2);}

  // Acabamento paisagístico e iluminação visual da entrada, sem novas colisões.
  const details=new T.Group();details.userData.exteriorOnly=true;scene.add(details);
  const db=(w,h,d,x,y,z,c)=>box(w,h,d,x,y,z,c,details);
  for(const side of [-1,1]){
    for(let z=28.5;z<=36;z+=1.5){
      db(.68,.12,.85,side*3.0,.08,z,0x9ba29e);db(.55,.12,.72,side*3,.15,z,0x564a35);
      for(let i=0;i<5;i++){const x=side*3+(i%3-1)*.15,zz=z+(i%2-.5)*.25;db(.10,.25,.10,x,.32,zz,0x477f40);db(.16,.11,.16,x,.47,zz,[0xf4ba35,0xd9634e,0xf4e0ab][i%3]);}
    }
    for(const z of [29,35.5]){db(.18,.68,.18,side*2.65,.34,z,0x344c60);const lens=db(.21,.19,.21,side*2.65,.77,z,0xffe0a0);lens.material=new T.MeshBasicMaterial({color:0xffe4ad});db(.26,.045,.26,side*2.65,.89,z,0x23394a);}
  }
  // Sala Maker única, dentro da cerca lateral (x=31).
  const corridorTile=(w,d,x,z)=>textureFloor(tile(w,d,x,z,0xded9cf),'pavers',w,d);
  const makerLeft=9,makerRight=23.5,makerCenter=16.25,back=-14.5,front=-1.8;
  const w=makerRight-makerLeft,depth=front-back,mid=(back+front)/2,gap=3.4;
  corridorTile(34,4,26,0);solid(.24,4.9,4,43,2.45,0,white);
  for(const x of [13,23,33,40])lamp(x,4.2,0,'makerCorridor');
  const makerStart=checkpoint();
  corridorTile(w,depth,makerCenter,mid);
  solid(w,4.2,.24,makerCenter,2.1,back,white);
  solid(.24,4.2,depth,makerRight,2.1,mid,white);
  // A parede da recepção já fecha x=9 entre z=-8 e -1.8.
  solid(.24,4.2,depth,makerLeft,2.1,mid,white);
  const flank=(w-gap)/2;
  solid(flank,4.2,.24,makerLeft+flank/2,2.1,front,white);
  solid(flank,4.2,.24,makerRight-flank/2,2.1,front,white);
  box(gap,.8,.24,makerCenter,3.8,front,white);
  box(gap+.15,.15,.3,makerCenter,3.34,front,orange);
  const label=sign('SALA MAKER',makerCenter,3.75,front+.16,4.2,.42);label.material.side=T.DoubleSide;label.userData.makerSign=true;

  for(const x of [12.5,20])for(const z of [-5,-10.6])lamp(x,3.95,z,'maker');
  const makerDoor=glass(gap-.12,3.25,.12,makerCenter,1.65,front);
  marks.makerDoor={x:makerCenter,z:-.65};marks.makerEntry={x:makerCenter,z:.1};marks.makerPCs=[];
  for(let i=0;i<10;i++){
    const x=11.2+(i%5)*2.55,z=i<5?-12.2:-7.6;
    solid(1.95,.13,1.08,x,.85,z,0x344b60);
    for(const dx of [-.78,.78])for(const dz of [-.4,.4])box(.11,.8,.11,x+dx,.4,z+dz,0x223341);
    deskMonitor(x,.85,z);box(.42,.66,.72,x+.68,.46,z,0x182838);
    box(.035,.12,.38,x+.92,.55,z,0x36aaff);chair(x,z+1.15);
    sign('PC '+(i+1)+(i===0?' · ARENA':i===1?' · COOP':''),x,1.8,z,1.9,.32);
    marks.makerPCs.push({x,z:z+2.05});
  }
  // Duas bancadas frontais deixam a entrada central e o acesso aos PCs livres.
  for(const x of [12,20.5]){
    solid(3.6,.16,1.05,x,.92,-3.6,0x8f643e);
    for(const dx of [-1.5,1.5])for(const dz of [-.4,.4])box(.12,.85,.12,x+dx,.43,-3.6+dz,0x273949);
    for(const dx of [-.8,.8]){box(.55,.28,.55,x+dx,1.16,-3.6,0x4f81c7);box(.28,.08,.28,x+dx,1.38,-3.6,0xeff6ff);}
  }
  for(const x of [11.5,16.25,21]){box(2.1,.09,.42,x,2.2,-14.15,0x9a6d41);box(2.1,.09,.42,x,2.75,-14.15,0x9a6d41);}
  for(const [x,c] of [[10.7,0x36aaff],[12,0xffb54a],[15.5,0x43c678],[16.9,0xff6f61],[20.4,0x36aaff],[21.6,0xf4d35e]]){box(.38,.38,.38,x,2.42,-13.9,c);box(.38,.38,.38,x,2.97,-13.9,c);}
  sign('PROTÓTIPOS',11.7,3.45,-14.08,2.4,.28);sign('ROBÓTICA',16.25,3.45,-14.08,2.1,.28);sign('ELETRÔNICA',20.8,3.45,-14.08,2.4,.28);

  const mx=14/14.5,mz=10/12.7,mtx=19-9*mx,mtz=-12+14.5*mz;
  relocate(makerStart,mx,mz,mtx,mtz);
  for(const point of marks.makerPCs){point.x=point.x*mx+mtx;point.z=point.z*mz+mtz;}
  marks.makerDoor={x:26,z:-.8};marks.makerEntry={x:26,z:0};
  // Additional rooms, matching the six-room wing in the supplied plan.
  function extraRoom(x1,x2,side,name,zone,furnished=false){const z1=side<0?-12:2,z2=side<0?-2:12,zc=(z1+z2)/2,xc=(x1+x2)/2,door=side<0?z2:z1;
    corridorTile(x2-x1,10,xc,zc);solid(.24,4.9,10,x1,2.45,zc,white);solid(.24,4.9,10,x2,2.45,zc,white);solid(x2-x1,4.9,.24,xc,2.45,side<0?z1:z2,white);wallDoor(x1,x2,door,xc,3.2);const plate=sign(name,xc,3.8,door-side*.15,Math.min(x2-x1-1,5.6),.5);plate.rotation.y=side>0?Math.PI:0;plate.material.side=T.DoubleSide;plate.userData.alwaysVisible=false;lamp(xc,4.2,zc,zone);
    if(furnished)for(const dx of [-2,2])for(const dz of [-2,2]){solid(2.7,.14,1.05,xc+dx,.85,zc+dz,0x8f643e);deskMonitor(xc+dx,.95,zc+dz);chair(xc+dx,zc+dz+1.05);}}
  extraRoom(9,19,-1,'SALA VAZIA','emptyNorth1');extraRoom(33,43,-1,'SALA VAZIA','emptyNorth2');extraRoom(9,19,1,'SALA VAZIA','emptySouth');extraRoom(33,43,1,'SALA MAKER 02','maker2',true);
  // Laboratório de eletricidade em frente à Maker, acessível pelo corredor.
  const electricStart=checkpoint();
  corridorTile(14.5,10.8,16.25,7.2);
  solid(.24,4.2,10.8,23.5,2.1,7.2,white);
  solid(.24,4.2,10.8,9,2.1,7.2,white);
  wallDoor(9,23.5,1.8,16.25,3.4,4.2);
  solid(14.5,4.2,.24,16.25,2.1,12.6,white);

  const es=sign('SALA DE CORRENTE ELÉTRICA',16.25,3.72,1.76,4.9,.42);es.material.side=T.DoubleSide;es.userData.electricSign=true;
  
  // Bancadas perimetrais: centro livre, acesso pelo corredor preservado.
  const electricStations=[];
  function electricBench(x,z,angle,type){
    const turn=(u,v)=>[x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle)];
    const piece=(w,h,d,u,y,v,c)=>{const [px,pz]=turn(u,v);const m=box(w,h,d,px,y,pz,c);m.rotation.y=angle;return m;};
    piece(3.15,.15,1.15,0,.9,0,0x476079);addCollider(x,z,Math.abs(Math.cos(angle))>.5?3.15:1.15,Math.abs(Math.cos(angle))>.5?1.15:3.15);
    for(const u of [-1.4,1.4])for(const v of [-.43,.43])piece(.12,.83,.12,u,.42,v,0x26394a);
    piece(2.85,.045,.87,0,1,0,0x38765c);
    // Fonte de bancada, osciloscópio, multímetro e protoboard decorativos.
    piece(.72,.58,.48,-1.05,1.25,-.25,0x354554);piece(.49,.18,.025,-1.05,1.35,.005,0x9bd8a5);
    for(const u of [-1.24,-.89])piece(.075,.075,.04,u,1.13,.02,u< -1?0xe85a42:0x111b24);
    piece(.85,.65,.52,0,1.29,-.24,0x293e52);piece(.59,.38,.025,-.07,1.35,.035,0x164e50);
    for(let j=0;j<7;j++)piece(.075,.022,.029,-.32+j*.08,1.35+Math.sin(j*1.1)*.11,.053,0x8af4ab);
    piece(.10,.10,.03,.33,1.18,.04,0xa6b4bf);
    piece(.43,.13,.65,.95,1.04,.15,0xe8a32b);piece(.31,.025,.20,.95,1.12,.01,0xb7d6a1);piece(.16,.025,.16,.95,1.12,.24,0x26333c);
    piece(.65,.06,.28,-.2,1.04,.34,0xdce1e5);for(let j=0;j<8;j++)for(const v of [.29,.39])piece(.025,.014,.025,-.48+j*.08,1.08,v,0x334555);
    piece(.16,.12,.18,.25,1.09,.32,type%2?0xd64e44:0x51b6e2);
    piece(.38,.05,.07,1.05,1.04,-.35,0xd14e43);piece(.38,.05,.07,1.05,1.04,-.45,0x202833);
    const [cx,cz]=turn(0,1.05);chair(cx,cz);electricStations.push({x:cx,z:cz});
  }
  for(const x of [11.2,14.6,18,21.4])electricBench(x,11.65,Math.PI,0);
  for(const z of [4.1,7.7])electricBench(22.55,z,-Math.PI/2,1);
  electricBench(9.95,10.35,Math.PI/2,2);
  for(const x of [12,16.25,20.5])for(const z of [4.5,9.5])lamp(x,3.95,z,'electric');
  // Armários e instrumentos na parede de fundo, fora do corredor de circulação.
  for(const x of [11.2,14.6,18,21.4]){box(2.7,.12,.45,x,2.55,12.25,0x8d6748);for(let j=0;j<4;j++)box(.40,.36,.34,x-.85+j*.55,2.8,12.23,[0x50758e,0xe3a53c,0x435465,0x63a98b][j]);}
  marks.electricDesk={x:16.25,z:5};marks.electricDesks=electricStations;
  const elSign=sign('ELETRICIDADE · ELETRÔNICA',16.25,3.45,12.43,4.8,.42);elSign.rotation.y=Math.PI;elSign.userData.electricSign=true;
  const ex=14/14.5,ez=10/10.8,etx=19-9*ex,etz=2-1.8*ez;
  relocate(electricStart,ex,ez,etx,etz);
  for(const point of [marks.electricDesk,...marks.electricDesks]){point.x=point.x*ex+etx;point.z=point.z*ez+etz;}
  // Dois banheiros na extremidade esquerda, portas para a área da cantina.
  for(const side of [-1,1]){const z=side*9;solid(.24,4.2,6,-45.5,2.1,z,white);wallDoor(-49,-45.5,side*6,-47.25,1.8,4.2);const plate=sign('BANHEIRO',-47.25,3.7,side*5.84,3.25,.5);plate.material.side=T.DoubleSide;for(const x of [-47.8,-46.5]){box(.65,.42,.85,x,.45,z,0xf1f3f5);box(.72,.12,.82,x,.72,z,0xe9eced);box(.65,.8,.24,x,.67,z+side*.5,0xf1f3f5);}lamp(-47.25,3.95,z,'patio');}
  // Balcões em L e bancos vermelhos da recepção.
  for(const side of [-1,1]){marbleDesk(1.05,1.08,4.4,side*3.4,.56,-8.1);const seat=box(1.0,.42,3.4,side*6.6,.58,7.2,0xb52530);seat.rotation.y=side*.50;const back=box(.22,.82,3.4,side*7.0,.95,7.2,0xa71d29);back.rotation.y=side*.50;addCollider(side*6.6,7.2,1.8,3.4);}
  // Remove old flat corridor roofs; barrel covers are the sole main roof.
  const corridorRoofs=scene.children.filter(o=>o.isMesh&&o.geometry?.parameters?.width===4.7);corridorRoofs.forEach(o=>{o.userData.exteriorOnly=true;});
  // Tech Store física no jardim frontal, fora dos corredores de aula.
  corridorTile(3,10,10.5,21); corridorTile(12,9,11,30);
  const shopBlue=0x173e61, shopGold=0xf6a52e;
  solid(.24,3.6,9,5,1.8,30,white);solid(.24,3.6,9,17,1.8,30,white);
  solid(12,3.6,.24,11,1.8,25.5,white);
  for(const x of [7.1,14.9]){solid(4.2,.65,.24,x,.325,34.5,shopBlue);glass(4.2,2.55,.16,x,1.94,34.5);addCollider(x,34.5,4.2,.24);}
  box(12,.65,.35,11,3.32,34.5,shopBlue);box(12.4,.14,.5,11,3.72,34.5,shopGold);
  const shopRoof=box(12.4,.22,9.4,11,3.82,30,shopBlue);shopRoof.userData.exteriorOnly=true;
  const shopSign=sign('TECH STORE',11,3.32,34.71,4.5,.57);shopSign.userData.shopSign=true;
  const shopInside=sign('TECH STORE · PETS & ESTILO',11,2.85,25.68,5,.45);shopInside.userData.shopSign=true;
  for(const x of [7,11,15])lamp(x,3.5,30,'shop',true);
  // Balcão e vendedor voxel.
  solid(2.6,.95,.85,11,.48,27.1,shopBlue);box(2.7,.12,.95,11,1.02,27.1,shopGold);deskMonitor(11.8,1.09,27.1);
  box(.52,.61,.3,10.6,1.13,26.35,0x269a91);box(.4,.4,.37,10.6,1.65,26.35,0xd3a17d);box(.44,.13,.4,10.6,1.89,26.35,0x342820);
  for(const dx of [-.12,.12]){box(.05,.055,.025,10.6+dx,1.67,26.55,0x24323b);box(.17,.55,.23,10.6+dx,.55,26.35,shopBlue);box(.13,.5,.22,10.6+dx*2.8,1.15,26.35,0xd3a17d);}
  sign('ATENDIMENTO',11,2.35,26.5,2.25,.33);
  // Vitrines de roupas em manequins e acessórios.
  for(const [j,item] of window.STJShop.catalog.filter(i=>i.category==='Roupas').slice(0,8).entries()){
    const x=5.85+(j%2)*1.15,z=26.7+Math.floor(j/2)*1.65;
    box(.85,.17,.8,x,.09,z,shopBlue);box(.42,.58,.27,x,1.05,z,item.color);box(.29,.32,.28,x,1.54,z,0xd0b39c);
    for(const dx of [-.16,.16])box(.17,.53,.22,x+dx,.55,z,0x29394b);
    for(const dx of [-.28,.28])box(.14,.48,.22,x+dx,1.04,z,item.color);
    addCollider(x,z,.75,.65);
  }
  for(const z of [27,28.5,30]){solid(.8,.78,1.1,16.35,.4,z,shopBlue);box(.86,.08,1.15,16.35,.84,z,0xd8e5e7);for(let j=0;j<3;j++)box(.30,.22,.24,16.35,1.03,z-.35+j*.35,[0x36b3ac,0x724dbb,0xf6a52e][j]);}
  // Área de pets: oito animais, sobre plataformas baixas.
  const displayPets=[];
  for(const [j,item] of window.STJShop.catalog.filter(i=>i.category==='Pets').entries()){
    const x=9.2+(j%4)*1.35,z=30.5+Math.floor(j/4)*1.5;
    solid(1.12,.15,1.12,x,.08,z,0x427e72);
    const person={g:new T.Group()};person.g.position.set(x-.92,.15,z+.55);scene.add(person.g);window.STJShop.pet(T,person,item.id,0,'idle');displayPets.push({person,id:item.id});
  }
  sign('TECH PETS',11.25,2.65,30.1,2.8,.35);
  // Provador e painel espelhado estilizado.
  solid(.15,2.5,1.55,15.1,1.25,33.1,shopBlue);box(1.5,2.5,.12,16,1.25,33.9,0x8eabbc);box(1.23,2.15,.08,16,1.25,33.82,0xbcd9e6);box(1.25,.05,1.3,16,.07,33.1,0x657e92);
  sign('PROVADOR',16,2.8,33.8,1.65,.28);
  marks.shop={x:11,z:28.5};marks.shopEntry={x:11,z:33.8};
  // Visão por cômodo: geometria visual separada das colisões.
  const regions={
    reception:{minX:-9,maxX:9,minZ:-16,maxZ:16},
    corridor:{minX:-25,maxX:-9,minZ:-2,maxZ:2},
    patio:{minX:-49,maxX:-25,minZ:-12,maxZ:12},
    ti:{minX:-25,maxX:-9,minZ:2,maxZ:12.1},
    net:{minX:-25,maxX:-9,minZ:-12,maxZ:-2},
    makerCorridor:{minX:9,maxX:43,minZ:-2,maxZ:2},
    maker:{minX:19,maxX:33,minZ:-12,maxZ:-2},
    electric:{minX:19,maxX:33,minZ:2,maxZ:12},
    emptyNorth1:{minX:9,maxX:19,minZ:-12,maxZ:-2},emptyNorth2:{minX:33,maxX:43,minZ:-12,maxZ:-2},
    emptySouth:{minX:9,maxX:19,minZ:2,maxZ:12},maker2:{minX:33,maxX:43,minZ:2,maxZ:12},
    shop:{minX:5,maxX:17,minZ:25.5,maxZ:34.5}
  };
  const regionAt=(x,z)=>Object.keys(regions).find(k=>{const r=regions[k];return x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ;})||'outside';
  scene.updateMatrixWorld(true);
  const visual=scene.children.filter(o=>o.isMesh||o.isGroup).map(o=>{
    const bounds=new T.Box3().setFromObject(o), center=bounds.getCenter(new T.Vector3()), size=bounds.getSize(new T.Vector3());
    const memberships=Object.keys(regions).filter(k=>{const r=regions[k];return center.x>=r.minX-.22&&center.x<=r.maxX+.22&&center.z>=r.minZ-.22&&center.z<=r.maxZ+.22;});
    const materials=[];o.traverse(m=>{if(m.isMesh&&m.material){const list=Array.isArray(m.material)?m.material:[m.material];const copies=list.map(mat=>{const c=mat.clone();if(c.color)materials.push({mat:c,color:c.color.clone()});return c;});m.material=Array.isArray(m.material)?copies:copies[0];}});
    return {o,bounds,center,size,memberships,materials};
  });
  const background=new T.Color(0x0b172b), day=new T.Color(0x9ec9ed);
  let activeRegion='outside', previousRegion=null,previousImmersive=false;
  function applyView(p,running,camera,immersive=false,assemblyActive=false){
    activeRegion=running?regionAt(p.x,p.z):'outside';
    const inside=activeRegion!=='outside';
    scene.background.copy(inside?background:day);scene.fog.color.copy(inside?background:day);
    const r=regions[activeRegion];
    for(const {l,zone,power} of localLights){l.intensity=zone===activeRegion?power*(activeRegion==='outside'?1:.65):0;l.visible=zone===activeRegion;}
    for(const v of visual){
      const {o,bounds,center,size,memberships,materials}=v;
      if(assemblyActive&&o.userData.assemblyOriginalDesk){o.visible=false;continue;}
      if(o.userData.shopSign){o.visible=!inside||activeRegion==='shop';continue;}
      if(o.userData.electricSign){o.visible=!inside||['electric','makerCorridor','reception'].includes(activeRegion);continue;}
      if(o.userData.makerSign){o.visible=!inside||activeRegion==='maker'||activeRegion==='makerCorridor'||activeRegion==='reception';continue;}
      if(o.userData.exteriorOnly){o.visible=!inside||(immersive&&o===roof);continue;}
      if(corridorRoofs.includes(o)){if(inside)o.visible=false;continue;}
      if(o.userData.lightFixture){o.visible=o.userData.lightFixture===activeRegion;continue;}
      if(o.userData && o.userData.alwaysVisible){ o.visible=true; if(camera)o.quaternion.copy(camera.quaternion); o.material.depthTest=false; o.material.depthWrite=false; o.renderOrder=100; continue; }
      const isTIDoor=tiLeaves.includes(o);
      const active=memberships.includes(activeRegion)||(isTIDoor&&(activeRegion==='ti'||activeRegion==='patio'));
      if(activeRegion!==previousRegion||immersive!==previousImmersive){for(const {mat,color} of materials)mat.color.copy(color).multiplyScalar(!immersive&&inside&&!active?.12:1);}
      o.visible=true;
      if(!inside||immersive)continue;
      // Mantém apenas piso/silhueta escura nos cômodos fora do foco.
      if(!active){o.visible=size.y<.32&&bounds.max.y<.45;continue;}
      const wall=size.y>2.25&&(size.x<.48||size.z<.48);
      const overhead=bounds.min.y>3.3;
      // Frente do cômodo em corte, preservando paredes laterais e do fundo.
      const front=wall&&size.z<.48&&center.z>=r.maxZ-.55;
      if(!isTIDoor&&(front||overhead)){o.visible=false;continue;}
      // Paredes que interceptam a linha de visão da câmera ao personagem.
      if(!isTIDoor&&wall&&camera){const target=new T.Vector3(p.x,1.35,p.z);const delta=target.clone().sub(camera.position);const length=delta.length();const ray=new T.Ray(camera.position,delta.normalize());const hit=ray.intersectBox(bounds,new T.Vector3());if(hit&&hit.distanceTo(camera.position)<length-.3)o.visible=false;}
    }
    previousRegion=activeRegion;previousImmersive=immersive;
    return activeRegion;
  }
  return {
    marks, regions, regionAt, applyView, updateShadowLight,
    makerDoor,
    update(p,dt,running,flags){
      for(const {person,id} of displayPets)window.STJShop.pet(T,person,id,performance.now(),'idle');
      for(let i=0;i<netLeds.length;i++)netLeds[i].material.color.setHex(Math.sin(performance.now()*.004+i*1.7)>-.5?0x52e898:0x23473a);
      const insideLobby = Math.abs(p.x) < 8.4 && Math.abs(p.z) < 7.2;
      roof.visible = !running || regionAt(p.x,p.z)==='outside';
      corridorRoofs.forEach(o => o.visible = !running || Math.abs(p.x)>3.4 || p.z<6 || p.z>26);
      const gateGoal=!!(flags&&flags.greeted);if(running&&gateGoal!==!!gate.soundGoal){gate.soundGoal=gateGoal;flags?.onDoor?.(0,21.2);}
      gate.open = T.MathUtils.lerp(gate.open, flags && flags.greeted ? 1 : 0, 1-Math.exp(-dt*7));
      gate.leaves.forEach((g,i)=> g.position.x = (i?1:-1) * (.55 + gate.open * .82));
      for(const d of doorFrames){
        const near = Math.abs(p.x-(d.x||0)) < 2.7 && Math.abs(p.z-d.z) < 2.6;
        if(running&&near!==!!d.soundGoal){d.soundGoal=near;flags?.onDoor?.(d.x||0,d.z);}
        d.open = T.MathUtils.lerp(d.open, near ? 1 : 0, 1-Math.exp(-dt*8));
        d.leaves.forEach((g,i)=> g.position.x = (d.x||0)+(i?1:-1) * (d.baseX + d.open*d.openDist));
      }
    },
    doorBlocked(x,z,flags){
      if(!(flags && flags.greeted) && Math.abs(z-21.2)<.45 && Math.abs(x)<1.2) return true;
      return doorFrames.some(d=>Math.abs(z-d.z)<.5 && Math.abs(x-(d.x||0))<d.blockHalf && d.open<.8);
    }
  };
};
