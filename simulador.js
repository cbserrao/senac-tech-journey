(function(){'use strict';
if (!window.THREE) { document.body.textContent='Não foi possível carregar Three.js.'; return; }
const APP_VERSION='v5.5.8';
const T=window.THREE, root=document.createElement('div');
root.id='tech-journey'; root.dataset.version=APP_VERSION; root.style.cssText='position:fixed;inset:0;overflow:hidden;background:#122943;color:white;font:16px Arial,sans-serif;touch-action:none';
document.body.append(root);
const scene=new T.Scene(); scene.background=new T.Color(0x9ec9ed); scene.fog=new T.Fog(0x9ec9ed,65,145);
const camera=new T.PerspectiveCamera(48,1,.1,190), renderer=new T.WebGLRenderer({antialias:true});
renderer.domElement.style.cssText='width:100%;height:100%;image-rendering:auto;display:block'; root.append(renderer.domElement);
const versionBadge=document.createElement('div'); versionBadge.id='tj-version'; versionBadge.textContent='Versão '+APP_VERSION; versionBadge.style.cssText='position:absolute;left:50%;top:66px;transform:translateX(-50%);z-index:8;background:#102849e8;border:1px solid #f7941d;color:#fff;padding:5px 10px;border-radius:999px;font:12px Arial,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.28);pointer-events:none'; root.append(versionBadge);
// Sombras e reflexos: mapa de sombra localizado e ambiente refletido procedural.
const compactGraphics=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)|| (navigator.maxTouchPoints>1 && innerWidth<1100);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.outputColorSpace=T.SRGBColorSpace;
const ambient=new T.HemisphereLight(0xffffff,0x778599,1.4); scene.add(ambient);
const sun=new T.DirectionalLight(0xffefd2,2.15); scene.add(sun,sun.target);
sun.castShadow=true; sun.shadow.mapSize.set(compactGraphics?512:2048,compactGraphics?512:2048);
Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.5,far:65});
sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias=-.00035; sun.shadow.normalBias=.022;
// Cubemap sintético: painéis claros, céu e chão. Não exige imagens externas.
function reflectionMap(){const faces=Array.from({length:6},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const grad=g.createLinearGradient(0,0,0,128);grad.addColorStop(0,i===2?'#eef6ff':'#91abc1');grad.addColorStop(.55,'#64788a');grad.addColorStop(1,'#303943');g.fillStyle=grad;g.fillRect(0,0,128,128);if(i!==3){g.fillStyle='#e9f3ff';g.fillRect(12,14,30,67);g.fillStyle='#b9d3e5';g.fillRect(75,10,35,46);}return c;});const tex=new T.CubeTexture(faces);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;return tex;}
const reflectedEnvironment=reflectionMap();
const metallicColors=new Set([0x9ea5ab,0x9aa5ab,0xaeb9c3,0xc1ccd3,0xaab7c0,0x93a8b3,0xcfd7dc,0x748592,0x687782,0xc0c9d0]);
const woodColors=new Set([0xc1a77d,0xc5a67d,0xb67d48,0xa77d56]);
function surfaceMaterial(c,w,h,d){const floor=h<=.08&&w>.5&&d>.5;const metal=metallicColors.has(c);const wood=woodColors.has(c);return new T.MeshPhongMaterial({color:c,shininess:metal?85:floor?45:wood?25:18,specular:metal?0xaaaaaa:floor?0x393939:0x252525,envMap:metal||floor?reflectedEnvironment:null,reflectivity:metal?.28:floor?.075:0});}
function box(w,h,d,x,y,z,c,parent=scene){const m=new T.Mesh(new T.BoxGeometry(w,h,d),surfaceMaterial(c,w,h,d));m.position.set(x,y,z);m.castShadow=h>.12&&!(h<.25&&w>4&&d>4);m.receiveShadow=true;parent.add(m);return m;}
function tube(parent,points,c,rad=.035,segments=24){const mesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),segments,rad,10,false),surfaceMaterial(c,.1,.1,.1)); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;}
function configureSurfaces(root){root.traverse(m=>{if(!m.isMesh)return;const mat=m.material;if(mat.isMeshBasicMaterial){m.castShadow=false;m.receiveShadow=false;return;}m.receiveShadow=true;if(mat.transparent){m.castShadow=false;mat.envMap=reflectedEnvironment;mat.reflectivity=.24;mat.shininess=110;mat.specular=new T.Color(0xc5e4ff);mat.needsUpdate=true;}else if(!m.geometry.parameters||!('width' in m.geometry.parameters)){m.castShadow=true;}});}

const walls=[];
function sign(txt,x,y,z,w,h){const c=document.createElement('canvas'); c.width=512; c.height=128; const ctx=c.getContext('2d'); ctx.fillStyle='#07529b'; ctx.fillRect(0,0,512,128); ctx.fillStyle='#fff'; ctx.font='bold 70px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt,256,64,490); const tex=new T.CanvasTexture(c); tex.magFilter=T.NearestFilter; const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true})); m.position.set(x,y,z); scene.add(m); return m; }
const world=window.criarCenarioTech(T,scene,box,walls,sign);
configureSurfaces(scene);

const rawPersonBox=box;
function detailedPerson(x,z,style){
  const rawBox=rawPersonBox;
  const shadeSafe=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
  function box(w,h,d,x,y,z,c,parent){
    const m=rawBox(w,h,d,x,y,z,c,parent);
    if(Math.min(w,h,d)>=(compactGraphics?.23:.12)){
      const b=Math.min(.052,w*.15,h*.15,d*.15), shape=new T.Shape();
      shape.moveTo(-w/2+b,-h/2+b);shape.lineTo(w/2-b,-h/2+b);shape.lineTo(w/2-b,h/2-b);shape.lineTo(-w/2+b,h/2-b);shape.closePath();
      const geo=new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1,curveSegments:1});geo.translate(0,0,-d/2+b);m.geometry.dispose();m.geometry=geo;
    }return m;
  }
  const g=new T.Group(); g.position.set(x,.1,z); scene.add(g);
  const skin=style.skin ?? 0xc9956e, shirt=style.shirt ?? 0xf7941d, pants=style.pants ?? 0x253956, shoes=style.shoes || 0x222b36, hair=style.hair ?? 0x38291f;
  const accent = style.accent || 0xffffff, badge = style.badge || false, tie = style.tie || false, cap = style.cap || false;

  // Superfícies facetadas por anéis: ombros, cintura e mandíbula esculpidos.
  function sculpt(rings,c,parent=g){
    const vertices=[],indices=[];
    for(const [y,w,d,z=0] of rings){const q=.19;for(const [xx,zz] of [[-1+q,-1],[1-q,-1],[1,-1+q],[1,1-q],[1-q,1],[-1+q,1],[-1,1-q],[-1,-1+q]])vertices.push(xx*w/2,y,z+zz*d/2);}
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<8;k++){const a=j*8+k,b=j*8+(k+1)%8;indices.push(a,a+8,b,b,a+8,b+8);}
    for(let k=1;k<7;k++){indices.push(0,k,k+1);const n=(rings.length-1)*8;indices.push(n,n+k+1,n+k);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);const flat=geo.toNonIndexed();geo.dispose();flat.computeVertexNormals();
    const m=new T.Mesh(flat,surfaceMaterial(c,.4,.4,.4));m.material.shininess=9;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  }
  const shade=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
  sculpt([[.79,.56,.35],[.91,.60,.40],[1.14,.63,.44],[1.36,.72,.45],[1.48,.63,.39],[1.52,.30,.29]],shirt);
  box(.55,.035,.38,0,.82,0,shade(shirt,.78),g);
  for(const side of [-1,1]){
    const collar=box(.16,.13,.065,side*.085,1.475,.212,accent,g);collar.rotation.z=side*.48;
    if(!['striped','labcoat','suit','vest'].includes(style.outfit)){
      box(.17,.12,.025,side*.21,1.19,.233,shade(shirt,.87),g);
      box(.18,.035,.04,side*.21,1.25,.24,shade(shirt,1.12),g);
    }
  }
  box(.055,.22,.025,0,1.36,.237,shade(shirt,.85),g);
  for(let j=0;j<3;j++)box(.027,.027,.022,0,1.43-j*.074,.255,0xdedee1,g);
  if(badge)box(.11,.12,.035,.21,1.35,.245,0xeff5ff,g);
  if(tie){box(.07,.18,.03,0,1.25,.26,0x0c3258,g);box(.10,.13,.03,0,1.1,.26,0x0c3258,g);}
  sculpt([[1.48,.18,.17],[1.65,.23,.20]],skin);
  sculpt([[1.63,.34,.37,.025],[1.71,.47,.48,.02],[1.84,.55,.55],[2.02,.57,.57],[2.13,.53,.54],[2.19,.43,.45]],skin);
  for(const side of [-1,1]){
    box(.163,.151,.027,side*.143,1.95,.293,0xfff5e8,g);
    box(.091,.121,.026,side*.143,1.95,.312,shade(hair,1.5),g);
    box(.050,.089,.022,side*.143,1.95,.329,0x101621,g);
    box(.025,.033,.014,side*.143-.018,1.98,.343,0xffffff,g);
    box(.012,.014,.009,side*.143+.018,1.927,.344,0xffffff,g);
    const brow=box(.165,.046,.048,side*.143,2.065,.292,hair,g);brow.rotation.z=side*-.08;
    sculpt([[1.78,.073,.105],[1.82,.105,.14],[1.95,.105,.14],[1.99,.07,.10]],skin,newEar(side));
    box(.022,.08,.075,side*.325,1.885,.013,shade(skin,.76),g);
  }
  function newEar(side){const ear=new T.Group();ear.position.x=side*.286;g.add(ear);return ear;}
  sculpt([[1.805,.115,.055,.32],[1.84,.124,.12,.33],[1.91,.075,.08,.31],[1.96,.055,.035,.29]],skin);
  box(.19,.048,.026,0,1.755,.272,0x63372d,g);
  box(.15,.025,.018,0,1.765,.290,0xfff1df,g);
  for(const side of [-1,1])box(.03,.029,.02,side*.092,1.778,.27,0x63372d,g);
  sculpt([[.70,.57,.36],[.79,.63,.42],[.85,.62,.41]],pants);
  box(.63,.065,.43,0,.80,0,shade(pants,.50),g);
  box(.13,.085,.045,0,.80,.235,0x9ca5af,g);box(.075,.043,.020,0,.80,.261,shade(pants,.55),g);
  for(const side of [-1,1])box(.045,.10,.033,side*.21,.80,.22,pants,g);
  // Cabelo e acessórios personalizáveis (modelos voxel).
  const hs=style.hairStyle||'short';
  const ac=(id,fallback)=>style.accessoryColors?.[id]??fallback;
  const equipped=new Set(Array.isArray(style.accessories)?style.accessories:[style.accessory]);
  if(hs!=='bald'){
    if(hs==='mohawk'){box(.18,.35,.6,0,2.29,0,hair,g);}
    else{box(.68,.16,.64,0,2.2,0,hair,g);box(.08,.24,.56,-.3,2.02,0,hair,g);box(.08,.24,.56,.3,2.02,0,hair,g);}
    if(hs==='long'){box(.65,.74,.17,0,1.86,-.31,hair,g);for(const side of [-1,1])box(.12,.53,.43,side*.32,1.88,-.05,hair,g);}
    if(hs==='curly')for(let i=0;i<5;i++)for(let j=0;j<4;j++)box(.17,.17,.17,(i-2)*.14,2.28+((i+j)%2)*.06,(j-1.5)*.15,hair,g);
    if(hs==='bun')box(.34,.3,.32,0,2.36,-.25,hair,g);
  }
  if(['short','sidepart','fade'].includes(hs)){
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const xx=(i-2)*.118,zz=-.18+j*.17;
      const h=.10+.035*((i+j)%3)+.055*j;
      const m=box(.142,h,.19,xx,2.245+h*.25,zz,shade(hair,.89+.075*((i*3+j)%4)),g);m.rotation.x=-.12*j;
    }
    for(const side of [-1,1])for(let j=0;j<3;j++)box(.10,.11,.17,side*.29,2.09-j*.045,-.18+j*.12,shade(hair,.86+j*.08),g);
  }
  if(hs==='fade'){box(.59,.12,.57,0,2.28,0,hair,g);}
  if(hs==='sidepart'){box(.38,.15,.61,-.13,2.3,0,hair,g);box(.27,.08,.61,.18,2.27,0,hair,g);}
  if(hs==='afro')for(let i=0;i<5;i++)for(let j=0;j<5;j++){box(.19,.23,.19,(i-2)*.16,2.30+.10*(1-Math.abs(i-2)/2),(j-2)*.15,hair,g);}
  if(hs==='bob'){box(.65,.45,.16,0,1.99,-.32,hair,g);for(const k of [-1,1])box(.12,.43,.54,k*.34,2,0,hair,g);}
  if(hs==='ponytail'){box(.19,.19,.22,0,2.19,-.38,shirt,g);box(.23,.62,.23,0,1.91,-.47,hair,g);}
  if(hs==='braids')for(const k of [-1,1])for(let j=0;j<5;j++)box(.12,.14,.14,k*.35,2.03-j*.13,-.07+(j%2)*.035,hair,g);
  if(hs==='spiky')for(let j=0;j<5;j++)for(let k=0;k<3;k++)box(.12,.13+((j+k)%3)*.08,.15,(j-2)*.14,2.31,(k-1)*.19,hair,g);
  if(hs==='fringe')for(let j=0;j<4;j++)box(.14,.21-j*.035,.10,-.23+j*.15,2.08,.33,hair,g);
  // Barba em volumes facetados, sem mudar os estilos de cabelo.
  const beard=style.beardStyle||'clean';
  if(beard!=='clean'){
    const bc=shade(hair,beard==='stubble'?1.35:.88);
    if(beard==='full'||beard==='stubble'){
      for(const k of [-1,1]){
        box(.10,.25,.39,k*.255,1.80,-.01,bc,g);
        box(.14,.13,.075,k*.17,1.735,.245,bc,g);
      }
      box(.45,.10,.39,0,1.67,.015,bc,g);
    }
    if(beard==='full'||beard==='goatee'){
      box(.25,.048,.045,0,1.81,.30,bc,g);
      box(.22,.09,.066,0,1.70,.267,bc,g);
      for(const k of [-1,1])box(.047,.095,.045,k*.115,1.755,.292,bc,g);
    }
  }
  if(equipped.has('sunglasses')){for(const k of [-1,1])box(.24,.14,.045,k*.145,1.93,.33,0x121923,g);box(.12,.035,.04,0,1.94,.34,ac('sunglasses',0x222222),g);}
  if(equipped.has('beanie')){box(.74,.19,.69,0,2.25,0,ac('beanie',shirt),g);box(.6,.19,.56,0,2.41,0,ac('beanie',shirt),g);}
  if(equipped.has('headband'))box(.7,.09,.66,0,2.12,0,ac('headband',shirt),g);
  if(equipped.has('necklace')){for(const k of [-1,1]){const m=box(.035,.25,.035,k*.08,1.42,.27,ac('necklace',0xe4bc60),g);m.rotation.z=k*.45;}box(.09,.09,.04,0,1.30,.28,ac('necklace',0xe4bc60),g);}
  if(equipped.has('scarf')){box(.44,.15,.48,0,1.55,0,ac('scarf',0xbb4256),g);box(.14,.42,.06,.12,1.31,.28,ac('scarf',0xbb4256),g);}
  if(equipped.has('mask')){box(.43,.19,.055,0,1.79,.32,ac('mask',0x99c4d7),g);}
  if(equipped.has('earrings'))for(const k of [-1,1])box(.075,.09,.07,k*.32,1.75,0,ac('earrings',0xe4bc60),g);
  if(equipped.has('badge')){box(.035,.38,.04,0,1.36,.28,ac('badge',0x435e79),g);box(.17,.21,.05,0,1.12,.28,0xe8edf0,g);}
  if(['polo','social','suit','labcoat','vest','sport','striped','sweater'].includes(style.outfit)){
    const o=style.outfit;
    if(o==='polo'||o==='social'||o==='suit'){for(const k of [-1,1]){const m=box(.17,.13,.055,k*.1,1.46,.27,0xf0f1f2,g);m.rotation.z=k*.4;}for(let j=0;j<4;j++)box(.035,.035,.04,0,1.39-j*.11,.26,0xe3e8ed,g);}
    if(o==='suit'){box(.19,.59,.04,0,1.17,.28,0xf0f1f2,g);box(.065,.42,.045,0,1.3,.31,0x233a58,g);}
    if(o==='labcoat'){box(.69,.72,.05,0,1.15,.26,shirt,g);box(.035,.71,.04,0,1.15,.30,0x8897a6,g);box(.18,.14,.05,.22,1.30,.30,0xc5d2df,g);}
    if(o==='vest'){for(const k of [-1,1]){box(.29,.65,.05,k*.20,1.14,.27,0x435568,g);box(.19,.13,.05,k*.20,1.03,.31,0x7c8b95,g);}}
    if(o==='sport')for(const k of [-1,1])box(.09,.68,.045,k*.27,1.15,.26,0xf0f1f2,g);
    if(o==='striped')for(let j=0;j<4;j++)box(.72,.065,.045,0,.88+j*.17,.26,0xf0f1f2,g);
    if(o==='polo'){box(.23,.12,.045,.19,1.24,.26,shade(shirt,.65),g);}if(o==='social'){box(.035,.55,.05,0,1.18,.27,shade(shirt,.7),g);}if(o==='sweater'){box(.72,.10,.48,0,.82,0,accent,g);box(.37,.08,.05,0,1.44,.26,accent,g);}
  }
  if(equipped.has('glasses')){for(const side of [-1,1]){
    const xx=side*.145;for(const k of [-1,1]){box(.23,.024,.035,xx,1.93+k*.068,.35,ac('glasses',0x243344),g);box(.024,.14,.035,xx+k*.105,1.93,.35,ac('glasses',0x243344),g);}
    box(.025,.035,.35,side*.278,1.95,.145,ac('glasses',0x243344),g);
  }box(.085,.028,.035,0,1.95,.35,ac('glasses',0x243344),g);}
  if(equipped.has('cap')){box(.73,.12,.68,0,2.29,0,ac('cap',shirt),g);box(.48,.05,.3,0,2.24,.43,ac('cap',shirt),g);}
  if(equipped.has('headphones')){box(.72,.07,.15,0,2.34,0,ac('headphones',0x222b36),g);for(const side of [-1,1])box(.15,.32,.3,side*.37,2.02,0,ac('headphones',0x222b36),g);}
  if(equipped.has('backpack')){box(.57,.65,.27,0,1.15,-.35,ac('backpack',0x253b52),g);box(.43,.32,.09,0,1.05,-.52,ac('backpack',0x304964),g);box(.43,.035,.025,0,1.20,-.57,0x8293a4,g);box(.065,.085,.035,.16,1.16,-.58,0xf7941d,g);for(const side of [-1,1])box(.08,.65,.04,side*.22,1.16,.25,ac('backpack',0x253b52),g);}
  if(style.outfit==='hoodie'){box(.46,.26,.26,0,1.48,-.25,shirt,g);box(.34,.18,.055,0,.99,.25,shirt,g);}
  if(style.outfit==='jacket'){box(.065,.7,.04,0,1.15,.25,0xd5dbe0,g);for(const side of [-1,1])box(.17,.11,.04,side*.19,1.02,.25,0x253b52,g);}
  if(style.outfit==='uniform'){box(.15,.15,.05,.2,1.34,.26,0xffffff,g);}
  if(cap){ box(.72,.12,.68,0,2.24,0,accent,g); box(.45,.05,.22,0,2.16,.33,accent,g); }

  const legs=[],arms=[],knees=[],elbows=[];
  const ps=style.pantsStyle||'jeans',o=style.outfit||'tee';
  const longSleeve=['hoodie','jacket','suit','labcoat','sweater','social'].includes(o);
  const sleeve=o==='labcoat'?0xeceef2:shirt;
  for(const side of [-1,1]){
    const leg=new T.Group();leg.position.set(side*.17,.78,0);g.add(leg);
    const knee=new T.Group();knee.position.y=-.32;leg.add(knee);
    const pw=ps==='cargo'?.32:ps==='socialPants'?.27:.29;
    sculpt([[-.33,pw*.80,.26],[-.23,pw*.92,.30],[-.07,pw,.34],[.025,pw*.96,.33]],pants,leg);
    sculpt([[-.32,pw*.72,.24],[-.22,pw*.83,.28],[-.09,pw*.91,.29],[.025,pw*.80,.27]],ps==='shorts'?skin:pants,knee);
    if(ps==='jogger'){box(.23,.11,.28,0,-.29,0,shade(pants,.55),knee);box(.04,.24,.025,side*.11,-.13,.17,0xe3e6ed,leg);}if(ps==='chino'){box(.11,.035,.025,side*.055,-.08,.176,shade(pants,.65),leg);}if(ps==='socialPants'){box(.021,.29,.021,0,-.15,.17,shade(pants,1.42),leg);box(.021,.27,.021,0,-.15,.15,shade(pants,1.42),knee);}if(ps==='cargo'){box(.10,.19,.23,side*.16,-.15,0,shade(pants,.83),leg);box(.11,.045,.24,side*.16,-.055,0,shade(pants,1.2),leg);}
    if(ps!=='shorts'){
      box(pw*.91,.065,.32,0,-.30,0,shade(pants,.75),knee);
      box(.018,.24,.018,side*pw*.46,-.15,.153,shade(pants,1.25),knee);
      box(.018,.26,.018,side*pw*.46,-.15,.168,shade(pants,1.25),leg);
      if(ps==='jeans'||ps==='socialPants')box(.065,.19,.016,0,-.15,.16,shade(pants,1.13),leg);
    }
    sculpt([[-.45,.31,.45,.07],[-.37,.31,.44,.07],[-.32,.26,.33,.035],[-.29,.23,.25,-.015]],shoes,knee);
    box(.33,.065,.47,0,-.455,.07,0x45474b,knee);box(.32,.035,.46,0,-.415,.07,0xd1d1c9,knee);
    box(.29,.06,.20,0,-.365,.18,shade(shoes,1.6),knee);
    for(let j=0;j<3;j++)box(.14,.016,.025,0,-.315,.07+j*.044,0xa7afb4,knee);
    legs.push(leg);knees.push(knee);
    const arm=new T.Group();arm.position.set(side*.43,1.43,0);g.add(arm);
    const elbow=new T.Group();elbow.position.y=-.28;arm.add(elbow);
    sculpt([[-.19,.23,.25],[-.10,.26,.29],[.025,.28,.30],[.075,.20,.23]],sleeve,arm);
    box(.245,.055,.29,0,-.18,0,shade(sleeve,.75),arm);
    box(.19,.15,.22,0,-.235,0,longSleeve?sleeve:skin,arm);
    sculpt([[-.23,.15,.17],[-.13,.19,.21],[-.035,.20,.22],[.025,.17,.19]],longSleeve?sleeve:skin,elbow);
    if(longSleeve)box(.20,.055,.23,0,-.21,0,shade(sleeve,.77),elbow);
    sculpt([[-.365,.15,.17],[-.32,.205,.22],[-.24,.20,.21],[-.20,.15,.16]],skin,elbow);
    box(.065,.12,.13,-side*.10,-.27,.065,skin,elbow);
    for(let j=0;j<3;j++)box(.014,.05,.016,-.055+j*.055,-.32,.12,shade(skin,.85),elbow);
    if(equipped.has('watch')&&side===-1){box(.21,.065,.24,0,-.21,0,ac('watch',0x252c36),elbow);box(.13,.09,.035,0,-.21,.14,0x9ac4da,elbow);}
    arms.push(arm);elbows.push(elbow);
  }

  if(style.premiumSkin)window.STJShop.skinDecor(box,g,window.STJShop.byId(style.premiumSkin));
  return {g,legs,arms,knees,elbows,premiumSkin:style.premiumSkin||''};
}

function refinePose(person,seated=false){
  person.knees.forEach((joint,i)=>{joint.rotation.x=seated?Math.PI/2:Math.max(0,-person.legs[i].rotation.x)*.85;});
  person.elbows.forEach((joint,i)=>{joint.rotation.x=seated?-.55:-Math.max(0,person.arms[i].rotation.x)*.65;});
}

function sodaCan(x,y,z,parent=scene){ box(.16,.28,.16,x,y,z,0xdce4ea,parent); box(.18,.02,.18,x,y+.15,z,0xc53f3b,parent); }
function burger(x,y,z,parent=scene){ box(.32,.08,.28,x,y,z,0xe8bb73,parent); box(.24,.11,.2,x,y+.08,z,0x7c4a27,parent); box(.32,.04,.28,x,y+.15,z,0xe8bb73,parent); }
function floatingArrow(){ const g=new T.Group(); scene.add(g); const shaft=box(.12,.75,.12,0,.42,0,0xffd34a,g); const head=new T.Mesh(new T.ConeGeometry(.34,.52,4),new T.MeshLambertMaterial({color:0xffd34a})); head.position.y=1.0; head.rotation.y=Math.PI/4; g.add(head); const ring=new T.Mesh(new T.TorusGeometry(.3,.05,6,12),new T.MeshLambertMaterial({color:0xfff0a5})); ring.rotation.x=Math.PI/2; ring.position.y=.05; g.add(ring); g.visible=false; return g; }

let player=detailedPerson(0,39,{shirt:0xf7941d,pants:0x274564,shoes:0x1d232d,hair:0x3b2a1e,accent:0x102849,badge:true});
const doorman=detailedPerson(world.marks.doorman.x, world.marks.doorman.z,{shirt:0x164d7d,pants:0x23364d,shoes:0x18202a,hair:0x222015,accent:0xf7d25c,badge:true,cap:true});
const npc=detailedPerson(world.marks.deskLeft.x, world.marks.deskLeft.z,{shirt:0x0f4d92,pants:0x24374f,shoes:0x1d232d,hair:0x31241b,accent:0xffffff,badge:true,tie:true});
const npc2=detailedPerson(world.marks.deskRight.x, world.marks.deskRight.z,{shirt:0x0f4d92,pants:0x24374f,shoes:0x1d232d,hair:0x4a2f22,accent:0xffffff,badge:true,tie:true});
doorman.g.rotation.y = 1.9; npc.g.rotation.y=0; npc2.g.rotation.y=0;

const canteenNpc1=detailedPerson(-37.16,-1.3714,{shirt:0xffffff,pants:0x263a52,shoes:0x1d232d,hair:0x302015,accent:0xf7941d,badge:true,cap:true});
const canteenNpc2=detailedPerson(-36.52,2.0571,{shirt:0xffffff,pants:0x263a52,shoes:0x1d232d,hair:0x4a2f22,accent:0xf7941d,badge:true});
const tableNpc1=detailedPerson(-44.52,-8.0571,{shirt:0x4d89c7,pants:0x2c3c51,shoes:0x212832,hair:0x38291f,accent:0xffffff});
const tableNpc2=detailedPerson(-44.52,8.4,{shirt:0x7b4aa8,pants:0x2c3c51,shoes:0x212832,hair:0x2e241c,accent:0xffffff});
canteenNpc1.g.rotation.y=-Math.PI/2; canteenNpc2.g.rotation.y=-Math.PI/2; tableNpc1.g.rotation.y=1.2; tableNpc2.g.rotation.y=1.2;
sodaCan(-42.888,1.22,-8.4); burger(-43.48,1.13,-7.989); sodaCan(-42.888,1.22,8.057); burger(-43.48,1.13,8.503);
const guideArrow=floatingArrow();guideArrow.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false;}});
const receptionNpcs=[npc,npc2], patioNpcs=[canteenNpc1,canteenNpc2,tableNpc1,tableNpc2], outsideNpcs=[doorman];


const professor=detailedPerson(-15,10.625,{shirt:0x174e80,accent:0xf7941d,badge:true,hair:0x352820}); professor.g.rotation.y=Math.PI;
const netProfessor=detailedPerson(-17.32,-7.8,{shirt:0x174e80,accent:0xf7941d,badge:true});
const state={teacherMode:false,running:false, dialog:false, greeted:false, enrolled:false, arrivedTI:false, satTI:false, lessonDone:false, assemblyDone:false, diagnosisDone:false, diagnosisCases:[false,false,false,false,false],netDone:false,crimpDone:false,networkDone:false,ipDone:false,netDiag:Array(8).fill(null), studentName:'', camDist:8.2, buildVariantCount:0,electricProgress:{},wallet:{}};
let classProgress=false;
const SAVE_KEY='senac-tech-journey-progress';
const saveFields=['greeted','enrolled','arrivedTI','lessonDone','assemblyDone','diagnosisDone','diagnosisCases','netDone','crimpDone','networkDone','ipDone','netDiag','studentName','buildVariantCount','electricProgress','wallet'];
function readSave(){try{const v=JSON.parse(localStorage.getItem(SAVE_KEY));return v&&v.enrolled===true?v:null;}catch(e){return null;}}
function saveProgress(){if(state.teacherMode||!state.enrolled)return;if(session){sendPresence();return;}if(classProgress)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(Object.fromEntries(saveFields.map(k=>[k,state[k]]))));}catch(e){console.warn('Salvamento local indisponível',e);}}
const audio=window.STJAudio;audio.mount(root);
function tone(...args){audio.note(...args);}
function sfxClick(){tone(560,.04,'triangle',.028);}
function sfxSuccess(){tone(520,.06,'triangle',.03);tone(660,.08,'triangle',.032,.05);tone(880,.11,'triangle',.028,.11);}
function sfxError(){tone(240,.08,'sawtooth',.025);tone(170,.12,'square',.02,.06);}
function sfxPower(){audio.play('power');}
let stepDistance=0;
const keys=new Set(); let last=performance.now(), walk=0;
let moveJoy={x:0,y:0,active:false};
const mobile = navigator.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod|Windows Phone|Mobile/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const ui=document.createElement('div'); ui.id='stj-start-menu'; root.append(ui);
const portalAsset=name=>new URL('assets/portal/'+name+'.png',window.STJConfig?.assetBase||new URL('./',document.baseURI)).href;
const menuStyle=document.createElement('style');menuStyle.textContent=`
#stj-start-menu{position:absolute;inset:0;box-sizing:border-box;overflow:auto;touch-action:pan-y;background:linear-gradient(110deg,#041326fa,#071d37e8 65%,#0a2746a8);padding:58px clamp(12px,3vw,50px) 58px;color:#fff;display:flex;justify-content:center;align-items:safe center}
#stj-start-menu *{box-sizing:border-box}#stj-start-menu .portal-wrap{width:min(100%,1600px);display:grid;gap:clamp(8px,1.5vh,18px);margin:auto 0}
#stj-start-menu .portal-hero{position:relative;min-height:clamp(150px,27vh,340px);display:flex;align-items:center;isolation:isolate;overflow:hidden;border-bottom:1px solid #427ca4;background:linear-gradient(90deg,#06182f 28%,transparent 78%)}
#stj-start-menu .portal-hero .portal-campus{position:absolute;right:0;top:0;width:70%;height:100%;object-fit:cover;object-position:center;z-index:-2;mask-image:linear-gradient(90deg,transparent,#000 22%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 22%)}
#stj-start-menu .portal-intro{width:47%;padding:10px 16px;border-left:3px solid #ff9c27;background:linear-gradient(90deg,#06182fed,#06182f80,transparent)}
#stj-start-menu h1{font:italic 900 clamp(26px,4.5vw,74px)/.98 Impact,'Arial Black',Arial,sans-serif!important;letter-spacing:-.025em;margin:7px 0;color:#f4f9ff;text-shadow:0 3px 0 #57768e;white-space:normal!important}#stj-start-menu h1 span{display:block;color:#ff9b20;text-shadow:0 3px 0 #a34b08}
#stj-start-menu .portal-kicker{font:bold 11px Arial;letter-spacing:2px;color:#ffb054}#stj-start-menu .portal-sub{font:bold clamp(12px,1.25vw,18px)/1.25 Arial;margin:9px 0}#stj-start-menu .portal-desc{font:clamp(11px,1.1vw,16px)/1.4 Arial;color:#c9dceb;margin:0;max-width:430px}
#stj-start-menu .portal-features{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}#stj-start-menu .portal-feature{position:relative;overflow:hidden;border:1px solid #ff9b27;border-radius:10px;background:#091e36;box-shadow:0 0 12px #ff8e1928;min-width:0}#stj-start-menu .portal-feature img{display:block;width:100%;height:clamp(48px,11vh,135px);object-fit:cover}#stj-start-menu .portal-feature b{display:block;padding:7px 6px;text-align:center;font:bold clamp(10px,1vw,15px)/1.15 Arial}#stj-start-menu .portal-feature small{display:block;color:#ffd088;text-align:center;font:10px Arial;padding:0 3px 5px}#stj-start-menu .portal-feature:last-child{border-color:#55c8ff;box-shadow:0 0 12px #44bfff44}
#stj-start-menu .portal-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}#stj-start-menu .portal-mode{position:relative;isolation:isolate;overflow:hidden;text-align:left;border:2px solid #56caff;border-radius:15px;background:linear-gradient(135deg,#163d62,#071a31 70%);color:white;box-shadow:0 0 13px #2cbcff44;min-height:clamp(105px,18vh,205px);padding:14px 10px 14px 43%;cursor:pointer;display:flex;flex-direction:column;justify-content:center;gap:7px;transition:filter .15s,transform .15s}#stj-start-menu .portal-mode:first-child{border-color:#ff9e26;box-shadow:0 0 14px #ff9d3655;background:linear-gradient(135deg,#593311,#091e36 70%)}#stj-start-menu .portal-mode img{position:absolute;z-index:-1;left:0;bottom:0;width:43%;height:100%;object-fit:contain;object-position:bottom center}#stj-start-menu .portal-mode strong{font:bold clamp(12px,1.55vw,24px)/1.1 Arial}#stj-start-menu .portal-mode span{font:clamp(10px,1.1vw,15px)/1.25 Arial;color:#d4e5f3}#stj-start-menu button:hover:not(:disabled){filter:brightness(1.2)}#stj-start-menu button:focus-visible{outline:3px solid white;outline-offset:2px}#stj-start-menu .portal-mode:hover{transform:translateY(-2px)}
#stj-start-menu .portal-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px}#stj-start-menu .portal-tools button{border:1px solid #4c82a5;border-radius:6px;background:#102b46;color:white;font:bold 12px Arial;padding:7px 12px;cursor:pointer}#stj-start-menu .portal-tools button:disabled{opacity:.5;cursor:not-allowed}#stj-start-menu #menu-info{margin:0;color:#c8dfef;font:12px/1.2 Arial;flex:1;min-width:170px;overflow-wrap:anywhere}#stj-start-menu .portal-foot{font:12px/1.3 Arial;text-align:center;color:#d1e5f4;border-top:1px solid #996128;padding-top:7px}#stj-start-menu .portal-foot b{color:#ffab37}#tech-journey:has(#stj-start-menu) #tj-version{display:none}
@media(max-width:760px){#stj-start-menu{align-items:start;padding:56px 12px 58px}#stj-start-menu .portal-intro{width:65%;padding:8px}#stj-start-menu .portal-features{grid-template-columns:repeat(3,minmax(0,1fr))}#stj-start-menu .portal-modes{grid-template-columns:1fr}#stj-start-menu .portal-mode{min-height:100px;padding-left:32%}#stj-start-menu .portal-mode img{width:32%}#stj-start-menu .portal-mode strong{font-size:18px}#stj-start-menu .portal-mode span{font-size:13px}}
@media(max-height:650px) and (min-width:761px){#stj-start-menu{padding-top:45px;padding-bottom:45px}#stj-start-menu .portal-wrap{gap:7px}#stj-start-menu .portal-hero{min-height:130px}#stj-start-menu h1{font-size:clamp(26px,4vw,54px)!important}#stj-start-menu .portal-mode{min-height:90px}#stj-start-menu .portal-feature img{height:55px}#stj-start-menu .portal-desc{font-size:11px}}

#stj-start-menu{background:radial-gradient(ellipse at 75% 10%,#123d79,transparent 55%),repeating-linear-gradient(0deg,transparent 0 39px,#1374bd16 40px),repeating-linear-gradient(90deg,transparent 0 39px,#1374bd16 40px),#041326;padding-top:49px;padding-bottom:49px}
#stj-start-menu .portal-wrap{gap:clamp(7px,1.2vh,14px)}
#stj-start-menu .portal-nav{display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-bottom:1px solid #21aaff;padding:0 0 7px}#stj-start-menu .portal-nav b{color:#ffad35;font:italic 900 clamp(12px,1.35vw,19px) Arial;margin-right:auto}#stj-start-menu .portal-nav button{background:#0b2447;color:white;border:1px solid #3976a7;border-radius:5px;padding:5px 12px;font:bold 12px Arial;cursor:pointer}#stj-start-menu .portal-nav button:first-of-type{border-color:#ff9e26}
#stj-start-menu .portal-hero{min-height:clamp(145px,30vh,350px);border-bottom:1px solid #31bfff}#stj-start-menu .portal-hero .portal-campus{width:72%;object-position:right center;mask-image:linear-gradient(90deg,transparent,#000 18%);-webkit-mask-image:linear-gradient(90deg,transparent,#000 18%)}#stj-start-menu .portal-intro{width:39%;border:0;padding:6px 10px;background:linear-gradient(90deg,#06182fe8,#06182f90,transparent)}#stj-start-menu .portal-logo{margin:0!important;line-height:0!important}#stj-start-menu .portal-logo img{display:block;position:static;width:100%;height:auto;max-height:clamp(75px,16vh,175px);object-fit:contain;object-position:left center;filter:drop-shadow(0 0 9px #1a8dff77)}#stj-start-menu .portal-desc b{color:#ffb032}
#stj-start-menu .portal-feature,#stj-start-menu .portal-mode{border-radius:12px;border-width:2px}#stj-start-menu .portal-feature{box-shadow:inset 0 0 8px #ff8e1955,0 0 9px #ff8e1955}#stj-start-menu .portal-feature:last-child{box-shadow:0 0 12px #20aaff88}#stj-start-menu .portal-mode{background:linear-gradient(135deg,#0b3d68,#041831);box-shadow:inset 0 0 17px #0aabff44,0 0 10px #19abff66}#stj-start-menu .portal-mode:last-child{border-color:#d58aff;box-shadow:inset 0 0 18px #9729ff55,0 0 12px #a747ff88;background:linear-gradient(135deg,#2a1852,#07172f)}#stj-start-menu .portal-mode:first-child{box-shadow:inset 0 0 18px #ff861955,0 0 12px #ff861988}#stj-start-menu .portal-mode strong{text-shadow:0 2px 4px #000}#stj-start-menu .portal-foot{border:0;padding:0;font-size:10px}
@media(max-width:760px){#stj-start-menu .portal-intro{width:65%}#stj-start-menu .portal-nav{gap:5px}#stj-start-menu .portal-nav b{width:100%}#stj-start-menu .portal-nav button{padding:5px 9px}#stj-start-menu .portal-hero .portal-campus{width:75%;opacity:.8}#stj-start-menu .portal-logo img{max-height:100px}}
@media(max-height:650px) and (min-width:761px){#stj-start-menu .portal-hero{min-height:120px}#stj-start-menu .portal-sub{margin:4px 0}#stj-start-menu .portal-logo img{max-height:76px}#stj-start-menu .portal-mode{min-height:88px;padding-top:8px;padding-bottom:8px}}
`;document.head.append(menuStyle);
const portalFeatures=[['pc','Montagem de computadores'],['diagnostico','Diagnóstico e manutenção'],['redes','Laboratório de redes'],['avatar','Personalização de avatar'],['rj45','Crimpagem de RJ45'],['energia','Energia e corrente elétrica']];
ui.innerHTML=`<div class="portal-wrap"><nav class="portal-nav" aria-label="Menu principal"><b>⬡ SENAC TECH JOURNEY</b><button id="portal-home">⌂ Início</button><button id="portal-how">Como funciona</button><button id="portal-missions">Missões</button></nav><section class="portal-hero"><img class="portal-campus" src="${portalAsset('hero')}" alt="Ilustração voxel do campus Senac e estudantes"><div class="portal-intro"><h1 class="portal-logo"><img src="${portalAsset('logo')}" alt="SENAC TECH JOURNEY METAVERSO"></h1><p class="portal-sub">Simulador educacional interativo</p><p class="portal-desc">Vivencie uma jornada prática e imersiva no <b>Metaverso do Senac</b>, aprendendo tecnologia, redes, manutenção e energia elétrica.</p></div></section><section class="portal-features" aria-label="Áreas de aprendizagem">${portalFeatures.map(([img,title])=>`<article class="portal-feature"><img src="${portalAsset(img)}" alt=""><b>${title}</b>${img==='energia'?'<small>Tensão · corrente · medições<br>Laboratório disponível</small>':''}</article>`).join('')}</section><section class="portal-modes" aria-label="Modos de jogo"><button class="portal-mode" id="solo-menu"><img src="${portalAsset('aluno')}" alt=""><strong>JOGAR INDIVIDUAL</strong><span>Explore o Metaverso, cumpra missões e aprenda no seu ritmo.</span></button><button class="portal-mode" id="class-menu"><img src="${portalAsset('turma')}" alt=""><strong>ENTRAR EM TURMA</strong><span>Participe com sua turma no Metaverso do Senac.</span></button><button class="portal-mode" id="teacher-menu"><img src="${portalAsset('professor')}" alt=""><strong>ÁREA DO PROFESSOR</strong><span>Gerencie turmas, acompanhe o progresso e conduza a experiência educacional.</span></button></section><div class="portal-tools"><button id="continue-game">Continuar progresso</button><button id="new-game">Novo jogo</button><button id="avatar-menu">Personalizar avatar</button><button id="credits-game">Créditos</button><p id="menu-info" aria-live="polite"></p></div><div class="portal-foot">Versão ${APP_VERSION}</div></div>`;

// Fullscreen requires an explicit user gesture and permission from the embedding host.
const fullBtn=document.createElement('button');fullBtn.type='button';fullBtn.textContent='⛶ Tela cheia';fullBtn.setAttribute('aria-label','Alternar tela cheia');fullBtn.style.cssText='position:absolute;z-index:80;bottom:12px;right:12px;background:#102849;color:white;border:1px solid #f7941d;border-radius:8px;padding:8px 12px;font:600 13px Arial;cursor:pointer;max-width:45%';root.append(fullBtn);fullBtn.id="stj-fullscreen";
const portalBtn=document.createElement('button');portalBtn.type='button';portalBtn.textContent='← Portal';portalBtn.style.cssText='position:absolute;z-index:80;bottom:12px;left:12px;background:#102849;color:white;border:1px solid #f7941d;border-radius:8px;padding:8px 12px;font:600 13px Arial;cursor:pointer';root.append(portalBtn);portalBtn.id="stj-portal";let exitingGame=false;
const exitBtn=document.createElement('button');exitBtn.type='button';exitBtn.textContent='⏻ Sair do jogo';exitBtn.style.cssText='position:absolute;z-index:80;bottom:54px;left:12px;background:#762f39;color:white;border:1px solid #ff9797;border-radius:8px;padding:9px 12px;font:600 13px Arial;cursor:pointer;display:none';root.append(exitBtn);exitBtn.id="stj-exit-game";
async function exitGame(toPortal=false){
 if(exitingGame)return;
 if(state.dialog){fullMessage('Feche a atividade, o celular ou o painel antes de sair do jogo.');return;}
 if(!confirm('Sair do jogo? As atividades concluídas serão salvas. A turma continuará disponível.'))return;
 exitingGame=true;state.dialog=true;keys.clear();resetJoys();exitBtn.disabled=portalBtn.disabled=true;exitBtn.textContent='Salvando…';
 try{
  const current=session;
  if(current){
   // Aguarda a sincronização em andamento antes da gravação final e da saída.
   while(syncing)await new Promise(r=>setTimeout(r,50));
   if(session!==current)throw Error('Sessão indisponível. Entre novamente para confirmar o progresso.');
   if(!current.teacher)await multi.api('sync',{code:current.code,token:current.token,avatar:avatarStyle,progress:Object.fromEntries(saveFields.filter(k=>k!=='studentName').map(k=>[k,state[k]]))});
   await multi.api('leave',{code:current.code,token:current.token});
   session=null;
  }else if(classProgress){throw Error('Conexão com a turma perdida. Reconecte-se antes de sair para confirmar o salvamento.');}
  else if(!state.teacherMode&&state.enrolled){localStorage.setItem(SAVE_KEY,JSON.stringify(Object.fromEntries(saveFields.map(k=>[k,state[k]]))));}
 }catch(e){exitingGame=false;state.dialog=false;exitBtn.disabled=portalBtn.disabled=false;exitBtn.textContent='⏻ Sair do jogo';fullMessage('Não foi possível confirmar a saída: '+e.message+' Tente novamente.');return;}
 try{sessionStorage.removeItem('stj-room-session');}catch{}
 if(document.fullscreenElement)try{await document.exitFullscreen();}catch{}
 if(toPortal)location.href='https://senac-rr.my.canva.site/senac-tech-journey-game-portal';else location.reload();
}
exitBtn.onclick=()=>exitGame();portalBtn.onclick=()=>{if(state.running)exitGame(true);else if(!state.dialog&&confirm('Voltar ao portal?'))location.href='https://senac-rr.my.canva.site/senac-tech-journey-game-portal';};
const fullNotice=document.createElement('div');fullNotice.setAttribute('role','status');fullNotice.style.cssText='position:absolute;z-index:81;bottom:55px;right:12px;max-width:min(340px,85%);background:#102849;color:white;padding:10px;border:1px solid #f7941d;border-radius:8px;font:13px Arial;display:none';root.append(fullNotice);let fullTimer;
function fullMessage(text){fullNotice.textContent=text;fullNotice.style.display='block';clearTimeout(fullTimer);fullTimer=setTimeout(()=>fullNotice.style.display='none',9000);}
function enterFullscreen(){if(!document.fullscreenElement){try{if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen)throw Error("Indisponível");document.documentElement.requestFullscreen().catch(()=>fullMessage("Tela cheia não autorizada. Use F11 ou o botão Tela cheia."));}catch(e){fullMessage("Tela cheia não autorizada. Use F11 ou o botão Tela cheia.");}}}
async function toggleFullscreen(){try{if(document.fullscreenElement){await document.exitFullscreen();}else{if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen)throw Error('Tela cheia não autorizada');await document.documentElement.requestFullscreen();}}catch(e){fullMessage('O navegador ou o Canva não autorizou a tela cheia. Para jogar sem o contêiner do Canva, abra o simulador diretamente no Render.');}}
fullBtn.onclick=toggleFullscreen;document.addEventListener('fullscreenchange',()=>{fullBtn.textContent=document.fullscreenElement?'⛶ Sair da tela cheia':'⛶ Tela cheia';resize();});
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='f'&&!e.repeat&&!state.dialog&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')&&!e.target?.isContentEditable){e.preventDefault();toggleFullscreen();}});
const hud=document.createElement('div'); hud.style.cssText='position:absolute;top:12px;left:12px;right:12px;display:none;pointer-events:none'; hud.innerHTML='<div style="display:inline-block;background:#102849e8;border:2px solid #f7941d;padding:12px;border-radius:8px"><b>MISSÃO 01</b><br><span id="tj-mission">Passe pela portaria, diga bom dia ao porteiro e entre no Senac.</span></div>'; root.append(hud);hud.id="stj-mission-hud";
const hint=document.createElement('div'); hint.style.cssText='position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:#102849dd;padding:8px 12px;border-radius:6px;display:none;text-align:center'; hint.textContent=(mobile?'Joystick: andar · OK: interagir':'WASD / setas: andar · E: interagir'); root.append(hint);hint.id="stj-world-hint";

const controlsWrap=document.createElement('div'); controlsWrap.style.cssText='position:absolute;left:14px;right:14px;bottom:36px;display:none;justify-content:space-between;align-items:flex-end;z-index:6;pointer-events:none'; root.append(controlsWrap);controlsWrap.id="stj-world-controls";
const leftControls=document.createElement('div'); leftControls.style.cssText='display:flex;gap:12px;align-items:flex-end;pointer-events:auto'; controlsWrap.append(leftControls);
const rightControls=document.createElement('div'); rightControls.style.cssText='display:flex;gap:12px;align-items:flex-end;pointer-events:auto'; controlsWrap.append(rightControls);
function createJoy(labelTop, labelBottom){
  const wrap=document.createElement('div'); wrap.style.cssText='width:122px;height:122px;border-radius:50%;background:radial-gradient(circle at 50% 50%, #234f7d99 0 32%, #12355caa 33% 66%, #0d2742cc 67% 100%); border:2px solid #fff8; position:relative; touch-action:none; box-shadow: inset 0 0 0 2px #0002';
  const ring=document.createElement('div'); ring.style.cssText='position:absolute;inset:14px;border-radius:50%;border:2px dashed #ffffff55'; wrap.append(ring);
  const crossH=document.createElement('div'); crossH.style.cssText='position:absolute;left:16px;right:16px;top:50%;height:1px;background:#ffffff30'; wrap.append(crossH);
  const crossV=document.createElement('div'); crossV.style.cssText='position:absolute;top:16px;bottom:16px;left:50%;width:1px;background:#ffffff30'; wrap.append(crossV);
  const knob=document.createElement('div'); knob.style.cssText='width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 35%, #ffc46a, #f7941d); border:2px solid #fff8; position:absolute;left:38px;top:38px; box-shadow:0 3px 8px #0005'; wrap.append(knob);
  const text=document.createElement('div'); text.style.cssText='position:absolute;left:0;right:0;top:-24px;text-align:center;font-weight:bold;font-size:12px;color:#fff;text-shadow:1px 1px #0007'; text.textContent=labelTop; wrap.append(text);
  const text2=document.createElement('div'); text2.style.cssText='position:absolute;left:0;right:0;bottom:-22px;text-align:center;font-size:11px;color:#d7e8f7'; text2.textContent=labelBottom; wrap.append(text2);
  return {wrap, knob};
}
const moveUI=createJoy('Mover','andar'); leftControls.append(moveUI.wrap);
const okBtn=document.createElement('button'); okBtn.textContent='OK'; okBtn.style.cssText='pointer-events:auto;background:#f7941d;border:0;border-radius:50%;width:78px;height:78px;font-weight:bold;font-size:22px;color:#10243d;touch-action:none;box-shadow:0 4px 10px #0005'; rightControls.append(okBtn);
function resetOneJoy(obj, knob){ obj.active=false; obj.x=0; obj.y=0; knob.style.left='38px'; knob.style.top='38px'; }
function setOneJoy(obj, knob, clientX, clientY, wrap){ const r=61, kr=23, rect=wrap.getBoundingClientRect(); const cx=rect.left+r, cy=rect.top+r; let dx=clientX-cx, dy=clientY-cy; const len=Math.hypot(dx,dy); const max=36; if(len>max){ dx=dx/len*max; dy=dy/len*max; } obj.x=dx/max; obj.y=dy/max; knob.style.left=(r-kr+dx)+'px'; knob.style.top=(r-kr+dy)+'px'; }
moveUI.wrap.onpointerdown=e=>{ moveJoy.active=true; moveUI.wrap.setPointerCapture(e.pointerId); setOneJoy(moveJoy,moveUI.knob,e.clientX,e.clientY,moveUI.wrap); };
moveUI.wrap.onpointermove=e=>{ if(moveJoy.active) setOneJoy(moveJoy,moveUI.knob,e.clientX,e.clientY,moveUI.wrap); };
moveUI.wrap.onpointerup=moveUI.wrap.onpointercancel=moveUI.wrap.onlostpointercapture=()=>resetOneJoy(moveJoy,moveUI.knob);
function resetJoys(){ resetOneJoy(moveJoy,moveUI.knob); }

function showMission(text){ root.querySelector('#tj-mission').textContent=text; window.STJAccess?.update(text); }
const activityCSS=document.createElement('style');activityCSS.textContent=`
#tech-journey.stj-learning #stj-fullscreen{top:8px!important;bottom:auto!important;right:auto!important;left:50%!important;transform:translateX(-50%);max-width:36%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tech-journey.stj-learning :is(#stj-portal,#stj-exit-game,#stj-mission-hud,#stj-world-hint,#stj-world-controls,#tj-version){display:none!important}
#tech-journey.stj-learning .stj-activity{top:54px!important;bottom:12px!important;left:12px!important;right:12px!important;max-height:none!important;box-sizing:border-box;z-index:40!important;overscroll-behavior:contain;min-width:0}
.stj-activity button{max-width:100%;white-space:normal;overflow-wrap:anywhere}.stj-activity button[hidden]{display:none!important}
.stj-activity .stj-activity-exit{background:#78333d!important;color:white!important;border:1px solid #ff9a9a!important;padding:8px 12px!important;border-radius:7px!important;cursor:pointer;font-weight:bold}
.stj-activity .stj-exit-row{position:sticky;top:0;z-index:8;display:flex;justify-content:flex-end;background:#102849;padding:6px 0;margin-bottom:8px}
#bench-stage{overflow:hidden;min-height:0}#bench-message{flex:1 1 100%!important;min-width:0!important;line-height:1.35;overflow-wrap:anywhere}#bench-stage+div{max-height:38%;overflow:auto;touch-action:pan-y}
@media(max-width:600px){#tech-journey.stj-learning .stj-activity{top:88px!important;left:4px!important;right:4px!important;padding:8px;}.stj-activity [style*="minmax(270px"]{grid-template-columns:1fr!important}.stj-activity [style*="minmax(250px"]{grid-template-columns:1fr!important}#tech-journey.stj-learning #stj-fullscreen{top:46px!important;font-size:12px;padding:7px 8px;max-width:90%}}
`;document.head.append(activityCSS);
function markActivity(d){d.classList.add('stj-activity');root.classList.add('stj-learning');return d;}
function activityExit(d,action){const row=document.createElement('div');row.className='stj-exit-row';const b=document.createElement('button');b.type='button';b.className='stj-activity-exit';b.textContent='Sair da atividade';b.onclick=()=>{if(confirm('Sair da atividade? As atividades já concluídas serão preservadas; a etapa atual não concluída será reiniciada.'))action();};row.append(b);d.prepend(row);}
function createDialog(title, html){ state.dialog=true; keys.clear(); resetJoys(); const d=document.createElement('div'); d.style.cssText='position:absolute;left:10%;right:10%;bottom:8%;background:#102849;border:3px solid #f7941d;border-radius:10px;padding:20px;max-height:70%;overflow:auto;z-index:10'; d.innerHTML='<b style="color:#f7941d">'+title+'</b>'+html; root.append(d); if(/^(PAINEL DE ATIVIDADES|DIA [1234]|PROFESSOR DE TI|SALA DE REDES|4\.3|SALA DE TI)/.test(title))markActivity(d); return d; }
function closeDialog(d){ if(d&&d.remove) d.remove(); root.classList.toggle("stj-learning",!!root.querySelector(".stj-activity")); state.dialog=false; audio.stopSpeech(); audio.fan(false); saveProgress(); }
function near(pos,dist){ return Math.hypot(player.g.position.x-pos.x, player.g.position.z-pos.z) < dist; }

// Avatar e presença multiplayer. Atividades continuam individuais.
const multi=window.STJMulti;let makerOpen=false;let avatarStyle=multi.load(), localLabel=null, session=null, syncing=false, lastSync=0, remote=new Map(), onlineCount=0, netStatus='Modo individual';
function disposePerson(person){scene.remove(person.g);person.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}});}
function nameTag(person,name,teacher=false,title=""){const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle=teacher?'#8c4c0d':'#102849';ctx.fillRect(0,8,512,80);ctx.strokeStyle=teacher?'#ffb04f':'#87b5dd';ctx.lineWidth=4;ctx.strokeRect(2,10,508,76);ctx.fillStyle='#fff';ctx.font='bold 30px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name.slice(0,40)+(teacher?' · Prof.':''),256,title?34:48,480);if(title){ctx.font='bold 21px Arial';ctx.fillStyle='#ffcf75';ctx.fillText(title,256,66,480);}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:true,transparent:true}));sprite.position.set(0,2.85,0);sprite.scale.set(2.8,.52,1);person.g.add(sprite);return sprite;}
function evolutionModel(){return window.STJMissions.model(state,window.STJElectric.modules,Array(5).fill(''),Array(8).fill(''));}
function evolutionDecor(person,level,badges=0){const old=person.evolution;if(old){person.g.remove(old);old.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}const g=new T.Group();person.g.add(g);person.evolution=g;const e=window.STJMissions.levels[level-1];if(level>1){rawPersonBox(.14,.15,.06,.22,1.36,.34,e.color,g);rawPersonBox(.09,.09,.025,.22,1.36,.38,0x192f45,g);for(let j=0;j<level-1;j++)rawPersonBox(.065,.035,.025,-.25+j*.068,1.46,.29,e.color,g);}for(let j=0;j<badges;j++)rawPersonBox(.06,.065,.035,-.22+j*.085,1.14,.34,0xffc85b,g);}
let evolutionSeen=null,evolutionPlayer=null,evolutionKey='',evolutionPending=[],evolutionIdentity='',evolutionTick=0;
const evoToast=document.createElement('div');evoToast.style.cssText='position:absolute;top:90px;left:50%;transform:translateX(-50%);z-index:45;background:#102849;border:2px solid #ffbc54;color:white;padding:15px 24px;border-radius:12px;text-align:center;pointer-events:none;display:none;box-shadow:0 0 25px #f7941d77;max-width:75%;font:bold 16px Arial';root.append(evoToast);let evoTimer;
function updateEvolution(now){if(now-evolutionTick<300)return;evolutionTick=now;if(!state.running||!state.enrolled||state.teacherMode){evolutionSeen=null;evolutionIdentity='';evolutionPending=[];evoToast.style.display='none';return;}const m=evolutionModel(),e=window.STJMissions.evolution(m.xp),identity=(session?.code||'solo')+'|'+state.studentName;const key=e.level+':'+m.badges.map(b=>Number(b.unlocked)).join('');if(identity!==evolutionIdentity){evolutionSeen=null;evolutionPending=[];evolutionIdentity=identity;}if(evolutionPlayer!==player||evolutionKey!==key){evolutionDecor(player,e.level,m.badges.filter(b=>b.unlocked).length);evolutionPlayer=player;evolutionKey=key;refreshName();}if(evolutionSeen){if(e.level>evolutionSeen.level)evolutionPending.push('NÍVEL '+e.level+' DESBLOQUEADO · '+e.title);m.badges.forEach((b,i)=>{if(b.unlocked&&!evolutionSeen.badges[i])evolutionPending.push('CONQUISTA · '+b.name);});}evolutionSeen={level:e.level,badges:m.badges.map(b=>b.unlocked)};if(!state.dialog&&evolutionPending.length&&evoToast.style.display==='none'){evoToast.textContent=evolutionPending.shift();evoToast.style.display='block';evoToast.animate?.([{opacity:0,scale:'.9'},{opacity:1,scale:'1'}],{duration:350});sfxSuccess();clearTimeout(evoTimer);evoTimer=setTimeout(()=>evoToast.style.display='none',3200);}}
function refreshName(){if(localLabel){player.g.remove(localLabel);localLabel.material.map.dispose();localLabel.material.dispose();localLabel=null;}if(state.enrolled||state.teacherMode)localLabel=nameTag(player,state.studentName,state.teacherMode,state.teacherMode?"":(window.STJMissions&&window.STJElectric?`Nv. ${window.STJMissions.evolution(evolutionModel().xp).level} · ${window.STJMissions.evolution(evolutionModel().xp).title}`:""));}
function applyAvatar(a){avatarStyle=multi.normalize(a);multi.save(avatarStyle);const pos=player.g.position.clone(),rot=player.g.rotation.y;disposePerson(player);localLabel=null;player=detailedPerson(pos.x,pos.z,window.STJShop.skinStyle(state.teacherMode?'':window.STJShop.normalize(state.wallet).skin,{...avatarStyle,accent:0x102849}));player.g.position.copy(pos);player.g.rotation.y=rot;if(state.satTI){player.legs.forEach(l=>l.rotation.x=-Math.PI/2);player.arms.forEach(l=>l.rotation.x=-.65);}refreshName();}
const social=document.createElement('div');social.style.cssText='position:absolute;right:12px;top:102px;z-index:9;display:none;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:230px';social.innerHTML='<button id="av-edit">👤 Avatar</button><button id="mp-shop">🛍 Loja</button><button id="mp-missions">🎯 Missões</button><button id="mp-room">👥 Turma</button><button id="mp-ranking" hidden>🏆 Ranking</button><button id="mp-chat" hidden>Chat</button><button id="mp-maker" hidden>🕹 Sala Maker</button><button id="mp-teacher" hidden>📋 Professor</button><small id="mp-status" style="display:block;background:#102849e8;border-radius:6px;padding:6px;width:100%;text-align:right">Modo individual</small>';root.append(social);social.classList.add('stj-social');social.querySelectorAll('button').forEach(b=>b.style.cssText='background:#173957;color:white;border:1px solid #f7941d;border-radius:7px;padding:8px;font-weight:bold;cursor:pointer');
function updateSocial(){social.querySelector('#mp-status').textContent=netStatus;social.querySelector('#mp-teacher').hidden=!session?.teacher;social.querySelector('#mp-chat').hidden=!session;social.querySelector('#mp-ranking').hidden=!session;social.querySelector('#mp-maker').hidden=!session;social.querySelector('#mp-maker').textContent='🕹 Maker '+(makerOpen?'· aberta':'· fechada');}
function openAvatar(){
 if(state.dialog)return;
 const d=createDialog('','');d.style.cssText='position:absolute;inset:54px 2% 2%;z-index:25;background:linear-gradient(145deg,#18334e,#091a2e);border:1px solid #597995;border-radius:18px;padding:16px;overflow:auto;touch-action:pan-y;box-sizing:border-box';
 let draft=multi.normalize(avatarStyle),tab='hairStyle',group='glasses',angle=.35,zoom=1,closed=false,raf=0,pr,ps,pc,person;
 const names={clean:'Sem barba',stubble:'Barba curta',full:'Barba cheia',goatee:'Cavanhaque',jeans:'Jeans',socialPants:'Social',cargo:'Cargo',jogger:'Jogger',shorts:'Bermuda',chino:'Chino',fade:"Degradê",sidepart:"Lateral",afro:"Afro",bob:"Chanel",ponytail:"Rabo de cavalo",braids:"Tranças",spiky:"Espetado",fringe:"Franja",polo:"Polo",social:"Social",suit:"Terno",labcoat:"Jaleco",vest:"Colete",sport:"Esportivo",striped:"Listrada",sweater:"Suéter",sunglasses:"Óculos escuros",beanie:"Touca",headband:"Faixa",necklace:"Colar",scarf:"Cachecol",mask:"Máscara",earrings:"Brincos",watch:"Relógio",badge:"Crachá",short:'Curto',long:'Longo',curly:'Cacheado',mohawk:'Moicano',bald:'Sem cabelo',bun:'Coque',none:'Nenhum',glasses:'Óculos',cap:'Boné',headphones:'Fones',backpack:'Mochila',tee:'Camiseta',hoodie:'Moletom',jacket:'Jaqueta',uniform:'Uniforme'};
 const palettes={skin:[0xf4d5bd,0xe5b591,0xc9956e,0xaa7753,0x805137,0x503024],hair:[0x191919,0x38291f,0x795039,0xd6ae60,0xa74b32,0xbcc5cd,0x6246ad],shirt:[0xf7941d,0x1766b2,0x27a079,0xbb4256,0x6f50ad,0xf0f1f2,0x222b36],pants:[0x274564,0x222b36,0x52616e,0x75583d,0xb1a18a]};
 const hex=n=>'#'+n.toString(16).padStart(6,'0');
 d.innerHTML=`<style>.av410 button{font:600 13px Arial;color:#eef6ff;background:#193953;border:1px solid #47647e;border-radius:10px;padding:10px;cursor:pointer}.av410 button:hover,.av410 button:focus-visible{border-color:#ffb04f}.av410 button[aria-pressed=true]{border:2px solid #f7941d;background:#264968}.av410 .av-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:16px}.av410 .av-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr));gap:8px}.av410 .av-card{padding:5px;display:grid;gap:5px;justify-items:center;min-width:0}.av410 .av-card svg{width:100%;height:84px}.av410 .av-primary{background:#f7941d;color:#102849;border-color:#f7941d}@media(max-width:650px){.av410 .av-main{grid-template-columns:1fr}.av410 #av-preview{height:250px!important}}</style><div class="av410"><header style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><small style="color:#ffb04f;letter-spacing:2px">SENAC TECH JOURNEY · PERFIL</small><h2 style="margin:6px 0">Crie seu personagem</h2></div><button id="av-cancel">✕ Fechar</button></header><div class="av-main" style="margin-top:14px"><section style="min-width:0;background:#0b2035;border:1px solid #395c79;border-radius:14px;padding:12px"><div style="display:flex;justify-content:space-between;gap:8px"><b id="av-name"></b><small style="color:#9ebcd3">PRÉVIA 3D</small></div><div id="av-preview" style="height:clamp(260px,48vh,460px);position:relative;overflow:hidden;touch-action:none;cursor:grab;border-radius:12px;margin:8px 0"></div><div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap"><button id="av-left" aria-label="Girar esquerda">↶</button><button id="av-right" aria-label="Girar direita">↷</button><button id="av-minus">− Zoom</button><button id="av-plus">+ Zoom</button></div><p style="text-align:center;color:#9ebcd3;font-size:12px">Arraste para girar o personagem em 360°</p></section><section style="min-width:0;background:#10283e;border:1px solid #395c79;border-radius:14px;padding:12px"><nav id="av-tabs" style="display:flex;gap:6px;flex-wrap:wrap"></nav><div id="av-options"></div></section></div><footer style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:16px;position:sticky;bottom:0;background:#10283e;padding:10px;border-radius:12px"><button id="av-random">⚄ Aleatório</button><button id="av-reset">Restaurar padrão</button><button class="av-primary" id="av-save">✓ Salvar avatar</button></footer></div>`;
 const q=id=>d.querySelector('#'+id),host=q('av-preview');q('av-name').textContent=state.studentName||'Seu personagem';
 // Miniaturas desenhadas a partir das mesmas opções de aparência do jogo.
 function thumbnail(a){const h=hex(a.hair),sh=hex(a.shirt);let art='';const v=a[tab];
 const R=(x,y,w,hh,c,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}" fill="${c}"/>`;
 if(tab==='hairStyle'){
 const base=R(18,22,64,23,h,5);art=base;
 if(v==='bald')art='<circle cx="50" cy="45" r="23" fill="none" stroke="#9ebcd3" stroke-width="3" stroke-dasharray="5 5"/>';
 if(v==='long'||v==='bob')art+=R(18,35,13,v==='long'?48:30,h)+R(69,35,13,v==='long'?48:30,h)+R(31,38,38,12,h);
 if(v==='curly'||v==='afro'){art='';for(let j=0;j<(v==='afro'?3:2);j++)for(let i=0;i<6;i++)art+=R(15+i*11,14+j*13+(i%2)*4,17,19,h,6);}
 if(v==='mohawk')art=R(40,8,20,61,h,3);
 if(v==='bun')art+=R(36,5,28,24,h,7);
 if(v==='fade')art+=R(21,43,58,7,h)+R(24,50,52,5,h);
 if(v==='sidepart')art+=R(18,12,40,20,h)+R(61,18,21,14,h)+'<path d="M59 15V42" stroke="#ffffff55" stroke-width="2"/>';
 if(v==='ponytail')art+=R(65,37,18,48,h,6)+R(65,35,18,6,sh);
 if(v==='braids')for(const x of [16,72])for(let j=0;j<5;j++)art+=R(x+(j%2)*3,35+j*10,12,12,h,4);
 if(v==='spiky')for(let i=0;i<6;i++)art+=R(19+i*10,8+i%3*5,10,23,h);
 if(v==='fringe')for(let i=0;i<5;i++)art+=R(20+i*12,36,12,24-i*3,h);
  }else if(tab==='beardStyle'){
 art=R(24,8,52,68,hex(a.skin),8)+R(34,31,8,7,'#243344')+R(58,31,8,7,'#243344');
 if(v==='full'||v==='stubble')art+=R(24,43,12,25,h)+R(64,43,12,25,h)+R(30,63,40,13,h);
 if(v==='full'||v==='goatee')art+=R(38,49,24,6,h)+R(40,63,20,12,h);
 }else if(tab==='pantsStyle'){
 const c=hex(a.pants);art=`<path d="M25 10H75L79 83H55L50 39L45 83H21Z" fill="${c}" stroke="#a7bac8" stroke-width="2"/>`;if(v==='shorts')art=`<path d="M25 10H75L78 51H54L50 30L46 51H22Z" fill="${c}"/>`;if(v==='cargo')art+=R(18,38,18,20,c,2)+R(64,38,18,20,c,2);if(v==='jogger'||v==='jeans'||v==='socialPants')art+=R(28,22,3,56,'#9eb1c4')+R(69,22,3,56,'#9eb1c4');if(v==='chino')art+=R(25,10,50,6,'#c4a578');
 }else if(tab==='outfit'){
 const c=v==='labcoat'?'#e9eef2':sh;art=`<path d="M33 15L12 26 5 49 23 57 28 44V87H72V44L77 57 95 49 88 26 67 15 59 23H41Z" fill="${c}" stroke="#b3c6d255" stroke-width="2"/>`;
 if(['hoodie','sweater'].includes(v))art+=`<path d="M33 15Q50 43 67 15" fill="none" stroke="#dce7ef" stroke-width="3"/>`;
 if(['polo','social','suit'].includes(v))art+='<path d="M33 15L48 31 39 39 30 23M67 15L52 31 61 39 70 23" fill="#e9eef2"/>';
 if(['jacket','social','labcoat','suit'].includes(v))art+='<path d="M50 30V86" stroke="#aab8c4" stroke-width="3"/>';
 if(v==='suit')art+='<path d="M47 29H53L56 63 50 69 44 63Z" fill="#172c45"/>';
 if(['uniform','labcoat'].includes(v))art+=R(57,38,11,12,'#a3b9cb');
 if(v==='hoodie'||v==='vest'||v==='jacket')art+=R(34,64,32,13,'#263b51',3);
 if(v==='vest')art+=R(28,31,19,55,'#435568')+R(53,31,19,55,'#435568');
 if(v==='sport')art+=R(30,33,5,52,'#edf2f5')+R(65,33,5,52,'#edf2f5');
 if(v==='striped')for(let i=0;i<4;i++)art+=R(28,40+i*12,44,5,'#edf2f5');
 }else{switch(v){
 case 'glasses':case 'sunglasses':art=R(8,30,36,25,'#1a2632',5)+R(56,30,36,25,'#1a2632',5)+R(13,35,26,15,v==='glasses'?'#81b7ce':'#34434f')+R(61,35,26,15,v==='glasses'?'#81b7ce':'#34434f')+R(43,36,14,5,'#1a2632');break;
 case 'cap':art=R(17,22,62,34,sh,10)+R(50,49,43,9,sh);break;
 case 'headphones':art='<path d="M20 59V36Q20 5 50 5Q80 5 80 36V59" stroke="#a4b8ca" stroke-width="9" fill="none"/>'+R(11,41,20,35,'#283b4e',6)+R(69,41,20,35,'#283b4e',6);break;
 case 'backpack':art=R(23,12,54,72,'#536e86',10)+R(30,48,40,28,'#2b435b',5)+R(40,4,20,10,'#536e86');break;
 case 'beanie':art=R(21,12,58,49,sh,14)+R(16,47,68,15,sh);break;
 case 'headband':art=R(10,31,80,20,sh,6);break;
 case 'necklace':art='<path d="M22 14Q12 45 50 73Q88 45 78 14" stroke="#e4bc60" stroke-width="5" fill="none"/>'+R(43,66,14,15,'#e4bc60');break;
 case 'scarf':art=R(14,18,72,22,'#bb4256',8)+R(52,35,20,50,'#bb4256');break;
 case 'mask':art=R(22,28,56,33,'#99c4d7')+'<path d="M22 32Q0 44 22 58M78 32Q100 44 78 58" fill="none" stroke="#d6e8ef" stroke-width="3"/>';break;
 case 'earrings':art='<g fill="none" stroke="#e4bc60" stroke-width="6"><circle cx="30" cy="45" r="13"/><circle cx="70" cy="45" r="13"/></g>';break;
 case 'watch':art=R(40,5,20,80,'#303d4b')+R(27,27,46,36,'#a5b7c7',6)+R(33,33,34,24,'#253b4f');break;
 case 'badge':art='<path d="M28 5L50 40 72 5" stroke="#97b3cc" stroke-width="5" fill="none"/>'+R(30,36,40,48,'#e6edf4')+R(37,44,26,15,'#7595ad')+R(37,65,26,4,'#7595ad');break;
 default:art='<circle cx="50" cy="45" r="25" fill="none" stroke="#a6bed0" stroke-width="4"/><path d="M32 63L68 27" stroke="#a6bed0" stroke-width="4"/>';
 }}return `<svg viewBox="0 0 100 90" aria-hidden="true">${art}</svg>`;}
 function preview(){if(!ps)return;if(person){ps.remove(person.g);disposePerson(person);}person=detailedPerson(0,0,{...draft,accent:0x102849});ps.add(person.g);person.g.rotation.y=angle;}
 function colors(k,title){return `<div style="margin-top:15px"><b style="font-size:13px">${title}</b><div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-top:8px">${palettes[k].map(v=>`<button data-color="${k}:${v}" aria-label="Cor ${hex(v)}" aria-pressed="${draft[k]===v}" style="width:32px;height:32px;padding:0;background:${hex(v)}"></button>`).join('')}<label style="font-size:11px;color:#aac0d4">Outra cor <input type="color" data-custom="${k}" value="${hex(draft[k])}" style="width:35px;height:30px;vertical-align:middle"></label></div></div>`;}
 function render(){
 const clothing=tab==='outfit'||tab==='pantsStyle', acc=tab==='accessory';
 const groupNames={glasses:'Óculos',head:'Cabeça',audio:'Fones',back:'Mochilas',face:'Máscaras',neck:'Pescoço',ears:'Brincos',wrist:'Pulso'};
 q('av-tabs').innerHTML=[['hairStyle','Cabelo'],['beardStyle','Barba'],['outfit','Roupas'],['accessory','Acessórios'],['skin','Pele']].map(([k,n])=>`<button data-tab="${k}" aria-pressed="${k==='outfit'?clothing:tab===k}">${n}</button>`).join('');
 let html='';
 if(clothing)html+=`<nav style="display:flex;gap:8px;margin-top:12px"><button data-sub="outfit" aria-pressed="${tab==='outfit'}">Camisas</button><button data-sub="pantsStyle" aria-pressed="${tab==='pantsStyle'}">Calças</button></nav>`;
 if(acc)html+=`<nav style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">${Object.keys(multi.groups).map(k=>`<button data-group="${k}" aria-pressed="${group===k}">${groupNames[k]}</button>`).join('')}</nav><p style="color:#aac0d4;font-size:13px">${draft.accessories.length} acessórios equipados · combine itens de categorias diferentes.</p>`;
 const list=acc?['none',...multi.groups[group]]:multi.choices[tab];
 if(list)html+=`<h3 style="font-size:16px">Escolha seu estilo</h3><div class="av-grid">${list.map(v=>`<button class="av-card" data-style="${v}" aria-pressed="${acc?v==='none'?!multi.groups[group].some(x=>draft.accessories.includes(x)):draft.accessories.includes(v):draft[tab]===v}">${thumbnail({...draft,[tab]:v})}<span>${names[v]}</span></button>`).join('')}</div>`;
 if(tab==='hairStyle'||tab==='beardStyle')html+=colors('hair','Cor do cabelo e barba');if(tab==='outfit')html+=colors('shirt','Cor da camisa');if(tab==='pantsStyle')html+=colors('pants','Cor da calça');if(tab==='skin')html+=colors('skin','Tom de pele');
 q('av-options').innerHTML=html;
 d.querySelectorAll('[data-tab],[data-sub]').forEach(e=>e.onclick=()=>{tab=e.dataset.tab||e.dataset.sub;render();});
 d.querySelectorAll('[data-group]').forEach(e=>e.onclick=()=>{group=e.dataset.group;render();});
 d.querySelectorAll('[data-style]').forEach(e=>e.onclick=()=>{const v=e.dataset.style;if(acc){const had=draft.accessories.includes(v);draft.accessories=draft.accessories.filter(x=>!multi.groups[group].includes(x));if(v!=='none'&&!had)draft.accessories.push(v);}else draft[tab]=v;render();preview();});
 d.querySelectorAll('[data-color]').forEach(e=>e.onclick=()=>{const [k,v]=e.dataset.color.split(':');draft[k]=Number(v);render();preview();});d.querySelectorAll('[data-custom]').forEach(e=>e.onchange=()=>{draft[e.dataset.custom]=parseInt(e.value.slice(1),16);render();preview();});}

 try{pr=new T.WebGLRenderer({antialias:true});pr.setPixelRatio(Math.min(devicePixelRatio,1.5));host.append(pr.domElement);pr.domElement.style.cssText='width:100%;height:100%;display:block';ps=new T.Scene();ps.background=new T.Color(0x19344d);pc=new T.PerspectiveCamera(34,1,.1,30);ps.add(new T.HemisphereLight(0xffffff,0x6c8296,2));const l=new T.DirectionalLight(0xffffff,2.3);l.position.set(3,5,4);ps.add(l);const base=new T.Mesh(new T.CylinderGeometry(.85,.95,.13,48),new T.MeshPhongMaterial({color:0x355c78}));base.position.y=-.08;ps.add(base);}catch{host.textContent='Prévia 3D indisponível neste dispositivo.';}
 let drag=null;host.onpointerdown=e=>{drag=e.clientX;host.setPointerCapture(e.pointerId);};host.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.016;drag=e.clientX;}};host.onpointerup=host.onpointercancel=host.onlostpointercapture=()=>drag=null;host.onwheel=e=>{e.preventDefault();zoom=Math.max(.8,Math.min(1.55,zoom-e.deltaY*.001));};q('av-left').onclick=()=>angle-=Math.PI/4;q('av-right').onclick=()=>angle+=Math.PI/4;q('av-plus').onclick=()=>zoom=Math.min(1.55,zoom+.1);q('av-minus').onclick=()=>zoom=Math.max(.8,zoom-.1);
 function draw(){if(closed||!pr||!ps)return;const w=host.clientWidth,h=host.clientHeight;if(w&&h){const ratio=pr.getPixelRatio();if(pr.domElement.width!==Math.floor(w*ratio)||pr.domElement.height!==Math.floor(h*ratio)){pr.setSize(w,h,false);pc.aspect=w/h;pc.updateProjectionMatrix();}pc.position.set(0,1.6,6.7/zoom);pc.lookAt(0,1.25,0);if(person)person.g.rotation.y=angle;pr.render(ps,pc);}raf=requestAnimationFrame(draw);}
 const pick=a=>a[Math.floor(Math.random()*a.length)];q('av-random').onclick=()=>{for(const k in multi.choices)if(k!=='accessory')draft[k]=pick(multi.choices[k]);draft.accessories=Object.values(multi.groups).map(g=>pick(['none',...g])).filter(v=>v!=='none');for(const k in palettes)draft[k]=pick(palettes[k]);render();preview();};q('av-reset').onclick=()=>{draft=multi.normalize(multi.defaults);render();preview();};function finish(yes){closed=true;cancelAnimationFrame(raf);if(person){ps.remove(person.g);disposePerson(person);}if(ps)ps.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});pr?.dispose();if(yes)applyAvatar(draft);closeDialog(d);}q('av-save').onclick=()=>finish(true);q('av-cancel').onclick=()=>finish(false);render();preview();draw();
}
function clearRemote(){for(const r of remote.values())disposePerson(r.person);remote.clear();}
async function leaveRoom(){const old=session;if(old&&!old.teacher)flushClassProgress();session=null;phone.onRoom(null);sessionStorage.removeItem('stj-room-session');roomLocks=[];roomChat=[];roomRanking=[];clearRemote();refreshName();netStatus='Modo individual';updateSocial();if(old)try{await multi.api('leave',{code:old.code,token:old.token});}catch{}}
function studentJoin(code,name,pin,newIdentity=false){code=code.trim().toUpperCase();pin=String(pin||'').trim();let resumeToken;try{if(!pin&&!newIdentity)resumeToken=localStorage.getItem('stj-student:'+code+':'+name.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' '));}catch{}return multi.api('join',{code,name,pin,resumeToken,newIdentity,avatar:avatarStyle});}
function restoreStudent(v,name){classProgress=true;for(const k of saveFields){if(k==='studentName')continue;state[k]=k==='diagnosisCases'?Array(5).fill(false):k==='netDiag'?Array(8).fill(null):k==='buildVariantCount'?0:(k==='electricProgress'||k==='wallet')?{}:false;}if(v.progress)for(const k of saveFields)if(k!=='studentName'&&k in v.progress)state[k]=v.progress[k];state.diagnosisDone=state.diagnosisCases.every(Boolean);state.studentName=name;state.enrolled=true;state.satTI=false;if(v.progress&&v.avatar)applyAvatar(v.avatar);try{localStorage.setItem('stj-student:'+v.code+':'+name.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' '),v.token);}catch{}}
function adoptRoom(v){session={...v,teacher:v.teacher===true};try{sessionStorage.setItem('stj-room-session',JSON.stringify(session));}catch{}roomLocks=[];roomChat=[];netStatus='Turma '+v.code+' · conectando';updateSocial();refreshName();phone.onRoom(session);if(v.reusedOnline&&!v.teacher) setTimeout(()=>{if(session?.token===v.token)alert('Este registro de aluno já estava online. A mesma identidade conta como um único jogador. Para testar outro aluno, use outro nome ou uma credencial diferente com a opção Novo aluno com nome igual.');},300);}
function openTeacherEntry(){
 if(state.dialog)return;
 const d=createDialog('ACESSO DO PROFESSOR',`<h2>Gestão de turmas</h2><p>Modo experimental: escolha sua própria credencial, sem autorização administrativa. Use o mesmo nome e credencial para retornar à turma com o código original, sem criar outra.</p><form id="teacher-entry"><p><label>Nome do professor<br><input id="teacher-name" required minlength="2" maxlength="40" placeholder="Nome de exibição" autocomplete="name"></label></p><p><label>Credencial pessoal<br><input id="teacher-key" type="password" minlength="6" maxlength="128" autocomplete="off" placeholder="Crie sua credencial (mín. 6 caracteres)"></label> <button type="button" id="teacher-generate">Gerar credencial</button></p><p id="teacher-auth-status" role="status" style="color:#b7cfdf;font-size:13px"></p><p><button type="button" id="teacher-forget">Trocar credencial</button></p><fieldset style="border:1px solid #64849d;border-radius:8px;margin:12px 0;padding:12px"><legend style="color:#f7941d">Retornar a uma turma existente</legend><label>Código da turma<br><input id="teacher-code" maxlength="6" placeholder="ABC123" autocomplete="off" style="text-transform:uppercase"></label><br><button type="button" id="teacher-reopen">Entrar em turma existente</button> <button type="button" id="teacher-history">Histórico de turmas</button></fieldset><fieldset style="border:1px solid #64849d;border-radius:8px;padding:12px"><legend>Nova turma</legend><p><label>Nome da nova turma<br><input id="teacher-room" maxlength="40" placeholder="Turma de Redes"></label></p><button type="button" id="teacher-create">Criar turma e entrar</button></fieldset></form><div id="teacher-history-list"></div><p id="teacher-entry-msg" role="status" aria-live="polite"></p><button id="teacher-entry-close">Voltar</button>`);
 const q=id=>d.querySelector('#'+id),msg=q('teacher-entry-msg'),storageKey='stj-demo-teacher-v1';
 let saved=null,pending=false;try{saved=JSON.parse(localStorage.getItem(storageKey));}catch{}
 let credential=typeof saved?.credential==='string'&&saved.expires>Date.now()?saved.credential:'',expires=credential?saved.expires:0;
 q('teacher-name').value=saved?.name||(state.teacherMode?state.studentName:'');
 const lastRoomKey='stj-last-teacher-room';try{const last=JSON.parse(localStorage.getItem(lastRoomKey));if(last?.name===saved?.name&&/^[A-F0-9]{6}$/.test(last.code))q('teacher-code').value=last.code;}catch{}
 function paint(){q('teacher-key').readOnly=!!credential;q('teacher-key').required=!credential;q('teacher-name').readOnly=!!credential;if(credential)q('teacher-key').value='credencial-oculta';q('teacher-generate').hidden=!!credential;q('teacher-forget').hidden=!credential;q('teacher-auth-status').textContent=credential?'Credencial salva neste navegador.':'Escolha uma credencial pessoal. Guarde-a para recuperar suas turmas em outro computador.';}
 function forget(){credential='';expires=0;try{localStorage.removeItem(storageKey);}catch{}q('teacher-key').value='';q('teacher-history-list').replaceChildren();paint();}
 function save(name){try{localStorage.setItem(storageKey,JSON.stringify({name,credential,expires}));return true;}catch{return false;}}
 q('teacher-forget').onclick=()=>{forget();msg.textContent='Informe sua credencial pessoal novamente.';q('teacher-key').focus();};
 q('teacher-generate').onclick=()=>{const a=new Uint8Array(12);crypto.getRandomValues(a);const key=Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');q('teacher-key').value=key;msg.textContent='Credencial gerada. Guarde uma cópia em local seguro: '+key;};
 d.querySelectorAll('button').forEach(b=>b.style.cssText='padding:10px 14px;margin:4px;background:#f7941d;color:#102849;border:0;border-radius:8px;font-weight:bold;cursor:pointer');d.querySelectorAll('input').forEach(b=>b.style.cssText='padding:10px;max-width:90%;width:320px;border-radius:6px;border:1px solid #64849d');
 q('teacher-entry-close').onclick=()=>{if(!pending)closeDialog(d);};paint();
 async function authorize(name){const v=await multi.api('demo-authorize',{name,key:q('teacher-key').value.trim()});if(typeof v.credential!=='string'||!Number.isFinite(v.expires))throw Error('Atualize o servidor Render para a versão 4.6.5.');credential=v.credential;expires=v.expires;paint();return save(name);}
 async function task(fn){if(pending)return;pending=true;d.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn();}catch(e){if(e.status===403&&credential){forget();msg.textContent='Credencial expirada ou inválida. Informe sua credencial pessoal novamente.';}else msg.textContent=e.name==='AbortError'?'Servidor demorou a responder. Tente novamente.':e.message;}finally{pending=false;d.querySelectorAll('button').forEach(b=>b.disabled=false);}}
 const run=async fn=>{const name=q('teacher-name').value.trim();if(name.length<2){msg.textContent='Informe o nome do professor.';return;}if(!credential&&q('teacher-key').value.trim().length<6){msg.textContent='Escolha uma credencial de pelo menos 6 caracteres.';return;}await task(async()=>{if(!credential){const ok=await authorize(name);if(!ok)msg.textContent='Credencial válida nesta tela, mas não foi possível salvá-la.';}await fn(name,credential);save(name);});};
 if(credential)task(async()=>{await multi.api('verify-teacher',{credential});paint();});
 async function enter(name,code,owner){const v=await multi.api('join',{code,owner,name,avatar:avatarStyle});if(!v.teacher)throw Error('Acesso do professor não autorizado.');state.teacherMode=true;state.greeted=true;state.enrolled=false;state.studentName=name;restoreAttempted=true;adoptRoom(v);try{localStorage.setItem(lastRoomKey,JSON.stringify({name,code:v.code}));}catch{}closeDialog(d);if(!state.running)launchGame();showMission('Professor: portaria liberada. Turma '+v.code+' criada ou reaberta. Acompanhe os alunos no painel Professor.');openTeacher();}
 q('teacher-entry').onsubmit=e=>{e.preventDefault();q('teacher-reopen').click();};
 q('teacher-reopen').onclick=()=>{const code=q('teacher-code').value.trim().toUpperCase();if(!/^[A-F0-9]{6}$/.test(code)){msg.textContent='Informe o código de 6 caracteres da turma existente.';return;}run(async(name,credential)=>{const v=await multi.api('reopen',{code,credential});await enter(name,v.code,v.owner);});};
 q('teacher-create').onclick=()=>{const room=q('teacher-room').value.trim();if(!room){msg.textContent='Informe o nome da nova turma.';return;}run(async(name,credential)=>{const v=await multi.api('create',{room,credential});await enter(name,v.code,v.owner);});};
 q('teacher-history').onclick=()=>run(async(name,credential)=>{const v=await multi.api('history',{credential});const h=q('teacher-history-list');h.replaceChildren();for(const r of v.rooms){const b=document.createElement('button');b.textContent=r.name+' · '+r.code+' · '+r.students+' alunos';b.onclick=()=>run(async(n,c)=>{const a=await multi.api('reopen',{credential:c,code:r.code});await enter(n,a.code,a.owner);});const del=document.createElement('button');del.textContent='Excluir turma';del.style.background='#bd4545';del.style.color='white';del.onclick=()=>{if(!confirm('Excluir definitivamente '+r.name+' e todos os registros?'))return;run(async(n,c)=>{await multi.api('delete-room',{credential:c,code:r.code});b.remove();del.remove();msg.textContent='Turma excluída.';});};h.append(b,del,document.createElement('br'));}if(!v.rooms.length)h.textContent='Nenhuma turma salva.';});
}
function openRoom(){if(state.dialog)return;if(state.teacherMode&&!session){openTeacherEntry();return;}if(!state.teacherMode&&!state.enrolled){const d=createDialog('TURMA MULTIPLAYER','<p>Realize sua matrícula no atendimento antes de entrar em uma turma.</p><button id="room-ok">Continuar</button>');d.querySelector('#room-ok').onclick=()=>closeDialog(d);return;}
 const d=createDialog('TURMA MULTIPLAYER','<h2>Laboratório compartilhado</h2><div id="room-content"></div><p id="room-msg" role="status"></p><button id="room-close">Voltar ao jogo</button>');const c=d.querySelector('#room-content'),msg=d.querySelector('#room-msg');d.querySelector('#room-close').onclick=()=>closeDialog(d);
 if(session){const p=document.createElement('p');p.textContent=session.room+' · Código: '+session.code+' · '+onlineCount+' online';c.append(p);const b=document.createElement('button');b.textContent='Sair da turma';b.onclick=()=>{leaveRoom();closeDialog(d);};c.append(b);return;}
 c.innerHTML='<form id="join-room"><label>Código da turma <input required maxlength="6" placeholder="ABC123" style="text-transform:uppercase"></label> <label>Credencial pessoal <input id="room-pin" type="password" minlength="6" maxlength="128" placeholder="Crie ou informe sua credencial"></label> <label><input id="room-new-identity" type="checkbox"> Novo aluno com nome igual</label> <button>Entrar</button></form>';let pending=false;c.querySelector('form').onsubmit=async e=>{e.preventDefault();if(pending)return;pending=true;try{const v=await studentJoin(c.querySelector('input').value,state.studentName,c.querySelector('#room-pin').value,c.querySelector('#room-new-identity').checked);if(v.teacher)throw Error('Use a entrada do professor.');restoreStudent(v,state.studentName);adoptRoom(v);msg.textContent='Conectado! Código da turma: '+v.code;c.replaceChildren();}catch(err){msg.textContent=err.message;}finally{pending=false;}};
}
social.querySelector('#av-edit').onclick=openAvatar;social.querySelector('#mp-room').onclick=openRoom;ui.querySelector('#avatar-menu').onclick=openAvatar;

let roomRanking=[],roomLocks=[],roomChat=[],chatDialog=null;
let teacherRoster=[], teacherDialog=null, lastNotice=null, noticeTimer=0;
const teacherFlags=[['lessonDone','Componentes'],['assemblyDone','Montagem PC'],['netDone','Equipamentos de rede'],['crimpDone','Crimpagem'],['networkDone','Montagem LAN'],['ipDone','Configuração IP']];
function progressTotal(p){return p?teacherFlags.filter(([k])=>p[k]).length+(p.diagnosisCases||[]).filter(Boolean).length+(p.netDiag||[]).filter(Boolean).length+Object.values(p.electricProgress||{}).filter(x=>x?.done).length:0;}
function studentZone(p){return ({reception:'Atendimento',corridor:'Corredor',patio:'Cantina',ti:'Sala de TI',net:'Sala de Redes',side:'Área lateral',shop:'Tech Store',electric:'Laboratório de eletricidade',makerCorridor:'Corredor Maker',maker:'Sala Maker',maker2:'Sala Maker 02',emptyNorth1:'Sala vazia 01',emptyNorth2:'Sala vazia 02',emptySouth:'Sala vazia 03',outside:'Área externa'})[world.regionAt(p.x,p.z)]||'Área externa';}
function receiveTeacherData(v,current){makerOpen=v.makerOpen===true;updateSocial();roomLocks=[];roomRanking=v.ranking||[];roomChat=v.chat||[];phone.onMessages(roomChat,current);drawChat();if(teacherDialog?.isConnected)drawLocks();if(current.teacher&&Array.isArray(v.roster)){const old=JSON.stringify(teacherRoster.map(p=>({...p,x:studentZone(p),z:0})));teacherRoster=v.roster;const next=JSON.stringify(teacherRoster.map(p=>({...p,x:studentZone(p),z:0})));if(old!==next&&teacherDialog?.isConnected)drawTeacherRoster();}if(!current.teacher&&v.notice&&lastNotice!==v.notice.id){lastNotice=v.notice.id;let n=root.querySelector('#teacher-notice');if(!n){n=document.createElement('div');n.id='teacher-notice';n.style.cssText='position:absolute;top:26%;left:50%;transform:translateX(-50%);width:min(85%,520px);background:#102849;border:2px solid #f7941d;border-radius:12px;padding:16px;z-index:90;box-shadow:0 12px 32px #0008;color:white';root.append(n);}n.replaceChildren();const b=document.createElement('b');b.textContent='COMUNICADO DO PROFESSOR';b.style.color='#ffb04f';const t=document.createElement('p');t.textContent=v.notice.message;const close=document.createElement('button');close.textContent='Entendi';close.onclick=()=>n.remove();n.append(b,t,close);clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.remove(),25000);window.STJAccess?.update(v.notice.message);}}
function showStudentCredential(v){const panel=document.createElement('div');panel.style.cssText='position:absolute;inset:0;z-index:100;display:grid;place-items:center;background:#000b';const card=document.createElement('div');card.style.cssText='background:#102849;border:2px solid #f7941d;border-radius:14px;padding:24px;width:min(400px,85%);color:white';const title=document.createElement('h3');title.textContent='Credencial de '+v.name;const info=document.createElement('p');info.textContent='Compartilhe somente com este aluno. Nunca utilize senhas de outros serviços.';const input=document.createElement('input');input.readOnly=true;input.value=v.pin;input.style.cssText='width:100%;box-sizing:border-box;padding:12px;font-size:18px';const copy=document.createElement('button');copy.textContent='Copiar credencial';copy.onclick=async()=>{try{await navigator.clipboard.writeText(input.value);copy.textContent='Copiada!';}catch{input.select();copy.textContent='Use Ctrl+C para copiar';}};const close=document.createElement('button');close.textContent='Ocultar e fechar';const dismiss=()=>{input.value='';panel.remove();};close.onclick=dismiss;panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();dismiss();}});card.append(title,info,input,copy,close);panel.append(card);root.append(panel);close.focus();}
function drawTeacherRoster(){const d=teacherDialog;if(!d?.isConnected)return;const list=[...teacherRoster].sort((a,b)=>progressTotal(b.progress)-progressTotal(a.progress)||a.name.localeCompare(b.name));d.querySelector('#td-online').textContent=list.filter(p=>p.online).length;d.querySelector('#td-total').textContent=list.length;d.querySelector('#td-complete').textContent=list.filter(p=>progressTotal(p.progress)===59).length;const tbody=d.querySelector('tbody');tbody.replaceChildren();for(const p of list){const tr=document.createElement('tr');const prog=p.progress;const marks=(prog?.netDiag||[]).filter(Boolean);const avg=marks.length?Math.round(marks.reduce((a,b)=>a+b.score,0)/marks.length)+' / 100':'—';for(const v of [' #'+(list.findIndex(q=>progressTotal(q.progress)===progressTotal(p.progress))+1)+' · '+progressTotal(p.progress)*100+' XP',p.name,p.online?'Online':'Offline',studentZone(p),progressTotal(prog)+' / 59',avg]){const td=document.createElement('td');td.textContent=v;tr.append(td);}const credentialCell=document.createElement('td');const mask=document.createElement('div');mask.textContent='••••••••';const reveal=document.createElement('button');reveal.textContent='Mostrar';reveal.style.cssText='background:#245b83;color:white;margin-top:6px';reveal.onclick=async()=>{reveal.disabled=true;try{const v=await multi.api('student-credential',{code:session.code,token:session.token,id:p.id});if(d.isConnected)showStudentCredential(v);}catch(e){alert(e.message);}finally{reveal.disabled=false;}};credentialCell.append(mask,reveal);tr.append(credentialCell);const td=document.createElement('td'),details=document.createElement('details'),sum=document.createElement('summary');sum.textContent='Ver atividades';details.append(sum);const ul=document.createElement('ul');for(const [k,label] of teacherFlags){const li=document.createElement('li');li.textContent=label+': '+(prog?.[k]?'Concluída':'Pendente');ul.append(li);}for(let i=0;i<5;i++){const li=document.createElement('li');li.textContent='Diagnóstico TI '+(i+1)+': '+(prog?.diagnosisCases?.[i]?'Concluído':'Pendente');ul.append(li);}for(let i=0;i<8;i++){const li=document.createElement('li'),m=prog?.netDiag?.[i];li.textContent='Chamado de rede '+(i+1)+': '+(m?`${m.score}/100 · ${m.seconds}s · ${m.errors} erros`:'Pendente');ul.append(li);}for(const [mi,mod] of (window.STJElectric?.modules||[]).entries()){const li=document.createElement('li'),sub=document.createElement('ul');let count=0;mod[1].forEach((name,pi)=>{const r=prog?.electricProgress?.[mi+':'+pi],item=document.createElement('li');if(r?.done)count++;item.textContent=name+': '+(r?.done?'Concluída':'Pendente')+(r?` · ${r.attempts||0} tentativas · ${r.correct||0} acertos · ${r.errors||0} erros · ${r.seconds||0}s`:'');sub.append(item);});li.textContent=mod[0]+' — '+count+'/'+mod[1].length;li.append(sub);ul.append(li);}details.append(ul);td.append(details);const remove=document.createElement('button');remove.textContent='Remover aluno';remove.onclick=async()=>{if(!confirm('Remover o registro de '+p.name+' e seu progresso?'))return;try{await multi.api('remove-student',{code:session.code,token:session.token,id:p.id});teacherRoster=teacherRoster.filter(q=>q.id!==p.id);drawTeacherRoster();}catch(e){alert(e.message);}};const reset=document.createElement('button');reset.textContent='Redefinir acesso';reset.style.cssText='background:#245b83;color:white;margin:6px 4px 6px 0';reset.onclick=async()=>{if(!confirm('Gerar uma nova credencial para '+p.name+'? O acesso anterior será invalidado, mas o progresso será preservado.'))return;reset.disabled=true;try{const v=await multi.api('reset-student',{code:session.code,token:session.token,id:p.id});const panel=document.createElement('div');panel.style.cssText='position:absolute;inset:0;z-index:100;display:grid;place-items:center;background:#0009';const card=document.createElement('div');card.style.cssText='background:#102849;border:2px solid #f7941d;border-radius:14px;padding:24px;width:min(400px,85%);color:white';const title=document.createElement('h3');title.textContent='Nova credencial de '+v.name;const info=document.createElement('p');info.textContent='Compartilhe somente com este aluno. O progresso e XP foram preservados.';const input=document.createElement('input');input.readOnly=true;input.value=v.pin;input.style.cssText='width:100%;box-sizing:border-box;padding:12px;font-size:18px';const copy=document.createElement('button');copy.textContent='Copiar credencial';copy.onclick=async()=>{try{await navigator.clipboard.writeText(v.pin);copy.textContent='Copiada!';}catch{input.select();copy.textContent='Use Ctrl+C para copiar';}};const close=document.createElement('button');close.textContent='Fechar';close.onclick=()=>panel.remove();card.append(title,info,input,copy,close);panel.append(card);root.append(panel);input.focus();input.select();}catch(e){alert(e.message);}finally{reset.disabled=false;}};td.append(reset,remove);tr.append(td);tbody.append(tr);}if(!list.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=8;td.textContent='Aguardando alunos entrarem na turma.';tr.append(td);tbody.append(tr);}}
function openTeacher(){if(!session?.teacher||state.dialog)return;teacherRoster=[];const d=createDialog('','');teacherDialog=d;d.style.cssText='position:absolute;inset:50px 2% 3%;z-index:25;background:#0e263e;border:1px solid #51748f;border-radius:16px;padding:18px;overflow:auto;touch-action:pan-y;color:white';d.innerHTML=`<style>.td button{padding:10px 14px;background:#f7941d;color:#102849;border:0;border-radius:8px;font-weight:bold;cursor:pointer}.td input{padding:10px;border:1px solid #587895;border-radius:7px;min-width:0}.td table{width:100%;border-collapse:collapse;font-size:14px}.td th,.td td{text-align:left;padding:12px 8px;border-bottom:1px solid #35516b;vertical-align:top}.td summary{cursor:pointer;color:#ffb04f}.td ul{padding-left:18px;line-height:1.6}.td .metric{background:#173b55;padding:14px;border-radius:10px;flex:1;min-width:100px}.td .metric b{display:block;font-size:30px;color:#ffb04f}</style><div class="td"><header style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><small style="color:#ffb04f">SENAC TECH JOURNEY · GESTÃO PEDAGÓGICA</small><h2 style="margin:8px 0">Painel do professor</h2><p id="td-room"></p></div><div><button id="td-export">Exportar CSV</button> <button id="td-close">Voltar ao jogo</button></div></header><div style="display:flex;gap:10px;flex-wrap:wrap"><div class="metric">Alunos online<b id="td-online">0</b></div><div class="metric">Alunos matriculados<b id="td-total">0</b></div><div class="metric">Trilha concluída<b id="td-complete">0</b></div></div><h3>Sala Maker</h3><p>Autorize os alunos da sua turma a participar dos minigames.</p><p><button id="td-maker-open">Liberar Sala Maker</button> <button id="td-maker-close">Fechar Sala Maker</button> <span id="td-maker-status"></span> <button id="td-maker-score">Placar da arena</button><div id="td-maker-results"></div></p><h3>Comunicados e convocação</h3><form id="td-form" style="display:flex;gap:8px;flex-wrap:wrap"><input id="td-msg" maxlength="300" required placeholder="Mensagem para a turma" style="flex:1"><button>Enviar</button></form><p><button id="td-ti">Convocar à Sala de TI</button> <button id="td-net">Convocar à Sala de Redes</button></p><p id="td-feedback" role="status"></p><h3>Acompanhamento em tempo real</h3><div style="overflow:auto"><table><thead><tr><th>Ranking / XP</th><th>Aluno</th><th>Presença</th><th>Localização</th><th>Progresso</th><th>Nota média (redes)</th><th>Credencial</th><th>Detalhes</th></tr></thead><tbody></tbody></table></div><p style="font-size:12px;color:#b7cfdf">59 atividades contabilizadas: 19 de TI e redes e 40 de eletricidade. Dados informados pelo cliente; avaliação não certificada. Histórico salvo no servidor.</p></div>`;const q=id=>d.querySelector('#'+id);q('td-room').textContent=session.room+' · Código '+session.code;q('td-maker-status').textContent=makerOpen?'Liberada':'Fechada';const makerControl=async open=>{try{const v=await multi.api('maker-control',{code:session.code,token:session.token,open});makerOpen=v.open;q('td-maker-status').textContent=makerOpen?'Liberada':'Fechada';updateSocial();}catch(e){q('td-maker-status').textContent=e.message;}};q('td-maker-open').onclick=()=>makerControl(true);q('td-maker-close').onclick=()=>makerControl(false);q('td-maker-score').onclick=async()=>{try{const v=await multi.api('maker-score',{code:session.code,token:session.token});q('td-maker-results').textContent=v.players.length?v.players.sort((a,b)=>b.score-a.score).map(p=>p.name+' ('+(p.team==='police'?'Policial':'Terrorista')+') — '+p.score+' pts').join(' | '):'Nenhuma partida em andamento.';}catch(e){q('td-maker-results').textContent=e.message;}};q('td-close').onclick=()=>{teacherDialog=null;closeDialog(d);};const send=async message=>{try{await multi.api('notice',{code:session.code,token:session.token,message});q('td-feedback').textContent='Comunicado enviado.';}catch(e){q('td-feedback').textContent=e.message;}};q('td-form').onsubmit=e=>{e.preventDefault();send(q('td-msg').value);};q('td-ti').onclick=()=>send('Turma, dirijam-se à Sala de TI.');q('td-net').onclick=()=>send('Turma, dirijam-se à Sala de Redes.');q('td-export').onclick=()=>{const rows=[['Aluno','Presença','Localização','Atividades concluídas','Total','Atividade','Nota','Tempo (s)','Erros','Tentativas','Acertos','Status']];for(const p of teacherRoster){for(let i=0;i<8;i++){const m=p.progress?.netDiag?.[i];rows.push([p.name,p.online?'Online':'Offline',studentZone(p),progressTotal(p.progress),59,'Redes '+(i+1),m?.score??'',m?.seconds??'',m?.errors??'']);}for(const [mi,mod] of (window.STJElectric?.modules||[]).entries())mod[1].forEach((name,pi)=>{const r=p.progress?.electricProgress?.[mi+':'+pi];rows.push([p.name,p.online?'Online':'Offline',studentZone(p),progressTotal(p.progress),59,mod[0]+' / '+name,'',r?.seconds??'',r?.errors??'',r?.attempts??'',r?.correct??'',r?.done?'Concluída':'Pendente']);});}const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(';')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='turma-'+session.code+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};drawTeacherRoster();}
const activityNames=['Componentes','Montagem PC',...Array.from({length:5},(_,i)=>'Diagnóstico TI '+(i+1)),'Equipamentos de rede','Crimpagem','Montagem LAN','Configuração IP',...Array.from({length:8},(_,i)=>'Chamado de rede '+(i+1))];
function drawLocks(){const h=teacherDialog?.querySelector('#td-locks');if(!h||h.children.length)return;h.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:10px 0';activityNames.forEach((name,i)=>{const l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.value=i;b.checked=roomLocks.includes(i);l.append(b,document.createTextNode(' Bloquear '+name));h.append(l);});}
function allowed(i){return true;}
let chatSig='';function drawChat(){if(!chatDialog?.isConnected)return;const sig=JSON.stringify(roomChat);if(sig===chatSig)return;chatSig=sig;const h=chatDialog.querySelector('#chat-list');h.replaceChildren();for(const m of roomChat){const p=document.createElement('p');p.textContent=m.name+' ('+m.role+'): '+m.message;h.append(p);}h.scrollTop=h.scrollHeight;}
social.querySelector('#mp-chat').onclick=()=>phone.open('inbox');
social.querySelector('#mp-teacher').onclick=openTeacher;
social.querySelector('#mp-ranking').onclick=()=>{if(state.dialog||!session)return;const d=createDialog('RANKING DA TURMA','<h2>Conquistas e XP</h2><p>100 XP por atividade inédita. Bronze: 500 XP · Prata: 1000 XP · Ouro: 1900 XP · Mestre: 5900 XP.</p><div id="rank-list"></div><button id="rank-close">Voltar</button>');const h=d.querySelector('#rank-list');for(const p of roomRanking){const e=document.createElement('p');e.textContent='#'+(roomRanking.findIndex(q=>q.xp===p.xp)+1)+' · '+p.name+' · '+p.xp+' XP · '+p.done+'/59 · '+(p.xp>=5900?'Mestre':p.xp>=1900?'Ouro':p.xp>=1000?'Prata':p.xp>=500?'Bronze':'Iniciante');h.append(e);}d.querySelector('#rank-close').onclick=()=>closeDialog(d);};

function syncWorld(now,dt,zone){const skin=state.teacherMode?'':window.STJShop.normalize(state.wallet).skin;if((player.premiumSkin||'')!==skin)applyAvatar(avatarStyle);updateEvolution(now);window.STJShop.pet(T,player,state.teacherMode?'':window.STJShop.normalize(state.wallet).pet,now,Math.abs(player.legs[0].rotation.x)>.55?'run':Math.abs(player.legs[0].rotation.x)>.03?'walk':'idle');social.style.display=state.running&&!state.dialog?'flex':'none';if(!session)return;for(const r of remote.values()){window.STJShop.pet(T,r.person,r.pet||'',now,r.walking?'walk':'idle');const p=r.person.g.position;p.lerp(r.target,1-Math.exp(-dt*12));const delta=Math.atan2(Math.sin(r.rot-r.person.g.rotation.y),Math.cos(r.rot-r.person.g.rotation.y));r.person.g.rotation.y+=delta*Math.min(1,dt*12);r.person.g.visible=world.regionAt(p.x,p.z)===zone||p.distanceTo(player.g.position)<2.5;r.person.legs.forEach((l,i)=>l.rotation.x=r.seated?-Math.PI/2:r.walking?Math.sin(now*.01+i*Math.PI)*.55:0);r.person.arms.forEach((l,i)=>l.rotation.x=r.seated?-.65:r.walking?-Math.sin(now*.01+i*Math.PI)*.45:0);}
sendPresence();}
let retryAt=0;
function flushClassProgress(){if(exitingGame||!session||session.teacher)return;const data={code:session.code,token:session.token,avatar:avatarStyle,progress:Object.fromEntries(saveFields.filter(k=>k!=='studentName').map(k=>[k,state[k]]))};fetch(new URL('api/sync',window.STJConfig?.apiBase||new URL('./',document.baseURI)),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true}).catch(()=>{});}
window.addEventListener('pagehide',flushClassProgress);
function sendPresence(){const now=performance.now();if(exitingGame||!session||syncing||now-lastSync<150||now<retryAt)return;lastSync=now;syncing=true;const current=session,p=player.g.position;multi.api('sync',{code:current.code,token:current.token,x:p.x,y:p.y,z:p.z,rot:player.g.rotation.y,walking:!state.dialog&&!state.satTI&&Math.abs(player.legs[0].rotation.x)>.01,seated:state.satTI,avatar:avatarStyle,progress:Object.fromEntries(saveFields.filter(k=>k!=='studentName').map(k=>[k,state[k]]))}).then(v=>{if(session!==current)return;retryAt=0;if(!current.teacher&&v.selfProgress?.wallet&&window.STJShop.normalize(v.selfProgress.wallet).revision>=window.STJShop.normalize(state.wallet).revision)state.wallet=v.selfProgress.wallet;onlineCount=v.count;netStatus='Turma '+current.code+' · '+v.count+' online'+(Number.isInteger(v.studentCount)?' ('+v.teacherCount+' prof. / '+v.studentCount+' alunos)':'');updateSocial();const seen=new Set();for(const q of v.players){seen.add(q.id);const rank=v.ranking?.find(a=>a.id===q.id);const ev=window.STJMissions.evolution(rank?.xp||0);const sig=JSON.stringify(q.avatar)+":"+ev.level+":"+(q.skin||'');let r=remote.get(q.id);if(!r||r.sig!==sig){if(r)disposePerson(r.person);const person=detailedPerson(q.x,q.z,window.STJShop.skinStyle(q.skin,{...multi.normalize(q.avatar),accent:0x102849}));nameTag(person,q.name,q.role==='Professor',q.role==='Professor'?'':`Nv. ${ev.level} · ${ev.title}`);if(q.role!=='Professor')evolutionDecor(person,ev.level);r={person,target:new T.Vector3(q.x,q.y,q.z),sig};person.g.position.copy(r.target);remote.set(q.id,r);}r.target.set(q.x,q.y,q.z);r.pet=q.pet;r.rot=q.rot;r.walking=q.walking;r.seated=q.seated;}for(const [id,r] of remote)if(!seen.has(id)){disposePerson(r.person);remote.delete(id);}receiveTeacherData(v,current);}).catch(e=>{if(session!==current)return;retryAt=performance.now()+2000;netStatus='Turma '+current.code+' · reconectando…';if(e.status===404||e.status===401){session=null;phone.onRoom(null);sessionStorage.removeItem('stj-room-session');clearRemote();refreshName();netStatus='Turma indisponível · entre novamente';}updateSocial();}).finally(()=>syncing=false);}
let restoreAttempted=false;setInterval(()=>{if(!restoreAttempted&&state.running&&state.enrolled){restoreAttempted=true;if(!session)try{const old=JSON.parse(sessionStorage.getItem('stj-room-session'));if(old?.token&&!old.teacher){sessionStorage.removeItem('stj-room-session');}}catch{}}sendPresence();},2000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){retryAt=0;sendPresence();}});
window.addEventListener('online',()=>{retryAt=0;sendPresence();});
function openShop(initialCategory='Pets',initialInventory=false){if(state.dialog||!state.enrolled||state.teacherMode)return;const d=markActivity(createDialog('TECH STORE',''));window.STJShop.open(d,{initialCategory,initialInventory,makeAvatar:style=>detailedPerson(0,0,style),get:()=>state.wallet,done:()=>evolutionModel().done,action:async(action,id)=>{if(session){const current=session;const v=await multi.api('shop',{code:current.code,token:current.token,action,id});if(session!==current)throw Error('Sessão alterada.');state.wallet=v.wallet;}else{state.wallet=window.STJShop.transact(state.wallet,evolutionModel().done,action,id);saveProgress();}},equip:item=>{const a=multi.normalize(avatarStyle);if(item.category==='Roupas'){if(item.slot==='pants'||['cargo','jogger'].includes(item.id)){a.pantsStyle=item.model||item.id;a.pants=item.color;}else{a.outfit=item.model||item.id;a.shirt=item.color;}}else{const model=item.model||item.id;const group=Object.values(multi.groups).find(g=>g.includes(model))||[];a.accessories=a.accessories.filter(x=>!group.includes(x)).concat(model);a.accessoryColors={...a.accessoryColors};for(const k of group)delete a.accessoryColors[k];if(Number.isInteger(item.color))a.accessoryColors[model]=item.color;}applyAvatar(a);saveProgress();}},()=>closeDialog(d));};
social.querySelector('#mp-shop').onclick=()=>{if(state.dialog||!state.enrolled||state.teacherMode)return;state.satTI=false;player.g.position.set(world.marks.shopEntry.x,.1,world.marks.shopEntry.z);fullMessage('Tech Store: pressione E / OK para visitar as vitrines e os pets.');};
applyAvatar(avatarStyle);

const components=[
 ['Placa-mãe','Conecta os componentes e permite a comunicação entre eles.','Qual peça interliga os componentes?',['Fonte','Placa-mãe','SSD'],1],
 ['Processador (CPU)','Executa instruções e realiza operações de processamento.','Qual peça executa as instruções?',['CPU','Gabinete','Cooler'],0],
 ['Memória RAM','Armazena temporariamente os dados em uso; perde o conteúdo ao desligar.','Qual memória é volátil?',['SSD','HD','RAM'],2],
 ['SSD','Armazena arquivos e programas de forma permanente, usando memória flash.','Qual peça armazena arquivos mesmo sem energia?',['SSD','RAM','Cooler'],0],
 ['Fonte de alimentação','Converte a energia elétrica e fornece as tensões necessárias aos componentes.','Qual peça alimenta os componentes?',['CPU','Fonte','Monitor'],1],
 ['Cooler','Ajuda a dissipar o calor do processador.','Qual peça ajuda a resfriar a CPU?',['RAM','SSD','Cooler'],2],
 ['Gabinete','Abriga e protege os componentes, permitindo ventilação e organização.','Onde os componentes são instalados?',['Gabinete','Teclado','Monitor'],0]
];
let lessonIndex=0;
function componentArt(i){
 const R=(x,y,w,h,c,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${stroke}"/>`;
 const C=(x,y,r,c,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}"/>`;
 const P=(d,c,stroke='none')=>`<path d="${d}" fill="${c}" stroke="${stroke}"/>`;
 const repeat=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('');
 const text=(x,y,t,size=7,c='#dce4ea')=>`<text x="${x}" y="${y}" font-family="monospace" font-size="${size}" fill="${c}">${t}</text>`;
 const screw=(x,y)=>C(x,y,3,'#b5bdc2','#464e56')+P(`M${x-2} ${y}h4M${x} ${y-2}v4`,'none','#59636a');
 const fan=(x,y,r)=>C(x,y,r,'#141c24','#64717a')+repeat(7,k=>`<g transform="translate(${x} ${y}) rotate(${k*360/7})">${P(`M0 0 Q${-r*.55} ${-r*.2} ${-r*.35} ${-r*.83} L${r*.08} ${-r*.91} Q${r*.47} ${-r*.42} 0 0`,'#697781','#39454f')}</g>`)+C(x,y,r*.23,'#a4afb5','#38444d');
 const board=R(65,14,190,151,'#214b43','#75968a')+repeat(14,k=>P(`M${72+k*5} 20v${18+k*3}h${22+k*2}v${20+k}`,'none','#497b65'))+repeat(8,k=>P(`M75 ${105+k*5}h${100+k*4}v-20`,'none','#578875'))+R(101,37,68,60,'#bbc3c7','#53636d')+R(108,44,54,46,'#3b4248')+repeat(8,k=>repeat(7,j=>R(111+k*6,47+j*6,3,3,'#bda36d')))+R(99,36,4,62,'#e1e6e7')+repeat(4,k=>R(185+k*10,28,6,77,k%2?'#26323b':'#9ba9b2')+R(187+k*10,34,2,65,'#c3a775'))+R(239,39,12,43,'#e4e0d5')+repeat(8,k=>R(242,42+k*4,6,2,'#4b5153'))+R(82,112,113,7,'#d9dce0')+R(82,128,68,7,'#222b32')+R(82,143,113,8,'#d9dce0')+R(205,119,31,28,'#252c35')+repeat(7,k=>R(207+k*4,121,2,24,'#73818a'))+repeat(6,k=>C(79,29+k*12,3,'#b8c3c8','#6d7b81'))+repeat(4,k=>R(65,24+k*20,14,14,'#b4bcc1','#647078'))+R(239,112,16,27,'#20282d')+repeat(3,k=>R(242,116+k*7,12,4,'#bd9b56'))+screw(72,21)+screw(248,21)+screw(72,158)+screw(248,158)+text(102,105,'CPU SOCKET',6)+text(183,115,'DDR4',6);
 const cpu=P('M105 27H221V142H105Z','#245b4e','#70a18c')+repeat(14,k=>R(110+k*7,30,3,5,'#d8b866')+R(110+k*7,134,3,5,'#d8b866'))+P('M116 37H210L215 43V125L208 132H116L112 126V43Z','url(#metal)','#7b858c')+R(122,47,82,70,'#bac4c9')+P('M122 47H204V52H127V117H122Z','#e5e9e9')+text(140,77,'PROCESSOR',8,'#46525c')+text(147,91,'64 BIT',8,'#52616a')+P('M108 130l9 0 -9 -9Z','#e3c16b');
 const ram=P('M37 63H283V112H168L165 106H157L154 112H37Z','#28614d','#82a48b')+R(42,66,236,42,'url(#darkmetal)','#4b7564')+repeat(12,k=>P(`M${43+k*19} 69v-4h10v5`,'none','#75a88a'))+repeat(8,k=>R(47+k*29,73,23,24,'#20262d','#536068')+R(50+k*29,76,17,2,'#48535b')+R(50+k*29,99,17,2,'#48535b')+repeat(5,j=>R(48+k*29+j*4,70,2,3,'#a0a8a8')+R(48+k*29+j*4,97,2,3,'#a0a8a8')))+repeat(10,k=>R(45+k*22,84,10,2,'#6f7f89'))+repeat(47,k=>k===23||k===24?'':R(40+k*5.1,103,3.4,9,'#d8b45b'))+R(108,78,74,16,'#e8ebe4')+text(120,88,'DDR4 DIMM',7,'#303d44')+text(117,101,'8 GB · 3200',6,'#55636f')
 const ssd=P('M82 35H231L248 48V137L231 150H82Z','#212b34','#677781')+R(82,35,149,103,'url(#darkmetal)','#6a7984')+R(92,44,128,81,'#d1d7db','#e5eaec')+R(95,47,123,19,'#31556d')+text(104,61,'SOLID STATE DRIVE',8)+text(105,87,'SSD',24,'#263a49')+text(106,102,'2.5 IN  /  SATA',8,'#354754')+text(104,116,'6 Gb/s · 256 GB',7,'#5d6d78')+repeat(4,k=>screw(k%2?224:89,k<2?42:131))+R(112,138,36,8,'#161e25')+R(156,138,62,8,'#161e25')+R(210,77,12,32,'#9aa6ad')+repeat(7,k=>R(115+k*4,140,2,5,'#c4a35c'))+repeat(15,k=>R(159+k*3.7,140,2,5,'#c4a35c'));
 const psu=P('M63 45L105 19H252L260 38L218 64H63Z','url(#metal)','#72808a')+P('M218 64L260 38V122L218 149Z','#27323c','#64717a')+R(63,45,155,104,'url(#darkmetal)','#7c8991')+fan(115,97,43)+repeat(4,k=>`<circle cx="115" cy="97" r="${15+k*9}" fill="none" stroke="#a0aab0" stroke-width="1.3"/>`)+P('M72 97h86M115 54v86','none','#b4bdc3')+R(169,56,40,34,'#111920','#7f8b91')+R(176,64,24,14,'#38444b')+repeat(3,k=>R(179+k*7,67,3,9,'#b5babe'))+R(177,95,26,16,'#111920','#a4afb5')+text(176,124,'I / O',8)+repeat(5,k=>P(`M239 ${64+k*7}l15 -9v3l-15 9Z`,'#111b23'))+R(89,124,52,10,'#181f25')+text(92,132,'500W PSU',8,'#d7dde1')+screw(70,52)+screw(211,142);
 const cooler=P('M97 55L210 55L236 73V139L210 154H97Z','#53616b','#8d9da7')+repeat(12,k=>R(100,71+k*6,110,2,'#b0bcc3')+P(`M210 ${71+k*6}l25 -13v2l-25 13Z`,'#a0afb8'))+R(92,17,132,117,'#303b43','#8b99a3')+fan(158,75,53)+repeat(6,k=>`<circle cx="158" cy="75" r="${12+k*6}" fill="none" stroke="#8fa0ab" stroke-width="1"/>`)+screw(100,25)+screw(216,25)+screw(100,126)+screw(216,126)+R(123,149,70,8,'#c19154')+P('M220 112h19v27h19','none','#bd5544')+P('M222 115h14v27h22','none','#232a34')+text(118,31,'CPU COOLER',8,'#dce4e8')+R(257,135,10,10,'#e1ddd4');
 const caseArt=P('M97 31L132 12H238L204 31Z','#687783','#98a5ae')+P('M204 31L238 12V142L204 162Z','#1c2833','#6c7a85')+R(97,31,107,131,'#34434f','#84929a')+R(104,39,93,115,'#182632')+R(111,47,79,99,'#3e5969','#7f98a6')+R(116,52,68,89,'#263a46')+R(122,58,45,53,'#315d50')+R(129,65,23,23,'#bbc5c8')+repeat(3,k=>R(156+k*5,61,3,43,'#c3a767'))+fan(178,121,14)+R(123,117,36,8,'#a4b1bb')+R(119,132,44,6,'#121d26')+repeat(9,k=>P(`M212 ${50+k*9}l18 -10v3l-18 10Z`,'#0d1820'))+C(222,31,4,'#64d9a4')+R(107,162,18,4,'#151d24')+R(178,162,18,4,'#151d24');
 const arts=[board,cpu,ram,ssd,psu,cooler,caseArt];
 return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-height:min(245px,32vh);display:block;image-rendering:pixelated" role="img" aria-label="${components[i][0]}"><defs><linearGradient id="metal" x2="1" y2="1"><stop stop-color="#e1e6e9"/><stop offset=".5" stop-color="#a4afb7"/><stop offset="1" stop-color="#687782"/></linearGradient><linearGradient id="darkmetal" x2="1" y2="1"><stop stop-color="#566570"/><stop offset="1" stop-color="#26343f"/></linearGradient></defs><rect x="18" y="5" width="284" height="170" rx="5" fill="#14263a" stroke="#39577a"/><ellipse cx="160" cy="166" rx="100" ry="5" fill="#0a1827" opacity=".6"/>${arts[i]}</svg>`;
}



const diagnosisActivities=[
 ['PC não liga','Nenhum LED ou ventoinha responde ao botão Power.','ATX','Conector ATX de 24 pinos solto.'],
 ['Falha de memória','POST indica erro de memória.','RAM','Módulo RAM parcialmente encaixado.'],
 ['Aviso de ventilação','POST exibe CPU FAN ERROR.','CPU_FAN','Cabo da ventoinha desconectado.'],
 ['SSD não encontrado','UEFI não detecta o SSD.','SATA','Cabo de dados SATA desconectado.'],
 ['Monitor sem sinal','PC liga, mas o monitor não apresenta imagem.','HDMI','Cabo HDMI solto.']
];
const diagnosisReady=i=>i>=0&&i<5;
const diagnosisCompleteCount=()=>state.diagnosisCases.filter(Boolean).length;

const activityProgress=(done,total)=>Math.max(0,Math.min(100,Math.round((done/total)*100)));
const progressBarHTML=(value,color='#53d28c')=>`<div style="height:8px;background:#17304b;border-radius:999px;overflow:hidden;border:1px solid #365271"><div style="height:100%;width:${value}%;background:${color};box-shadow:0 0 12px ${color}88"></div></div>`;
const activityIcon=(kind)=>({day1:'🧩',day2:'🛠️',day3:'🖥️',diagnostic:'📋',ok:'✅',lock:'🔒',play:'▶️'})[kind]||'•';


function openTiMenu(){
 root.querySelector('#tj-mission').parentElement.querySelector('b').textContent='SALA DE TI';
 state.diagnosisDone=state.diagnosisCases.every(Boolean);
 showMission('Escolha uma atividade da sala de TI. Atividades concluídas podem ser refeitas.');
 const day2Unlocked=true;
 const day3Unlocked=true;
 const day1Progress=activityProgress(state.lessonDone?1:0,1);
 const day2Progress=activityProgress(state.assemblyDone?1:0,1);
 const day3Progress=activityProgress(diagnosisCompleteCount(),diagnosisActivities.length);
 const d=createDialog('PAINEL DE ATIVIDADES — SALA DE TI',
  `<p style="margin-top:8px;color:#d6e3f0;line-height:1.45">Escolha uma atividade. Todas as atividades estão disponíveis desde o início. Você também pode refazer qualquer atividade já concluída.</p>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:16px;margin-top:16px;align-items:stretch">
    <div style="position:relative;background:linear-gradient(180deg,#13365c,#0b2240);border:1px solid #4c78a0;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;min-height:214px;box-shadow:0 12px 24px rgba(0,0,0,.22)">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div style="font-size:28px">${activityIcon('day1')}</div><span style="font-size:11px;background:#173e67;color:#d9edff;padding:5px 9px;border-radius:999px;border:1px solid #48749d">Aula guiada</span></div>
      <div><b style="color:#ffb04f;font-size:20px">Dia 1 — Componentes do computador</b><p style="margin:8px 0 0;color:#d6e3f0;line-height:1.35">Aprenda as peças principais e responda às perguntas da aula.</p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><small>Status: <b style="color:${state.lessonDone?'#8ef0a8':'#fff0ad'}">${state.lessonDone?'Concluída':'Disponível'}</b></small><small style="color:#c8ddf2">${day1Progress}%</small></div>
      ${progressBarHTML(day1Progress,'#53d28c')}
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:10px"><small style="color:#9dbad5">Peças e conceitos</small><button id="act1" style="padding:11px 14px">${state.lessonDone?'Refazer atividade':'Iniciar atividade'}</button></div>
    </div>
    <div style="position:relative;background:linear-gradient(180deg,#143b55,#0b2439);border:1px solid #4c78a0;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;min-height:214px;opacity:${day2Unlocked?1:.68};box-shadow:0 12px 24px rgba(0,0,0,.22)">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div style="font-size:28px">${activityIcon('day2')}</div><span style="font-size:11px;background:#173e67;color:#d9edff;padding:5px 9px;border-radius:999px;border:1px solid #48749d">Bancada prática</span></div>
      <div><b style="color:#ffb04f;font-size:20px">Dia 2 — Montagem do computador</b><p style="margin:8px 0 0;color:#d6e3f0;line-height:1.35">Monte o PC na bancada, conecte as peças e ligue o computador.</p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><small>Status: <b style="color:${state.assemblyDone?'#8ef0a8':day2Unlocked?'#fff0ad':'#ff9b9b'}">${state.assemblyDone?'Concluída':day2Unlocked?'Disponível':'Bloqueada'}</b></small><small style="color:#c8ddf2">${day2Progress}%</small></div>
      ${progressBarHTML(day2Progress, day2Unlocked?'#58c7ff':'#6b7480')}
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:10px"><small style="color:#9dbad5">Montagem, cabos e boot</small><button id="act2" style="padding:11px 14px" ${day2Unlocked?'':'disabled'}>${day2Unlocked?(state.assemblyDone?'Refazer atividade':'Iniciar atividade'):'Concluir Dia 1 primeiro'}</button></div>
    </div>
    <div style="position:relative;background:linear-gradient(180deg,#12304e,#0a2038);border:1px solid #4c78a0;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;min-height:214px;opacity:${day3Unlocked?1:.68};box-shadow:0 12px 24px rgba(0,0,0,.22);overflow:hidden">
      <div style="position:absolute;right:-18px;top:-18px;width:88px;height:88px;border-radius:50%;background:radial-gradient(circle,#2b6ca7 0%, rgba(43,108,167,0) 68%);opacity:.45"></div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div style="font-size:28px">${activityIcon('day3')}</div><span style="font-size:11px;background:#173e67;color:#d9edff;padding:5px 9px;border-radius:999px;border:1px solid #48749d">Painel técnico</span></div>
      <div><b style="color:#ffb04f;font-size:20px">Dia 3 — Diagnóstico e manutenção</b><p style="margin:8px 0 0;color:#d6e3f0;line-height:1.35">Analise cinco chamados de clientes e resolva cada defeito no laboratório 3D.</p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><small>Status: <b style="color:${state.diagnosisDone?'#8ef0a8':day3Unlocked?'#fff0ad':'#ff9b9b'}">${state.diagnosisDone?'Concluída':day3Unlocked?'Disponível':'Bloqueada'}</b></small><small style="color:#c8ddf2">${diagnosisCompleteCount()}/${diagnosisActivities.length}</small></div>
      ${progressBarHTML(day3Progress, day3Unlocked?'#f7b84b':'#6b7480')}
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:4px">${diagnosisActivities.map((_,i)=>`<div title="Chamado ${i+1}" style="height:10px;border-radius:999px;background:${state.diagnosisCases[i]?'#53d28c':diagnosisReady(i)?'#f7b84b':'#334454'};border:1px solid ${state.diagnosisCases[i]?'#85ebb2':diagnosisReady(i)?'#ffd680':'#4b5b6b'}"></div>`).join('')}</div>
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:10px"><small style="color:#9dbad5">5 chamados técnicos</small><button id="openDay3" style="padding:11px 14px" ${day3Unlocked?'':'disabled'}>${day3Unlocked?'Abrir painel técnico':'Concluir Dia 2 primeiro'}</button></div>
    </div>
   </div>
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button id="leaveSeat" style="padding:10px 12px">Levantar da bancada</button></div>`);
 d.style.left='6%'; d.style.right='6%'; d.style.bottom='5%'; d.style.maxHeight='78%';
 d.querySelectorAll('button').forEach(b=>b.style.cssText='padding:10px 12px;background:#f7941d;border:0;border-radius:8px;color:#102849;font-weight:bold;cursor:pointer;box-shadow:0 6px 14px rgba(0,0,0,.2)');
 d.querySelector('#act1').onclick=()=>{sfxClick(); lessonIndex=0; closeDialog(d); startLesson();};
 const act2=d.querySelector('#act2'); if(act2&&!act2.disabled) act2.onclick=()=>{sfxClick(); closeDialog(d); startAssembly();};
 const openDay3=d.querySelector('#openDay3'); if(openDay3&&!openDay3.disabled) openDay3.onclick=()=>{sfxClick(); closeDialog(d); openDiagnosisPanel();};
 d.querySelector('#leaveSeat').onclick=()=>{sfxClick(); closeDialog(d); state.satTI=false; player.g.position.set(world.marks.tiSeat.x,.1,world.marks.tiSeat.z+1); player.g.rotation.y=0; player.legs.forEach(l=>l.rotation.x=0); player.arms.forEach(a=>a.rotation.x=0); showMission(state.diagnosisDone?'Diagnósticos concluídos! Siga até a Sala de Redes, passando pela cantina.':state.assemblyDone?'Dia 2 concluído! Você pode voltar à bancada para continuar os diagnósticos.':state.lessonDone?'Dia 1 concluído! Volte à bancada para continuar ou refazer atividades.':'Sente-se novamente na bancada para escolher uma atividade.');};
}

function openDiagnosisPanel(){

 state.diagnosisDone=state.diagnosisCases.every(Boolean);
 showMission('Painel técnico do Dia 3. Escolha um chamado para iniciar ou refazer.');
 const completed=diagnosisCompleteCount();
 const percent=activityProgress(completed, diagnosisActivities.length);
 const d=createDialog('DIA 3 — PAINEL TÉCNICO',
   `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-top:8px">
      <div><div style="color:#ffb04f;font-size:28px;font-weight:bold;display:flex;align-items:center;gap:10px">🖥️ Painel técnico de chamados</div><p style="margin:8px 0 0;color:#d6e3f0;line-height:1.45;max-width:720px">Atenda um problema por vez. Cada chamado mostra o sintoma do cliente, o status de conclusão.</p></div>
      <div style="min-width:190px;background:#0b1c35;border:1px solid #35597e;border-radius:14px;padding:12px"><div style="font-size:12px;color:#c6d9eb">Progresso do laboratório</div><div style="font-size:28px;font-weight:bold;color:#fff;margin:6px 0">${completed}/5</div>${progressBarHTML(percent,'#53d28c')}<div style="font-size:12px;color:#c6d9eb;margin-top:8px">${percent}% concluído</div></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;margin-top:18px">
      ${diagnosisActivities.map((item,i)=>{
        const unlocked=diagnosisReady(i), done=!!state.diagnosisCases[i];
        const badgeColor=done?'#53d28c':unlocked?'#f7b84b':'#ff7474';
        const badgeText=done?'Concluída':unlocked?'Disponível':'Bloqueada';
        const actionText=done?'Refazer chamado':unlocked?'Iniciar chamado':'Bloqueada';
        const icon=done?'✅':unlocked?'🧰':'🔒';
        const p=done?100:0;
        return `<div style="background:linear-gradient(180deg,#0f2846,#0b1f37);border:1px solid ${done?'#4d9c6f':unlocked?'#4f7395':'#5f4a59'};border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;min-height:230px;box-shadow:0 10px 24px rgba(0,0,0,.22);opacity:${unlocked?1:.64}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><div style="color:#8ab8e6;font-size:12px;letter-spacing:1px">CHAMADO ${i+1}</div><b style="font-size:19px;color:#ffb04f">${item[0]}</b></div><div style="font-size:24px">${icon}</div></div>
          <p style="margin:0;color:#dbe8f3;line-height:1.38">${item[1]}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><span style="font-size:12px;background:${badgeColor}22;color:${badgeColor};padding:5px 8px;border-radius:999px;border:1px solid ${badgeColor}66">${badgeText}</span></div>
          <div><small style="color:#c6d9eb">Progresso do chamado</small>${progressBarHTML(p, done?'#53d28c':unlocked?'#f7b84b':'#6c7480')}</div>
          <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:10px"><small style="color:#9dbad5">${done?'Pronto para revisão':unlocked?'Aguardando atendimento':'Libera após o anterior'}</small><button id="diag${i}" style="padding:11px 14px" ${unlocked?'':'disabled'}>${actionText}</button></div>
        </div>`;
      }).join('')}
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button id="backTi" style="padding:10px 12px">Voltar ao painel da sala</button></div>`);
 d.style.left='5%'; d.style.right='5%'; d.style.top='10%'; d.style.bottom='5%'; d.style.maxHeight='auto';
 d.querySelectorAll('button').forEach(b=>b.style.cssText='padding:10px 12px;background:#f7941d;border:0;border-radius:8px;color:#102849;font-weight:bold;cursor:pointer;box-shadow:0 6px 14px rgba(0,0,0,.2)');
 diagnosisActivities.forEach((_,i)=>{ const bt=d.querySelector('#diag'+i); if(bt&&!bt.disabled) bt.onclick=()=>{sfxClick(); closeDialog(d); try{startDiagnosis(i,true);}catch(err){console.error(err); openDiagnosisPanel();};}; });
 d.querySelector('#backTi').onclick=()=>{sfxClick(); closeDialog(d); openTiMenu();};
}

function startDiagnosis(startIndex=0,singleCase=false){if(!allowed(2+startIndex))return openDiagnosisPanel();
 
 const cases=diagnosisActivities;
 const d=createDialog('DIA 3','');d.style.cssText='position:absolute;inset:0;z-index:20;background:#142333;color:white;display:flex;flex-direction:column;overflow:hidden';
 d.innerHTML='<div style="padding:12px;background:#102849"><b style="color:#ffb04f">DIA 3 · LABORATÓRIO 3D</b> <span style="opacity:.8;font-size:12px;margin-left:8px">'+APP_VERSION+'</span> <span id="dc"></span><p id="sym" style="margin:8px 0"></p></div><div id="ds" style="flex:1;min-height:0;position:relative"></div><div style="padding:10px;background:#102849;display:flex;flex-wrap:wrap;gap:8px;max-height:38%;overflow:auto;touch-action:pan-y"><span id="dn" style="flex:1;min-width:180px" aria-live="polite"></span><button id="dp">Desligar e desconectar energia</button><button id="dt">Testar PC</button><button id="dx">Próximo chamado</button><button id="de">Sair da atividade</button></div>';
 const q=id=>d.querySelector('#'+id), host=q('ds');let r;try{r=new T.WebGLRenderer({antialias:true});}catch(e){host.textContent='WebGL indisponível.';q('de').onclick=()=>{closeDialog(d);openTiMenu();};return;}r.setPixelRatio(Math.min(devicePixelRatio,1.5));host.append(r.domElement);r.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';
 const sc=new T.Scene();sc.background=new T.Color(0x263a49);const cam=new T.PerspectiveCamera(42,1,.1,80);cam.position.set(0,12,10);cam.lookAt(0,0,0);sc.add(new T.HemisphereLight(0xffffff,0x748697,2));const l=new T.DirectionalLight(0xffffff,2);l.position.set(-4,8,5);sc.add(l);
 const zoomBar=document.createElement('div');zoomBar.style.cssText='position:absolute;right:12px;top:12px;display:flex;gap:6px;z-index:5;align-items:center;background:#102849e8;padding:6px;border-radius:8px';zoomBar.innerHTML='<button type="button" aria-label="Diminuir zoom">−</button><button type="button" aria-label="Aumentar zoom">+</button><button type="button">Restaurar</button><span aria-live="polite">100%</span>';host.append(zoomBar);let zoom=1;function setZoom(v){zoom=T.MathUtils.clamp(v,1,2.4);cam.zoom=zoom;cam.updateProjectionMatrix();zoomBar.querySelector('span').textContent=Math.round(zoom*100)+'%';}const zb=zoomBar.querySelectorAll('button');zb[0].onclick=()=>setZoom(zoom/1.2);zb[1].onclick=()=>setZoom(zoom*1.2);zb[2].onclick=()=>setZoom(1);r.domElement.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.0015));},{passive:false});
 const B=(g,w,h,z,x,y,zz,c)=>box(w,h,z,x,y,zz,c,g), bench=new T.Group();sc.add(bench);B(bench,13,.3,8,0,-.2,0,0xa77d56);B(bench,5,.16,6,0,.12,0,0x919ca5);for(const x of [-2.5,2.5])B(bench,.12,.7,6,x,.45,0,0x222b33);for(const z of [-3,3])B(bench,5,.7,.12,0,.45,z,0x222b33);B(bench,3.65,.12,4.8,-.4,.3,-.15,0x245745);for(let j=0;j<13;j++)B(bench,.02,.02,2.1,-1.9+j*.23,.38,.6,0x83a76d);B(bench,1.1,.15,1.1,-1,.42,-1.4,0x9ba9b1);for(let j=0;j<3;j++)B(bench,.12,.12,1.8,.3+j*.23,.42,-1,0x19242d);B(bench,1.35,.65,1.3,-1.2,.58,2.12,0x454f58);B(bench,1.1,.12,1.45,1.65,.45,1.8,0x777f88);
 // Detalhes estáticos abaixo da tampa, sem interferir nos alvos.
 for(let j=0;j<8;j++){B(bench,.13,.10,.14,-1.85+j*.21,.42,-2.05,0x292f36);B(bench,.09,.025,.10,-1.85+j*.21,.48,-2.05,0xaab6bc);}
 for(let j=0;j<12;j++){B(bench,.018,.014,.7,-1.85+j*.21,.369,.2,0xb6a16c);B(bench,.42,.014,.018,-1.6+j*.18,.37,.7+j*.075,0x73a789);}
 for(let j=0;j<3;j++){B(bench,1.45,.085,.10,-.65,.41,.62+j*.31,0x202831);B(bench,1.28,.018,.028,-.65,.46,.62+j*.31,0xc0a66b);}
 for(let j=0;j<8;j++)B(bench,.06,.12,.35,-1.65+j*.13,.51,2.12,0x242d35);
 B(bench,.45,.10,.42,-1.45,.43,1.2,0x343f49);for(let j=0;j<6;j++)B(bench,.035,.07,.39,-1.65+j*.07,.50,1.2,0x98a4ab);
 for(const x of [-2.38,2.38])for(let j=0;j<12;j++)B(bench,.08,.04,.12,x,.82,-2.6+j*.46,0x818e98);
 B(bench,1.65,.035,1.15,4.4,.01,2.2,0x35454e);for(let j=0;j<6;j++)B(bench,.16,.025,.16,3.85+j*.20,.04,2.2,0x87939b);
 const objects={}, pick=[];function group(id,x,y,z){const g=new T.Group();g.position.set(x,y,z);g.userData.id=id;sc.add(g);objects[id]=g;pick.push(g);return g;}
 const atx=group('ATX',1.05,.52,.4);B(atx,.28,.26,.98,0,0,0,0x24292e);B(atx,.22,.18,.78,.03,.05,0,0x313943);for(let j=0;j<12;j++)B(atx,.045,.045,.045,-.02,.15,-.39+j*.072,0xcdb37a);for(let j=0;j<4;j++)tube(atx,[[-.08,.06,-.24+j*.16],[-.2,.08,-.22+j*.16],[-.32,.08,-.12+j*.16]],0x20262b,.016);B(atx,.06,.2,.92,-.15,-.03,0,0x3b434b);
 const ram=group('RAM',.55,.65,-1);B(ram,.13,.5,1.76,0,0,0,0x28865b);B(ram,.1,.04,1.56,0,.18,0,0xdfe5dc);for(let j=0;j<7;j++){B(ram,.045,.24,.17,.08,0,-.69+j*.23,0x17242c);B(ram,.03,.02,.15,.08,.13,-.69+j*.23,0x58656f);}for(let j=0;j<24;j++)B(ram,.045,.08,.04,.09,-.18,-.72+j*.06,0xd4b15b);B(ram,.03,.18,.11,.08,-.02,.02,0x5b7f66);
 const fan=group('CPU_FAN',-1,.72,-1.4);B(fan,1.02,.42,1.02,0,0,0,0x6b7781);for(let k=0;k<10;k++)B(fan,.88,.018,.05,0,.06+k*.03,-.36+k*.08,0xb6c0c6);const disk=new T.Mesh(new T.CylinderGeometry(.44,.44,.08,20),surfaceMaterial(0x252d35,1,.08,1));disk.position.y=.24;fan.add(disk);for(let j=0;j<7;j++){let a=j*2*Math.PI/7;const b=B(fan,.16,.05,.42,Math.sin(a)*.22,.3,Math.cos(a)*.22,0x98a5af);b.rotation.y=a;}for(let i=0;i<4;i++){const ring=new T.Mesh(new T.TorusGeometry(.19+i*.07,.008,6,22),new T.MeshStandardMaterial({color:0xa5b0b7,roughness:.45,metalness:.72}));ring.rotation.x=Math.PI/2;ring.position.set(0,.31,0);fan.add(ring);}B(fan,.2,.12,.25,.68,-.12,0,0xeeeeee);tube(fan,[[.66,-.05,0],[.95,-.02,.05],[1.15,-.08,.16]],0x343a3f,.02);tube(fan,[[.72,-.08,.02],[1.0,-.04,.13],[1.2,-.1,.28]],0xe1d277,.012);
 const sata=group('SATA',1.6,.57,1.2);B(sata,.92,.12,1.22,0,0,0,0x212930);B(sata,.82,.016,1.06,0,.07,0,0xb4bcc3);B(sata,.16,.08,.12,-.34,.01,.54,0x171e24);B(sata,.34,.08,.12,.19,.01,.54,0x171e24);for(let j=0;j<7;j++)B(sata,.023,.026,.09,-.39+j*.027,.01,.66,0xd8b55f);for(let j=0;j<15;j++)B(sata,.02,.026,.09,.02+j*.024,.01,.66,0xd8b55f);B(sata,.52,.012,.07,0,-.01,-.45,0xb33131);
 const hdmi=group('HDMI',-.4,.6,-3.13);B(hdmi,.4,.16,.14,0,0,.15,0xbcc6ce);B(hdmi,.58,.26,.3,0,0,-.02,0x222b33);B(hdmi,.26,.04,.08,0,.1,.17,0x8f9aa4);tube(hdmi,[[0,0,-.18],[0,.02,-.38],[0,0,-.72]],0x1b2026,.05);
 const lid=group('LID',0,.87,0);B(lid,4.85,.12,5.85,0,0,0,0x424c56);for(let j=0;j<9;j++)B(lid,.13,.025,1.5,-1.8+j*.22,.08,1.5,0x1b252c);for(let j=0;j<11;j++)B(lid,.11,.018,1.2,-1.65+j*.31,.082,.95,0x202830);B(lid,.9,.02,.18,1.55,.08,-2.3,0x69747d);const screws=[];for(const x of [-2.18,2.18])for(const z of [-2.65,2.65]){const g=group('SCREW'+screws.length,x,1.02,z);const m=new T.Mesh(new T.CylinderGeometry(.13,.13,.08,14),surfaceMaterial(0xc9cfd4,.26,.08,.26));g.add(m);B(g,.17,.02,.035,0,.05,0,0x343b42);B(g,.035,.02,.17,0,.05,0,0x343b42);screws.push(g);}
 const tool=group('TOOL',4,.3,.4);const shaft=new T.Mesh(new T.CylinderGeometry(.07,.07,1.1,14),surfaceMaterial(0xbfcbd3,.14,1.1,.14));shaft.rotation.x=Math.PI/2;shaft.position.z=-.7;tool.add(shaft);const grip=new T.Mesh(new T.CylinderGeometry(.21,.18,.9,14),surfaceMaterial(0xf7941d,.42,.9,.42));grip.rotation.x=Math.PI/2;grip.position.z=.25;tool.add(grip);for(let i=0;i<4;i++){const ring=new T.Mesh(new T.TorusGeometry(.16-i*.015,.012,5,14),new T.MeshStandardMaterial({color:0x20262c,roughness:.75,metalness:.2}));ring.rotation.y=Math.PI/2;ring.position.z=.02+i*.18;tool.add(ring);}B(tool,.03,.03,.16,0,0,-1.28,0x20262c);B(tool,.16,.03,.03,0,0,-1.28,0x20262c);
 const monitor=group('MONITOR',-4.5,.1,-.8);B(monitor,2.42,1.62,.22,0,1.4,0,0x222b33);const screen=B(monitor,2.08,1.27,.03,0,1.4,.12,0x111820);B(monitor,.22,.02,1.72,0,2.16,.03,0x394550);B(monitor,.25,.65,.3,0,.45,0,0x333e48);B(monitor,1,.12,.6,0,.1,0,0x333e48);B(monitor,.55,.02,.03,0,.66,.18,0x4d5b67);B(monitor,.58,.04,.04,0,.69,.13,0x22384c);B(monitor,.065,.035,.025,.93,.69,.14,0x65bd89);
 const labels=[];for(const [id,g] of Object.entries(objects)){if(id.startsWith('SCREW'))continue;const el=document.createElement('div');el.textContent=({LID:'Tampa lateral',TOOL:'Chave Phillips',MONITOR:'Monitor',ATX:'ATX 24 pinos',RAM:'RAM',CPU_FAN:'Cooler / CPU_FAN',SATA:'SATA',HDMI:'HDMI'})[id];el.style.cssText='position:absolute;pointer-events:none;transform:translate(-50%,-50%);background:#102849dd;color:white;padding:3px 6px;border-radius:4px;font:12px Arial';host.append(el);labels.push({id,g,el});}
 const initial={};for(const [id,g] of Object.entries(objects))initial[id]=g.position.clone();let index=Math.max(0,Math.min(startIndex,cases.length-1)),off=false,opened=false,closing=false,selectedTool=false,turns=[0,0,0,0],fixed=false,passed=false,inspected=null,errors=0,results=[],caseErrors=0,started=performance.now(),caseStart=started,raf;
 const note=t=>{q('dn').textContent=t;window.STJAccess?.update(t);};const ray=new T.Raycaster();function show(){q('dc').textContent=singleCase?` · Atividade 3.${index+1} · Erros: ${errors}`:` · Chamado ${index+1}/5 · Erros: ${errors}`;q('sym').textContent=cases[index][0]+' — '+cases[index][1];q('dp').disabled=off||passed;q('dt').disabled=!off||!fixed||opened||closing||passed;q('dx').disabled=!passed;q('dx').textContent=singleCase?'Concluir atividade':'Próximo chamado';}
 function reset(){audio.fan(false); audio.say('client-'+index);setZoom(1);off=opened=closing=selectedTool=fixed=passed=false;inspected=null;turns=[0,0,0,0];caseErrors=0;caseStart=performance.now();for(const [id,g] of Object.entries(objects)){g.position.copy(initial[id]);g.rotation.set(0,0,0);g.visible=true;}const g=objects[cases[index][2]];g.position.y+=.25;if(cases[index][2]==='HDMI')g.position.z-=.35;screen.material.color.setHex(0x111820);note('Inspecione o equipamento. Desconecte a energia antes de usar ferramentas.');show();}
 function wrong(t){errors++;caseErrors++;sfxError();note(t);show();}
 function interact(id){
 if(passed)return;
 if(id==='MONITOR'){note('Monitor inspecionado. '+cases[index][1]);return;}
 if(id==='TOOL'){if(!off)return wrong('Desconecte a energia antes de usar a chave.');if(opened){note('Recoloque a tampa antes de usar os parafusos.');return;}if(fixed&&!closing){note('Gabinete fechado. Teste o PC.');return;}selectedTool=true;sfxClick();note(closing?'Chave selecionada. Aperte os quatro parafusos da tampa.':'Chave selecionada. Solte os quatro parafusos.');return;}
 if(id.startsWith('SCREW')){if(opened||fixed&&!closing)return;if(!off||!selectedTool)return wrong('Desconecte a energia e selecione a chave Phillips.');const n=Number(id.slice(5));if(turns[n]>=3)return;turns[n]++;screws[n].rotation.y+=Math.PI/2;screws[n].position.y+=closing?-.035:.035;audio.play('screw');if(turns.every(v=>v===3)){if(closing){closing=false;selectedTool=false;sfxSuccess();note('Tampa fixada. Reconecte a energia e teste o PC.');}else note('Parafusos soltos. Clique na tampa para removê-la.');}else note('Parafuso '+(n+1)+' · '+turns[n]+'/3 voltas');show();return;}
 if(id==='LID'){if(!off)return wrong('Desconecte a energia primeiro.');if(opened){if(!fixed){note('Corrija o defeito antes de recolocar a tampa.');return;}opened=false;closing=true;selectedTool=false;lid.position.copy(initial.LID);lid.rotation.y=0;turns=[0,0,0,0];screws.forEach((g,j)=>{g.visible=true;g.position.copy(initial['SCREW'+j]);g.position.y+=.105;});audio.play('lid');note('Tampa posicionada. Selecione a chave Phillips e aperte os quatro parafusos.');}else if(closing){note('Aperte os quatro parafusos para concluir o fechamento.');}else if(fixed){note('Gabinete fechado. Teste o PC.');}else{if(!turns.every(v=>v===3))return wrong('Solte todos os parafusos primeiro.');opened=true;selectedTool=false;setZoom(1);lid.position.set(4.8,.1,-2);lid.rotation.y=Math.PI/2;turns=[0,0,0,0];screws.forEach(g=>g.visible=false);audio.play('lid');note('Gabinete aberto. Inspecione as peças clicando nelas.');}show();return;}
 if(!opened&&id!=='HDMI')return wrong('Abra o gabinete para acessar componentes internos.');if(fixed)return;if(inspected!==id){inspected=id;note(id===cases[index][2]?cases[index][3]+' Clique novamente para corrigir.':'Componente sem falha aparente.');return;}if(!off)return wrong('Desconecte a energia antes de corrigir.');if(id!==cases[index][2])return wrong('Este componente não é a causa da falha.');fixed=true;objects[id].position.copy(initial[id]);audio.play(id==='RAM'?'part':'plug');sfxSuccess();if(!opened&&turns.some(v=>v>0)){closing=true;selectedTool=false;screws.forEach((g,j)=>{g.position.copy(initial['SCREW'+j]);g.position.y+=.105;});turns=[0,0,0,0];note('Falha corrigida. Selecione a chave e fixe os parafusos da tampa antes de testar.');show();return;}if(opened)setZoom(1);note(opened?'Falha corrigida. Clique na tampa lateral para recolocá-la.':'Falha corrigida. Reconecte e teste.');show();}

 r.domElement.onpointerdown=e=>{const a=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-a.left)/a.width*2-1,1-(e.clientY-a.top)/a.height*2),cam);sc.updateMatrixWorld(true);const hits=ray.intersectObjects(pick.filter(g=>g.visible&&(opened||!['ATX','RAM','CPU_FAN','SATA'].includes(g.userData.id))),true);if(!hits.length)return;let g=hits[0].object;while(g.parent&&!g.userData.id)g=g.parent;if(g.userData.id)interact(g.userData.id);};
 q('dp').onclick=()=>{audio.stopSpeech();audio.fan(false);off=true;sfxClick();note('Energia desconectada. Se necessário, selecione a chave Phillips.');show();};q('dt').onclick=()=>{if(!fixed||opened||closing||!off)return;off=false;passed=true;sfxPower();audio.fan(true);screen.material.color.setHex(0x3889c5);sfxSuccess();note('POST aprovado. Chamado resolvido.');show();};function dispose(){audio.fan(false);audio.stopSpeech();cancelAnimationFrame(raf);sc.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});r.dispose();}q('de').onclick=()=>{dispose();closeDialog(d);singleCase?openDiagnosisPanel():openTiMenu();};q('dx').onclick=()=>{if(!passed)return;results.push({name:cases[index][0],errors:caseErrors,time:Math.round((performance.now()-caseStart)/1000)});if(singleCase){dispose();state.diagnosisCases[index]=true;state.diagnosisDone=state.diagnosisCases.every(Boolean);saveProgress();const title='ATIVIDADE 3.'+(index+1)+' CONCLUÍDA';const nextUnlocked=index<cases.length-1?'Você pode escolher outro chamado no painel.':'Todos os diagnósticos foram concluídos.';d.innerHTML='<div style="padding:24px;overflow:auto"><h2>'+title+'</h2><p><b>'+cases[index][0]+'</b> resolvido com sucesso.</p><p>Erros: '+errors+' · Tempo: '+Math.round((performance.now()-started)/1000)+' s</p><p>'+nextUnlocked+'</p><button id="ret">Voltar às atividades</button></div>';q('ret').onclick=()=>{closeDialog(d);openDiagnosisPanel();};return;}index++;if(index<cases.length){reset();return;}dispose();state.diagnosisDone=true;state.diagnosisCases=[true,true,true,true,true];saveProgress();const score=Math.max(0,100-errors*5);d.innerHTML='<div style="padding:24px;overflow:auto"><h2>Relatório de avaliação prática</h2><p>5/5 chamados resolvidos · Nota: '+score+'/100 · Erros: '+errors+'</p><p>Tempo total: '+Math.round((performance.now()-started)/1000)+' s</p>'+results.map(v=>'<p>'+v.name+' — '+v.errors+' erros · '+v.time+' s</p>').join('')+'<button id="ret">Voltar às atividades</button></div>';q('ret').onclick=()=>{closeDialog(d);openDiagnosisPanel();};};
 function draw(){const w=host.clientWidth,h=host.clientHeight;if(w&&h){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();r.render(sc,cam);for(const {id,g,el} of labels){el.hidden=!g.visible||(!opened&&['ATX','RAM','CPU_FAN','SATA'].includes(id));const p=g.position.clone();p.y+=id==='MONITOR'?2.4:.4;p.project(cam);el.style.left=(p.x+1)*w/2+'px';el.style.top=(1-p.y)*h/2+'px';}}raf=requestAnimationFrame(draw);}reset();draw();
}

function startAssembly(){if(!allowed(1))return openTiMenu();
 
 root.querySelector('#tj-mission').parentElement.querySelector('b').textContent='MISSÃO 03 — DIA 2';
 showMission('Monte o computador na bancada de manutenção.');
 audio.say("assembly-start");const d=createDialog('DIA 2 — MONTAGEM DO COMPUTADOR','<p>Vamos montar um computador em uma bancada de manutenção. Trabalhe com o equipamento desligado. Arraste cada peça até o encaixe destacado. Use os rótulos das peças para inspecioná-las em 3D quando quiser.</p><button style="padding:12px">Iniciar montagem</button>');
 d.querySelector('button').onclick=()=>{sfxClick();openWorkbench(d);};activityExit(d,()=>{closeDialog(d);openTiMenu();});
}
function openWorkbench(d){
 disposePartViewer();
 d.style.cssText='position:absolute;inset:0;background:#142333;z-index:20;display:flex;flex-direction:column;color:white;overflow:hidden;touch-action:none';
 d.innerHTML=`<div style="padding:10px 16px;background:#102849;border-bottom:2px solid #f7941d;display:flex;justify-content:space-between;align-items:center"><b style="color:#ffb04f">DIA 2 · BANCADA DE MANUTENÇÃO</b><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div id="bench-zoom" style="display:flex;gap:5px;align-items:center;flex-wrap:wrap" aria-label="Zoom da bancada"><button id="bench-minus" aria-label="Afastar bancada">−</button><span id="bench-zoom-value" style="min-width:45px;text-align:center">100%</span><button id="bench-plus" aria-label="Aproximar bancada">+</button><button id="bench-reset">Restaurar visão</button></div><span id="bench-count">0/8</span><button id="bench-exit" class="stj-activity-exit">Sair da atividade</button></div></div><div id="bench-stage" style="flex:1;min-height:0;position:relative"></div><div style="padding:9px 14px;background:#102849;display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span id="bench-message" style="flex:1;min-width:200px"></span><button id="bench-inspect">Inspecionar peça</button><button id="bench-rotate">Girar peça</button><button id="bench-back" hidden>Voltar à bancada</button><button id="bench-power" disabled>Ligar PC</button><button id="bench-finish" disabled>Concluir</button></div>`;
 d.querySelectorAll('button').forEach(b=>b.style.cssText='padding:10px;border:0;border-radius:5px;background:#f0a13b;color:#142333;font-weight:bold;cursor:pointer');
 const activityAbort=new AbortController();let benchClosed=false;d.querySelector("#bench-exit").onclick=()=>{if(confirm("Sair da atividade? A montagem atual será reiniciada.")){activityAbort.abort();closeDialog(d);openTiMenu();}};const host=d.querySelector('#bench-stage'), msg=d.querySelector('#bench-message'), counter=d.querySelector('#bench-count'); const accessObserver=new MutationObserver(()=>{if(!d.isConnected){accessObserver.disconnect();return;}window.STJAccess?.update(msg.textContent);});accessObserver.observe(msg,{childList:true,characterData:true,subtree:true});
 const sc=new T.Scene();sc.background=new T.Color(0x253746);const cam=new T.PerspectiveCamera(43,1,.1,100);cam.position.set(0,14,7);cam.lookAt(0,0,0);
 const zoomValue=d.querySelector('#bench-zoom-value'), zoomBar=d.querySelector('#bench-zoom');
 function setBenchZoom(value){cam.zoom=T.MathUtils.clamp(value,.75,2.8);cam.updateProjectionMatrix();zoomValue.textContent=Math.round(cam.zoom*100)+'%';d.querySelector('#bench-minus').disabled=cam.zoom<=.75;d.querySelector('#bench-plus').disabled=cam.zoom>=2.8;}
 d.querySelector('#bench-minus').onclick=()=>setBenchZoom(cam.zoom/1.2);
 d.querySelector('#bench-plus').onclick=()=>setBenchZoom(cam.zoom*1.2);
 d.querySelector('#bench-reset').onclick=()=>setBenchZoom(1);
 setBenchZoom(1);
 const buildVariants=[
  {name:'Kit Escritório', pcb:0x275e45, accent:0x6f7c85, ram:0x275e45, ssdHead:'#163450', ssdSub:'256 GB · SATA', psuLabel:'500W Office', caseAccent:0x7d848a},
  {name:'Kit Laboratório', pcb:0x234c40, accent:0x788691, ram:0x234c40, ssdHead:'#35566f', ssdSub:'256 GB · SATA', psuLabel:'550W Lab', caseAccent:0x858d95},
  {name:'Kit Performance', pcb:0x2d5b47, accent:0x647883, ram:0x2d5b47, ssdHead:'#1d3f63', ssdSub:'256 GB · SATA', psuLabel:'650W Bronze', caseAccent:0x90979e}
 ];
 state.buildVariantCount=(state.buildVariantCount||0)+1; const buildStyle=buildVariants[(state.buildVariantCount-1)%buildVariants.length];
 let r;try{r=new T.WebGLRenderer({antialias:true});}catch(e){host.textContent='Não foi possível abrir a bancada 3D. Recarregue o jogo em um navegador com WebGL.';return;}r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;host.append(r.domElement);r.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';
 sc.add(new T.HemisphereLight(0xffffff,0x6f8395,2));const light=new T.DirectionalLight(0xfff2df,2.8);light.position.set(-4,10,5);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-9,right:9,top:8,bottom:-8,far:30});sc.add(light);
 const B=(g,w,h,l,x,y,z,c)=>box(w,h,l,x,y,z,c,g);const world=new T.Group();sc.add(world);const bench=new T.Group();world.add(bench);
 B(bench,16,.4,9,0,-.25,0,0xa77d56);B(bench,6.6,.035,6.5,0,0,0,0x35434b);
 const frame=new T.Group();world.add(frame);const dark=0x20252c,steel=0x8e969e,pcb=0x275e45;
 B(frame,4.45,.12,5.45,0,.15,0,steel);for(const x of [-2.2,2.2])B(frame,.12,.85,5.4,x,.57,0,dark);
 B(frame,4.4,.85,.16,0,.57,2.7,dark);B(frame,4.4,.85,.12,0,.57,-2.7,steel);
 B(frame,4.15,.05,5.15,0,.205,0,buildStyle.caseAccent); B(frame,4.12,.02,5.12,0,.24,0,0xbfc5ca); // bandeja interna
 B(frame,.08,.62,4.82,-1.95,.62,0,0x98a1a9); // coluna de fixação
 for(let j=0;j<7;j++) B(frame,.08,.08,.08,-1.78,.34+j*.11,-1.5+j*.43,0xc8b07a); // espaçadores
 B(frame,.22,.5,1.55,-.18,.43,2.03,0x5e676f); B(frame,.22,.5,1.55,.18,.43,2.03,0x5e676f); // divisórias da gaiola
 B(frame,1.18,.04,1.95,1.45,.27,1.38,0x464e55); // compartimento SSD/HDD
 B(frame,1.48,.04,1.06,-.98,.27,2.02,0x454d54); // fonte
 B(frame,1.92,.04,.08,0,.36,-2.62,0x6d747b); // trilho frontal superior

 B(frame,.22,1.4,.12,-.78,.9,2.18,0x2c3339); B(frame,.22,1.4,.12,.78,.9,2.18,0x2c3339); // suportes frontais
 B(frame,.18,.8,.08,-.3,.62,2.18,0x6d747b); B(frame,.18,.8,.08,.3,.62,2.18,0x6d747b); // baias extras
 B(frame,.35,.08,.42,-1.68,.55,.58,0x68727a); B(frame,.35,.08,.42,-1.68,.55,1.38,0x68727a); // passagens de cabo
 // Painel frontal estilo torre tradicional: baias, USB, áudio e power.
 for(const x of [-1.3,-.35])B(frame,.85,.13,.04,x,.75,2.8,0x10151a);
 for(let i=0;i<2;i++)B(frame,.23,.12,.045,.65+i*.38,.77,2.8,steel);
 for(let i=0;i<8;i++)B(frame,.24,.035,.045,-1.65+i*.22,.39,2.8,0x0c1014);
 const led=B(frame,.22,.18,.06,1.65,.75,2.8,0x343d45);
 // traseira: slots, conectores e grelha de ventilação.
 for(let i=0;i<7;i++)B(frame,.24,.6,.04,-1.9+i*.29,.58,-2.78,0xb4b9bd);
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)B(frame,.09,.09,.025,.25+i*.23,.32+j*.22,-2.78,0x242a31);
 const cyl=(g,rad,h,x,y,z,c)=>{const m=new T.Mesh(new T.CylinderGeometry(rad,rad,h,24),surfaceMaterial(c,rad*2,h,rad*2));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;};
 function fan(g,x,y,z,rad){cyl(g,rad,.09,x,y,z,dark);for(let i=0;i<7;i++){let a=i*Math.PI*2/7;const blade=B(g,rad*.24,.065,rad*.7,x+Math.sin(a)*rad*.44,y+.07,z+Math.cos(a)*rad*.44,0x8a959f);blade.rotation.y=a+.3;}cyl(g,rad*.22,.13,x,y+.08,z,steel);}
 fan(frame,1.55,.3,-1.95,.43);
 for(let j=0;j<3;j++) fan(frame,1.92,.35,1.65+j*.36,.17);
 for(const x of [-2.12,2.12]){B(frame,.18,.09,5.3,x,1.03,0,steel);for(const z of [-2.45,2.45])B(frame,.22,.15,.26,x,.97,z,dark);}
 for(const z of [-2.58,2.58])B(frame,4.2,.09,.16,0,1.03,z,steel);
 for(let j=0;j<12;j++)B(frame,.12,.04,.16,1.72,.28,-1.5+j*.27,0x39434c);

 const specs=[
 ['Placa-mãe',[-5.3,.3,-1.65],[-.57,.36,-.35],[2.8,.12,3.5],'Fixe a placa-mãe nos espaçadores.'],
 ['CPU',[-5.3,.3,1.0],[-.99,.55,-1.23],[.66,.12,.66],'Alinhe o processador com o socket.'],
 ['RAM',[-5.3,.3,2.65],[.45,.73,-.87],[.18,.45,1.55],'Encaixe a memória no slot DIMM.'],
 ['Cooler',[5.3,.3,-2.1],[-.99,.86,-1.23],[.9,.42,.9],'Fixe o cooler sobre o processador.'],
 ['SSD',[5.3,.3,-.15],[1.45,.39,1.3],[.95,.13,1.35],'Instale o SSD na baia de armazenamento.'],
 ['Fonte',[5.3,.3,2.15],[-.95,.59,2.02],[1.7,.62,1.05],'Instale a fonte na parte inferior.'],
 ['Cabo ATX / CPU',[-6.85,.3,-3.65],[.57,.48,.15],[1.15,.18,1.0],'Conecte a alimentação ATX e CPU.'],
 ['Cabos SATA',[5.2,.3,3.65],[.92,.48,.65],[1.05,.18,1.0],'Conecte os cabos SATA de dados e energia.']];
 const parts=[],targets=[],done=new Set();let selected=null,inspecting=false,drag=null,orientation=0,powered=false,preview=null;let phase="assembly", external=null;let usbInserted=false, bootPriority="ssd", mediaOS=null, installedOS=null;const connected=new Set();let camTargetPos=null, camTargetLook=null, periphLabels=[], periphPanel=null, periphItems=[], periphCompLabels=[], periphHintEl=null, periphHintObj=null;
 function make(i){const g=new T.Group();const [w,h,l]=specs[i][3];
 if(i===0){
   B(g,w,h,l,0,0,0,buildStyle.pcb); // placa base
   for(let j=0;j<12;j++){B(g,.023,.012,.65,-1.1+j*.19,.071,.17,0xb59b5d);B(g,.52,.012,.023,-.7+j*.12,.071,1.35-j*.08,0x739e75);}
   for(let j=0;j<12;j++) B(g,.018,.018,1.38,-1.08+j*.2,.07,.58,0x68966f); // trilhas
   for(let j=0;j<10;j++) B(g,.018,.018,1.08,-1.18+j*.2,.07,-.45,0x5a8866);
   for(let j=0;j<8;j++){B(g,.15,.08,.14,-.95+j*.19,.1,-1.2,0x30363c);B(g,.11,.01,.11,-.95+j*.19,.145,-1.2,0x5c6872);cyl(g,.055,.14,-.95+j*.19,.13,-1.43,0xadb6bb);}
   for(let j=0;j<12;j++)B(g,.035,.075,.22,1.18,.11,-.65+j*.045,0x242a30);
   for(let j=0;j<6;j++) B(g,.18,.06,.1,-1.34,.11,-1.42+j*.3,0x93a0a9); // portas traseiras
   const battery=cyl(g,.12,.05,-.08,.12,.92,0xbcc5cc); battery.rotation.x=Math.PI/2;
   B(g,.82,.08,.82,-.42,.11,-.88,steel); B(g,.58,.03,.58,-.42,.17,-.88,dark); // socket
   B(g,.62,.18,.48,-1.03,.12,.95,buildStyle.accent); B(g,.22,.16,.44,-1.38,.12,.95,0xaeb7bd); // heatsinks
   B(g,.42,.14,.36,-.18,.12,1.34,0x44515a); B(g,.32,.02,.28,-.18,.2,1.34,0x8e99a3); // chipset
   for(let j=0;j<4;j++) B(g,.1,.14,1.62,.84+j*.18,.09,-.52,0x1e252c); // dimm slots
   for(let j=0;j<4;j++) B(g,.03,.42,.08,.79+j*.18,.09,-.52,0xc7a964); // dimm locks accent
   for(let j=0;j<3;j++) B(g,1.95,.09,.13,-.1,.09,.5+j*.42,0xd9dfe3); // pci slots
   for(let j=0;j<2;j++) B(g,.18,.07,1.2,-.72+j*.28,.12,1.45,0x20262d); // m.2 / chipset bars
   for(let j=0;j<5;j++) B(g,.23,.25,.36,-1.34,.14,-1.35+j*.48,steel); // IO stack
   for(let j=0;j<10;j++) cyl(g,.065,.18,-.92+j*.18,.13,-1.48,steel); // caps
   for(let j=0;j<8;j++) B(g,.04,.08,.05,1.19,.1,-1.15+j*.3,0xd7b05c); // 24-pin area
   for(let j=0;j<6;j++) B(g,.03,.06,.05,-1.35,.1,-.2+j*.16,0xd7b05c); // rear ports color
 }
 else if(i===1){
   B(g,.7,.06,.7,0,0,0,pcb); B(g,.59,.09,.59,0,.07,0,steel); B(g,.43,.02,.43,0,.12,0,0xc9d0d4);
   for(let x=0;x<8;x++) for(let z=0;z<8;z++) B(g,.045,.02,.045,-.28+x*.08,-.04,-.28+z*.08,0xd4b15b);
   B(g,.07,.02,.07,-.28,.12,-.28,0xe4b94e); B(g,.14,.01,.5,.24,.13,-.02,0x6c7780);
 }
 else if(i===2){
   B(g,.14,.42,1.56,0,0,0,buildStyle.ram); B(g,.02,.38,1.42,.06,0,-.02,0x4b5964);
   for(let j=0;j<8;j++) {B(g,.038,.23,.14,.09,.04,-.65+j*.18,dark);B(g,.028,.015,.12,.09,.16,-.65+j*.18,0x5d6771);} // chips
   for(let j=0;j<24;j++) B(g,.042,.08,.038,.08,-.17,-.7+j*.06,0xd4b15b); // contatos
   B(g,.11,.03,.72,-.01,.16,0,0xdfe4db);
   for(let j=0;j<3;j++) B(g,.1,.03,.48,-.01,.12,-.35+j*.35,0x5e7484);
 }
 else if(i===3){
   B(g,.96,.2,.96,0,0,0,0xb2bcc4); B(g,.72,.16,.72,0,.08,0,0xced5d9); // top plate
   for(let j=0;j<12;j++) B(g,.045,.24,.88,-.45+j*.082,.02,0,0xb0bbc3); // fins
   for(const x of [-.36,.36]) for(const z of [-.36,.36]) B(g,.09,.18,.09,x,-.02,z,0x89949c); // screws
   fan(g,0,.22,0,.43);
 }
 else if(i===4){
   B(g,.96,.14,1.36,0,0,0,0x212930); B(g,.85,.014,1.14,0,.078,0,0xb0b8be); B(g,.92,.03,1.32,0,-.07,0,0x1a2127);
   const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#e7eaec';ctx.fillRect(0,0,256,128);ctx.fillStyle=buildStyle.ssdHead;ctx.fillRect(0,0,256,38);ctx.fillStyle='white';ctx.font='bold 24px Arial';ctx.fillText('SOLID STATE DRIVE',8,27);ctx.fillStyle='#243b4f';ctx.font='bold 31px Arial';ctx.fillText('SSD',12,80);ctx.font='16px Arial';ctx.fillText('2.5” SATA 6Gb/s',12,105);ctx.font='bold 14px Arial';ctx.fillStyle='#5c6a74';ctx.fillText(buildStyle.ssdSub,12,122);ctx.strokeStyle='#9ba7ae';ctx.strokeRect(6,44,244,76);const tex=new T.CanvasTexture(c);const m=new T.Mesh(new T.PlaneGeometry(.84,1.12),new T.MeshBasicMaterial({map:tex}));m.rotation.x=-Math.PI/2;m.position.y=.084;g.add(m);
   for(let j=0;j<4;j++) cyl(g,.03,.04,j<2?-0.39:0.39,.01,j%2?-0.58:0.58,0xaeb7bd); // screws
   for(let j=0;j<7;j++) B(g,.024,.026,.09,-.36+j*.036,.01,.69,0xd8b55f); // power pins
   for(let j=0;j<15;j++) B(g,.021,.026,.09,-.02+j*.026,.01,.69,0xd8b55f); // sata data pins
   B(g,.18,.08,.12,-.37,.01,.58,0x171f25); B(g,.38,.08,.12,.19,.01,.58,0x171f25); // connectors housing
 }
 else if(i===5){
   B(g,w,h,l,0,0,0,0x40474d); B(g,w-.08,h-.08,l-.08,0,.02,0,0x59636b); // casing
   B(g,w-.16,.06,l-.16,0,h/2+.02,0,0x768189); B(g,.42,.05,.08,0,h/2+.05,-.44,0x9ba4ab);
   fan(g,0,h/2,0,.43); for(let i=0;i<4;i++) {const ring=new T.Mesh(new T.TorusGeometry(.14+i*.08,.01,5,16),new T.MeshStandardMaterial({color:0xa2acb2,roughness:.45,metalness:.7}));ring.rotation.x=Math.PI/2;ring.position.set(0,h/2+.05,0);g.add(ring);} B(g,.52,.29,.04,-.42,0,-.53,0x13191f); // ac socket block
   B(g,.18,.2,.03,-.74,0,-.535,0x090c10); // power switch
   for(let j=0;j<3;j++) B(g,.065,.13,.025,-.54+j*.14,0,-.565,steel); // socket pins
   for(let j=0;j<14;j++) B(g,.03,.08,.03,.38+.03*(j%7),-.16+.11*Math.floor(j/7),-.57,0x11171d); // vent holes
   B(g,.46,.08,.03,.48,.18,-.57,0x11171d);
   B(g,.44,.08,.04,.45,-.19,.56,0x20262b);
 }
 else if(i===6){
   // cabo ATX + CPU mais grosso e visível
   for(let j=0;j<10;j++) tube(g,[[-.7,.03,-.14+j*.03],[-.25,.12,.15+j*.03],[.2,.11,.12+j*.03],[.68,.03,-.05+j*.03]],0x202429,.03);
   B(g,.38,.16,.38,-.76,.03,0,0x1a2127); B(g,.26,.13,.28,.8,.03,.16,0x1a2127); B(g,.2,.11,.24,.8,.03,-.17,0x1a2127);
   for(let j=0;j<6;j++) B(g,.022,.06,.04,-.84+j*.05,.03,0,0xc4a45f); // atx pins
   for(let j=0;j<4;j++) B(g,.02,.05,.03,.73+j*.03,.03,.16,0xd6b769); // cpu pins
 }
 else if(i===7){
   // cabos sata vermelho + energia preta
   for(let j=0;j<2;j++) tube(g,[[-.62,.02,-.15+j*.3],[-.12,.1,-.08+j*.3],[.18,.08,-.06+j*.3],[.62,.02,-.14+j*.3]],0xb63b36,.032);
   for(let j=0;j<3;j++) tube(g,[[-.56,.03,-.2+j*.2],[-.05,.11,.0+j*.15],[.3,.08,.02+j*.1],[.64,.03,.12+j*.1]],0x25292e,.028);
   B(g,.28,.12,.18,-.7,.03,0,0x171d23); B(g,.22,.1,.16,.75,.03,-.14,0x171d23); B(g,.3,.1,.16,.75,.03,.18,0x171d23);
   B(g,.08,.04,.11,.86,.03,-.14,0xc7443a); B(g,.1,.04,.13,.88,.03,.18,0x0f151a);
 }
 return g;}
 function tube(g,points,c,rad=.035){const mesh=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,rad,8,false),surfaceMaterial(c,.1,.1,.1));g.add(mesh);return mesh;}
 specs.forEach((s,i)=>{const g=make(i);g.position.set(...s[1]);world.add(g);g.userData.index=i;parts.push(g);const t=new T.Mesh(new T.BoxGeometry(s[3][0]+.12,.045,s[3][2]+.12),new T.MeshBasicMaterial({color:0xffc14d,transparent:true,opacity:.48,depthWrite:false,depthTest:false}));t.position.set(s[2][0],s[2][1]+.03,s[2][2]);t.renderOrder=99;const edge=new T.LineSegments(new T.EdgesGeometry(t.geometry),new T.LineBasicMaterial({color:0xffe000,depthTest:false}));edge.renderOrder=100;t.add(edge);world.add(t);targets.push(t);});
 // Braços e mãos voxel, vistos do ponto de vista do aluno.
 const arms=new T.Group();world.add(arms);for(const x of [-2.8,2.8]){const a=B(arms,.78,.55,2.05,x,.45,4.1,0xf7941d);a.rotation.y=x<0?-.28:.28;B(arms,.6,.45,.78,x*.86,.49,3.05,0xc9956e);B(arms,.22,.3,.38,x*.86+(x<0?.34:-.34),.47,2.85,0xc9956e);}
 const labels=specs.map((s,i)=>{const el=document.createElement('button');el.textContent=s[0];el.style.cssText='position:absolute;transform:translate(-50%,-50%);padding:5px 8px;background:#132c43dd;color:white;border:1px solid #7893a7;border-radius:5px;font-size:clamp(10px,1.25vw,14px);touch-action:none;cursor:pointer';host.append(el);el.style.pointerEvents="auto";el.onclick=()=>{if(phase==="assembly"&&!inspecting&&!done.has(i))inspect(i);};return el;});
 const ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),-.65),point=new T.Vector3();const cv=r.domElement;
 cv.addEventListener('wheel',e=>{if(!['assembly','mechanical','advanced','peripherals'].includes(phase))return;e.preventDefault();if(drag)return;const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?host.clientHeight:1);setBenchZoom(cam.zoom*Math.exp(-Math.max(-180,Math.min(180,delta))*.0025));},{passive:false,signal:activityAbort.signal});
 function setRay(e){const q=cv.getBoundingClientRect();pointer.set((e.clientX-q.left)/q.width*2-1,-(e.clientY-q.top)/q.height*2+1);ray.setFromCamera(pointer,cam);}
 function hit(e){setRay(e);sc.updateMatrixWorld(true);const next=specs.findIndex((_,i)=>!done.has(i));if(next>=0&&ray.intersectObject(parts[next],true).length)return next;const hits=ray.intersectObjects(parts.filter((_,i)=>!done.has(i)),true);if(!hits.length)return null;let o=hits[0].object;while(o.parent&&!parts.includes(o))o=o.parent;return parts.indexOf(o);}
 function overTarget(e,i){if(i==null||done.has(i))return false;setRay(e);const t=specs[i][2],v=new T.Vector3();if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-t[1]-.03),v))return false;const w=specs[i][3];return Math.abs(v.x-t[0])<=Math.max(w[0]/2+.35,.65)&&Math.abs(v.z-t[2])<=Math.max(w[2]/2+.35,.65);}
 function text(){counter.textContent=`${done.size}/8`;const next=specs.findIndex((_,i)=>!done.has(i));if(next>=0)audio.say('part-'+next);msg.style.color='white';msg.textContent=next<0?'Montagem interna completa. Preparando periféricos.':`[${buildStyle.name}] Etapa ${next+1}: ${specs[next][4]} Arraste a peça até a área amarela. Ou clique na peça e depois no alvo amarelo.`;targets.forEach((t,i)=>{t.visible=!inspecting&&i===next;t.material.color.setHex(0xffc14d);});d.querySelector('#bench-power').disabled=true;d.querySelector('#bench-finish').disabled=true;}
 function inspect(i){setBenchZoom(1);audio.stopSpeech();if(inspecting)leaveInspect();sfxClick();selected=i;inspecting=true;world.visible=false;preview=make(i);sc.add(preview);const sz=new T.Box3().setFromObject(preview).getSize(new T.Vector3());preview.scale.setScalar(4/Math.max(sz.x,sz.y,sz.z));preview.rotation.set(.35,.5,0);cam.position.set(0,5,7);cam.lookAt(0,0,0);d.querySelector('#bench-back').hidden=false;msg.textContent=specs[i][0]+' — arraste para rotacionar. Use Voltar à bancada para encaixar.';}
 function leaveInspect(){setBenchZoom(1);if(preview){sc.remove(preview);free(preview);preview=null;}inspecting=false;world.visible=true;cam.position.set(0,14,7);cam.lookAt(0,0,0);d.querySelector('#bench-back').hidden=true;text();}
 function free(g){g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose();}});}
 // V2: ferramentas e fixação mecânica, em uma etapa separada.
 let mechanical=null;
 const toolGroup=new T.Group();world.add(toolGroup);toolGroup.position.set(-3.15,.25,-3.65);
 const driver=new T.Group();toolGroup.add(driver);
 cyl(driver,.16,.7,0,.68,0,0xf7941d);for(let k=0;k<6;k++){const a=k*Math.PI/3;B(driver,.045,.53,.045,Math.cos(a)*.15,.68,Math.sin(a)*.15,0x30363c);}
 cyl(driver,.06,.11,0,.28,0,0x30363c);cyl(driver,.035,.48,0,.03,0,steel);driver.rotation.z=Math.PI/2;driver.position.y=.16;
 const lid=new T.Group();world.add(lid);lid.position.set(0,.22,-3.7);B(lid,4.18,.08,1.25,0,0,0,0x303941); // tampa guardada em posição compacta
 for(let k=0;k<8;k++)B(lid,.28,.025,.035,-1.65+k*.45,.055,.2,0x68737c);
 function beginMechanical(kind){
   phase='mechanical';selected=null;drag=null;targets.forEach(t=>t.visible=false);
   const isBoard=kind==='board';audio.say(isBoard?'screws-board':'close-case');const positions=isBoard?[[-1.85,.47,-1.85],[.69,.47,-1.85],[-1.85,.47,-.35],[.69,.47,-.35],[-1.85,.47,1.15],[.69,.47,1.15]]:[[-2,1.65,-2.35],[2,1.65,-2.35],[-2,1.65,2.35],[2,1.65,2.35]];
   mechanical={kind,positions,screws:[],rings:[],counts:positions.map(()=>0),picked:false,current:-1,angle:0,requiredTurns:1};
   if(!isBoard){lid.position.set(0,.25,-3.7);msg.textContent='Clique na tampa lateral para fechar o gabinete.';}else msg.textContent='Placa-mãe posicionada. Clique na chave Phillips para iniciar a fixação.';
   mechanical.panel=document.createElement('div');mechanical.panel.style.cssText='position:absolute;top:12px;left:12px;right:12px;text-align:center;background:#102849e8;border:1px solid #f7941d;padding:10px;border-radius:8px;pointer-events:none';host.append(mechanical.panel);
   mechanical.panel.textContent=isBoard?'Fixação da placa-mãe · 0/6':'Fechamento do gabinete';
   if(isBoard)createScrews();
 }
 function createScrews(){const m=mechanical; m.positions.forEach(([x,y,z])=>{const g=new T.Group();world.add(g);g.position.set(x,y+.08,z);cyl(g,.09,.065,0,0,0,0xb9c3cb);B(g,.12,.012,.025,0,.036,0,dark);B(g,.025,.012,.12,0,.036,0,dark);m.screws.push(g);const ring=new T.Mesh(new T.TorusGeometry(.16,.025,6,16),new T.MeshBasicMaterial({color:0xffdf35,depthTest:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,y+.13,z);ring.renderOrder=110;world.add(ring);m.rings.push(ring);});}
 function mechanicalClick(e){const m=mechanical;if(!m)return;setRay(e);sc.updateMatrixWorld(true);
   if(m.kind==='lid'&&!m.screws.length){if(!ray.intersectObject(lid,true).length)return;lid.position.set(0,1.67,0);lid.children[0].scale.z=4.2;lid.children.slice(1).forEach(o=>o.position.z=1.7);createScrews();msg.textContent='Tampa posicionada. Clique na chave Phillips.';audio.play('lid');return;}
   if(!m.picked){if(!ray.intersectObject(toolGroup,true).length)return;m.picked=true;sfxClick();msg.textContent='Chave selecionada. Clique em um parafuso amarelo e continue clicando para girar.';return;}
   const hits=ray.intersectObjects(m.rings.filter((_,i)=>m.counts[i]<m.requiredTurns),false);let i=hits.length?m.rings.indexOf(hits[0].object):-1;
   if(i<0){const v=new T.Vector3();if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-m.positions[0][1]-.13),v)){i=m.positions.findIndex((p,j)=>m.counts[j]<m.requiredTurns&&Math.hypot(v.x-p[0],v.z-p[2])<.24);}}
   if(i<0){if(m.counts.every(v=>v>=m.requiredTurns)){m.panel.remove();m.rings.forEach(o=>{world.remove(o);o.geometry.dispose();o.material.dispose();});const kind=m.kind;mechanical=null;toolGroup.position.set(-3.15,.25,-3.65);driver.rotation.set(0,0,Math.PI/2);if(kind==='board'){openSocket();}else showPeripherals();}return;}m.current=i;m.counts[i]=Math.min(m.requiredTurns,m.counts[i]+1);m.angle+=Math.PI*.65;const [x,y,z]=m.positions[i];toolGroup.position.set(x,y+.3,z);driver.rotation.set(0,m.angle,0);driver.position.y=.14;m.screws[i].rotation.y+=Math.PI/2;m.screws[i].position.y=y+.08*(1-m.counts[i]/m.requiredTurns);audio.play('screw');if(m.counts[i]===m.requiredTurns){m.rings[i].material.color.setHex(0x39ed75);sfxSuccess();}
   const n=m.counts.filter(v=>v>=m.requiredTurns).length, pct=Math.round(m.counts[i]/m.requiredTurns*100);m.panel.textContent=`${m.kind==='board'?'Fixação da placa-mãe':'Fixação da tampa'} · ${n}/${m.counts.length} · Parafuso ${i+1}: ${pct}%`;msg.textContent=n===m.counts.length?'Fixação concluída. Abrindo a próxima etapa...':'Parafuso '+(i+1)+' fixado. Continue nos pontos amarelos restantes.';
   if(n===m.counts.length){const kind=m.kind; msg.textContent='Fixação concluída. Abrindo a próxima etapa...'; m.panel.remove(); m.rings.forEach(o=>{world.remove(o);o.geometry.dispose();o.material.dispose();}); mechanical=null; toolGroup.position.set(-3.15,.25,-3.65); driver.rotation.set(0,0,Math.PI/2); setTimeout(()=>{ if(benchClosed)return; if(kind==='board'){openSocket();} else {showPeripherals();} },80);}
 }
 // V2.1: operações avançadas obrigatórias entre os encaixes.
 let advanced=null;
 const socketLever=new T.Group();world.add(socketLever);socketLever.position.set(-.54,.56,-1.23);B(socketLever,.045,.045,.75,0,0,0,steel);B(socketLever,.15,.045,.045,-.05,0,.35,steel);socketLever.visible=false;
 const ramClips=[-.87-.78,-.87+.78].map(z=>{const g=new T.Group();world.add(g);g.position.set(.45,.58,z);B(g,.16,.16,.09,0,.08,0,0xe1bd70);g.visible=false;return g;});
 const syringe=new T.Group();world.add(syringe);syringe.position.set(-3.2,.35,3.5);syringe.rotation.z=Math.PI/2;cyl(syringe,.12,.55,0,.35,0,0xc7dce4);cyl(syringe,.06,.28,0,.77,0,0x55616b);cyl(syringe,.17,.06,0,.94,0,0x303943);cyl(syringe,.035,.23,0,-.04,0,steel);syringe.visible=false;
 const paste=cyl(world,.13,.035,-.99,.70,-1.23,0xadb6bf);paste.visible=false;
 function step(name,at,act){return {name,at,act};}
 function startAdvanced(steps,finish){phase='advanced';selected=null;drag=null;targets.forEach(t=>t.visible=false);const ring=new T.Mesh(new T.TorusGeometry(.19,.035,8,24),new T.MeshBasicMaterial({color:0xffde32,depthTest:false}));ring.rotation.x=-Math.PI/2;ring.renderOrder=120;world.add(ring);advanced={steps,index:0,ring,finish};advancePrompt();}
 function advancePrompt(){const a=advanced,t=a.steps[a.index];audio.instruction(t.name);a.ring.position.set(...t.at);msg.style.color='#fff';msg.textContent=`${a.index+1}/${a.steps.length} — ${t.name} Clique na marca amarela.`;}
 function advancedClick(e){const a=advanced;if(!a)return;setRay(e);const t=a.steps[a.index],v=new T.Vector3();if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-t.at[1]),v)||Math.hypot(v.x-t.at[0],v.z-t.at[2])>.32){sfxError();return;}t.act();audio.play(/Conecte/.test(t.name)?'plug':/Fixe/.test(t.name)?'screw':'part');a.index++;if(a.index<a.steps.length){advancePrompt();return;}world.remove(a.ring);a.ring.geometry.dispose();a.ring.material.dispose();advanced=null;sfxSuccess();a.finish();}
 function resumeAssembly(){phase='assembly';text();}
 function openSocket(){socketLever.visible=true;startAdvanced([step('Abra a alavanca do socket',[-.54,.65,-1.23],()=>socketLever.rotation.x=-1.1)],resumeAssembly);}
 function cpuOperations(){startAdvanced([step('Feche a trava do processador',[-.54,.65,-1.23],()=>socketLever.rotation.x=0),step('Pegue a seringa de pasta térmica',[-3.2,.50,3.5],()=>{syringe.rotation.set(0,0,0);syringe.position.set(-.99,1.02,-1.23);}),step('Aplique uma pequena gota no centro da CPU',[-.99,.72,-1.23],()=>{paste.visible=true;syringe.visible=false;}),step('Abra a primeira trava DIMM',[.45,.73,-1.65],()=>ramClips[0].rotation.x=-.85),step('Abra a segunda trava DIMM',[.45,.73,-.09],()=>ramClips[1].rotation.x=.85)],resumeAssembly);syringe.visible=true;ramClips.forEach(g=>g.visible=true);}
 function ramOperations(){startAdvanced([step('Feche a primeira trava DIMM',[.45,.73,-1.65],()=>ramClips[0].rotation.x=0),step('Feche a segunda trava DIMM',[.45,.73,-.09],()=>ramClips[1].rotation.x=0)],resumeAssembly);}
 function coolerOperations(){paste.visible=false;const pts=[[-1.35,1.03,-1.59],[-.63,1.03,-1.59],[-.63,1.03,-.87],[-1.35,1.03,-.87]];startAdvanced([...pts.map((p,i)=>step('Fixe o cooler no ponto '+(i+1),p,()=>{cyl(world,.055,.035,p[0],p[1],p[2],steel);})),step('Conecte o cabo CPU_FAN',[-1.6,.57,-1.05],()=>tube(world,[[-1.35,1.06,-1.23],[-1.5,.85,-1.35],[-1.6,.57,-1.05]],dark,.025))],resumeAssembly);}
 function cableOperations(i){const pts=i===6?[[.62,.57,.15],[-1.63,.57,-1.6]]:[[1.45,.5,1.96],[.92,.55,.65]];const names=i===6?['Conecte o ATX de 24 pinos','Conecte a alimentação CPU']:['Conecte a alimentação SATA ao SSD','Conecte o cabo de dados SATA'];startAdvanced(pts.map((p,j)=>step(names[j],p,()=>{B(world,.16,.09,.12,...p,dark);const source=i===6?[-.95,.76,2]:j===0?[-.95,.76,2]:[1.45,.5,1.96];tube(world,[source,[(source[0]+p[0])/2,.65,(source[2]+p[2])/2],p],i===7&&j===1?0xb93c36:dark,.035);})),()=>{if(i===7)beginMechanical('lid');else resumeAssembly();});}
 function place(i){const next=specs.findIndex((_,n)=>!done.has(n));const target=specs[i][2],g=parts[i];const dist=Math.hypot(g.position.x-target[0],g.position.z-target[2]);const snap=i===0?1.55:i>=6?1.7:1.02;if(i!==next||dist>snap){sfxError();g.position.set(...specs[i][1]);g.rotation.set(0,0,0);msg.textContent=i!==next?'Peça fora da sequência. Instale '+specs[next][0]+' primeiro.':'Encaixe incorreto. Arraste mais perto da área amarela.';msg.style.color='#ff7777';if(next>=0){targets[next].material.color.setHex(0xff5555);setTimeout(()=>{if(!benchClosed&&!done.has(next))targets[next].material.color.setHex(0xffc14d);},650);}return;}
 audio.play(i>=6?'plug':'part');sfxSuccess();g.position.set(...target);g.rotation.set(0,0,0);done.add(i);if(i>=6)g.visible=false;counter.textContent=`${done.size}/8`;if(i===0)beginMechanical('board');else if(i===1)cpuOperations();else if(i===2)ramOperations();else if(i===3)coolerOperations();else if(i>=6)cableOperations(i);else text();}

 function movePiece(e,i){setRay(e);const t=specs[i][2];if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-t[1]-.03),point)){parts[i].position.set(point.x,Math.max(t[1]+.35,1.1),point.z);const ok=overTarget(e,i)&&i===specs.findIndex((_,n)=>!done.has(n));targets[i].material.color.setHex(ok?0x39ed75:0xffc14d);}}
 cv.onpointerdown=e=>{
 if(e.button!==0)return;
 if(phase==='mechanical'){e.preventDefault();mechanicalClick(e);return;}
 if(phase==='advanced'){e.preventDefault();advancedClick(e);return;}
 if(phase==='peripherals'){
   e.preventDefault();
   if(external&&external.userData&&typeof external.userData.onPointerDown==='function')external.userData.onPointerDown(e);
   return;
 }
 if(phase!=='assembly')return;
 e.preventDefault();cv.setPointerCapture(e.pointerId);
 if(inspecting){drag={i:-1,x:e.clientX,y:e.clientY,moved:false};return;}
 if(selected!==null&&overTarget(e,selected)){parts[selected].position.set(...specs[selected][2]);place(selected);selected=null;return;}
 const i=hit(e);
 if(i!==null&&i>=0){selected=i;drag={i,x:e.clientX,y:e.clientY,moved:false};msg.textContent='Selecionada: '+specs[i][0]+'. Arraste ou clique na área amarela.';sfxClick();}
};
 cv.onpointermove=e=>{if(phase==='peripherals'){if(external&&external.userData&&typeof external.userData.onPointerMove==='function')external.userData.onPointerMove(e);return;}if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(inspecting){preview.rotation.y+=dx*.012;preview.rotation.x+=dy*.012;drag.x=e.clientX;drag.y=e.clientY;return;}if(Math.hypot(dx,dy)>4)drag.moved=true;if(drag.moved)movePiece(e,drag.i);};
 cv.onpointerup=e=>{if(!drag)return;const a=drag;drag=null;if(inspecting)return;if(a.moved){movePiece(e,a.i);if(overTarget(e,a.i))parts[a.i].position.set(...specs[a.i][2]);else parts[a.i].position.set(99,1,99);place(a.i);selected=null;}else{selected=a.i;msg.textContent='Selecionada: '+specs[a.i][0]+'. Clique no alvo amarelo ou arraste.';}};
 cv.onpointercancel=cv.onlostpointercapture=()=>{if(drag&&drag.i>=0&&!done.has(drag.i)){parts[drag.i].position.set(...specs[drag.i][1]);targets[drag.i].material.color.setHex(0xffc14d);}drag=null;};
 d.querySelector('#bench-inspect').onclick=()=>{if(phase==='assembly'&&!inspecting){const i=selected??specs.findIndex((_,n)=>!done.has(n));if(i>=0&&!done.has(i))inspect(i);}};
 d.querySelector('#bench-back').onclick=()=>{sfxClick();leaveInspect();};d.querySelector('#bench-rotate').onclick=()=>{sfxClick();if(inspecting)preview.rotation.y+=Math.PI/2;else if(selected!==null&&!done.has(selected))parts[selected].rotation.y+=Math.PI/2;};
 const peripherals=[['Monitor','HDMI','Imagem'],['Teclado','USB','Digitação'],['Mouse','USB','Movimentação do cursor'],['Caixas de som','Áudio P2','Reprodução de áudio']];
 function showPeripherals(){setBenchZoom(1);audio.say("peripherals");
   phase='peripherals';selected=null;drag=null;connected.clear();world.visible=false;
   periphLabels.forEach(v=>v.el&&v.el.remove()); periphLabels=[]; periphCompLabels.forEach(v=>v.el&&v.el.remove()); periphCompLabels=[]; if(periphHintEl){periphHintEl.remove(); periphHintEl=null; periphHintObj=null;} if(periphPanel){periphPanel.remove(); periphPanel=null;} periphItems=[];
   if(external){sc.remove(external);free(external);}external=new T.Group();sc.add(external);
   let previewCable=null, previewCableEnd=null, chosen=0;
   const overviewPos=new T.Vector3(.4,8.2,-14.2), overviewLook=new T.Vector3(.2,2.1,.4);
   cam.position.copy(overviewPos); cam.lookAt(overviewLook); camTargetPos=overviewPos.clone(); camTargetLook=overviewLook.clone(); cam.userData.lookCurrent=overviewLook.clone();
   B(external,16,.35,9,0,-.22,0,0xa77d56);
   const caseX=4.35, caseY=2.12, caseZ=-.35;
   // Gabinete em visão traseira, sozinho e bem visível.
   B(external,1.9,4.35,3.35,caseX,caseY,caseZ,0x1c2127); B(external,1.76,4.12,3.18,caseX,caseY,caseZ,0x2d343c);
   B(external,1.72,4.02,.08,caseX,caseY,-1.97,0xc8ced5); B(external,1.1,2.55,.05,caseX+.18,caseY+.15,-2.01,0xb5bdc6);
   const psuVent=cyl(external,.62,.08,caseX+.3,caseY+1.28,-2.05,0x222930); psuVent.rotation.x=Math.PI/2;
   for(let i=0;i<18;i++){const a=i/18*Math.PI*2;B(external,.06,.06,.035,caseX+.3+Math.cos(a)*.46,caseY+1.28+Math.sin(a)*.46,-2.065,0x6d7882);} 
   B(external,.34,.2,.05,caseX-.5,caseY+1.13,-2.06,0x11171d); B(external,.18,.18,.05,caseX-.38,caseY+1.62,-2.06,0x11171d); B(external,.18,2.05,.04,caseX-.48,caseY-.3,-2.06,0xb0b8c1);
   for(let j=0;j<7;j++)B(external,.68,.2,.03,caseX+.16,caseY-1.28+j*.255,-2.07,0x59626c);
   B(external,.95,1.25,.045,caseX+.62,caseY-.18,-2.065,0x23292f); for(let j=0;j<96;j++)B(external,.035,.035,.03,caseX+.27+(j%12)*.056,caseY-.74+Math.floor(j/12)*.145,-2.08,0x97a3ad);
   // conjunto I/O traseiro
   B(external,.52,.88,.04,caseX-.2,caseY-.12,-2.06,0x8e98a3);
   function makePort(x,y,z,w,h,accept,label,sub){
      const vis=B(external,w,h,.08,x,y,z,0xffc14d); vis.material.transparent=true; vis.material.opacity=.86; vis.renderOrder=90;
      const edge=new T.LineSegments(new T.EdgesGeometry(vis.geometry),new T.LineBasicMaterial({color:0xfff1a6,depthTest:false})); edge.renderOrder=91; vis.add(edge);
      const hit=new T.Mesh(new T.BoxGeometry(Math.max(.45,w*2.8),Math.max(.3,h*3.2),.32),new T.MeshBasicMaterial({transparent:true,opacity:0})); hit.position.copy(vis.position); external.add(hit);
      vis.userData=hit.userData={accept,label,sub,visibleMesh:vis,hitMesh:hit}; return {vis,hit};
   }
   const hdmi=makePort(caseX-.14,caseY+.03,-2.13,.24,.1,0,'HDMI','Monitor');
   const usbKb=makePort(caseX-.28,caseY-.26,-2.13,.19,.09,1,'USB','Teclado');
   const usbMouse=makePort(caseX-.02,caseY-.26,-2.13,.19,.09,2,'USB','Mouse');
   const audioJack=makePort(caseX-.14,caseY-.55,-2.13,.15,.15,3,'Áudio P2','Caixa de som');
   const usbBoot=makePort(caseX-.42,caseY+.40,-2.13,.21,.10,4,'USB','Pendrive'); usbBoot.vis.visible=false;usbBoot.hit.visible=false;
   const portTargets=[hdmi.vis,usbKb.vis,usbMouse.vis,audioJack.vis], portHitboxes=[hdmi.hit,usbKb.hit,usbMouse.hit,audioJack.hit];
   const portByPiece=[]; portTargets.forEach(m=>portByPiece[m.userData.accept]=m);
   // painel frontal simplificado para LED e botão de power
   B(external,1.88,4.2,.14,caseX,caseY,1.05,0x13181d); for(const y of [3.68,3.28])B(external,1.48,.3,.05,caseX,y,1.14,0x30363c); for(let k=0;k<12;k++)B(external,1.2,.045,.045,caseX,.74+k*.1,1.14,0x0e1217); for(const x of [caseX-.34,caseX+.02])B(external,.23,.1,.055,x,2.78,1.15,0x8394a1);
   const powerLed=B(external,.18,.18,.08,caseX,2.28,1.17,0x4a535b);
   // periféricos em visão frontal.
   const componentMeshes=[];
   function registerComponent(root,id,name){root.userData.component=id; root.userData.name=name; const meshes=[]; root.traverse(o=>{if(o.isMesh){o.userData.component=id; meshes.push(o); componentMeshes.push(o);}}); periphItems.push({id,name,group:root,meshes,active:false,done:false}); return root;}
   function makeCompLabel(text,obj,dy=.6){const el=document.createElement('div');el.textContent=text;el.style.cssText='position:absolute;transform:translate(-50%,-50%);padding:5px 10px;background:#102849dd;color:#fff;border:1px solid #ffd56b;border-radius:6px;font:12px Arial;pointer-events:none;white-space:nowrap;box-shadow:0 4px 12px #0006';host.append(el);periphCompLabels.push({el,obj,dy});return el;}
   const monitorG=new T.Group(); external.add(monitorG); monitorG.position.set(-4.6,0,.25);monitorG.rotation.y=Math.PI; B(monitorG,5.2,3.0,.3,0,3.1,0,0x202832); const monitorScreen=B(monitorG,4.86,2.66,.04,0,3.1,.16,0x101820); B(monitorG,.38,1.36,.48,0,.92,0,0x303943); B(monitorG,1.9,.18,1.0,0,.15,.14,0x303943); B(monitorG,4.7,.06,.04,0,1.70,.18,0x52616d);B(monitorG,.07,.045,.04,2.18,1.70,.19,0x6dbd8f);for(let j=0;j<6;j++)B(monitorG,.15,.025,.035,-.42+j*.17,1.67,.18,0x141a20);registerComponent(monitorG,0,'Monitor'); makeCompLabel('Monitor',monitorG,2.25);
   const kbG=new T.Group(); external.add(kbG); kbG.position.set(-4.8,0,-2.75); B(kbG,3.9,.18,1.35,0,.13,0,0x252d36); for(let y=0;y<5;y++)for(let x=0;x<15;x++)B(kbG,.18,.05,.16,-1.66+x*.235,.24,-.43+y*.205,0x53616e); B(kbG,1.12,.055,.16,0,.25,.43,0x78838d); for(let j=0;j<3;j++)B(kbG,.045,.015,.045,1.25+j*.13,.25,-.58,0x68c99a);B(kbG,3.6,.025,.12,0,.22,.60,0x394754);registerComponent(kbG,1,'Teclado'); makeCompLabel('Teclado',kbG,.85);
   const mouseG=new T.Group(); external.add(mouseG); mouseG.position.set(-1.85,0,-2.85); const mouse=cyl(mouseG,.43,.24,0,.16,0,0x303943); mouse.scale.z=1.55; B(mouseG,.08,.06,.2,0,.3,-.15,0x9aa7b0); const shell=new T.Mesh(new T.SphereGeometry(.43,16,8),surfaceMaterial(0x343e48,.86,.3,1.2));shell.scale.set(1,.48,1.45);shell.position.y=.20;mouseG.add(shell);B(mouseG,.018,.025,.48,0,.40,-.08,0x141a20);B(mouseG,.085,.08,.16,0,.43,-.20,0x9aa7b0);registerComponent(mouseG,2,'Mouse'); makeCompLabel('Mouse',mouseG,.75);
   const speakerG=new T.Group(); external.add(speakerG); speakerG.position.set(-5.0,0,-1.45);speakerG.rotation.y=Math.PI; const rel=[[-2.0,0],[2.0,0]]; rel.forEach(([x,z])=>{B(speakerG,.82,1.68,.72,x,.85,z,0x242c34);for(const [y,rad] of [[.58,.26],[1.16,.145]]){const m=cyl(speakerG,rad,.065,x,y,z+.36,0x141b22);m.rotation.x=Math.PI/2;}B(speakerG,.07,.07,.035,x,.22,z+.35,0x79d89a);}); for(const x of [-2,2])for(const [y,rad] of [[.58,.26],[1.16,.145]]){const ring=new T.Mesh(new T.TorusGeometry(rad,.018,6,20),surfaceMaterial(0x697782,.1,.1,.1));ring.position.set(x,y,.408);speakerG.add(ring);const cap=cyl(speakerG,rad*.35,.045,x,y,.42,0x53616b);cap.rotation.x=Math.PI/2;}registerComponent(speakerG,3,'Caixas de som'); makeCompLabel('Caixas de som',speakerG,1.55);
   // caminhos dos cabos a partir dos periféricos frontais até a traseira do gabinete.
   const wirePaths=[
     [[-4.6,.2,.3],[-3.9,.25,-.6],[-2.2,.45,-1.35],[.4,.6,-1.7],[2.6,.72,-1.95],[caseX-.14,caseY+.03,-2.02]],
     [[-5.9,.17,-2.75],[-4.8,.12,2.7],[-2.8,.18,1.85],[-.6,.38,.85],[1.7,.6,-.95],[caseX-.28,caseY-.26,-2.02]],
     [[-1.85,.18,-2.85],[-1.65,.14,1.8],[-.6,.18,1.15],[1.1,.45,-.25],[2.3,.62,-1.15],[caseX-.02,caseY-.26,-2.02]],
     [[-7.0,.22,-1.45],[-6.2,.2,-2.45],[-4.2,.18,-2.8],[-1.0,.2,-2.85],[1.9,.45,-2.15],[caseX-.14,caseY-.55,-2.02]]
   ];
   function addPlug(pt,color,rotY=0){const p=B(external,.2,.09,.19,pt[0],pt[1],pt[2],color);p.rotation.y=rotY;B(external,.09,.04,.065,pt[0],pt[1],pt[2]+.085,0xc4c8cc);return p;}
   function drawCable(points,color,rad=.04){const mesh=tube(external,points,color,rad);const a=points[0], b=points[points.length-1];addPlug(a,0x2f343a);addPlug(b,0x2f343a,Math.PI);return mesh;}
   function buildLiveCable(pieceId,endVec){
      if(previewCable){external.remove(previewCable);free(previewCable);previewCable=null;}
      const s=new T.Vector3(...wirePaths[pieceId][0]); const m1=new T.Vector3((s.x+endVec.x)*.28,s.y+.12,(s.z+endVec.z)*.18); const m2=new T.Vector3((s.x+endVec.x)*.62,Math.max(s.y,endVec.y)+.18,(s.z+endVec.z)*.7); const pts=[[s.x,s.y,s.z],[m1.x,m1.y,m1.z],[m2.x,m2.y,m2.z],[endVec.x,endVec.y,endVec.z]];
      const color=pieceId===0?0x3f4b57:pieceId===3?0x49657d:0x383f47; previewCable=tube(external,pts,color,pieceId===0?.048:.04); previewCable.material.transparent=true; previewCable.material.opacity=.72; previewCable.renderOrder=70;
      previewCableEnd=endVec.clone();
   }
   function makePortLabel(mesh){const el=document.createElement('div');el.innerHTML='<b>'+mesh.userData.label+'</b><br><span style="font-size:11px;opacity:.9">'+mesh.userData.sub+'</span>';el.style.cssText='position:absolute;transform:translate(-50%,-50%);padding:4px 8px;background:#102849dd;color:#fff;border:1px solid #ffd56b;border-radius:6px;font:12px Arial;text-align:center;pointer-events:none;white-space:nowrap;box-shadow:0 4px 12px #0006';host.append(el);return {el,obj:mesh};}
   periphLabels=portTargets.map(makePortLabel);
   periphHintEl=document.createElement('div'); periphHintEl.textContent='👇'; periphHintEl.style.cssText='position:absolute;transform:translate(-50%,-50%);font-size:34px;filter:drop-shadow(0 6px 10px #0008);pointer-events:none;z-index:7'; host.append(periphHintEl);
   const panel=document.createElement('div');panel.style.cssText='position:absolute;top:10px;left:12px;right:12px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;pointer-events:none';host.append(panel); periphPanel=panel;
   const status=document.createElement('div');status.style.cssText='width:100%;text-align:center;color:white;background:#102849dd;padding:8px;border-radius:6px';panel.append(status);
   const guide=document.createElement('div');guide.style.cssText='width:100%;text-align:center;color:#dce7f2;background:#0a1828cc;padding:6px;border-radius:6px;font-size:13px';guide.textContent='Clique diretamente no periférico brilhando. O gabinete amplia a traseira, mostra só a porta correta e o cabo acompanha o movimento antes do encaixe.';panel.append(guide);
   const overviewBtn=document.createElement('button');overviewBtn.textContent='Visão geral';overviewBtn.style.cssText='pointer-events:auto;padding:9px 12px;background:#e4edf5;color:#102849;border:0;border-radius:6px;font-weight:bold';panel.append(overviewBtn);
   const chipWrap=document.createElement('div');chipWrap.style.cssText='width:100%;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;';panel.append(chipWrap);
   const chips=peripherals.map(([name])=>{const c=document.createElement('div');c.textContent=name;c.style.cssText='padding:8px 10px;border-radius:6px;background:#27445f;color:white;font-weight:bold;opacity:.8';chipWrap.append(c);return c;});
   function focusOverview(){camTargetPos=overviewPos.clone();camTargetLook=overviewLook.clone(); if(previewCable){external.remove(previewCable);free(previewCable);previewCable=null;}}
   function focusPort(mesh){const wp=new T.Vector3();mesh.getWorldPosition(wp);camTargetPos=new T.Vector3(wp.x+.22,wp.y+.18,wp.z-2.55);camTargetLook=wp.clone();}
   function nextUnconnected(){for(let i=0;i<peripherals.length;i++)if(!connected.has(i))return i;return null;}
   function refreshTargets(){
      portTargets.forEach(m=>{const id=m.userData.accept, active=id===chosen && !connected.has(id), connectedNow=connected.has(id); const shouldShow=(chosen===null?connectedNow||active:active||connectedNow&&connected.size===4); m.visible=shouldShow; m.userData.hitMesh.visible=shouldShow; m.scale.setScalar(active?1.35:1); m.userData.hitMesh.scale.setScalar(active?1.35:1); if(connectedNow){m.material.color.setHex(0x39ed75);m.material.opacity=.96;} else if(active){m.material.color.setHex(0xffec6e);m.material.opacity=.98;} else {m.material.color.setHex(0xb9912b);m.material.opacity=.0;}});
      periphLabels.forEach(({el,obj})=>{const id=obj.userData.accept; const active=id===chosen&&!connected.has(id); const show=active||connected.has(id)&&connected.size===4; el.style.display=show?'block':'none'; el.style.opacity=connected.has(id)?'1':'1'; el.style.borderColor=connected.has(id)?'#86f0aa':'#fff3a0';});
      periphItems.forEach(item=>{item.active=!connected.has(item.id)&&item.id===chosen; item.done=connected.has(item.id); chips[item.id].style.background=item.done?'#8de3ac':item.active?'#f7941d':'#27445f'; chips[item.id].style.color=item.done||item.active?'#102849':'white'; chips[item.id].style.opacity=item.done||item.active?'1':'.75'; chips[item.id].textContent=(item.done?'✓ ':'')+item.name;});
      periphHintObj=chosen!==null?portByPiece[chosen]:null; if(periphHintEl)periphHintEl.style.display=chosen!==null?'block':'none';
      if(connected.size===4){status.textContent='Todos os periféricos foram conectados. Pressione Ligar PC.';} else {status.textContent='Selecione o periférico brilhando e conecte-o na porta correta exibida em amarelo.';}
   }
   function choosePeripheral(i,play=true){if(i===null||connected.has(i))return; chosen=i; if(play)sfxClick(); focusPort(portByPiece[i]); buildLiveCable(i,new T.Vector3(...wirePaths[i][5])); refreshTargets(); status.textContent='Conecte '+peripherals[i][0]+': clique na porta amarela correspondente na traseira do gabinete.';}
   overviewBtn.onclick=()=>{sfxClick();focusOverview();status.textContent='Visão geral da bancada. Clique no periférico brilhando para aproximar a traseira do gabinete.';};
   refreshTargets(); focusOverview();
   // Pendrive separado dos quatro periféricos, com porta USB livre.
   const flash=new T.Group();external.add(flash);flash.position.set(-.6,.18,-1.8);
   B(flash,.34,.23,.75,0,0,0,0x1766a4);B(flash,.24,.12,.26,0,0,.46,0xc4ccd3);B(flash,.17,.04,.13,0,.07,.45,0x222933);flash.visible=false;
   let flashSelected=false;
   const flashButton=document.createElement('button');flashButton.textContent='Selecionar pendrive';flashButton.style.cssText='pointer-events:auto;padding:10px;background:#ffd34a;color:#102849;border:0;border-radius:6px;font-weight:bold';flashButton.hidden=true;panel.append(flashButton);
   function chooseFlash(){if(usbInserted||connected.size!==4||!mediaOS)return;flashSelected=true;focusPort(usbBoot.vis);usbBoot.vis.visible=true;usbBoot.hit.visible=true;usbBoot.vis.material.color.setHex(0xffdf36);usbBoot.vis.material.emissive.setHex(0x886600);periphHintObj=usbBoot.vis;status.textContent='Encaixe o pendrive na porta USB amarela.';sfxClick();}
   flashButton.onclick=chooseFlash;
   function prepareFlash(){audio.say("flash");
     flash.visible=true;flashButton.hidden=true;status.textContent='Prepare o pendrive antes de conectá-lo.';msg.textContent='Escolha a imagem de disco para gravar no pendrive.';d.querySelector('#bench-power').disabled=true;
     const media=document.createElement('div');media.style.cssText='position:absolute;inset:0;z-index:8;background:#102849f5;color:white;padding:clamp(16px,4vw,40px);overflow:auto;box-sizing:border-box;font:16px Arial';host.append(media);
     media.innerHTML=`<h2>Preparação de mídia bootável</h2><p>Em um computador auxiliar, escolha a imagem ISO do sistema que deseja gravar.</p><label>Imagem de disco <select id="iso"><option value="">Selecione...</option><option value="Windows 11">Windows 11 — ISO x64</option><option value="Ubuntu Linux">Ubuntu Linux — ISO x64</option></select></label><p>Dispositivo: Pendrive USB de treinamento (16 GB)</p><p>Esquema de partição: GPT · Destino: UEFI</p><label><input id="erase" type="checkbox"> Confirmo que os dados do pendrive virtual serão apagados.</label><p><button id="write" disabled>Gravar imagem ISO</button></p><progress id="write-progress" max="100" value="0" style="width:100%"></progress><p id="write-status"></p>`;
     const iso=media.querySelector('#iso'),erase=media.querySelector('#erase'),write=media.querySelector('#write');function ready(){write.disabled=!iso.value||!erase.checked;}iso.onchange=erase.onchange=ready;
     write.onclick=()=>{mediaOS=iso.value;write.disabled=iso.disabled=erase.disabled=true;let n=0;const timer=setInterval(()=>{if(benchClosed){clearInterval(timer);return;}n=Math.min(100,n+10);media.querySelector('#write-progress').value=n;media.querySelector('#write-status').textContent='Gravando e verificando imagem: '+n+'%';if(n===100){clearInterval(timer);media.querySelector('#write-status').textContent='Pendrive bootável preparado: '+mediaOS;const btn=document.createElement('button');btn.textContent='Voltar à bancada';media.append(btn);btn.onclick=()=>{media.remove();flashButton.hidden=false;status.textContent='Selecione o pendrive com '+mediaOS+' na bancada.';msg.textContent='Insira o pendrive bootável antes de ligar o PC.';sfxSuccess();};}},180);};
   }
   external.userData.onPointerMove=(e)=>{
      if(chosen===null||connected.has(chosen))return;
      setRay(e);
      const hits=ray.intersectObjects(portHitboxes.filter(o=>o.visible),false);
      if(hits.length){let obj=hits[0].object; while(obj.parent&&obj.userData.accept===undefined)obj=obj.parent; if(obj.userData.accept===chosen){const wp=portByPiece[chosen].getWorldPosition(new T.Vector3()); buildLiveCable(chosen,wp.clone().add(new T.Vector3(0,0,.12))); return;}}
      const port=portByPiece[chosen]; const wp=port.getWorldPosition(new T.Vector3()); const plane=new T.Plane(new T.Vector3(0,0,1),-wp.z-0.08); const temp=new T.Vector3(); if(ray.ray.intersectPlane(plane,temp)){ temp.x=T.MathUtils.clamp(temp.x,wp.x-1.05,wp.x+1.05); temp.y=T.MathUtils.clamp(temp.y,wp.y-.9,wp.y+.9); buildLiveCable(chosen,temp); }
   };
   external.userData.onPointerDown=(e)=>{
      setRay(e);
      if(connected.size===4){
        if(usbInserted)return;
        if(!flashSelected){if(ray.intersectObject(flash,true).length)chooseFlash();return;}
        if(ray.intersectObject(usbBoot.hit,false).length){usbInserted=true;audio.play('plug');flashSelected=false;flash.position.copy(usbBoot.vis.position);flash.position.z-=.49;usbBoot.vis.visible=false;usbBoot.hit.visible=false;periphHintObj=null;flashButton.hidden=true;focusOverview();sfxSuccess();counter.textContent='8/8 · 4/4 · USB ✓';status.textContent='Pendrive conectado. Pressione Ligar PC.';msg.textContent='Pendrive bootável conectado.';d.querySelector('#bench-power').disabled=false;}else{status.textContent='Clique na porta USB amarela.';sfxError();}return;
      }
      const compHits=ray.intersectObjects(componentMeshes,true);
      if(compHits.length){let obj=compHits[0].object; while(obj.parent&&obj.userData.component===undefined)obj=obj.parent; const id=obj.userData.component; if(id!==undefined&&!connected.has(id)){choosePeripheral(id,true); return;}}
      const hits=ray.intersectObjects(portHitboxes.filter(o=>o.visible),false); if(!hits.length){if(chosen!==null&&connected.size<4){sfxError();status.textContent='Clique na porta amarela correta na traseira do gabinete.';}return;}
      let obj=hits[0].object; while(obj.parent&&obj.userData.accept===undefined)obj=obj.parent; if(obj.userData.accept===undefined)return; if(chosen===null){sfxError();status.textContent='Clique primeiro no periférico que deseja conectar.';return;}
      const i=chosen; if(obj.userData.accept!==i){sfxError(); obj.userData.visibleMesh.material.color.setHex(0xff6565); status.textContent='Conector incorreto. Tente novamente no alvo amarelo certo.'; setTimeout(()=>{if(!benchClosed)refreshTargets();},450); return;}
      const finalEnd=new T.Vector3(...wirePaths[i][5]); if(previewCable){external.remove(previewCable);free(previewCable);previewCable=null;} connected.add(i); audio.play('plug');drawCable(wirePaths[i],i===0?0x27323d:i===3?0x375267:0x20262c,i===0?0.05:0.042); sfxSuccess(); counter.textContent='8/8 · '+connected.size+'/4 periféricos'; d.querySelector('#bench-power').disabled=connected.size!==4; const next=nextUnconnected(); if(next===null){chosen=null; focusOverview(); refreshTargets();prepareFlash();} else {chosen=next;focusOverview();refreshTargets();}
   };
   counter.textContent='8/8 · 0/4 periféricos'; msg.textContent='Montagem interna concluída! Clique no periférico destacado e conecte-o na traseira do gabinete.'; for(const id of ['bench-inspect','bench-rotate','bench-back'])d.querySelector('#'+id).hidden=true; d.querySelector('#bench-power').disabled=true; d.querySelector('#bench-finish').disabled=true;
   d.querySelector('#bench-power').onclick=()=>{if(phase!=='peripherals'||connected.size!==4||!usbInserted)return;phase='boot';powered=true;sfxPower();audio.fan(true);audio.stopSpeech();powerLed.material.color.setHex(0x6aff98);powerLed.material.emissive.setHex(0x37b862);powerLed.material.emissiveIntensity=1;monitorScreen.material.color.setHex(0x314b65); if(previewCable){external.remove(previewCable);free(previewCable);previewCable=null;} if(periphPanel){periphPanel.remove(); periphPanel=null;} periphLabels.forEach(v=>v.el&&v.el.remove()); periphLabels=[]; periphCompLabels.forEach(v=>v.el&&v.el.remove()); periphCompLabels=[]; if(periphHintEl){periphHintEl.remove(); periphHintEl=null; periphHintObj=null;} periphItems=[]; d.querySelector('#bench-power').disabled=true; msg.textContent='Inicializando computador...'; startBoot();};
 }
function startBoot(existing=null){
   audio.stopSpeech();phase='boot';const screen=existing||document.createElement('div');screen.style.cssText='position:absolute;inset:0;background:#080f18;color:#bceacb;padding:clamp(12px,3vw,32px);font:clamp(12px,1.6vw,18px) monospace;overflow:auto;z-index:5;box-sizing:border-box';if(!existing)host.append(screen);
   screen.innerHTML='<h2 style="color:#f7941d;margin:0">SENAC TECH · UEFI</h2><p>POST — Autoteste de inicialização</p><button id="enter-bios">DEL / F2 — Entrar na BIOS</button><div id="post-lines" aria-live="polite"></div>';
   let timer=null, requested=false;
   function cleanup(){clearTimeout(timer);window.removeEventListener('keydown',key);}
   function enter(){if(phase!=='boot')return;requested=true;screen.querySelector('#enter-bios').textContent='BIOS solicitada — aguarde POST';}
   function key(e){if(['Delete','F2'].includes(e.key)){e.preventDefault();enter();}}
   window.addEventListener('keydown',key,{signal:activityAbort.signal});screen.querySelector('#enter-bios').onclick=enter;
   const checks=['Fonte de alimentação','Placa-mãe','Processador','Memória RAM','Cooler / ventilação','SSD SATA','Alimentação ATX / CPU','Conexões SATA','Monitor','Teclado','Mouse','Áudio',...(usbInserted?['Pendrive USB bootável']:['SSD — sistema instalado'])];let n=0;const lines=screen.querySelector('#post-lines');
   function check(){if(benchClosed)return;if(n<checks.length){const row=document.createElement('div');row.textContent=checks[n++]+'  [ OK ]';lines.append(row);timer=setTimeout(check,180);}else{if(requested){cleanup();showBios(screen);return;}if(installedOS&&bootPriority==='ssd'){cleanup();showDesktop(screen);return;}if(bootPriority==='usb'&&usbInserted&&mediaOS){cleanup();showInstallerIntro(screen);return;}lines.insertAdjacentHTML('beforeend','<p style="color:#ffd34a">Nenhum sistema instalado no SSD. Acesse a BIOS para configurar o boot USB.</p>');screen.querySelector('#enter-bios').textContent='DEL / F2 — Configurar boot';screen.querySelector('#enter-bios').onclick=()=>{cleanup();showBios(screen);};window.removeEventListener('keydown',key);window.addEventListener('keydown',recovery,{signal:activityAbort.signal});}}
   function recovery(e){if(['Delete','F2'].includes(e.key)){e.preventDefault();window.removeEventListener('keydown',recovery);cleanup();showBios(screen);}}
   // O botão também remove o listener de recuperação.
   const btn=screen.querySelector('#enter-bios');btn.addEventListener('click',()=>window.removeEventListener('keydown',recovery));check();
 }
 function showBios(screen){phase='bios';audio.say("bios");msg.textContent='Configure a prioridade de inicialização na UEFI.';let draft=bootPriority,tab='main';
   function render(){screen.style.cssText='position:absolute;inset:0;z-index:5;background:#e8edf4;color:#102849;font:clamp(12px,1.6vw,17px) Arial;overflow:auto;padding:16px;box-sizing:border-box';screen.innerHTML=`<div style="background:#102849;color:white;padding:12px"><b>SENAC UEFI BIOS Utility</b> · Modo avançado</div><div style="display:flex;gap:8px;padding:12px 0;flex-wrap:wrap"><button id="main-tab">Main</button><button id="boot-tab">Boot</button><button id="exit-tab">Save & Exit</button></div><div id="bios-content" style="background:white;border:1px solid #aab8c8;padding:16px;line-height:1.6"></div>`;
   const body=screen.querySelector('#bios-content');if(tab==='main')body.innerHTML='<h3>Informações do hardware</h3>Processador: CPU de treinamento — detectado<br>Memória RAM: detectada<br>Armazenamento: SSD SATA — sem sistema instalado<br>USB: pendrive bootável detectado<br>Modo de inicialização: UEFI<br><p>Abra a guia Boot para alterar a prioridade.</p>';if(tab==='boot'){body.innerHTML=`<h3>Boot Option Priorities</h3><label>Boot Option #1 <select id="priority"><option value="ssd">SSD SATA</option><option value="usb">UEFI: Pendrive USB</option></select></label><p>Boot Option #2: ${draft==='usb'?'SSD SATA':'UEFI: Pendrive USB'}</p><p>Para instalar o sistema, configure o USB como primeira opção.</p>`;const sel=body.querySelector('#priority');sel.value=draft;sel.onchange=()=>{draft=sel.value;render();};}if(tab==='exit')body.innerHTML='<h3>Salvar configuração</h3><p>Salve as alterações para reiniciar o computador.</p><button id="save-bios">F10 — Save Changes & Reset</button> <button id="discard-bios">Descartar alterações</button>';
   screen.querySelector('#main-tab').onclick=()=>{tab='main';render();};screen.querySelector('#boot-tab').onclick=()=>{tab='boot';render();};screen.querySelector('#exit-tab').onclick=()=>{tab='exit';render();};if(tab==='exit'){body.querySelector('#save-bios').onclick=save;body.querySelector('#discard-bios').onclick=()=>{window.removeEventListener('keydown',key);startBoot(screen);};}}
   function save(){window.removeEventListener('keydown',key);bootPriority=draft;sfxSuccess();startBoot(screen);}function key(e){if(e.key==='F10'){e.preventDefault();save();}}window.addEventListener('keydown',key,{signal:activityAbort.signal});render();
 }
 function showInstallerIntro(screen){audio.say("installer");
   phase='installer';const linux=mediaOS==='Ubuntu Linux',fs=linux?'ext4':'NTFS',accent=linux?'#c74720':'#1267b3';let step=0,partition=false,formatted=false,size=240,lang='Português (Brasil)',keyboard='Português ABNT2',account='';
   const stages=['Idioma e teclado','Tipo de instalação','Particionamento','Instalação','Reinicialização','Conta de usuário'];
   function render(){screen.style.cssText='position:absolute;inset:0;z-index:5;background:'+(linux?'#302337':'#e5effa')+';color:'+(linux?'white':'#16314b')+';padding:clamp(8px,2vw,20px);box-sizing:border-box;overflow:auto;font:14px Arial';screen.innerHTML=`<header style="padding:10px 14px;background:${accent};color:white;border-radius:8px 8px 0 0;font-size:19px;font-weight:bold">${linux?'Ubuntu · Instalar Ubuntu':'⊞ Instalação do Windows 11'}</header><div style="display:flex;flex-wrap:wrap;background:#e9edf1;color:#263b4f;gap:5px;padding:8px">${stages.map((v,i)=>`<span style="padding:5px 7px;border-radius:4px;background:${i===step?accent:i<step?'#cce8d6':'#fff'};color:${i===step?'white':'#263b4f'}">${i<step?'✓ ':''}${i+1}. ${v}</span>`).join('')}</div><div id="setup" style="background:#fafafa;color:#182c40;padding:clamp(12px,2vw,24px);min-height:190px;border-radius:0 0 8px 8px"></div><small style="display:block;margin-top:8px">Simulação educacional · SSD virtual de 256 GB · nenhum disco real será alterado.</small>`;
   const body=screen.querySelector('#setup');const next=(n)=>{step=n;render();};
   if(step===0){body.innerHTML='<h2>Idioma e layout do teclado</h2><label>Idioma <select id="lang"><option>Português (Brasil)</option><option>English</option></select></label><p><label>Teclado <select id="keyboard"><option>Português ABNT2</option><option>US</option></select></label></p><button id="next">Avançar</button>';body.querySelector('#lang').value=lang;body.querySelector('#keyboard').value=keyboard;body.querySelector('#next').onclick=()=>{lang=body.querySelector('#lang').value;keyboard=body.querySelector('#keyboard').value;next(1);};}
   if(step===1){body.innerHTML=`<h2>${linux?'Como deseja instalar o Ubuntu?':'Qual tipo de instalação deseja?'}</h2><p>O SSD está vazio. Escolha a instalação ${linux?'manual':'personalizada'} para praticar o particionamento.</p><button id="custom">${linux?'Particionamento manual':'Personalizada: instalar somente o Windows'}</button> <button id="other">${linux?'Instalar ao lado de outro sistema':'Atualização'}</button><p id="error" style="color:#ad3321"></p><button id="back">Voltar</button>`;body.querySelector('#custom').onclick=()=>next(2);body.querySelector('#other').onclick=()=>body.querySelector('#error').textContent='Não existe sistema anterior no SSD. Escolha a instalação manual/personalizada.';body.querySelector('#back').onclick=()=>next(0);}
   if(step===2){const reserved=linux?1:2;body.innerHTML=`<h2>Onde deseja instalar ${linux?'o Ubuntu':'o Windows'}?</h2><div style="overflow:auto"><table style="width:100%;border-collapse:collapse;text-align:left;font-size:13px"><thead><tr style="background:#e1e7ed"><th>Unidade / partição</th><th>Tamanho</th><th>Sistema de arquivos</th></tr></thead><tbody>${partition?`<tr><td>EFI / partições auxiliares</td><td>${reserved} GB (simulado)</td><td>FAT32 / reservado</td></tr><tr style="background:#d6e8fb"><td>SSD — ${linux?'raiz /':'partição principal'}</td><td>${size} GB</td><td>${formatted?fs:'Não formatada'}</td></tr><tr><td>Espaço não alocado</td><td>${256-reserved-size} GB</td><td>—</td></tr>`:'<tr><td>SSD — espaço não alocado</td><td>256 GB</td><td>—</td></tr>'}</tbody></table></div><p><label>Tamanho da partição principal (GB) <input id="size" type="number" min="64" max="${256-reserved}" value="${size}" ${partition?'disabled':''}></label></p><button id="create" ${partition?'disabled':''}>Criar GPT</button> <button id="format" ${!partition||formatted?'disabled':''}>Formatar ${fs}</button> <button id="delete" ${partition?'':'disabled'}>Excluir partições</button><p id="error" style="color:#ad3321"></p><button id="back">Voltar</button> <button id="install" ${formatted?'':'disabled'}>Instalar</button>`;body.querySelector('#create').onclick=()=>{const v=Number(body.querySelector('#size').value);if(!Number.isInteger(v)||v<64||v>256-reserved){body.querySelector('#error').textContent='Informe um tamanho entre 64 e '+(256-reserved)+' GB.';return;}size=v;partition=true;render();};body.querySelector('#format').onclick=()=>{formatted=true;render();};body.querySelector('#delete').onclick=()=>{partition=false;formatted=false;render();};body.querySelector('#back').onclick=()=>next(1);body.querySelector('#install').onclick=()=>next(3);}
   if(step===3){body.innerHTML=`<h2>Instalando ${mediaOS}</h2><div id="tasks"></div><progress max="100" value="0" style="width:100%;accent-color:${accent}"></progress><p id="pct">0%</p>`;const tasks=linux?['Preparando disco','Copiando sistema base','Configurando pacotes','Instalando carregador de boot']:['Copiando arquivos','Preparando arquivos para instalação','Instalando recursos','Finalizando instalação'];let n=0;function update(){body.querySelector('#tasks').innerHTML=tasks.map((t,i)=>'<p>'+ (n>=(i+1)*25?'✓ ':n>=i*25?'◉ ':'○ ')+t+'</p>').join('');body.querySelector('progress').value=n;body.querySelector('#pct').textContent=n+'%';}update();const timer=setInterval(()=>{if(benchClosed){clearInterval(timer);return;}n=Math.min(100,n+4);update();if(n===100){clearInterval(timer);next(4);}},160);}
   if(step===4){body.innerHTML='<h2>Instalação concluída</h2><p>Remova o pendrive para iniciar pelo SSD.</p><button id="remove">Remover USB e reiniciar</button>';body.querySelector('#remove').onclick=()=>{usbInserted=false;bootPriority='ssd';next(5);};}
   if(step===5){body.innerHTML=`<h2>${linux?'Quem é você?':'Vamos configurar seu computador'}</h2><label>Nome do usuário <input id="account" maxlength="30" placeholder="Aluno"></label><p><label>Nome do computador <input id="pc" maxlength="24" value="SENAC-PC"></label></p><p>Idioma: ${lang} · Teclado: ${keyboard}</p><p>Conta local de treinamento (sem senha real).</p><button id="finish">Concluir configuração</button><p id="err" style="color:#ad3321"></p>`;body.querySelector('#finish').onclick=()=>{account=body.querySelector('#account').value.trim();if(!account||!body.querySelector('#pc').value.trim()){body.querySelector('#err').textContent='Preencha os dois nomes.';return;}installedOS=mediaOS;startBoot(screen);};}
   body.querySelectorAll('button').forEach(b=>{b.style.cssText='padding:9px 12px;margin:3px;border:1px solid #b9c6d2;border-radius:5px;background:'+(b.disabled?'#e2e6ea':accent)+';color:'+(b.disabled?'#657280':'white')+';cursor:'+(b.disabled?'default':'pointer');});
   }render();
 }
 function showDesktop(screen){audio.play('desktop');audio.stopSpeech();phase='desktop';screen.style.cssText='position:absolute;inset:0;z-index:5;background:'+ (installedOS==='Ubuntu Linux'?'linear-gradient(140deg,#361b34,#762f56,#d26335)':'linear-gradient(140deg,#102849,#146bab 55%,#20a6b5)') +';font:15px Arial;color:white;overflow:hidden';screen.innerHTML=`<div style="position:absolute;top:18px;left:18px;display:grid;gap:15px">${[['▣','Este computador'],['▰','Arquivos'],['⚙','Configurações'],['✓','Diagnóstico']].map(([icon,name])=>`<button data-app="${name}" style="width:100px;padding:8px;background:#ffffff15;color:white;border:1px solid #ffffff40;border-radius:8px;cursor:pointer"><span style="display:block;font-size:32px">${icon}</span>${name}</button>`).join('')}</div><div id="desktop-window" hidden style="position:absolute;left:26%;right:7%;top:12%;bottom:15%;background:#f5f7fa;color:#142333;border-radius:9px;box-shadow:0 8px 30px #0006;overflow:auto"></div><div style="position:absolute;bottom:0;left:0;right:0;padding:10px;background:#102849ed;display:flex;align-items:center;gap:12px"><button data-app="Iniciar" style="padding:8px;border:0;background:#f7941d;border-radius:5px;font-weight:bold">▦ Iniciar</button><span>${installedOS||"Senac OS"} · Ambiente de treinamento</span><span style="margin-left:auto">${new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span></div>`;
   const win=screen.querySelector('#desktop-window');const content={'Este computador':'<p>'+ (installedOS==='Ubuntu Linux'?'Sistema de arquivos / — ext4':'Unidade local (C:) — NTFS') +' · SSD SATA</p><p>Processador e memória RAM detectados.</p>','Arquivos':'<p>📁 Documentos</p><p>📁 Downloads</p><p>📁 Imagens</p>','Configurações':'<p>Sistema: '+installedOS+' (simulado)</p><p>Monitor, teclado, mouse e áudio conectados.</p>','Diagnóstico':'<p>✓ 8 etapas de montagem concluídas.</p><p>✓ 4 periféricos conectados.</p><p>✓ POST simulado concluído sem erros.</p>','Iniciar':'<p>Bem-vindo ao computador montado por você.</p><p>Explore os ícones da área de trabalho ou conclua a atividade.</p>'};screen.querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>{sfxClick();win.hidden=false;win.innerHTML='<div style="background:#102849;color:white;padding:12px;display:flex;justify-content:space-between;align-items:center"><b>'+b.dataset.app+'</b><button id="desktop-close" style="cursor:pointer">✕</button></div><div style="padding:18px">'+content[b.dataset.app]+'</div>';win.querySelector('#desktop-close').onclick=()=>win.hidden=true;});msg.textContent='Computador inicializado! Explore a área de trabalho e conclua a atividade.';d.querySelector('#bench-finish').disabled=false;sfxSuccess();
 }
 let raf;function cleanupBench(){if(benchClosed)return;benchClosed=true;activityAbort.abort();accessObserver.disconnect();cancelAnimationFrame(raf);free(world);if(external)free(external);if(preview)free(preview);r.dispose();r.forceContextLoss();}d.querySelector("#bench-exit").onclick=()=>{if(confirm("Sair da atividade? A montagem atual será reiniciada.")){cleanupBench();closeDialog(d);openTiMenu();}};function draw(){if(benchClosed||!d.isConnected)return;zoomBar.style.display=["assembly","mechanical","advanced","peripherals"].includes(phase)?"flex":"none";const w=host.clientWidth,h=host.clientHeight;if(w&&h){if(r.domElement.width!==Math.round(w*r.getPixelRatio())||r.domElement.height!==Math.round(h*r.getPixelRatio())){r.setSize(w,h,false);cam.aspect=w/h;cam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(Math.tan(T.MathUtils.degToRad(43/2)),8.6/(15.6*(w/h)),11.2/(15.6*(w/h)))));cam.updateProjectionMatrix();}if(phase==='peripherals'&&camTargetPos&&camTargetLook){cam.position.lerp(camTargetPos,.12);if(!cam.userData.lookCurrent)cam.userData.lookCurrent=camTargetLook.clone();cam.userData.lookCurrent.lerp(camTargetLook,.12);cam.lookAt(cam.userData.lookCurrent);}const pulse=performance.now()*0.004;periphItems.forEach(item=>{item.meshes.forEach(m=>{if(m.material&&m.material.emissive){if(item.active){m.material.emissive.setHex(0x7a5b11);m.material.emissiveIntensity=.45+Math.sin(pulse*2+item.id)*.18;}else if(item.done){m.material.emissive.setHex(0x174e2f);m.material.emissiveIntensity=.22;}else{m.material.emissive.setHex(0x000000);m.material.emissiveIntensity=0;}}});});r.render(sc,cam);const labelBoxes=[];labels.forEach((el,i)=>{el.hidden=phase!=="assembly"||inspecting||done.has(i)||(drag&&drag.i===i);if(!el.hidden){const bounds=new T.Box3().setFromObject(parts[i]);const left=specs[i][1][0]<0;const v=new T.Vector3(left?bounds.min.x:bounds.max.x,(bounds.min.y+bounds.max.y)/2,(bounds.min.z+bounds.max.z)/2).project(cam);const bw=el.offsetWidth||90,bh=el.offsetHeight||25;let x=Math.max(bw/2+4,Math.min(w-bw/2-4,(v.x*.5+.5)*w+(left?-1:1)*(bw/2+9)));let y=Math.max(bh/2+4,Math.min(h-bh/2-4,(-v.y*.5+.5)*h));for(const prev of labelBoxes){if(Math.abs(x-prev.x)<(bw+prev.w)/2+4&&Math.abs(y-prev.y)<(bh+prev.h)/2+4)y=Math.min(h-bh/2-4,prev.y+(bh+prev.h)/2+5);}labelBoxes.push({x,y,w:bw,h:bh});el.style.left=x+"px";el.style.top=y+"px";}});periphLabels.forEach(({el,obj})=>{el.hidden=phase!=='peripherals'||el.style.display==='none';if(!el.hidden){const v=obj.getWorldPosition(new T.Vector3());v.y+=.34;v.project(cam);el.style.left=(v.x*.5+.5)*w+'px';el.style.top=(-v.y*.5+.5)*h+'px';}});periphCompLabels.forEach(({el,obj,dy})=>{el.hidden=phase!=='peripherals';if(!el.hidden){const v=obj.getWorldPosition(new T.Vector3());v.y+=dy;v.project(cam);el.style.left=(v.x*.5+.5)*w+'px';el.style.top=(-v.y*.5+.5)*h+'px';}});if(periphHintEl&&periphHintObj&&phase==='peripherals'){const v=periphHintObj.getWorldPosition(new T.Vector3());v.y+=.62+Math.sin(performance.now()*0.01)*.08;v.project(cam);periphHintEl.style.display='block';periphHintEl.style.left=(v.x*.5+.5)*w+'px';periphHintEl.style.top=(-v.y*.5+.5)*h+'px';}else if(periphHintEl){periphHintEl.style.display='none';}}raf=requestAnimationFrame(draw);}text();draw();
 d.querySelector('#bench-finish').onclick=()=>{if(phase!=='desktop')return;sfxSuccess();cleanupBench();state.assemblyDone=true;closeDialog(d);showMission('Dia 2 concluído! Computador montado e sistema instalado.');openTiMenu();};
}

let partViewer=null;
function disposePartViewer(){if(!partViewer)return;partViewer.dispose();partViewer=null;}
function mountPartViewer(host,i){
 const sc=new T.Scene();sc.background=new T.Color(0x14263a);const cam=new T.PerspectiveCamera(38,1,.1,100);cam.position.set(0,0,7);cam.lookAt(0,0,0);
 const group=new T.Group();sc.add(group);sc.add(new T.HemisphereLight(0xffffff,0x687c98,2.2));const light=new T.DirectionalLight(0xffffff,2.6);light.position.set(3,5,6);sc.add(light);
 const b=(w,h,d,x,y,z,c)=>box(w,h,d,x,y,z,c,group);
 const cyl=(r,h,x,y,z,c)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,16),new T.MeshLambertMaterial({color:c}));m.rotation.x=Math.PI/2;m.position.set(x,y,z);group.add(m);return m;};
 const metal=0xaeb9c3,black=0x202a33,green=0x23704e,gold=0xd9b45b;
 function fan(x,y,z,r){cyl(r,.12,x,y,z,black);for(let j=0;j<7;j++){const a=j*Math.PI*2/7;const m=b(r*.27,r*.62,.08,x+Math.sin(a)*r*.48,y+Math.cos(a)*r*.48,z+.08,0x71808b);m.rotation.z=-a+.35;}cyl(r*.25,.18,x,y,z+.1,0x394956);}
 switch(i){
 case 0:b(2.7,3.2,.09,0,0,0,green);b(.9,.95,.12,-.45,.55,.1,metal);b(.68,.7,.04,-.45,.55,.19,black);for(let j=0;j<4;j++){b(.12,1.65,.18,.45+j*.18,.65,.12,black);b(.035,1.45,.035,.45+j*.18,.65,.23,gold);}for(let j=0;j<3;j++)b(1.65,.13,.18,-.25,-.45-j*.37,.12,j===0?0xe0e4e7:black);for(let j=0;j<10;j++){cyl(.075,.13,-1.15+(j%2)*.2,.1+Math.floor(j/2)*.24,.15,metal);}for(let j=0;j<5;j++)b(.36,.24,.35,-1.18,1.26-j*.35,.2,metal);b(.24,.7,.2,1.18,-.35,.12,black);for(let j=0;j<12;j++)b(.025,.55,.012,-.95+j*.17,-1.23,.052,0x71a67b);break;
 case 1:b(2.15,2.15,.12,0,0,0,green);b(1.82,1.82,.22,0,0,.16,metal);b(1.55,1.55,.035,0,0,.29,0xcbd2d7);for(let x=0;x<14;x++)for(let y=0;y<14;y++)if(x<4||x>9||y<4||y>9)b(.085,.085,.025,-.91+x*.14,-.91+y*.14,-.07,gold);break;
 case 2:b(3.5,1.05,.1,0,0,0,green);for(let j=0;j<8;j++){b(.32,.48,.13,-1.48+j*.42,.1,.12,black);b(.32,.48,.13,-1.48+j*.42,.1,-.12,black);}for(let j=0;j<42;j++)if(j!==23&&j!==24)b(.055,.23,.025,-1.64+j*.08,-.43,.065,gold);break;
 case 3:b(2.8,1.95,.25,0,0,0,black);b(2.45,1.55,.025,0,0,.14,metal);b(1.8,.62,.03,0,.15,.16,0x536b85);b(.65,.15,.15,-.65,-.95,0,black);b(1.02,.15,.15,.5,-.95,0,black);for(let j=0;j<15;j++)b(.045,.12,.035,-.98+j*.13,-.99,.09,gold);break;
 case 4:b(2.6,2,1.65,0,0,0,0x485661);fan(0,0,.85,.78);for(let j=0;j<9;j++)b(1.5,.035,.04,0,-.72+j*.18,.99,metal);b(.6,.45,.08,-.7,.55,-.86,black);b(.27,.35,.08,.55,.55,-.86,0x151b23);for(let j=0;j<5;j++)b(1.6,.08,.02,0,-.65+j*.2,-.84,0x242e36);break;
 case 5:b(2.2,2.2,.4,0,0,-.48,metal);for(let j=0;j<14;j++)b(.065,2.1,.85,-1.02+j*.155,0,-.12,metal);b(2.15,2.15,.16,0,0,.4,black);fan(0,0,.52,.91);for(const x of [-.92,.92])for(const y of [-.92,.92])cyl(.07,.05,x,y,.53,metal);break;
 case 6:b(.12,3.3,2.1,-1,0,0,black);b(2.1,.12,2.1,0,-1.6,0,black);b(2.1,.12,2.1,0,1.6,0,black);b(2.1,3.3,.12,0,0,-1,0x394651);b(2.1,3.3,.16,0,0,1,black);fan(0,.55,1.12,.65);fan(0,-.87,1.12,.65);b(.18,.12,.08,.7,1.36,1.12,0x67db9b);b(.08,2.3,1.6,-.78,0,-.05,green);b(.16,.65,.65,-.66,.45,.1,metal);b(.25,.7,1.65,-.66,-.65,0,black);break;
 }
 // Detalhes de inspeção em escala ampliada.
 if(i===0){for(let j=0;j<12;j++){b(.018,.48,.015,-1.1+j*.18,-.98,.052,0xc1a568);b(.32,.018,.015,-.88+j*.15,-1.12+j*.065,.053,0x78a98a);}for(let j=0;j<8;j++)b(.13,.15,.09,-.9+j*.20,1.28,.11,0x303944);cyl(.18,.06,-.65,-.92,.11,metal);b(.52,.44,.12,.77,-.98,.11,0x435460);for(let j=0;j<7;j++)b(.035,.40,.04,.54+j*.07,-.98,.20,metal);for(let j=0;j<12;j++)b(.045,.055,.045,1.18,-.66+j*.055,.24,gold);}
 if(i===1){for(let j=0;j<12;j++){b(.07,.07,.025,-.96+j*.17,.96,.08,0x9eae85);b(.07,.07,.025,-.96+j*.17,-.96,.08,0x9eae85);}b(.10,.10,.025,-.96,-.96,.10,gold);}
 if(i===2){b(1.12,.19,.025,.35,.18,.195,0xdce4df);for(let j=0;j<8;j++)for(let k=0;k<4;k++)b(.035,.06,.018,-1.58+j*.42+k*.055,.38,.19,metal);}
 if(i===3){for(const x of [-1.25,1.25])for(const y of [-.8,.8])cyl(.065,.025,x,y,.15,metal);for(let j=0;j<7;j++)b(.05,.12,.025,-.94+j*.085,-.99,.10,gold);}
 if(i===4){for(let j=0;j<4;j++){const ring=new T.Mesh(new T.TorusGeometry(.23+j*.16,.018,6,24),surfaceMaterial(metal,.1,.1,.1));ring.position.z=1.01;group.add(ring);}for(const x of [-1.16,1.16])for(const y of [-.86,.86])cyl(.05,.03,x,y,.92,metal);}
 if(i===5){for(let j=0;j<4;j++)tube(group,[[.94,-.6,-.3],[1.12,-.78,.15],[1.15,-.93,.5]],j===0?0xb74a39:black,.018);}
 if(i===6){for(let j=0;j<7;j++)b(.66,.09,.07,.48,-1.32+j*.19,-.90,metal);for(let j=0;j<3;j++)b(.7,.13,.6,.35,.94-j*.19,.35,0x55626c);b(.7,.6,.72,.30,-1.18,-.25,0x37444d);}
 const bounds=new T.Box3().setFromObject(group);const size=bounds.getSize(new T.Vector3());group.scale.setScalar(3.2/Math.max(size.x,size.y,size.z));group.rotation.set(-.28,.42,0);
 let r;try{r=new T.WebGLRenderer({antialias:true});}catch(e){host.innerHTML=componentArt(i);return;}
 const cv=r.domElement;cv.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';host.append(cv);let zoom=1,drag=null;
 const draw=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;cam.aspect=w/h;cam.position.z=7/zoom;cam.updateProjectionMatrix();r.setSize(w,h,false);r.render(sc,cam);};
 const rotate=(x,y)=>{group.rotateOnWorldAxis(new T.Vector3(0,1,0),x);group.rotateOnWorldAxis(new T.Vector3(1,0,0),y);draw();};
 cv.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);};cv.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;rotate((e.clientX-drag.x)*.012,(e.clientY-drag.y)*.012);drag.x=e.clientX;drag.y=e.clientY;};cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>{drag=null;};
 cv.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom-e.deltaY*.001, .7,1.65);draw();};
 const bar=host.nextElementSibling;bar.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{const a=btn.dataset.view;if(a==='reset'){group.rotation.set(-.28,.42,0);zoom=1;draw();}else if(a==='plus'||a==='minus'){zoom=T.MathUtils.clamp(zoom+(a==='plus'?.15:-.15),.7,1.65);draw();}else rotate(a==='left'?-.35:a==='right'?.35:0,a==='up'?-.35:a==='down'?.35:0);});
 const ro=new ResizeObserver(draw);ro.observe(host);draw();partViewer={dispose(){ro.disconnect();group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});r.dispose();r.forceContextLoss();}};
}

function startLesson(){if(!allowed(0))return openTiMenu();
 lessonIndex=0;
 root.querySelector('#tj-mission').parentElement.querySelector('b').textContent='MISSÃO 02 — DIA 1';
 showMission('Conheça os componentes do computador.');
 audio.say("teacher-welcome");const d=createDialog('PROFESSOR DE TI','<p>Bem-vindo à primeira aula! Hoje vamos conhecer as peças do computador e suas funções.</p><button style="padding:12px">Começar aula</button>');
 d.querySelector('button').onclick=()=>{sfxClick();renderComponent(d);};activityExit(d,()=>{disposePartViewer();closeDialog(d);openTiMenu();});
}
function renderComponent(d){
 disposePartViewer();
 const c=components[lessonIndex]; audio.say('lesson-'+lessonIndex); window.STJAccess?.update(c[0]+'. '+c[1]+' '+c[2]);
 d.innerHTML=`<style>
 .stj-component-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:clamp(12px,2vw,24px);align-items:start}
 .stj-component-left,.stj-component-right{min-width:0;box-sizing:border-box}
 .stj-component-right{background:#17354f;border:1px solid #456580;border-radius:12px;padding:clamp(12px,2vw,22px);line-height:1.5}
 .stj-component-left .part-view{height:clamp(160px,47vh,440px);width:100%;overflow:hidden;border-radius:10px;background:#14263a}
 .stj-component-grid button{background:#244763;color:#fff;border:1px solid #66849c;border-radius:7px;padding:9px 12px;cursor:pointer;font-weight:600}
 .stj-component-grid button[data-answer]{width:100%;text-align:left;min-height:38px}
 .stj-component-grid button[data-answer]:disabled{opacity:1;cursor:default}
 .stj-component-grid button[data-answer].correct{background:#175b46;border-color:#64dca0;color:#d8ffeb}
 .stj-component-grid button[data-answer].muted{opacity:.65}
 .stj-component-grid .feedback{min-height:24px;margin:10px 0;color:#ffcf81}
 .stj-component-grid .feedback.correct{color:#7ae5aa}
 @media(max-width:760px){.stj-component-grid{grid-template-columns:1fr}.stj-component-left .part-view{height:clamp(140px,32vh,260px)}}
 @media(min-width:761px) and (max-height:650px){.stj-component-left .part-view{height:clamp(140px,40vh,270px)}.stj-component-right{padding:12px;line-height:1.3}.stj-component-grid button{padding:7px 10px}}
 </style><b style="display:block;color:#f7941d;margin-bottom:12px">DIA 1 · COMPONENTE ${lessonIndex+1}/${components.length}</b>
 <div class="stj-component-grid"><div class="stj-component-left"><div class="part-view"></div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:10px 0">${[["left","←"],["right","→"],["up","↑"],["down","↓"],["plus","+"],["minus","−"],["reset","Restaurar"]].map(([k,t])=>`<button data-view="${k}" type="button">${t}</button>`).join("")}</div><button type="button" class="stj-replay">🔊 Ouvir explicação</button><p style="font-size:12px;color:#bfd3e4;margin:8px 0">Arraste a peça para girar em 3D. Use + e − para aproximar.</p></div>
 <section class="stj-component-right"><h2 style="margin:0 0 8px;color:#ffb04f">${c[0]}</h2><p style="margin:0 0 16px">${c[1]}</p><b>${c[2]}</b><div style="display:grid;gap:8px;margin:12px 0">${c[3].map((a,i)=>`<button type="button" data-answer="${i}">${a}</button>`).join('')}</div><p class="feedback" aria-live="polite"></p><div class="stj-next-slot"></div></section></div>`;
 activityExit(d,()=>{disposePartViewer();closeDialog(d);openTiMenu();});mountPartViewer(d.querySelector(".part-view"),lessonIndex);d.querySelector('.stj-replay').onclick=()=>audio.say('lesson-'+lessonIndex,true);d.scrollTop=0;
 d.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
 const feedback=d.querySelector('.feedback');if(Number(b.dataset.answer)!==c[4]){sfxError();feedback.textContent='Tente novamente. Leia a função da peça.';window.STJAccess?.update(feedback.textContent);return;}
 sfxSuccess();d.querySelectorAll('[data-answer]').forEach(a=>{a.disabled=true;a.classList.add(a===b?'correct':'muted');});feedback.classList.add('correct');feedback.textContent='Resposta correta!';window.STJAccess?.update(feedback.textContent);const next=document.createElement('button');next.textContent=lessonIndex===components.length-1?'Concluir aula':'Próximo componente';next.style.cssText='width:100%;padding:12px;background:#f7941d;color:#102849;border:0;border-radius:7px;font-weight:bold';d.querySelector('.stj-next-slot').append(next);next.onclick=()=>{sfxClick();lessonIndex++;if(lessonIndex<components.length){renderComponent(d);return;}disposePartViewer();state.lessonDone=true;saveProgress();showMission('Dia 1 concluído! O Dia 2 — montagem do computador — está disponível.');d.innerHTML='<b style="color:#f7941d">DIA 1 CONCLUÍDO</b><p>Parabéns! Você identificou os sete componentes. Você pode escolher qualquer atividade no painel.</p><button style="padding:12px">Voltar ao painel de atividades</button>';d.querySelector('button').onclick=()=>{sfxClick();closeDialog(d);openTiMenu();};};
 });
}

const netEquipment=[
 ['Switch','Interliga dispositivos na mesma rede local e encaminha quadros Ethernet.','Qual equipamento conecta vários computadores na rede local?',['Switch','Monitor','Fonte'],0],
 ['Roteador','Interliga redes diferentes e encaminha pacotes IP.','Qual equipamento encaminha pacotes entre redes?',['Patch panel','Roteador','Alicate'],1],
 ['Patch panel','Organiza e termina os cabos do cabeamento estruturado. É um componente passivo.','Qual equipamento organiza os pontos de cabeamento?',['Servidor','Switch','Patch panel'],2],
 ['Servidor','Disponibiliza serviços e recursos aos clientes da rede.','Qual equipamento pode oferecer serviços de arquivos?',['Servidor','Conector RJ45','Testador'],0],
 ['Cabo UTP','Transporta sinais Ethernet por pares de fios trançados.','Qual meio físico utiliza pares trançados?',['HDMI','UTP','Fonte'],1],
 ['Conector RJ45 (8P8C)','Termina o cabo Ethernet e permite encaixá-lo na porta de rede.','Qual conector é utilizado neste cabo Ethernet?',['USB','VGA','RJ45'],2],
 ['Testador de cabos','Verifica continuidade e sequência dos condutores.','Qual ferramenta verifica a continuidade dos fios?',['Testador','Roteador','Monitor'],0]
];
function openNetMenu(){
 showMission('Sala de Redes — escolha uma atividade.');
 const d=createDialog('SALA DE REDES · DIA 4',`<h2>Laboratório de redes</h2><p>Bem-vindo! Conheça os equipamentos do laboratório.</p>${progressBarHTML((Number(state.netDone)+Number(state.crimpDone)+Number(state.networkDone)+Number(state.ipDone)+Number(netDiagResults().every(Boolean)))*20)}<p>${Number(state.netDone)+Number(state.crimpDone)+Number(state.networkDone)+Number(state.ipDone)+Number(netDiagResults().every(Boolean))}/5 atividades concluídas</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px">${['Equipamentos de rede','Crimpagem RJ45','Montagem da rede','Configuração IP','Diagnóstico de rede'].map((name,i)=>`<article style="background:#0b1f37;border:1px solid #52799b;border-radius:12px;padding:14px"><h3>4.${i+1} — ${name}</h3><p>${[state.netDone,state.crimpDone,state.networkDone,state.ipDone,netDiagResults().every(Boolean)][i]?'Concluída':'Disponível'}</p><button data-net="${i}">${i===4?'Abrir chamados':(i===0?state.netDone:i===1?state.crimpDone:i===2?state.networkDone:state.ipDone)?'Refazer':'Iniciar'}</button></article>`).join('')}</div><p><button id="net-exit">Voltar ao laboratório</button></p>`);
 d.style.touchAction='pan-y';d.querySelector('#net-exit').onclick=()=>closeDialog(d);d.querySelector('[data-net="0"]').onclick=()=>{closeDialog(d);netLesson();};d.querySelector('[data-net="1"]').onclick=()=>{closeDialog(d);startCrimp();};d.querySelector('[data-net="2"]').onclick=()=>{closeDialog(d);startNetworkAssembly();};d.querySelector('[data-net="3"]').onclick=()=>{closeDialog(d);startIPLab();};d.querySelector('[data-net="4"]').onclick=()=>{closeDialog(d);openNetDiagnosis();};
}

const netCases=[
 {title:'Computador sem conexão',sym:'PC-01 informa que o cabo de rede está desconectado.',fault:'link',tool:'Inspeção física',hint:'Verifique a conexão Ethernet do PC-01.',fix:'Reconectar cabo Ethernet',bad:'Trocar o DNS'},
 {title:'Cabo com defeito',sym:'A conexão do PC-01 falha mesmo com o cabo conectado.',fault:'cable',tool:'Testador de cabos',hint:'Teste a continuidade dos oito pinos.',fix:'Substituir por cabo testado',bad:'Alterar o gateway'},
 {title:'Conflito de IP',sym:'Dois computadores apresentam o mesmo endereço IPv4.',fault:'ip',tool:'CMD',hint:'Compare ipconfig nos dois computadores.',fix:'Configurar IP exclusivo',bad:'Reiniciar o switch'},
 {title:'Gateway incorreto',sym:'O PC comunica com a LAN, mas não alcança redes externas.',fault:'gateway',tool:'CMD',hint:'Confira o gateway padrão.',fix:'Corrigir gateway',bad:'Trocar cabo RJ45'},
 {title:'Falha de DNS',sym:'O PC alcança endereços IP, mas não resolve nomes.',fault:'dns',tool:'CMD',hint:'Compare ping por IP e nslookup.',fix:'Corrigir DNS',bad:'Alterar a máscara'},
 {title:'Switch desligado',sym:'Todos os computadores perderam a comunicação.',fault:'power',tool:'Inspeção física',hint:'Observe o indicador de alimentação do switch.',fix:'Ligar o switch',bad:'Alterar IP do PC'},
 {title:'DHCP indisponível',sym:'PC-01 recebeu um endereço 169.254.x.x.',fault:'dhcp',tool:'CMD',hint:'Verifique a atribuição automática e o serviço DHCP.',fix:'Ativar DHCP e renovar IP',bad:'Trocar o monitor'},
 {title:'Porta errada do roteador',sym:'A LAN funciona entre PCs, mas não alcança o roteador.',fault:'wan',tool:'Inspeção física',hint:'Inspecione a ligação entre switch e roteador.',fix:'Mover cabo para LAN 1',bad:'Trocar DNS'}
];
function netDiagResults(){if(!Array.isArray(state.netDiag)||state.netDiag.length!==8)state.netDiag=Array(8).fill(null);return state.netDiag;}
function openNetDiagnosis(){const results=netDiagResults(),count=results.filter(Boolean).length;const d=createDialog('DIA 4.5 · CENTRAL DE SUPORTE','');d.style.cssText='position:absolute;inset:0;z-index:20;overflow:auto;touch-action:pan-y;background:#0b2035;color:white;padding:52px 20px 24px;box-sizing:border-box';d.innerHTML=`<div style="max-width:1350px;margin:auto"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><h2 style="color:#ffb04f">Central de chamados · Redes</h2><button id="nd-back">Voltar ao laboratório</button></div><p>Escolha qualquer chamado, em qualquer ordem. Os concluídos podem ser refeitos.</p><p>${count}/8 chamados resolvidos</p>${progressBarHTML(count*12.5)}<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:12px;margin-top:18px">${netCases.map((c,i)=>{const ready=true,r=results[i];return `<article style="background:#132e46;border:1px solid #426784;border-radius:12px;padding:15px;display:flex;flex-direction:column;gap:10px"><small style="color:#ffb04f">CHAMADO ${String(i+1).padStart(2,'0')}</small><b>${c.title}</b><span style="font-size:13px;color:#c5d9ea;flex:1">${c.sym}</span><small>${r?'✓ Concluído · Nota '+r.score+' · '+r.seconds+' s · '+r.errors+' erros':ready?'Disponível':'Bloqueado'}</small><button data-case="${i}" ${ready?'':'disabled'}>${r?'Refazer chamado':ready?'Atender':'Bloqueado'}</button></article>`}).join('')}</div></div>`;d.querySelectorAll('button').forEach(b=>b.style.cssText='padding:10px;border:1px solid #577b97;border-radius:7px;background:'+(b.disabled?'#263d50':'#f7941d')+';color:'+(b.disabled?'#a5b8ca':'#102849')+';font-weight:bold');d.querySelector('#nd-back').onclick=()=>{closeDialog(d);openNetMenu();};d.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{closeDialog(d);startNetDiagnosis(+b.dataset.case);});}
function startNetDiagnosis(index){if(!allowed(11+index))return openNetDiagnosis();const c=netCases[index],results=netDiagResults();if(!c)return openNetDiagnosis();const d=createDialog('DIA 4.5','');d.id='nd-lab';d.style.cssText='position:absolute;inset:0;z-index:20;overflow:auto;touch-action:pan-y;background:#0b2035;color:white;padding:52px 16px 20px;box-sizing:border-box';let inspected=false,fixed=false,passed=false,errors=0,started=performance.now(),out='',disposed=false,raf=0,renderer,scene,cam,az=.2,el=.65,drag=null;const physical=['link','cable','power','wan'].includes(c.fault);const q=id=>d.querySelector('#'+id);d.innerHTML=`<style>#nd-lab *{box-sizing:border-box}#nd-lab button{padding:10px 12px;border:1px solid #52799b;border-radius:7px;background:#193b56;color:white;font-weight:bold;cursor:pointer}#nd-lab button:disabled{opacity:.45}#nd-lab .primary{background:#f7941d;color:#102849}#nd-lab .layout{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:14px}#nd-lab .panel{background:#132e46;border:1px solid #426784;border-radius:12px;padding:14px;min-width:0}#nd-lab input{padding:9px;border-radius:6px;border:1px solid #8199ad;min-width:0;max-width:100%}#nd-lab pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#09131f;padding:12px;min-height:85px;max-height:220px;overflow:auto;color:#c9e8d8;font:13px/1.5 Consolas,monospace}@media(max-width:850px){#nd-lab .layout{grid-template-columns:1fr}}</style><div style="max-width:1400px;margin:auto"><header style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h2 style="margin:0;color:#ffb04f">4.5 · Chamado ${index+1}/8 — ${c.title}</h2><button id="nd-exit">Sair da atividade</button></header><p id="nd-progress"></p><div class="layout"><section class="panel"><small style="color:#ffb04f">BANCADA DE DIAGNÓSTICO</small><div id="nd-view" style="height:300px;background:#203447;border-radius:9px;touch-action:none;overflow:hidden"></div><p style="font-size:12px;color:#b9cfe4">Arraste para girar a bancada. Os indicadores mostram o estado simulado da rede.</p><div id="nd-status"></div><h3>Ferramentas</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="nd-inspect">Inspecionar equipamentos</button><button id="nd-tester">Testador RJ45</button><button id="nd-config">Configurações Ethernet</button></div><h3>Prompt de Comando</h3><pre id="nd-console" aria-live="polite"></pre><form id="nd-form" style="display:flex;gap:6px"><input id="nd-command" style="flex:1;background:#09131f;color:white" placeholder="ipconfig /all" aria-label="Comando"><button>Executar</button></form><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px">${['ipconfig /all','ping 192.168.1.1','ping 192.168.1.11','nslookup senac.local'].map(x=>`<button data-cmd="${x}">${x}</button>`).join('')}</div></section><section class="panel"><small style="color:#ffb04f">RELATO DO CLIENTE</small><h3>${c.sym}</h3><p>Investigue a falha antes de realizar o reparo.</p><button id="nd-hint">Solicitar orientação</button><p id="nd-msg" role="status" aria-live="polite"></p><div id="nd-repair"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:15px"><button id="nd-test" class="primary" disabled>Testar após reparo</button><button id="nd-done" disabled>Concluir chamado</button></div></section></div><p style="font-size:12px;color:#b9cfe4">Simulação didática: comandos e reparos não alteram o computador real. Testes representam resultados de um cenário controlado.</p></div>`;
function say(t){q('nd-msg').textContent=t;window.STJAccess?.update(t);}
function log(t){out=t;q('nd-console').textContent=t;}
const defaults={ip:'192.168.1.10',mask:'255.255.255.0',gateway:'192.168.1.1',dns:'192.168.1.1'};
function config(){return {...defaults,...(!fixed&&c.fault==='ip'?{ip:'192.168.1.11'}:!fixed&&c.fault==='gateway'?{gateway:'192.168.1.254'}:!fixed&&c.fault==='dns'?{dns:'192.168.1.99'}:!fixed&&c.fault==='dhcp'?{ip:'169.254.17.8',mask:'255.255.0.0',gateway:'',dns:''}:{})};}
function reachable(){return fixed||!['link','cable','ip','power','dhcp'].includes(c.fault);}
function cmd(raw){const v=raw.trim().toLowerCase(),p=config();let t='C:\\Users\\Aluno> '+raw+'\n';if(v==='cls'){log('');return;}if(v==='ipconfig'||v==='ipconfig /all'){t+=`PC-01 · Ethernet\nIPv4: ${p.ip}\nMáscara: ${p.mask}\nGateway: ${p.gateway||'—'}\nDNS: ${p.dns||'—'}\nDHCP: ${c.fault==='dhcp'?'Sim':'Não'}\n`+(!fixed&&c.fault==='ip'?'PC-02: 192.168.1.11 — endereço duplicado.':!fixed&&c.fault==='dhcp'?'Sem concessão DHCP.':'');if(['ip','gateway','dns','dhcp'].includes(c.fault))inspected=true;}else if(v.startsWith('ping ')){const dst=v.slice(5),ok=reachable()&&((dst==='192.168.1.11')||(dst==='192.168.1.1'&&(fixed||c.fault!=='wan'))||(dst==='senac.local'&&(fixed||!['dns','gateway','wan'].includes(c.fault))));t+=ok?'Resposta de '+dst+': bytes=32 tempo<1ms\n4 enviados, 4 recebidos, 0 perdidos.':'Esgotado o tempo limite ou destino inacessível.\n4 enviados, 0 recebidos.';}else if(v==='nslookup senac.local'){t+=fixed||c.fault!=='dns'?(reachable()?'Nome: senac.local\nEndereço: 192.168.1.20':'Servidor DNS inacessível.'):'Tempo limite de consulta DNS.';if(c.fault==='dns')inspected=true;}else t+='Comando não disponível. Use ipconfig, ping, nslookup senac.local ou cls.';log(t);render();}
function render(){q('nd-progress').innerHTML=`Diagnóstico ${inspected?'✓':'○'} · Reparo ${fixed?'✓':'○'} · Teste ${passed?'✓':'○'} · ${errors} erros ${progressBarHTML((+inspected+ +fixed+ +passed)/3*100)}`;q('nd-status').textContent='PC-01 · '+(reachable()?'Link ativo':'Comunicação indisponível')+' | Switch: '+(!fixed&&c.fault==='power'?'Desligado':'Ligado');q('nd-test').disabled=!fixed||passed;q('nd-done').disabled=!passed;const r=q('nd-repair');if(fixed){r.innerHTML='<p style="color:#8ee7ad">✓ Reparo aplicado. Execute a verificação.</p>';return;}if(!inspected){r.textContent='Use a ferramenta adequada para identificar a causa.';return;}if(['ip','gateway','dns'].includes(c.fault)){const field=c.fault; r.innerHTML=`<h3>Configuração Ethernet</h3><label>${field==='ip'?'Endereço IPv4':field==='dns'?'DNS preferencial':'Gateway padrão'} <input id="nd-value" value="${config()[field]}" inputmode="decimal"></label> <button id="nd-save">Aplicar</button>`;q('nd-save').onclick=()=>{if(q('nd-value').value.trim()!==defaults[field])return wrong('Valor fora do plano de endereçamento do chamado.');repair();};}else{r.innerHTML=`<h3>Escolha a intervenção</h3><div style="display:grid;gap:8px">${(index%2?[c.bad,c.fix]:[c.fix,c.bad]).map(x=>`<button data-fix="${x===c.fix?1:0}">${x}</button>`).join('')}</div>`;r.querySelectorAll('button').forEach(b=>b.onclick=()=>b.dataset.fix==='1'?repair():wrong('Intervenção não resolve a falha identificada.'));}}
function wrong(t){errors++;sfxError();render();say(t);}function repair(){fixed=true;audio.play('plug');render();say('Reparo realizado. Execute o teste de conectividade.');}
q('nd-inspect').onclick=()=>{const t=!fixed&&c.fault==='link'?'Conector Ethernet do PC-01 fora da porta.':!fixed&&c.fault==='power'?'LED de alimentação apagado: switch desligado.':!fixed&&c.fault==='wan'?'Cabo do switch na porta WAN; deve entrar em LAN 1.':'Cabos e alimentação sem falha visível.';log(t);if(['link','power','wan'].includes(c.fault))inspected=true;render();say(t);};q('nd-tester').onclick=()=>{const t=!fixed&&c.fault==='cable'?'MAIN: 1 2 3 4 5 6 7 8\nREMOTE: 1 2 3 — 5 6 7 8\nPino 4 aberto.':'MAIN: 1 2 3 4 5 6 7 8\nREMOTE: 1 2 3 4 5 6 7 8\nContinuidade aprovada.';log(t);if(c.fault==='cable')inspected=true;render();say(t);};q('nd-config').onclick=()=>cmd('ipconfig /all');q('nd-hint').onclick=()=>say(c.hint);q('nd-form').onsubmit=e=>{e.preventDefault();cmd(q('nd-command').value);q('nd-command').value='';};d.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>cmd(b.dataset.cmd));q('nd-test').onclick=()=>{if(!fixed)return;passed=true;sfxSuccess();log('Verificação: gateway alcançável, PC-02 alcançável, DNS resolve senac.local.\nTeste aprovado.');render();say('Chamado resolvido. Rede operacional no cenário simulado.');};
function finish(){disposed=true;cancelAnimationFrame(raf);scene?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});renderer?.dispose();closeDialog(d);openNetDiagnosis();}q('nd-exit').onclick=finish;q('nd-done').onclick=()=>{if(!passed)return;const seconds=Math.round((performance.now()-started)/1000),score=Math.max(0,100-errors*10);results[index]={seconds,score,errors};saveProgress();finish();};
try{const host=q('nd-view');renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));host.append(renderer.domElement);renderer.domElement.style.cssText='width:100%;height:100%;display:block';scene=new T.Scene();scene.background=new T.Color(0x203447);cam=new T.PerspectiveCamera(40,1,.1,60);scene.add(new T.HemisphereLight(0xffffff,0x627487,2));const light=new T.DirectionalLight(0xffffff,2);light.position.set(-4,8,5);scene.add(light);const B=(w,h,z,x,y,zz,color)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,z),new T.MeshStandardMaterial({color}));m.position.set(x,y,zz);scene.add(m);return m;};B(11,.3,7,0,-.2,0,0xa77d56);B(4,.45,1.1,0,.25,-2,0x263643);B(3,.35,.8,0,.7,-2,0x35495c);const leds=[];for(let i=0;i<5;i++){B(.35,.18,.06,-1.2+i*.6,.25,-1.43,0x0b141b);leds.push(B(.12,.07,.06,-1.2+i*.6,.43,-1.43,0x53d28c));}const cables=[];for(let i=0;i<4;i++){const x=-3.9+i*2.6;B(1.4,.85,.13,x,1,1.2,0x202b35);B(1.24,.68,.04,x,1,1.28,0x276fa8);B(.15,.48,.18,x,.42,1.2,0x303c45);B(.65,.07,.4,x,.12,1.2,0x303c45);B(1,.06,.3,x,.1,1.8,0x25323e);B(.45,.8,.7,x+.9,.43,1.2,0x29343d);const path=new T.CatmullRomCurve3([new T.Vector3(x+.9,.25,.82),new T.Vector3(x+.9,.12,.1),new T.Vector3(-1.2+i*.6,.12,-.9),new T.Vector3(-1.2+i*.6,.25,-1.43)]);const m=new T.Mesh(new T.TubeGeometry(path,24,.045,8,false),new T.MeshStandardMaterial({color:[0x45a5ff,0x28c7a0,0xffc54a,0xd78bf3][i]}));scene.add(m);cables.push(m);}const cv=renderer.domElement;cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);};cv.onpointermove=e=>{if(!drag)return;az-=(e.clientX-drag.x)*.009;el=T.MathUtils.clamp(el+(e.clientY-drag.y)*.006,.25,1.4);drag={x:e.clientX,y:e.clientY};};cv.onpointerup=cv.onpointercancel=()=>drag=null;function draw(){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();cam.position.set(Math.sin(az)*13*Math.cos(el),13*Math.sin(el),Math.cos(az)*13*Math.cos(el));cam.lookAt(0,.3,0);leds.forEach((m,i)=>m.material.color.setHex(!fixed&&(c.fault==='power'||(i===0&&['link','cable'].includes(c.fault)))?0x46515a:0x53d28c));cables[0].visible=fixed||c.fault!=='link';renderer.render(scene,cam);}raf=requestAnimationFrame(draw);}draw();}catch(e){q('nd-view').textContent='Visualização 3D indisponível; utilize as ferramentas de diagnóstico.';}
render();say('Cliente: '+c.sym);}

function startIPLab(){if(!allowed(10))return openNetMenu();
 
 const d=createDialog('DIA 4.4','');d.id='ip-lab';d.style.cssText='position:absolute;inset:0;z-index:20;overflow:auto;touch-action:pan-y;background:#0b2035;color:white;padding:52px 16px 20px;box-sizing:border-box';
 const pcs=Array.from({length:4},(_,i)=>({mode:'manual',ip:'',mask:'',gateway:'',dns:'',configured:false,host:'PC-0'+(i+1)}));
 const expected=i=>({ip:'192.168.1.'+(10+i),mask:'255.255.255.0',gateway:'192.168.1.1',dns:'192.168.1.1'});
 let current=0, errors=0, tested=new Set(),disposed=false,packetTimer=0;
 const validIP=s=>/^\d{1,3}(\.\d{1,3}){3}$/.test(s)&&s.split('.').every(n=>+n<=255&&String(+n)===n);
 const ipNum=s=>s.split('.').reduce((a,n)=>(a*256+Number(n))>>>0,0);
 const maskOK=s=>{if(!validIP(s))return false;const n=ipNum(s),inv=(~n)>>>0;return n!==0&&n!==4294967295&&(inv&(inv+1))===0;};
 const ready=i=>{const p=pcs[i];return p.configured&&p.mask==='255.255.255.0'&&p.gateway==='192.168.1.1'&&p.dns==='192.168.1.1'&&p.ip.startsWith('192.168.1.')&&+p.ip.split('.')[3]>=2&&+p.ip.split('.')[3]<=254&&!pcs.some((v,j)=>j!==i&&v.configured&&v.ip===p.ip);};
 const allReady=()=>pcs.every((_,i)=>ready(i));
 const canFinish=()=>allReady()&&pcs.every((_,i)=>tested.has(i));
 d.innerHTML=`<style>#ip-lab *{box-sizing:border-box}#ip-lab button{font:600 13px Arial;border:1px solid #577b97;background:#193b56;color:#fff;padding:10px 13px;border-radius:8px;cursor:pointer}#ip-lab button:hover:not(:disabled){border-color:#ffa841}#ip-lab button:disabled{opacity:.45;cursor:default}#ip-lab .primary{background:#f7941d;color:#102849;border-color:#ffc16b}#ip-lab .iplayout{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px}#ip-lab .ipcard{min-width:0;background:#132e46;border:1px solid #426784;border-radius:14px;padding:14px}#ip-lab input,#ip-lab select{font:14px Arial;min-width:0;width:100%;padding:9px;border:1px solid #8c9eae;border-radius:5px}#ip-lab .pcpick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}#ip-lab .pcpick button{padding:9px 4px}#ip-lab .pcpick button.active{border:2px solid #ffac45;background:#214761}#ip-lab .win{background:linear-gradient(135deg,#163d89,#2670be 55%,#83b7f4);border-radius:12px;overflow:hidden;min-height:420px;padding:12px}#ip-lab .window{background:#f2f5fa;color:#203044;border:1px solid #9caebf;border-radius:9px;padding:14px;box-shadow:0 8px 22px #0004}#ip-lab .window button{background:#1465b8;color:white;border-color:#1465b8}#ip-lab .fields{display:grid;grid-template-columns:1fr 1fr;gap:9px}#ip-lab .fields label{display:grid;gap:5px;font-size:13px}#ip-lab pre{white-space:pre-wrap;overflow-wrap:anywhere;min-height:125px;max-height:210px;overflow:auto;margin:0;font:12px/1.5 Consolas,monospace}#ip-lab .cmd{display:flex;gap:6px;margin-top:8px}#ip-lab .cmd input{background:#101923;color:#c5efdb;border-color:#49616c;font-family:Consolas,monospace}#ip-lab .cmd input:focus{outline:2px solid #f7941d}@media(max-width:850px){#ip-lab .iplayout{grid-template-columns:minmax(0,1fr)}}@media(max-width:420px){#ip-lab .fields{grid-template-columns:1fr}}</style>
 <div style="max-width:1440px;margin:auto"><header style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><div><small style="color:#a5c2db;letter-spacing:2px">SENAC TECH JOURNEY · LABORATÓRIO VIRTUAL</small><h2 style="margin:6px 0"><span style="color:#ffb04f">DIA 4.4</span> · CONFIGURAÇÃO IP</h2><p style="margin:5px 0;color:#bcd0e3">Configure os quatro computadores e valide a comunicação da rede LAN.</p></div><button id="ip-exit">Sair da atividade</button></header><div class="ipcard" style="margin:12px 0" id="ip-progress"></div><div class="iplayout"><section class="ipcard"><div id="ip-topology"></div><div class="pcpick" id="ip-pcs"></div><p style="font-size:13px;color:#c4d9ea">Selecione um computador para abrir sua área de trabalho.</p><div class="win"><div style="display:flex;justify-content:space-between;margin-bottom:12px"><b>▦ Windows 11 · Simulação</b><span id="ip-host"></span></div><div class="window"><b>Configurações › Rede e Internet › Ethernet</b><p style="font-size:13px">Atribuição de IP</p><form id="ip-form"><select id="ip-mode" aria-label="Modo de configuração"><option value="manual">Manual (IPv4)</option><option value="dhcp">Automático (DHCP)</option></select><div class="fields" style="margin:12px 0" id="ip-fields"><label>Endereço IPv4<input id="ip-ip" inputmode="decimal" placeholder="192.168.1.10"></label><label>Máscara de sub-rede<input id="ip-mask" placeholder="255.255.255.0" inputmode="decimal"></label><label>Gateway padrão<input id="ip-gateway" inputmode="decimal" placeholder="192.168.1.1"></label><label>DNS preferencial<input id="ip-dns" inputmode="decimal" placeholder="192.168.1.1"></label></div><button type="submit">Salvar configuração</button> <button type="button" id="ip-revert">Limpar campos</button></form><p id="ip-status" style="font-size:13px" aria-live="polite"></p></div><div style="margin-top:12px;background:#0b2046b8;border-radius:8px;padding:9px;text-align:center">▦　⌕　 Configurações　 ▣ Terminal　　◉ Ethernet</div></div></section><section class="ipcard"><small style="color:#ffb04f;letter-spacing:1px">ORIENTAÇÃO TÉCNICA</small><h3 style="margin:8px 0">Plano de endereçamento</h3><p style="font-size:13px;line-height:1.5">Configure os PCs manualmente ou utilize DHCP (roteador simulado). Use a rede 192.168.1.0/24 e o roteador 192.168.1.1 como gateway e DNS.</p><div id="ip-plan"></div><p><button id="ip-listen">Ouvir orientação</button></p><div style="background:#09121c;border:1px solid #46617b;border-radius:9px;padding:12px"><b style="color:#d1dfed;font-size:13px">▣ Prompt de Comando</b><pre id="ip-console" aria-live="polite"></pre><form id="ip-command" class="cmd"><input id="ip-cmd" aria-label="Comando" placeholder="ping 192.168.1.1" autocomplete="off" maxlength="100"><button>Executar</button></form><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:9px"><button data-cmd="ipconfig">ipconfig</button><button data-cmd="ipconfig /all">ipconfig /all</button><button data-cmd="ping 192.168.1.1">Ping gateway</button><button id="ip-peer">Ping outro PC</button></div></div><p id="ip-message" role="status" aria-live="polite" style="padding:10px;background:#10283e;border-left:3px solid #f7941d;border-radius:5px"></p><button class="primary" id="ip-done" disabled>Concluir atividade</button></section></div><p style="font-size:12px;color:#adc4d8">Ambiente didático: endereços, DHCP, DNS e pacotes ICMP são simulados localmente; nenhum comando é executado no sistema real.</p></div>`;
 const q=id=>d.querySelector('#'+id);const fields=['ip','mask','gateway','dns'];
 function say(t){q('ip-message').textContent=t;window.STJAccess?.update(t);}
 function refresh(){q('ip-progress').innerHTML=`<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px"><b>Configuração e teste</b><span>${pcs.filter((_,i)=>ready(i)).length}/4 PCs configurados · ${tested.size}/4 PCs testados · ${errors} erros</span></div>${progressBarHTML((pcs.filter((_,i)=>ready(i)).length+tested.size)*12.5,'#53d28c')}`;q('ip-pcs').innerHTML=pcs.map((p,i)=>`<button class="${i===current?'active':''}" data-ip-pc="${i}">▣ ${p.host}<br><small style="color:${ready(i)?'#8ee7ad':'#c1d2e0'}">${ready(i)?'Configurado':'Pendente'}</small></button>`).join('');q('ip-pcs').querySelectorAll('button').forEach(b=>b.onclick=()=>selectPC(+b.dataset.ipPc));q('ip-plan').innerHTML=pcs.map((p,i)=>`<div style="display:flex;justify-content:space-between;gap:8px;background:#0d2338;border-radius:5px;padding:7px;margin:4px 0;font-size:12px"><b>${p.host}</b><span>${expected(i).ip}</span><span style="color:${ready(i)?'#8ee7ad':'#a8bfd2'}">${ready(i)?'✓ '+p.ip:'Pendente'}</span></div>`).join('');q('ip-done').disabled=!canFinish();topology();}
 function topology(dest=-2){q('ip-topology').innerHTML=`<svg viewBox="0 0 480 190" style="width:100%;max-height:220px" role="img" aria-label="Topologia lógica da rede com quatro PCs e roteador"><rect x="185" y="8" width="110" height="32" rx="7" fill="#35556c"/><text x="240" y="22" fill="white" font-size="11" text-anchor="middle">ROTEADOR</text><text x="240" y="34" fill="#b7e2ff" font-size="10" text-anchor="middle">192.168.1.1</text><path d="M240 40V58" stroke="#e6bc70" stroke-width="3"/><rect x="155" y="58" width="170" height="30" rx="5" fill="#30495d"/><text x="240" y="77" fill="white" font-size="12" text-anchor="middle">SWITCH · PATCH PANEL</text>${pcs.map((p,i)=>{const x=60+i*120;return `<path d="M240 88V106H${x}V132" stroke="${ready(i)?'#53d28c':'#698295'}" stroke-width="3" fill="none"/><rect x="${x-35}" y="132" width="70" height="34" rx="4" fill="${i===current?'#2875b1':'#20394e'}" stroke="${i===current?'#ffb04f':'#7194af'}"/><text x="${x}" y="152" fill="white" font-size="12" text-anchor="middle">${p.host}</text><text x="${x}" y="180" fill="#c5dbea" font-size="10" text-anchor="middle">${p.configured?p.ip:'Sem IP'}</text>`;}).join('')}${dest!==-2?`<circle r="5" fill="#ffcf73"><animateMotion dur="1s" repeatCount="2" path="M${60+current*120} 132V106H240V${dest===-1?40:88}${dest>=0?'V106H'+(60+dest*120)+'V132':''}"/></circle>`:''}</svg>`;}
 function selectPC(i){current=i;const p=pcs[i];q('ip-host').textContent=p.host;q('ip-mode').value=p.mode;fields.forEach(k=>q('ip-'+k).value=p[k]);mode();q('ip-status').textContent=p.configured?'Configuração salva.':'Aguardando configuração.';q('ip-console').textContent='Microsoft Windows [Ambiente simulado]\nC:\\Users\\Aluno>';refresh();}
 function mode(){const dhcp=q('ip-mode').value==='dhcp';fields.forEach(k=>q('ip-'+k).disabled=dhcp);}
 q('ip-mode').onchange=mode;
 q('ip-revert').onclick=()=>{q('ip-mode').value='manual';fields.forEach(k=>q('ip-'+k).value='');mode();};
 q('ip-form').onsubmit=e=>{e.preventDefault();const mode=q('ip-mode').value;let cfg=Object.fromEntries(fields.map(k=>[k,q('ip-'+k).value.trim()]));if(mode==='dhcp'){const free=Array.from({length:100},(_,n)=>'192.168.1.'+(100+n)).find(ip=>!pcs.some((p,i)=>i!==current&&p.configured&&p.ip===ip));cfg={...expected(current),ip:free};}if(!fields.every(k=>validIP(cfg[k]))||!maskOK(cfg.mask)){errors++;q('ip-status').textContent='Endereço IPv4 ou máscara inválidos.';sfxError();refresh();say('Revise os campos. Use endereços IPv4 e uma máscara válida.');return;}Object.assign(pcs[current],cfg,{mode,configured:true});tested.clear();fields.forEach(k=>q('ip-'+k).value=cfg[k]);const conflict=pcs.some((p,i)=>i!==current&&p.configured&&p.ip===cfg.ip);q('ip-status').textContent=conflict?'Conflito de IP detectado.':ready(current)?'Configuração correta.':'Configuração salva. Revise o plano de endereçamento.';if(!ready(current)){errors++;sfxError();}else sfxSuccess();refresh();say(q('ip-status').textContent);};
 function execute(raw){const cmd=raw.trim().toLowerCase(),p=pcs[current];let result='';if(cmd==='ipconfig'||cmd==='ipconfig /all'){result='Adaptador Ethernet:\n  IPv4 . . . . . . : '+(p.ip||'Não atribuído')+'\n  Máscara . . . . . : '+(p.mask||'—')+'\n  Gateway . . . . . : '+(p.gateway||'—');if(cmd.endsWith('/all'))result+='\n  DHCP habilitado : '+(p.mode==='dhcp'?'Sim':'Não')+'\n  DNS . . . . . . : '+(p.dns||'—');}else if(cmd.startsWith('ping ')){const dest=cmd.slice(5).trim(),j=pcs.findIndex(v=>v.configured&&v.ip===dest);const gateway=dest==='192.168.1.1';const ok=ready(current)&&(gateway||(j>=0&&ready(j)));result='Disparando '+dest+' com 32 bytes de dados:\n'+Array.from({length:4},()=>ok?'Resposta de '+dest+': bytes=32 tempo<1ms TTL=64':'Esgotado o tempo limite do pedido.').join('\n')+'\nPacotes: Enviados = 4, Recebidos = '+(ok?4:0)+', Perdidos = '+(ok?0:4);if(ok){if(gateway)tested.add(current);sfxSuccess();refresh();clearTimeout(packetTimer);topology(gateway?-1:j);packetTimer=setTimeout(()=>{if(!disposed)topology();},2200);say('Comunicação aprovada com '+dest+'.');}else{errors++;sfxError();refresh();say('Falha de comunicação. Verifique IP, máscara e possíveis conflitos.');}}else if(cmd==='cls'){q('ip-console').textContent='C:\\Users\\Aluno>';return;}else result='Comando não reconhecido neste simulador. Use ipconfig, ipconfig /all, ping ou cls.';q('ip-console').textContent='C:\\Users\\Aluno>'+raw+'\n\n'+result+'\n\nC:\\Users\\Aluno>';}
 q('ip-command').onsubmit=e=>{e.preventDefault();execute(q('ip-cmd').value);q('ip-cmd').value='';};d.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>execute(b.dataset.cmd));q('ip-peer').onclick=()=>{const peer=pcs.find((p,i)=>i!==current&&p.configured);if(peer)execute('ping '+peer.ip);else say('Configure outro computador primeiro.');};
 function finish(){disposed=true;clearTimeout(packetTimer);closeDialog(d);openNetMenu();}q('ip-exit').onclick=finish;q('ip-done').onclick=()=>{if(!canFinish())return;state.ipDone=true;saveProgress();sfxSuccess();finish();};q('ip-listen').onclick=()=>audio.say('ip-lab-intro',true);selectPC(0);say('Configure os quatro computadores e execute um ping ao gateway em cada um.');audio.say('ip-lab-intro',true);
}

function startNetworkAssembly(){if(!allowed(9))return openNetMenu();
 
 const d=createDialog('4.3','');d.id='na-dashboard';d.style.cssText='position:absolute;inset:0;z-index:20;background:#102849;color:white;overflow:auto;touch-action:pan-y;padding:52px 14px 16px;box-sizing:border-box';
 d.innerHTML=`<style>
 #na-dashboard{background:radial-gradient(ellipse at 20% 0%,#194364,#091b30 65%)!important;overflow-x:hidden!important} #na-dashboard *{box-sizing:border-box} #na-dashboard button{font:600 13px Arial;border:1px solid #52718b;border-radius:8px;padding:10px 13px;background:#18354e;color:#f0f5fa;cursor:pointer;white-space:normal} #na-dashboard button:hover:not(:disabled){border-color:#ffae48;background:#244863} #na-dashboard button:focus-visible{outline:3px solid #ffbe69} #na-dashboard button:disabled{opacity:.45;cursor:default} #na-dashboard #na-test,#na-dashboard #na-done:not(:disabled){background:#f7941d;color:#102849;border-color:#ffc16b} #na-dashboard .na-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:14px;margin-top:14px} #na-dashboard .na-panel{min-width:0;background:linear-gradient(145deg,#17364e,#0b2035);border:1px solid #426987;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px #0004} #na-dashboard #na-view{height:clamp(300px,65vh,650px);position:relative;touch-action:none;overflow:hidden} #na-dashboard .na-controls{padding:15px;display:flex;flex-direction:column;gap:10px} #na-dashboard .na-controls p{margin:0;line-height:1.4} #na-dashboard .na-port-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px} #na-dashboard .na-port-grid button{font-size:12px;padding:7px 5px;min-width:0;overflow-wrap:anywhere} #na-dashboard .na-map{display:grid;gap:4px;margin-top:8px} #na-dashboard .na-link{display:grid;grid-template-columns:20px minmax(0,1fr) 17px minmax(0,1fr);align-items:center;gap:5px;background:#1b344a;border-radius:6px;padding:6px;font-size:11px;line-height:1.25;overflow-wrap:anywhere} #na-dashboard .na-link.current{border:1px solid #ffb04f} #na-dashboard #na-msg{background:#102b40;border-left:3px solid #f7941d;padding:10px;border-radius:6px;min-height:38px;font-size:13px} @media(max-width:850px){#na-dashboard .na-grid{grid-template-columns:minmax(0,1fr)}#na-dashboard #na-view{height:360px}}
 </style><div style="max-width:1550px;margin:auto"><header style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><small style="color:#96b6cf;letter-spacing:2px">SENAC TECH JOURNEY / LABORATÓRIO VIRTUAL</small><h2 style="margin:6px 0;font-size:clamp(18px,2.4vw,28px)"><span style="color:#ffad46">DIA 4.3</span> · MONTAGEM DA REDE LAN</h2><small style="color:#c6d8e8">Montagem física de uma rede local em topologia estrela</small></div><button id="na-exit">Sair da atividade</button></header><div id="na-progress" style="margin-top:12px;background:#142e46;border:1px solid #426987;padding:12px;border-radius:12px"></div><div class="na-grid"><section class="na-panel"><div id="na-view"></div><div style="padding:10px;display:flex;gap:8px;flex-wrap:wrap"><button id="na-wide">▣ Visão geral</button><button id="na-zoom">⊕ Zoom na porta</button><button id="na-left" aria-label="Girar para esquerda">↶</button><button id="na-right" aria-label="Girar para direita">↷</button><button id="na-reset">Restaurar câmera</button><small style="flex-basis:100%;color:#b8cde0">Arraste o fundo para girar em 360°. Use a roda do mouse para aproximar. Clique ou arraste entre portas para conectar.</small><span style="margin-left:auto;color:#a7c5db;font-size:12px;align-self:center">BANCADA 3D · 360°</span></div></section><section class="na-panel na-controls"><small style="color:#ffb04f;letter-spacing:1px">ORIENTAÇÃO TÉCNICA</small><h3 id="na-title" style="margin:0;font-size:20px"></h3><p id="na-instruction"></p><div id="na-ports"></div><details open><summary style="cursor:pointer;font-weight:bold;color:#c7dff2">Mapa de conexões</summary><div id="na-map" class="na-map"></div></details><p id="na-msg" role="status" aria-live="polite"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="na-test" disabled>▶ Testar conectividade</button><button id="na-done" disabled>Concluir atividade</button></div></section></div><p style="font-size:12px;color:#b8cde0">Topologia estrela · patch panel de passagem RJ45 · teste lógico simulado · configuração IP na atividade 4.4.</p></div>`;
 const q=id=>d.querySelector('#'+id),host=q('na-view'),ports={},meshes=[],labels=[],links=[],tasks=[];let step=0,errors=0,selected=false,tested=false,disposed=false,raf=0,r,sc,cam,focus=null,drag=null,moving=null;let azimuth=0,elevation=.68,zoom=1;
 const palette=[0x45a5ff,0x28c7a0,0xffc54a,0xd78bf3,0xf78445,0x60bcff,0x64d999,0xf4a8c5,0xe5e8ef],pos=(x,y,z)=>new T.Vector3(x,y,z);
 function port(id,name,x,y,z){ports[id]={name,p:pos(x,y,z),used:false};}
 for(let i=0;i<4;i++){port('pc'+i,'PC-'+(i+1)+' · Ethernet',-5.1+i*3.4+.91,.48,2.04);port('rear'+i,'Patch panel · traseira '+(i+1),-2.25+i*.65,1.95,-1.65);port('pp'+i,'Patch panel · frontal '+(i+1),-2.25+i*.65,1.7,-2.7);port('sw'+i,'Switch · porta '+(i+1),-2.25+i*.65,1.05,-2.7);tasks.push(['pc'+i,'rear'+i]);}
 for(let i=0;i<4;i++)tasks.push(['pp'+i,'sw'+i]);port('sw4','Switch · porta 5',.35,1.05,-2.7);port('lan','Roteador · LAN 1',2.35,2.35,-2.7);port('wan','Roteador · WAN',3.05,2.35,-2.7);for(let i=2;i<=4;i++)port('lan'+i,'Roteador · LAN '+i,2.35-(i-1)*.48,2.35,-2.7);tasks.push(['sw4','lan']);
 function say(t){q('na-msg').textContent=t;window.STJAccess?.update(t);}
 function instruction(){if(step===9)return 'Todos os cabos foram conectados. Execute o teste de conectividade.';const [a,b]=tasks[step];return 'Conecte '+ports[a].name+' a '+ports[b].name+'.';}
 function render(){q('na-map').innerHTML=tasks.map(([a,b],i)=>`<div class="na-link ${i===step?'current':''}"><span style="color:${i<step?'#65e49c':'#ffb04f'}">${i<step?'✓':i+1}</span><span>${ports[a].name}</span><span style="color:#ffad46">→</span><span>${ports[b].name}</span></div>`).join('');q('na-progress').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:9px"><b>Progresso da atividade</b><span style="color:#8ce7b0">${step}/9 cabos conectados</span><span style="color:#ffbf70">${errors} erros</span></div>${progressBarHTML(Math.round(step/9*100),'#53d28c')}`;q('na-title').textContent=step===9?'Verificação da rede':'Cabo '+(step+1)+' de 9';q('na-instruction').textContent=instruction();q('na-test').disabled=step!==9||tested;q('na-done').disabled=!tested;const p=q('na-ports');p.innerHTML=step===9?'<p>PC-01 a PC-04 → Patch panel → Switch → Roteador LAN</p>':`<p>Selecione a origem e depois clique ou arraste até a porta de destino.</p><div class="na-port-grid">${Object.entries(ports).map(([id,v])=>`<button data-port="${id}" ${v.used?'disabled':''} style="padding:8px;white-space:normal;${id===tasks[step][selected?1:0]?'outline:2px solid #f7b84b':''}">${v.name}${v.used?' ✓':''}</button>`).join('')}</div>`;p.querySelectorAll('[data-port]').forEach(b=>b.onclick=()=>inspectPort(b.dataset.port));for(const [id,v] of Object.entries(ports)){if(!v.mesh)continue;const active=step<9&&tasks[step][selected?1:0]===id;v.mesh.material.color.setHex(active?0xf7b84b:0x1e2934);v.led.material.color.setHex(v.used?0x57e58b:0x48525a);v.led.material.emissive.setHex(v.used?0x13552e:0);}}
 let detail=null;
 function closeDetail(){detail?.remove();detail=null;}
 function inspectPort(id){if(disposed||moving||step>=9||ports[id].used)return;closeDetail();const expected=tasks[step][selected?1:0];const group=id.startsWith('pc')?'pc':id.startsWith('rear')?'rear':id.startsWith('pp')?'pp':id.startsWith('sw')?'sw':'router';
 const ids=group==='pc'?[id]:Object.keys(ports).filter(k=>group==='router'?k==='wan'||k.startsWith('lan'):k.startsWith(group));
 const title=group==='pc'?'PC-'+(Number(id.slice(2))+1)+' · Painel traseiro':group==='sw'?'Switch · Painel de portas':group==='router'?'Roteador · Painel traseiro':group==='rear'?'Patch panel · Traseira':'Patch panel · Frente';
 detail=document.createElement('div');detail.style.cssText='position:absolute;inset:0;z-index:12;background:#071828f5;padding:16px;display:flex;flex-direction:column;gap:12px;overflow:auto;touch-action:pan-y';host.append(detail);
 const socket=(k,label)=>`<button data-socket="${k}" title="${label}" style="min-width:0;padding:8px 3px;background:#283643;border:2px solid ${k===expected?'#ffc04f':'#71828d'};border-radius:6px;${ports[k]?.used?'opacity:.48':''}"><span style="display:block;background:#070d13;border:3px solid #a2adb5;border-radius:3px;height:clamp(24px,5vh,44px);position:relative;margin:2px 0 6px"><span style="position:absolute;left:12%;right:12%;top:4px;height:8px;background:repeating-linear-gradient(90deg,#d5ae53 0 5%,#141b20 5% 12.5%)"></span><span style="position:absolute;left:34%;right:34%;bottom:0;height:6px;background:#a2adb5"></span></span><span style="font-size:11px">${label}</span></button>`;
 const dummy=(label,shape)=>`<button data-socket="invalid" style="background:#384754;padding:8px 5px"><span style="display:block;margin:3px auto 7px;background:#101820;border:3px solid #8997a1;width:42px;height:22px;border-radius:${shape==='round'?'50%':'3px'}"></span>${label}</button>`;
 const panel=group==='pc'?`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:360px;margin:auto;background:linear-gradient(130deg,#8996a0,#48545e);border:4px solid #222c35;padding:12px;border-radius:9px">${dummy('Alimentação','rect')}${dummy('USB','rect')}${dummy('HDMI','rect')}${dummy('USB','rect')}${socket(id,'RJ45 / Ethernet')}${dummy('Áudio','round')}</div>`:`<div style="background:linear-gradient(170deg,#475665,#202b34);padding:14px 10px;border:3px solid #83919c;border-radius:8px;display:grid;grid-template-columns:repeat(${ids.length},minmax(0,1fr));gap:6px">${ids.map(k=>socket(k,k==='wan'?'WAN':k.startsWith('lan')?'LAN '+(k.slice(3)||'1'):String(Number(k.replace(/\D/g,''))+1))).join('')}</div>`;
 detail.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="color:#ffb04f">${title}</b><button data-close>Voltar à bancada</button></div><p style="margin:0;color:#c8dfef">${selected?'Escolha a porta de destino.':'Escolha a porta de origem.'} Clique na entrada destacada em amarelo.</p><div style="margin:auto 0">${panel}</div><p role="status" style="margin:0;color:#ffba6a" data-feedback></p>`;
 detail.querySelector('[data-close]').onclick=closeDetail;detail.querySelectorAll('[data-socket]').forEach(btn=>btn.onclick=()=>{const k=btn.dataset.socket;if(k!==expected){errors++;sfxError();render();const msg='Porta incorreta. Confira a indicação da atividade.';detail.querySelector('[data-feedback]').textContent=msg;say(msg);return;}closeDetail();choose(k);});
 window.STJAccess?.update(title+'. '+(selected?'Escolha a porta de destino.':'Escolha a porta de origem.'));
 }
 function choose(id){if(disposed||step>=9||moving||!ports[id]||ports[id].used)return;const [a,b]=tasks[step];if(!selected){if(id!==a){errors++;sfxError();render();say('Escolha primeiro a origem indicada.');return;}selected=true;render();focus=ports[b].p.clone();say('Origem selecionada. Encaixe o cabo na porta de destino.');inspectPort(b);return;}if(id!==b){errors++;sfxError();render();say('Porta incorreta. Confira o número e o equipamento.');return;}moving={a,b,n:step,start:performance.now()};if(!sc)complete();}
 // Rotas independentes: cada PC sai pela traseira e segue para o rack,
 // sem passar pelas bancadas dos PCs vizinhos. Patch cords ficam no rack.
 function cable(a,b,n,progress=1){
   const p=ports[a].p.clone(),e=ports[b].p.clone();let points;
   if(a.startsWith('pc')){
     points=[p,pos(p.x,p.y,p.z-.30),pos(p.x,.16,1.48),pos(p.x,.16,1.05),pos(e.x,.16,-.58),pos(e.x,.16,-.96),pos(e.x,e.y-.30,e.z+.43),pos(e.x,e.y,e.z+.27),e];
   }else if(a.startsWith('pp')){
     points=[p,pos(p.x,p.y,p.z+.24),pos(p.x,p.y-.13,p.z+.38),pos(e.x,e.y+.13,e.z+.38),pos(e.x,e.y,e.z+.24),e];
   }else{
     // Uplink separado, à direita dos quatro patch cords.
     points=[p,pos(p.x,p.y,p.z+.25),pos(p.x+.22,p.y-.18,p.z+.40),pos(e.x-.25,p.y-.18,e.z+.40),pos(e.x,e.y-.25,e.z+.40),pos(e.x,e.y,e.z+.24),e];
   }
   const curve=new T.CatmullRomCurve3(points,false,'centripetal');
   const visible=progress>=1?curve:new T.CatmullRomCurve3(Array.from({length:40},(_,i)=>curve.getPointAt(Math.max(.001,progress)*i/39)),false,'centripetal');
   return new T.Mesh(new T.TubeGeometry(visible,64,.055,10,false),new T.MeshStandardMaterial({color:palette[n],roughness:.48}));
 }
 function complete(){if(!moving)return;const {a,b,n}=moving;if(sc){if(moving.mesh){sc.remove(moving.mesh);moving.mesh.geometry.dispose();moving.mesh.material.dispose();}sc.add(cable(a,b,n));for(const id of [a,b]){const p=ports[id].p;const plug=new T.Mesh(new T.BoxGeometry(.32,.20,.33),new T.MeshStandardMaterial({color:0xbdd5df,transparent:true,opacity:.75}));plug.position.copy(p).add(pos(0,0,id.startsWith('pc')?-.19:.19));sc.add(plug);}}ports[a].used=ports[b].used=true;links.push([a,b]);moving=null;selected=false;step++;audio.play('plug');focus=null;render();say(instruction());audio.say('network-'+step);}
 function build(){sc=new T.Scene();sc.background=new T.Color(0x172b3b);sc.add(new T.HemisphereLight(0xffffff,0x8a929c,2.4));const l=new T.DirectionalLight(0xffffff,2);l.position.set(-3,9,6);sc.add(l);const b=(w,h,z,x,y,zz,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,z),new T.MeshStandardMaterial({color:c,roughness:.42,metalness:.22}));m.position.set(x,y,zz);sc.add(m);return m;};b(14,.34,10,0,-.23,0,0x98663e);b(14,.045,10,0,-.04,0,0xb4865b);for(let j=0;j<46;j++){const z=-4.85+j*.21;b(13.85,.006,.018,0,-.012,z,j%3===0?0xa3764e:0xc09265);}for(const x of [-3.15,3.9])for(const z of [-4,-2.85])b(.12,3.15,.12,x,1.45,z,0x303941);b(7.2,.12,1.4,.35,3,-3.4,0x303941);for(const [y,c] of [[1.05,0x344b60],[1.7,0x252e37],[2.35,0x43566c]])b(6.7,.48,1.15,.35,y,-3.35,c);b(3,.35,.45,-1.25,1.95,-1.94,0x303941);for(const x of [-3.15,3.9]){b(.22,3.05,.09,x,1.48,-2.77,0x56636d);for(let j=0;j<15;j++)b(.075,.07,.028,x,.2+j*.19,-2.71,0x141e26);}for(const yy of [1.05,1.7,2.35]){b(6.9,.045,1.25,.35,yy-.26,-3.35,0x697782);for(let j=0;j<10;j++)b(.07,.025,.48,1.1+j*.23,yy+.25,-3.42,0x17232d);}for(let j=0;j<5;j++)b(.09,.06,.04,1.1+j*.19,2.35,-2.74,0x61c589);for(let i=0;i<4;i++){const x=-5.1+i*3.4,m=x-.45,g=x+.91;
 b(1.56,.88,.12,m,.91,2.35,0x18232c);b(1.42,.74,.025,m,.92,2.424,0x387bad);b(1.4,.025,.02,m,.53,2.43,0x7994a8);b(.13,.42,.16,m,.31,2.35,0x343c44);b(.68,.07,.43,m,.06,2.35,0x343c44);
 b(.70,1.15,1.02,g,.58,2.58,0x292f35);b(.62,1.05,.035,g,.58,3.105,0x394650);b(.47,.10,.025,g,.91,3.13,0x111a21);b(.12,.12,.035,g,.75,3.13,0x75c996);for(let j=0;j<9;j++)b(.49,.025,.025,g,.16+j*.045,3.13,0x141c23);
 b(.60,1.03,.025,g,.58,2.055,0x697580);b(.25,.18,.035,g-.13,.95,2.034,0x151d25);for(let j=0;j<5;j++)b(.46,.022,.035,g,.12+j*.043,2.032,0x28323b);for(let j=0;j<4;j++)b(.10,.055,.035,g-.17+(j%2)*.16,.68+Math.floor(j/2)*.09,2.031,0x15212c);
 b(1.12,.065,.39,m,.05,3.12,0x27323b);for(let j=0;j<12;j++)for(let k=0;k<4;k++)b(.071,.021,.064,m-.48+j*.087,.095,2.98+k*.085,0x596674);const mouse=b(.22,.10,.36,m+.80,.065,3.12,0x252e36);b(.025,.02,.12,m+.80,.125,3.10,0x85929b);
 }for(const [id,v] of Object.entries(ports)){const p=v.p,sign=id.startsWith('pc')?-1:1;b(.45,.31,.14,p.x,p.y,p.z-.04*sign,0x82909c);v.mesh=b(.32,.21,.18,p.x,p.y,p.z+.02*sign,0x1e2934);v.mesh.userData.port=id;meshes.push(v.mesh);v.led=b(.08,.06,.06,p.x+.25,p.y+.13,p.z+.12*sign,0x48525a);for(let i=0;i<8;i++)b(.023,.035,.035,p.x-.12+i*.034,p.y+.075,p.z+.12*sign,0xcfa953);const el=document.createElement('span');el.style.cssText='position:absolute;pointer-events:none;transform:translate(-50%,-50%);font:600 11px Arial;background:#0c2238ee;color:white;padding:4px 6px;border:1px solid #7593aa;border-radius:6px;white-space:nowrap';el.textContent=id.startsWith('pc')?'PC '+(Number(id.slice(2))+1):id==='lan'?'LAN 1':id==='wan'?'WAN':id.startsWith('rear')?'TR '+(Number(id.slice(4))+1):(id.startsWith('pp')?'PP':'SW')+(Number(id.slice(2))+1);host.append(el);labels.push({el,v});}}
 try{r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.5));host.append(r.domElement);r.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';build();cam=new T.PerspectiveCamera(42,1,.1,100);cam.position.set(0,13,13);const look=pos(0,0,0),ray=new T.Raycaster();function hit(e){const rect=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),cam);return ray.intersectObjects(meshes)[0]?.object.userData.port;}const cv=r.domElement;cv.style.cursor='grab';cv.onpointerdown=e=>{if(drag)return;const id=e.button===0?hit(e):null;drag={id:e.pointerId,port:id,x:e.clientX,y:e.clientY,travel:0};cv.setPointerCapture(e.pointerId);cv.style.cursor=id?'crosshair':'grabbing';};cv.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.travel+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;if(!drag.port){azimuth-=dx*.009;elevation=T.MathUtils.clamp(elevation+dy*.007,.12,1.48);}};cv.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const from=drag.port,to=hit(e),travel=drag.travel;drag=null;cv.style.cursor='grab';if(from&&to&&from!==to&&!selected){inspectPort(from);}else if(from&&to&&travel<9)inspectPort(to);};cv.onpointercancel=cv.onlostpointercapture=()=>{drag=null;cv.style.cursor='grab';};cv.oncontextmenu=e=>e.preventDefault();cv.addEventListener('wheel',e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.5,2.2);},{passive:false});function draw(now){if(disposed)return;const w=host.clientWidth,h=host.clientHeight;if(w&&h){if(r.domElement.width!==Math.round(w*r.getPixelRatio())||r.domElement.height!==Math.round(h*r.getPixelRatio())){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}const target=focus||pos(0,.4,0),radius=(focus?4.6:16*Math.max(1,1/cam.aspect))*zoom,offset=pos(Math.sin(azimuth)*Math.cos(elevation)*radius,Math.sin(elevation)*radius,Math.cos(azimuth)*Math.cos(elevation)*radius);cam.position.lerp(target.clone().add(offset),.09);look.lerp(target,.09);cam.lookAt(look);if(moving){const t=Math.min(1,Math.max(0,(now-moving.start)/700));if(moving.mesh){sc.remove(moving.mesh);moving.mesh.geometry.dispose();moving.mesh.material.dispose();}moving.mesh=cable(moving.a,moving.b,moving.n,t);sc.add(moving.mesh);if(t===1)complete();}r.render(sc,cam);for(const {el,v} of labels){const p=v.p.clone().add(pos(0,.32,0)).project(cam);const active=step<9&&tasks[step].includes(Object.keys(ports).find(k=>ports[k]===v));el.hidden=p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1||(!active&&focus!==null)||(!focus&&v.name.startsWith('Patch panel'));el.style.left=(p.x+1)*w/2+'px';el.style.top=(1-p.y)*h/2+'px';}}raf=requestAnimationFrame(draw);}raf=requestAnimationFrame(draw);}catch(e){host.textContent='3D indisponível. Utilize os botões das portas.';sc=null;}
 q('na-left').onclick=()=>azimuth-=Math.PI/4;q('na-right').onclick=()=>azimuth+=Math.PI/4;q('na-reset').onclick=()=>{azimuth=0;elevation=.68;zoom=1;};q('na-wide').onclick=()=>{focus=null;zoom=1;};q('na-zoom').onclick=()=>{zoom=1;if(step<9)inspectPort(tasks[step][selected?1:0]);};q('na-test').onclick=()=>{if(step!==9)return;tested=tasks.every(([a,b])=>links.some(([x,y])=>a===x&&b===y));render();if(tested){sfxSuccess();q('na-msg').style.borderLeftColor='#53d28c';q('na-msg').style.background='#123b32';say('Teste aprovado: quatro computadores alcançam o roteador na rede local simulada.');audio.say('network-ok');}};function exit(){closeDetail();disposed=true;cancelAnimationFrame(raf);sc?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});r?.dispose();closeDialog(d);openNetMenu();}q('na-exit').onclick=exit;q('na-done').onclick=()=>{if(!tested)return;state.networkDone=true;saveProgress();exit();};render();say(instruction());audio.say('network-0');
}

function startCrimp(){if(!allowed(8))return openNetMenu();
 
 const d=createDialog('DIA 4.2 — CRIMPAGEM RJ45','');
 d.style.cssText='position:absolute;inset:0;z-index:20;background:#102849;color:white;overflow:auto;touch-action:pan-y;padding:52px 16px 16px;box-sizing:border-box;overflow-x:hidden';
 const names=['Branco/verde','Verde','Branco/laranja','Azul','Branco/azul','Laranja','Branco/marrom','Marrom'];
 const colors=['#269657','#269657','#ef852a','#2674cc','#2674cc','#ef852a','#805035','#805035'];
 const striped=[0,2,4,6], standards={A:[0,1,2,3,4,5,6,7],B:[2,5,0,3,4,1,6,7]};
 let standard='B',end=0,stage=0,orders=[Array(8).fill(null),Array(8).fill(null)],errors=0,tested=false,disposed=false,raf=0,renderer3,scene3,cam3,model;
 let busy=false; let anim={cutter:0,strip:0,trim:0,plug:0,crimp:0,testerL:false,testerR:false};
 let camState={pos:new T.Vector3(0,9.5,0),look:new T.Vector3(0,0,0),targetPos:new T.Vector3(0,9.5,0),targetLook:new T.Vector3(0,0,0)};
 const steps=['Cortar o cabo','Remover a capa','Organizar os fios','Aparar os fios','Inserir conector','Crimpar o conector','Testar cabo'];
 const stepTexts=[
   'Mostre o cabo em detalhe e use o alicate para cortar o comprimento desejado.',
   'Com zoom no cabo, retire apenas a capa externa para expor os oito condutores.',
   'Arraste cada fio para a posição correta, do pino 1 ao 8. Ao trocar para a outra ponta, a câmera gira para o lado oposto.',
   'Com todos os fios organizados, apare as pontas na mesma altura.',
   'Insira os fios no conector RJ45 observando cada canal interno do plugue.',
   'Use o alicate de crimpagem e pressione até fixar os contatos metálicos.',
   'Conecte primeiro uma ponta ao testador e depois a segunda ponta para validar o cabo.'
 ];
 d.innerHTML=`<div style="max-width:1280px;margin:auto"><header style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><b style="color:#ffb04f">DIA 4.2 · BANCADA DE CRIMPAGEM IMERSIVA</b><button id="cr-exit">Sair da atividade</button></header><h2 style="margin:12px 0 6px">Montagem de cabo Ethernet direto</h2><div id="cr-progress"></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:14px;margin-top:14px"><section style="min-width:0;background:#172f48;border:1px solid #55779b;border-radius:12px;overflow:hidden"><div id="cr-view" style="height:clamp(240px,42vh,380px);position:relative;background:linear-gradient(180deg,#203749,#182736)"></div><div id="cr-stagehint" style="padding:10px 12px;background:#0f243d;border-top:1px solid #35597e;color:#cfe2f1"></div><div id="cr-pins" style="padding:12px"></div></section><section style="min-width:0;background:#0b2039;border:1px solid #55779b;border-radius:12px;padding:14px"><div id="cr-controls"></div><p id="cr-msg" role="status" aria-live="polite"></p></section></div><p style="color:#b9cfe4;font-size:13px;margin-top:12px">Simulação didática de montagem e teste de continuidade; não certifica desempenho de um cabo real.</p></div>`;
 const q=id=>d.querySelector('#'+id), host=q('cr-view');
 const colorCss=i=>striped.includes(i)?`repeating-linear-gradient(135deg,#fff 0 6px,${colors[i]} 6px 10px)`:colors[i];
 const targetOrder=()=>standards[standard];
 const currentOrder=()=>orders[end];
 const isCurrentOrdered=()=>currentOrder().every((v,i)=>v===targetOrder()[i]);
 function say(t){q('cr-msg').textContent=t;window.STJAccess?.update(t);} 
 function drawWireHTML(i,labelExtra=''){return `<div draggable="true" data-wire="${i}" style="min-width:0;padding:7px;border:1px solid #5a7793;border-radius:8px;background:#16304a;cursor:grab;display:flex;align-items:center;gap:8px"><span style="display:inline-block;width:18px;height:18px;background:${colorCss(i)};border:1px solid #9fb3c5;border-radius:3px"></span><span style="font-size:12px;overflow-wrap:anywhere">${names[i]}${labelExtra}</span></div>`;}
 function stagePercent(){return tested?100:Math.round(((end*6)+stage)/13*100);} 
 function setCameraTargets(){
   const dir=end===0?1:-1;
   const x=stage===6?0:stage===2?-dir*.65:dir*.65;
   const span=stage===6?12.4:stage===2?5.4:9.2;
   const aspect=Math.max(.25,host.clientWidth/Math.max(1,host.clientHeight));
   const height=Math.max(span/aspect,stage===6?3.8:3.3)/(2*Math.tan(T.MathUtils.degToRad(21)))+.65;
   camState.targetPos.set(x,height,0);camState.targetLook.set(x,0,0);
 }
 function box(w,h,z,x,y,zz,c,parent){const m=new T.Mesh(new T.BoxGeometry(w,h,z),new T.MeshPhongMaterial({color:c}));m.position.set(x,y,zz);(parent||model).add(m);return m;}
 function tube(parent,pts,c,r=.06){const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const mesh=new T.Mesh(new T.TubeGeometry(curve,28,r,10,false),new T.MeshPhongMaterial({color:c}));parent.add(mesh);return mesh;}
 function makeStripedMarkers(parent,startX,z,color){for(let k=0;k<5;k++)box(.12,.14,.14,startX+k*.36,.3,z,0xffffff,parent);}
 function rebuild(){
   if(!scene3)return;
   if(model){scene3.remove(model);model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});}
   model=new T.Group(); scene3.add(model);
   setCameraTargets();
   const b=(w,h,z,x,y,zz,c,p)=>box(w,h,z,x,y,zz,c,p||model);
   b(14,.34,7.6,0,-.32,0,0x9c785a); b(14,.08,7.6,0,-.11,0,0x715338);
   if(stage<6){
   const cableX=end===0?-3.7:3.7, dir=end===0?1:-1;
   // Cabo cilíndrico, oito condutores reais no modelo e conector com canais.
   const local=new T.Group();model.add(local);local.rotation.y=dir<0?Math.PI:0;
   const sleeveEnd=stage<2? .15:-1.35;
   tube(local,[[-6,.29,0],[-3,.29,0],[sleeveEnd,.29,0]],0x2f84d9,.28);
   const wireEnd=stage>=4?1.82:stage===3?.95:1.35;
   const loose=[3,6,0,5,4,1,7,2];
   const remaining=loose.filter(i=>!currentOrder().includes(i));
   let ri=0;
   const arrangement=currentOrder().map(v=>v===null?remaining[ri++]:v);
   if(stage>=2){
     for(let j=0;j<8;j++){
       const i=arrangement[j], z=(j-3.5)*.19;
       const tip=wireEnd+(stage===2&&currentOrder()[j]===null?((j%3)-1)*.22:0);
       const points=[[-1.38,.29,0],[-.95,.30,z*.65],[-.48,.30,z],[tip,.30,z]];
       const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
       const geo=new T.TubeGeometry(curve,64,.068,12,false);
       const canvas=document.createElement('canvas');canvas.width=128;canvas.height=32;const ctx=canvas.getContext('2d');ctx.fillStyle=striped.includes(i)?'#f1f3f2':colors[i];ctx.fillRect(0,0,128,32);
       if(striped.includes(i)){ctx.strokeStyle=colors[i];ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,9);ctx.lineTo(128,9);ctx.moveTo(0,25);ctx.lineTo(128,25);ctx.stroke();}
       const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
       const wire=new T.Mesh(geo,new T.MeshPhongMaterial({map:tex,shininess:48,specular:0x555555}));local.add(wire);
       if(stage===2&&currentOrder()[j]===null)b(.12,.03,.13,tip+.18,.04,z,0x71818b,local);
     }
   }
   if(stage>=4){
     const plug=new T.Group();local.add(plug);plug.position.x=stage===4?1.27+(1-anim.plug)*.65:1.27;
     const clear=(w,h,d,x,y,z,opacity)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshPhongMaterial({color:0xcceaf3,transparent:true,opacity,depthWrite:false,shininess:100,specular:0xffffff}));m.position.set(x,y,z);plug.add(m);return m;};
     clear(2.05,.045,1.65,0,.10,0,.30);clear(2.05,.05,1.65,0,.54,0,.13);
     for(const z of [-.81,.81])clear(2.05,.44,.07,0,.32,z,.55);
     clear(.08,.44,1.65,1.01,.32,0,.40);
     clear(.38,.27,1.48,-.79,.32,0,.22);
     for(let j=0;j<9;j++)clear(1.30,.20,.025,.28,.36,(j-4)*.19,.40);
     for(let j=0;j<8;j++){
       const z=(j-3.5)*.19;
       const pin=b(.49,.045,.10,.70,.53-(stage===5?anim.crimp*.045:0),z,0xd7b04f,plug);pin.material.shininess=100;pin.material.specular.setHex(0xffe7a0);
       b(.08,.16,.10,.90,.43,z,0xb58b36,plug);
     }
     clear(.70,.065,.43,-.44,.59,0,.40);
     clear(.25,.08,.43,-.83,.62,0,.45);
   }
   if(stage===0||stage===1||stage===3||stage===5){
     const tool=new T.Group();local.add(tool);
     const press=(stage===0?anim.cutter:stage===1?anim.strip:stage===3?anim.trim:anim.crimp)||0;
     const at=stage===5?2.15:stage===3?1.35:stage===1?-.55:.15;
     // Alicate à frente: as mandíbulas apontam para o cabo, os punhos para fora.
     tool.position.set(at+1.42+(1-press)*.35,.28,0);tool.rotation.y=Math.PI;
     const metal=0xb9c4cc, dark=0x343d46;
     for(const sign of [-1,1]){
       const arm=new T.Group();tool.add(arm);arm.rotation.y=sign*(.24*(1-press)+.035);
       b(1.27,.20,.18,-.70,.04,sign*.10,dark,arm);
       tube(arm,[[-.58,.07,sign*.13],[-1.12,.07,sign*.24],[-1.72,.07,sign*.32]],0xe88b21,.135);
       tube(arm,[[-1.25,.07,sign*.27],[-1.72,.07,sign*.32]],0x242a30,.14);
       for(let k=0;k<5;k++)b(.035,.06,.23,-1.31-k*.08,.17,sign*.29,0x46515b,arm);
       b(.85,.23,.18,.43,.07,sign*.21,dark,arm);
       b(.58,.10,.11,.69,.22,sign*.18,metal,arm);
       b(.17,.12,.17,1.02,.16,sign*.12,0xdce3e8,arm);
       if(stage===5)b(.35,.19,.12,.73,.08,sign*.29,0x727f89,arm);
     }
     const pivot=new T.Mesh(new T.CylinderGeometry(.15,.15,.10,24),new T.MeshPhongMaterial({color:metal,shininess:85}));pivot.position.set(0,.27,0);tool.add(pivot);
     b(.17,.025,.035,0,.33,0,0x38424b,tool);
   }
   }
   if(stage===6||tested){
     const tester=new T.Group(); model.add(tester); tester.position.set(0,.02,0);
     // corpo do testador no centro, visto de cima
     b(2.8,.45,1.55,0,.16,0,0xe3ebef,tester);
     b(2.2,.08,1.08,0,.43,0,0x243646,tester);
     for(let j=0;j<8;j++) b(.14,.06,.12,-.75 + j*.215,.5,0,(tested?0x57e68b:0x48565e),tester);
     b(.52,.08,.18,-1.12,.36,0,anim.testerL?0x4bd38c:0x7b8c96,tester);
     b(.52,.08,.18,1.12,.36,0,anim.testerR?0x4bd38c:0x7b8c96,tester);
     // legenda frontal do testador
     b(.48,.05,1.0,0,.38,.42,0x182a38,tester);

     // ponta 1 à esquerda
     const leftSide=new T.Group(); model.add(leftSide);
     leftSide.position.set(anim.testerL?-2.85:-3.65,0,0);
     b(2.0,.42,.56,0,.28,0,0x2f84d9,leftSide); // cabo
     const leftPlug=new T.Group(); leftSide.add(leftPlug);
     const lpBody=new T.Mesh(new T.BoxGeometry(.95,.32,.54),new T.MeshPhongMaterial({color:0xc8e8ed,transparent:true,opacity:.65}));
     lpBody.position.set(1.18,.34,0); leftPlug.add(lpBody);
     b(.18,.06,.34,1.56,.47,0,0xbdd9e2,leftSide);
     for(let j=0;j<8;j++) b(.05,.05,.05,1.42,.47,(j-3.5)*.055,0xcba24b,leftSide);
     

     // ponta 2 à direita
     const rightSide=new T.Group(); model.add(rightSide);
     rightSide.position.set(anim.testerR?2.85:3.65,0,0);
     b(2.0,.42,.56,0,.28,0,0x2f84d9,rightSide);
     const rightPlug=new T.Group(); rightSide.add(rightPlug);
     const rpBody=new T.Mesh(new T.BoxGeometry(.95,.32,.54),new T.MeshPhongMaterial({color:0xc8e8ed,transparent:true,opacity:.65}));
     rpBody.position.set(-1.18,.34,0); rightPlug.add(rpBody);
     b(.18,.06,.34,-1.56,.47,0,0xbdd9e2,rightSide);
     for(let j=0;j<8;j++) b(.05,.05,.05,-1.42,.47,(j-3.5)*.055,0xcba24b,rightSide);
     
   }
 }
 try{
   renderer3=new T.WebGLRenderer({antialias:true}); renderer3.setPixelRatio(Math.min(devicePixelRatio,1.5)); host.append(renderer3.domElement); renderer3.domElement.style.cssText='width:100%;height:100%;display:block';
   scene3=new T.Scene(); scene3.background=new T.Color(0x263a49); cam3=new T.PerspectiveCamera(42,1,.1,60); cam3.up.set(0,0,-1); cam3.position.copy(camState.pos); cam3.lookAt(camState.look);
   scene3.add(new T.HemisphereLight(0xffffff,0x7b8794,2.1)); const light=new T.DirectionalLight(0xffffff,2.2); light.position.set(-4,8,4); scene3.add(light);
   function draw(){
     if(disposed)return; const w=host.clientWidth,h=host.clientHeight;
     if(w&&h){ if(renderer3.domElement.width!==Math.round(w*renderer3.getPixelRatio())||renderer3.domElement.height!==Math.round(h*renderer3.getPixelRatio())){ renderer3.setSize(w,h,false); cam3.aspect=w/h; cam3.updateProjectionMatrix(); } }
     setCameraTargets(); camState.pos.lerp(camState.targetPos,.12); camState.look.lerp(camState.targetLook,.12); camState.pos.x=camState.look.x; camState.pos.z=0; cam3.up.set(0,0,-1); cam3.up.set(0,0,-1); cam3.position.copy(camState.pos); cam3.lookAt(camState.look);
     renderer3.render(scene3,cam3); raf=requestAnimationFrame(draw);
   }
   draw();
 }catch(e){host.textContent='Visualização 3D indisponível. Continue pelos controles abaixo.';scene3=null;}
 function finish(){ disposed=true; cancelAnimationFrame(raf); if(scene3)scene3.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}}); renderer3?.dispose(); closeDialog(d); openNetMenu(); }
 q('cr-exit').onclick=finish;
 function stageHint(){ q('cr-stagehint').textContent=`Ponta ${end+1}/2 · ${steps[stage]} — ${stepTexts[stage]}`; }
 function wireBoardHTML(){
   const available=[0,1,2,3,4,5,6,7].filter(i=>!currentOrder().includes(i));
   return `<p>Arraste cada fio para o pino correto do conector, seguindo a referência.</p>
   <div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:10px 0"><div style="grid-column:1/-1;font-size:12px;color:#d6e3f0">Pinos do conector (1 a 8)</div>${Array.from({length:8},(_,j)=>`<div class="cr-slot" data-slot="${j}" style="height:64px;min-width:0;box-sizing:border-box;overflow:hidden;border:2px dashed ${currentOrder()[j]===null?'#5c7892':'#8dddb4'};border-radius:10px;background:${currentOrder()[j]===null?'#11273e':'#183851'};padding:3px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:3px">${currentOrder()[j]===null?`<span style="font-size:12px;color:#9db7ce">Pino ${j+1}</span>`:`<span draggable="true" data-wire="${currentOrder()[j]}" title="${names[currentOrder()[j]]}" aria-label="${names[currentOrder()[j]]}" style="width:100%;height:24px;border-radius:4px;background:${colorCss(currentOrder()[j])};cursor:grab"></span><small style="font-size:11px">${j+1}</small>`}</div>`).join('')}</div>
   <div style="font-size:12px;color:#d6e3f0;margin:8px 0 4px">Fios disponíveis</div><div id="cr-bank" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px">${available.map(i=>drawWireHTML(i)).join('')}</div>
   <p style="margin-top:10px"><button id="cr-clear" ${available.length===8?'disabled':''}>Limpar ponta</button> <button id="cr-check" ${currentOrder().includes(null)?'disabled':''}>Confirmar sequência</button></p>`;
 }
 function bindWireDnD(){
   let dragging=null;
   d.querySelectorAll('[data-wire]').forEach(el=>{
     el.addEventListener('dragstart',e=>{dragging=Number(el.dataset.wire); try{e.dataTransfer.setData('text/plain',String(dragging));}catch(_){}});
     el.addEventListener('click',()=>{ if(stage!==2 || el.closest('.cr-slot')) return; const slot=currentOrder().findIndex(v=>v===null); if(slot<0)return; placeWire(Number(el.dataset.wire),slot); });
   });
   d.querySelectorAll('.cr-slot').forEach(slot=>{
     slot.addEventListener('dragover',e=>{e.preventDefault(); slot.style.borderColor='#f7b84b';});
     slot.addEventListener('dragleave',()=>{slot.style.borderColor=currentOrder()[Number(slot.dataset.slot)]===null?'#5c7892':'#8dddb4';});
     slot.addEventListener('drop',e=>{e.preventDefault(); const wire=dragging??Number(e.dataTransfer.getData('text/plain')); placeWire(wire,Number(slot.dataset.slot)); dragging=null;});
     slot.addEventListener('click',()=>{const idx=Number(slot.dataset.slot); if(currentOrder()[idx]!==null){const wire=currentOrder()[idx]; currentOrder()[idx]=null; sfxClick(); render(); say(names[wire]+' removido do pino '+(idx+1)+'.');}});
   });
 }
 function placeWire(wire,slot){
   if(wire==null || Number.isNaN(wire) || currentOrder()[slot]!==null) return;
   const prev=currentOrder().indexOf(wire); if(prev>=0) currentOrder()[prev]=null;
   currentOrder()[slot]=wire; sfxClick(); render(); say(names[wire]+' posicionado no pino '+(slot+1)+'.');
 }
 function animateTool(key,msg,next){
   if(busy||disposed)return;busy=true;const button=q('cr-action');if(button)button.disabled=true;
   const start=performance.now();function tick(now){if(disposed)return;const u=Math.min(1,(now-start)/900);anim[key]=u<.65?(.5-.5*Math.cos(Math.PI*u/.65)):1;rebuild();if(u<1){requestAnimationFrame(tick);return;}busy=false;anim[key]=0;if(next)next();if(msg)say(msg);}requestAnimationFrame(tick);
 }
 function rotateToOtherEnd(){ setCameraTargets(); rebuild(); say('Girando a câmera para a outra ponta do cabo.'); }
 function render(){
   const target=targetOrder();
   q('cr-progress').innerHTML=`<p><b>Ponta ${end+1}/2</b> · ${tested?'Teste concluído':steps[stage]}</p>${progressBarHTML(stagePercent(),'#f7941d')}`;
   stageHint();
   q('cr-pins').innerHTML=`<b>Sequência de referência T568${standard} — pinos 1 a 8</b><div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;margin:10px 0">${target.map((i,j)=>`<div title="${names[i]}" style="text-align:center;font-size:12px"><div style="height:26px;background:${colorCss(i)};border:1px solid #a7b7c4;border-radius:4px"></div>${j+1}</div>`).join('')}</div><small>${target.map(i=>names[i]).join(' · ')}</small><p style="margin:10px 0 0;color:#d6e3f0">Ponta atual: <b>${end+1}</b> · Vista superior</p>`;
   const c=q('cr-controls');
   c.innerHTML=`<label style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">Padrão nas duas pontas <select id="cr-standard" ${stage||end?'disabled':''}><option value="A" ${standard==='A'?'selected':''}>T568A</option><option value="B" ${standard==='B'?'selected':''}>T568B</option></select></label><h3 style="margin-top:14px">${tested?'Resultado do teste':steps[stage]}</h3><p style="color:#d4e2ef">${stepTexts[stage]}</p>`;
   if(tested){
     c.innerHTML+=`<div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px">${target.map((_,j)=>`<div style="text-align:center;color:#8ef0a8;background:#13334a;border:1px solid #426989;border-radius:8px;padding:8px 4px">●<br>${j+1}→${j+1}</div>`).join('')}</div><p>8/8 condutores corretos · Erros: ${errors}</p><button id="cr-done">Concluir atividade</button>`;
     c.querySelector('#cr-done').onclick=()=>{state.crimpDone=true;saveProgress();sfxSuccess();finish();};
   } else if(stage===2){
     c.innerHTML+=wireBoardHTML();
     bindWireDnD();
     c.querySelector('#cr-clear').onclick=()=>{orders[end]=Array(8).fill(null); render(); say('Todos os fios desta ponta foram removidos.');};
     c.querySelector('#cr-check').onclick=()=>{if(!isCurrentOrdered()){errors++;sfxError();say('Sequência incorreta. Reorganize os fios comparando com a referência.');return;} sfxSuccess(); advance();};
   } else if(stage===6){
     c.innerHTML+=`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><button id="cr-test1" ${anim.testerL?'disabled':''}>Conectar ponta 1 no testador</button><button id="cr-test2" ${(anim.testerL&&!anim.testerR)?'':'disabled'}>Conectar ponta 2 no testador</button></div><p><button id="cr-run" ${anim.testerL&&anim.testerR?'':'disabled'}>Executar teste de continuidade</button></p>`;
     c.querySelector('#cr-test1').onclick=()=>{anim.testerL=true; audio.play('plug'); rebuild(); render(); say('Primeira ponta conectada ao testador.');};
     c.querySelector('#cr-test2').onclick=()=>{anim.testerR=true; audio.play('plug'); rebuild(); render(); say('Segunda ponta conectada ao testador.');};
     c.querySelector('#cr-run').onclick=()=>{tested=orders.every(o=>o.every((i,j)=>i===target[j])); if(!tested){errors++; sfxError(); say('Falha no mapa de fios. Verifique a ordem das duas pontas.'); return;} sfxSuccess(); rebuild(); render(); say('Teste aprovado. Os oito pinos possuem continuidade e estão na ordem correta.');};
   } else {
     const label=['Cortar o cabo','Desencapar o cabo','','Aparar os fios','Inserir no conector RJ45','Crimpar com alicate',''][stage];
     c.innerHTML+=`<button id="cr-action">${label}</button>`;
     c.querySelector('#cr-action').onclick=()=>{
       if(stage===0){ audio.play('part'); animateTool('cutter','Corte realizado no comprimento desejado.',()=>advance()); }
       else if(stage===1){ audio.play('part'); animateTool('strip','Capa removida. Os oito condutores ficaram visíveis.',()=>advance()); }
       else if(stage===3){ audio.play('part'); animateTool('trim','Fios aparados na mesma altura.',()=>advance()); }
       else if(stage===4){ audio.play('plug'); animateTool('plug','Conector inserido. Confira a posição de cada fio dentro do plugue.',()=>advance()); }
       else if(stage===5){ audio.play('plug'); animateTool('crimp','Crimpagem concluída. O conector ficou fixo no cabo.',()=>advance()); }
     };
   }
   c.querySelector('#cr-standard').onchange=e=>{standard=e.target.value; render(); say('Padrão T568'+standard+' selecionado para as duas pontas.');};
   d.querySelectorAll('button').forEach(b=>{b.style.cssText+=';border:1px solid #55779b;border-radius:8px;padding:10px;background:'+(b.disabled?'#263c50':'#f7941d')+';color:'+(b.disabled?'#a5b8ca':'#102849')+';font-weight:bold;cursor:'+(b.disabled?'default':'pointer');});
   rebuild();
 }
 function advance(){
   if(stage===5 && end===0){ end=1; stage=1; orders[1]=Array(8).fill(null); anim={cutter:0,strip:0,trim:0,plug:0,crimp:0,testerL:false,testerR:false}; rotateToOtherEnd(); render(); say('Primeira ponta concluída. Agora vamos preparar a outra ponta do cabo.'); return; }
   stage++; if(stage>6) stage=6; render(); say(`Ponta ${end+1}. ${steps[stage]}.`);
 }
 render(); say('Escolha o padrão de cabeamento. Comece cortando o cabo UTP com o zoom na bancada.');
}


function netLesson(){if(!allowed(7))return openNetMenu();let i=0;const d=createDialog('DIA 4.1 — EQUIPAMENTOS DE REDE','');d.style.touchAction='pan-y';function render(){const [name,desc,question,options,answer]=netEquipment[i];d.innerHTML=`<b style="color:#ffb04f">DIA 4.1 · ${i+1}/7</b><h2>${name}</h2>${progressBarHTML(Math.round(i/7*100))}<p>${desc}</p><p><button id="net-listen">Ouvir explicação</button></p><h3>${question}</h3><div style="display:grid;gap:8px">${options.map((o,j)=>`<button data-answer="${j}" style="padding:12px">${o}</button>`).join('')}</div><p id="net-feedback" aria-live="polite"></p><button id="net-next" disabled>${i===6?'Concluir':'Próximo equipamento'}</button> <button id="net-back">Sair da atividade</button>`;audio.say('net-'+i,true);window.STJAccess?.update(name+'. '+desc+' '+question);d.querySelector('#net-listen').onclick=()=>audio.say('net-'+i,true);d.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const ok=Number(b.dataset.answer)===answer;const f=d.querySelector('#net-feedback');f.textContent=ok?'Resposta correta!':'Tente novamente.';window.STJAccess?.update(f.textContent);if(ok){sfxSuccess();d.querySelectorAll('[data-answer]').forEach(x=>x.disabled=true);d.querySelector('#net-next').disabled=false;}else sfxError();});d.querySelector('#net-next').onclick=()=>{if(++i<netEquipment.length)render();else{state.netDone=true;saveProgress();closeDialog(d);openNetMenu();}};d.querySelector('#net-back').onclick=()=>{closeDialog(d);openNetMenu();};}render();}
function openElectricMenu(){if(!window.STJElectric?.open){fullMessage('Não foi possível carregar as práticas. Atualize a página (Ctrl+F5).');return;}const d=markActivity(createDialog('LABORATÓRIO DE ELETRICIDADE',''));try{window.STJElectric.open(d,()=>closeDialog(d),state.electricProgress||{},v=>{if(!state.teacherMode){state.electricProgress=v;saveProgress();}});}catch(e){console.error(e);closeDialog(d);fullMessage('Falha ao abrir o laboratório. Atualize a página.');}}
function openMissions(){
 if(state.dialog||!state.running)return;
 if(state.teacherMode){if(session?.teacher)openTeacher();return;}
 if(!state.enrolled){fullMessage('Realize sua matrícula no atendimento para acompanhar suas missões.');return;}
 if(!window.STJMissions||!window.STJElectric?.modules){fullMessage('Atualize a página (Ctrl+F5) para carregar a Central de Missões.');return;}
 const d=markActivity(createDialog('CENTRAL DE MISSÕES',''));
 try{window.STJMissions.open(d,{state,modules:window.STJElectric.modules,diagnosis:diagnosisActivities.map(x=>x[0]),net:netCases.map(x=>x.title),name:state.studentName,mode:session?'Turma '+session.code:'Modo individual',equip:n=>{const e=window.STJMissions.levels[n];if(e&&evolutionModel().xp>=e.min){applyAvatar({...avatarStyle,outfit:'uniform',shirt:[0xf7941d,0x945936,0x647d92,0xb38329,0x187c76][n],pants:0x24374f});saveProgress();}}},()=>closeDialog(d),i=>{closeDialog(d);if(i===0)openTiMenu();else if(i===1)openNetMenu();else if(i===2)openElectricMenu();});}catch(e){console.error(e);closeDialog(d);fullMessage('Não foi possível abrir a Central de Missões.');}
}
social.querySelector('#mp-missions').onclick=openMissions;
function interact(){
  if(!state.running||state.dialog) return;
  if(world.regionAt(player.g.position.x,player.g.position.z)==='shop'&&!state.teacherMode){if(!state.enrolled){fullMessage('Realize a matrícula antes de visitar a loja.');return;}openShop();return;}
  if(world.regionAt(player.g.position.x,player.g.position.z)==='maker'&&!session?.teacher){const i=world.marks.makerPCs.findIndex(m=>near(m,1.55));if(i>=0){openMakerPC(i);return;}}
  if(near(world.marks.makerDoor,2.1)&&!session?.teacher){if(!session||!makerOpen)fullMessage('Sala Maker exclusiva de turmas: aguarde a liberação do professor.');else fullMessage('Sala Maker liberada. Entre e aproxime-se de um computador.');return;}

  if(world.regionAt(player.g.position.x,player.g.position.z)==='electric'){openElectricMenu();return;}
  if(state.teacherMode){if(session?.teacher)openTeacher();else openRoom();return;}
  if(state.satTI){ openTiMenu(); return; }
  if(state.enrolled && near(world.marks.netDesk,2.0)){openNetMenu();return;}
  if(near(world.marks.doorman,2.2) && !state.greeted){
    audio.speak();const d=createDialog('PORTEIRO','<p>Bom dia! Seja bem-vindo ao Senac. Posso liberar sua entrada.</p><p><button id="gd" style="padding:12px">Bom dia!</button></p>');
    d.querySelector('#gd').onclick=()=>{ state.greeted=true; audio.say("gate-open"); d.innerHTML='<b style="color:#f7941d">PORTEIRO</b><p>Perfeito! Entrada liberada. Siga pelo corredor até o atendimento para realizar sua matrícula.</p><p><button id="ok" style="padding:12px">Continuar</button></p>'; showMission('Entre no prédio, vá ao atendimento e realize sua matrícula.'); d.querySelector('#ok').onclick=()=>closeDialog(d); };
    return;
  }
  if(state.arrivedTI && !state.satTI && near(world.marks.tiSeat,2.0)){
    state.satTI=true; player.g.position.set(world.marks.tiSeat.x,-.25,world.marks.tiSeat.z); player.g.rotation.y=Math.PI; player.legs.forEach(l=>l.rotation.x=-Math.PI/2); player.arms.forEach(a=>a.rotation.x=-.65);
    const d=createDialog('SALA DE TI',`<p>Muito bem! Você encontrou sua bancada. Agora escolha uma atividade disponível.</p><p><button id="sitok" style="padding:12px">Abrir painel de atividades</button></p>`);
    showMission('Você está na sala de TI. Escolha uma atividade no painel.');
    d.querySelector('#sitok').onclick=()=>{sfxClick();closeDialog(d); openTiMenu();};
    return;
  }
  if(near(world.marks.deskLeft,2.9) || near(world.marks.deskRight,2.9)){
    audio.say(state.enrolled?'reception-return':'reception-welcome');const d=createDialog('ATENDIMENTO', '<p>Olá! Bem-vindo ao Senac. Como posso ajudar?</p><button id="mat" style="padding:12px">Quero me matricular no curso de Assistente de Suporte e Manutenção de Computadores</button>');
    if(state.enrolled){ d.querySelector('p').textContent='Sua matrícula no simulador já foi realizada. Siga à esquerda da recepção, no lado do bebedouro, passe pela cantina e siga até a sala de TI.'; d.querySelector('#mat').textContent='Continuar'; d.querySelector('#mat').onclick=()=>closeDialog(d); return; }
    d.querySelector('#mat').onclick=()=>{
      audio.say("reception-name");d.innerHTML='<b style="color:#f7941d">MATRÍCULA</b><form id="f"><p>Informe seu nome:</p><input id="name" required maxlength="60" minlength="2" style="font-size:16px;padding:10px;width:85%" placeholder="Nome do aluno"><p><button style="padding:10px">Confirmar matrícula</button></p></form>';
      const f=d.querySelector('#f'), input=d.querySelector('#name'); input.focus();
      f.onsubmit=e=>{ e.preventDefault(); const name=input.value.trim(); if(name.length<2) return; state.studentName=name; state.enrolled=true; phone.welcome(true); refreshName(); audio.say("reception-done"); d.innerHTML='<b style="color:#f7941d">MATRÍCULA CONCLUÍDA</b><p>Bem-vindo, '+name.replace(/[&<>]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]))+'! Sua matrícula simulada foi concluída. Siga pelo corredor à esquerda da recepção, no lado do bebedouro. Passe pela cantina e encontre a sala de TI.</p><p><button id="cont" style="padding:12px">Continuar</button></p>'; showMission('Matrícula concluída! Siga à esquerda, no lado do bebedouro, passe pela cantina e encontre a sala de TI.'); d.querySelector('#cont').onclick=()=>closeDialog(d); };
    };
    return;
  }
}
okBtn.onclick=interact;
const savedGame=readSave();const continueBtn=ui.querySelector('#continue-game'),menuInfo=ui.querySelector('#menu-info');continueBtn.disabled=!savedGame;if(!savedGame){continueBtn.style.opacity='.45';menuInfo.textContent='Nenhum progresso salvo. Inicie uma nova jornada.';}else menuInfo.textContent='Progresso salvo neste navegador · '+savedGame.studentName;
function launchGame(){audio.start();state.running=true;exitBtn.style.display='block';phone.welcome();ui.remove();hud.style.display=hint.style.display='block';if(mobile)controlsWrap.style.display='flex';}
continueBtn.onclick=()=>{if(!savedGame)return;enterFullscreen();for(const k of saveFields)if(k in savedGame)state[k]=savedGame[k];if(!Array.isArray(savedGame.diagnosisCases)||savedGame.diagnosisCases.length!==5)state.diagnosisCases=state.diagnosisDone?[true,true,true,true,true]:[false,false,false,false,false];state.diagnosisDone=state.diagnosisCases.every(Boolean)||state.diagnosisDone;state.greeted=true;state.arrivedTI=true;state.satTI=true;player.g.position.set(world.marks.tiSeat.x,-.25,world.marks.tiSeat.z);player.g.rotation.y=Math.PI;player.legs.forEach(l=>l.rotation.x=-Math.PI/2);player.arms.forEach(a=>a.rotation.x=-.65);refreshName();launchGame();openTiMenu();};
ui.querySelector('#teacher-menu').onclick=()=>{enterFullscreen();openTeacherEntry();};
ui.querySelector('#new-game').onclick=()=>{if(savedGame&&!window.confirm('Iniciar novo jogo e apagar o progresso salvo neste navegador?'))return;enterFullscreen();try{localStorage.removeItem(SAVE_KEY);}catch(e){}launchGame();};
ui.querySelector('#solo-menu').onclick=()=>{if(state.dialog)return;enterFullscreen();const d=createDialog('JOGAR INDIVIDUAL','<h2>Sua jornada</h2><p>Escolha como deseja começar.</p><button id="solo-continue">Continuar progresso</button> <button id="solo-new">Novo jogo</button> <button id="solo-back">Voltar</button>');d.querySelector('#solo-continue').disabled=!savedGame;d.querySelector('#solo-back').onclick=()=>closeDialog(d);function solo(button){closeDialog(d);restoreAttempted=true;try{sessionStorage.removeItem('stj-room-session');}catch{}button.click();}d.querySelector('#solo-continue').onclick=()=>solo(continueBtn);d.querySelector('#solo-new').onclick=()=>solo(ui.querySelector('#new-game'));};
ui.querySelector('#class-menu').onclick=()=>{if(state.dialog)return;enterFullscreen();const d=createDialog('ENTRAR EM TURMA','<h2>Aprendizagem multiplayer</h2><p>Informe o código fornecido pelo professor e seu nome.</p><form id="portal-join"><p><label>Nome do aluno<br><input id="portal-name" required minlength="2" maxlength="40" autocomplete="name"></label></p><p><label>Código da turma<br><input id="portal-code" required minlength="6" maxlength="6" placeholder="ABC123" style="text-transform:uppercase"></label></p><p><label>Credencial pessoal do aluno<br><input id="portal-pin" type="password" minlength="6" maxlength="128" placeholder="Crie ou informe sua credencial"></label><br><small>Guarde sua credencial para recuperar o progresso em outro computador.</small></p><p><label><input id="portal-new-identity" type="checkbox"> Novo aluno com nome igual (somente se for outra pessoa)</label></p><button type="submit">Entrar na turma</button> <button type="button" id="portal-back">Voltar</button></form><p id="portal-status" role="status"></p>');const q=id=>d.querySelector('#'+id);q('portal-name').value=savedGame?.studentName||'';let pending=false;q('portal-back').onclick=()=>{if(!pending)closeDialog(d);};q('portal-join').onsubmit=async e=>{e.preventDefault();if(pending)return;const name=q('portal-name').value.trim(),code=q('portal-code').value.trim().toUpperCase();if(name.length<2||code.length!==6)return;const same=savedGame?.studentName===name;pending=true;q('portal-status').textContent='Conectando à turma…';d.querySelectorAll('button').forEach(b=>b.disabled=true);try{const v=await studentJoin(code,name,q('portal-pin').value,q('portal-new-identity').checked);if(v.teacher)throw Error('Use a área do professor.');restoreStudent(v,name);phone.welcome();restoreAttempted=true;adoptRoom(v);closeDialog(d);launchGame();showMission('Você entrou na turma '+v.code+'. Vá até a portaria para iniciar sua jornada.');}catch(err){q('portal-status').textContent=err.message;pending=false;d.querySelectorAll('button').forEach(b=>b.disabled=false);}};};
ui.querySelector('#portal-home').onclick=()=>{if(!state.dialog)ui.scrollTop=0;};
function portalInfo(title,html){if(state.dialog)return;const d=createDialog(title,html+'<p><button id="portal-info-close">Voltar</button></p>');d.querySelector('#portal-info-close').onclick=()=>closeDialog(d);}
ui.querySelector('#portal-how').onclick=()=>portalInfo('COMO FUNCIONA','<h2>Aprenda explorando o Senac virtual</h2><p>Escolha o modo individual ou entre em uma turma com o código fornecido pelo professor. Personalize seu avatar e explore o ambiente 3D pelo navegador, sem óculos de realidade virtual.</p><p>No computador, use WASD ou as setas para caminhar e E para interagir. No celular, utilize os controles na tela.</p>');
ui.querySelector('#portal-missions').onclick=()=>portalInfo('MISSÕES','<h2>Áreas de aprendizagem</h2><ul><li>Componentes e montagem de computadores</li><li>Diagnóstico e manutenção de computadores</li><li>Equipamentos de rede e crimpagem RJ45</li><li>Montagem de rede local, configuração IP e diagnóstico de redes</li><li>Energia e corrente elétrica — práticas com multímetro</li></ul><p>As atividades educacionais estão disponíveis após a matrícula.</p>');
ui.querySelector('#credits-game').onclick=()=>{menuInfo.textContent='Senac Tech Journey — projeto educacional de suporte e manutenção. Modelos 3D procedurais em Three.js. Windows e Ubuntu são representações simuladas. '+APP_VERSION;};

window.addEventListener('keydown',e=>{ if(!state.running||state.dialog) return; const k=e.key.toLowerCase(); if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e'].includes(k)){ e.preventDefault(); keys.add(k); if(k==='e'&&!e.repeat) interact(); }});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase())); window.addEventListener('blur',()=>{ keys.clear(); resetJoys(); });
function blocked(x,z){ return (world.regionAt(x,z)==='maker'&&(!session||(!session.teacher&&!makerOpen))) || (x<-50||x>47) || z<-18 || z>44 || world.doorBlocked(x,z,{greeted:state.greeted}) || walls.some(b=>Math.abs(x-b.x)<b.w/2+.34 && Math.abs(z-b.z)<b.d/2+.34); }
let graphicsQuality=compactGraphics?'low':'medium';try{const v=localStorage.getItem('stj-graphics');if(window.STJHud.profiles[v])graphicsQuality=v;}catch{}
function setGraphics(v){const cfg=window.STJHud.profiles[v];if(!cfg)return;graphicsQuality=v;renderer.shadowMap.enabled=cfg.shadow;try{localStorage.setItem('stj-graphics',v);}catch{}resize();}
function resize(){ const w=root.clientWidth,h=root.clientHeight; if(!w||!h) return; camera.aspect=w/h; camera.updateProjectionMatrix(); const cfg=window.STJHud.profiles[graphicsQuality];const rh=Math.max(1,Math.round(Math.min(h*Math.min(devicePixelRatio||1,cfg.scale),cfg.cap))); renderer.setSize(Math.round(rh*w/h),rh,false); }
window.addEventListener('resize',resize); if(window.ResizeObserver)new ResizeObserver(resize).observe(root); setGraphics(graphicsQuality);
async function openMakerPC(i){
 if(!session||session.teacher||!makerOpen){fullMessage('A Sala Maker precisa ser liberada pelo professor.');return;}
 if(i!==0&&i!==1){const d=createDialog('SALA MAKER · PC '+(i+1),'<p>Estação reservada para um futuro minigame.</p><button>Voltar</button>');d.querySelector('button').onclick=()=>closeDialog(d);return;}
 const d=createDialog('SALA MAKER','<p>Conectando ao minigame…</p>');d.dataset.makerArena='true';const current=session;try{while(syncing)await new Promise(r=>setTimeout(r,50));if(session!==current)throw Error('Sessão encerrada');const p=player.g.position;await multi.api('sync',{code:current.code,token:current.token,x:p.x,y:p.y,z:p.z,avatar:avatarStyle,progress:Object.fromEntries(saveFields.filter(k=>k!=='studentName').map(k=>[k,state[k]]))});if(session!==current||!d.isConnected)throw Error('Sessão encerrada');(i===1?window.STJCoop:window.STJMaker).play({dialog:d,api:multi.api,session:current,close:()=>closeDialog(d)});}catch(e){closeDialog(d);fullMessage(e.message);}
}
social.querySelector('#mp-maker').onclick=()=>{if(!session||state.dialog)return;if(!session.teacher&&!makerOpen){fullMessage('Aguarde a liberação da Sala Maker pelo professor.');return;}state.satTI=false;player.g.position.set(world.marks.makerEntry.x,.1,world.marks.makerEntry.z);player.legs.forEach(l=>l.rotation.x=0);player.arms.forEach(l=>l.rotation.x=0);fullMessage('Sala Maker: entre pela porta interna. PC 01 — Arena Laser · PC 02 — Circuito Tech.');};
const phone=window.STJPhone({root,state,api:multi.api,getSession:()=>session,join:openRoom,pause:()=>{state.dialog=true;keys.clear();resetJoys();},resume:()=>{state.dialog=false;keys.clear();resetJoys();},capture:()=>{renderer.render(scene,camera);const src=renderer.domElement,c=document.createElement('canvas');const ratio=Math.min(1,640/src.width,480/src.height);c.width=Math.max(1,Math.round(src.width*ratio));c.height=Math.max(1,Math.round(src.height*ratio));c.getContext('2d').drawImage(src,0,0,c.width,c.height);let out=c.toDataURL('image/jpeg',.72);if(out.length>180000)out=c.toDataURL('image/jpeg',.45);if(out.length>180000)throw Error('Foto muito grande');return out;}});
setInterval(()=>phone.tick(),350);
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='p'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')){if(root.querySelector('#stj-phone'))phone.close();else if(!state.dialog)phone.open();}if(e.key==='Escape'&&root.querySelector('#stj-phone'))phone.close();});
const navigation=window.STJNav.create({host:root,world,walls,state,canMaker:()=>!!session&&(session.teacher||makerOpen)});
function hudPortrait(){let r,person;try{r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(112,112,false);const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,20);cam.position.set(.52,2.19,2.35);cam.lookAt(0,2.04,0);sc.add(new T.HemisphereLight(0xffffff,0x8293b8,2));const l=new T.DirectionalLight(0xffffff,2.3);l.position.set(3,5,4);sc.add(l);person=detailedPerson(0,0,window.STJShop.skinStyle(state.teacherMode?'':window.STJShop.normalize(state.wallet).skin,{...avatarStyle,accent:0x102849}));sc.add(person.g);person.g.position.set(0,0,0);r.render(sc,cam);return r.domElement.toDataURL('image/png');}finally{if(person){person.g.removeFromParent();disposePerson(person);}if(r){r.dispose();r.forceContextLoss();}}}
function hudSettings(){const d=markActivity(createDialog('CONFIGURAÇÕES','<h2>Qualidade gráfica do campus</h2><p>Reduza a resolução e as sombras para melhorar o desempenho.</p><label>Qualidade <select id="hud-quality"><option value="low">Baixa</option><option value="medium">Média</option><option value="high">Alta</option></select></label> <button id="hud-back">Voltar ao jogo</button><p>Atalho H: ocultar ou restaurar o HUD. As atividades mantêm sua qualidade original.</p>'));const sel=d.querySelector('#hud-quality');sel.value=graphicsQuality;sel.onchange=()=>setGraphics(sel.value);d.querySelector('#hud-back').onclick=()=>closeDialog(d);}
const rpg=window.STJHud.create({host:root,state,model:evolutionModel,level:window.STJMissions.evolution,balance:done=>window.STJShop.balance(state.wallet,done),identity:()=> (session?.code||'solo')+'|'+state.studentName,portrait:{key:()=>JSON.stringify([avatarStyle,window.STJShop.normalize(state.wallet).skin,state.teacherMode]),render:hudPortrait},actions:{inventory:()=>openShop('Todos',true),shop:()=>social.querySelector('#mp-shop').click(),missions:openMissions,map:()=>navigation.toggle(),settings:hudSettings},quality:()=>graphicsQuality,applyQuality:setGraphics,sound:sfxSuccess});
const mainCameraAim=new T.Vector3(-3,2.5,3);
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min((now-last)/1000,.05); last=now;
  if(root.querySelector('[data-maker-arena="true"]')){if(!session||now-lastSync>=2000)sendPresence();return;}
  const p=player.g.position; if(state.running&&world.regionAt(p.x,p.z)==='maker'&&(!session||(!session.teacher&&!makerOpen))){p.set(world.marks.makerEntry.x,.1,world.marks.makerEntry.z);} if(state.enrolled && world.regionAt(p.x,p.z)==='ti' && !state.arrivedTI){state.arrivedTI=true;showMission('Você chegou à sala de TI! Vá até a mesa destacada e pressione E para sentar.');} world.update(p,dt,state.running,{greeted:state.greeted,onDoor:(x,z)=>audio.spatial('door',x-p.x,z-p.z)});
  if(state.running && !state.dialog && !state.satTI){
    let inputX=(Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))) + moveJoy.x;
    let inputZ=(Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))) + moveJoy.y;
    const n=Math.hypot(inputX,inputZ);
    if(n){
      inputX/=n; inputZ/=n;
      const worldX = inputX;
      const worldZ = inputZ;
      const speed=4.25; const nx=p.x+worldX*speed*dt, nz=p.z+worldZ*speed*dt;
      const oldX=p.x,oldZ=p.z; if(!blocked(nx,p.z)) p.x=nx;
      if(!blocked(p.x,nz)) p.z=nz; stepDistance+=Math.hypot(p.x-oldX,p.z-oldZ);if(stepDistance>=1.55){stepDistance-=1.55;audio.play('step');}
      player.g.rotation.y=Math.atan2(worldX,worldZ);
      walk+=dt*10;
      player.legs.forEach((l,i)=>l.rotation.x=Math.sin(walk+i*Math.PI)*.55);
      player.arms.forEach((a,i)=>a.rotation.x=-Math.sin(walk+i*Math.PI)*.45);
    } else {
      player.legs.forEach(l=>l.rotation.x=0);
      player.arms.forEach(a=>a.rotation.x=0);
    }
    if(world.regionAt(p.x,p.z)==='maker'&&!session?.teacher)hint.textContent='E / OK: usar computador · PC 01: Arena Laser · PC 02: Circuito Tech';
    else if(world.regionAt(p.x,p.z)==='shop')hint.textContent='E / OK: visitar Tech Store · roupas, acessórios, skins e pets';
    else if(world.regionAt(p.x,p.z)==='electric')hint.textContent='E / OK: práticas com multímetro';
    else if(state.teacherMode)hint.textContent=mobile?'Joystick: andar · OK: painel da turma':'WASD / setas: andar · E: painel da turma';
    else if(!state.greeted && near(world.marks.doorman,2.3)) hint.textContent=(mobile?'OK: falar com o porteiro':'Pressione E para falar com o porteiro');
    else if(state.greeted && !state.enrolled && (near(world.marks.deskLeft,2.9)||near(world.marks.deskRight,2.9))) hint.textContent=(mobile?'OK: falar no atendimento':'Pressione E para falar no atendimento');
    else if(state.enrolled && near(world.marks.netDesk,2.0)) hint.textContent=mobile?'OK: abrir laboratório de redes':'Pressione E para abrir o laboratório de redes';
    else if(state.arrivedTI && !state.satTI && near(world.marks.tiSeat,2.0)) hint.textContent=(mobile?'OK: sentar e abrir atividades':'Pressione E para sentar e abrir atividades'); 
    else hint.textContent=(mobile?'Joystick: andar · OK: interagir':'WASD / setas: andar · E: interagir');
  }
  const indoors=state.running&&world.regionAt(p.x,p.z)!=='outside';
  const camHeight=indoors?11.0:4.6, offZ=indoors?10.5:9.8;
  const target=state.running?new T.Vector3(p.x,p.y+camHeight,p.z+offZ):new T.Vector3(18,45,75);
  const aim=state.running?new T.Vector3(p.x,indoors?1.6:2.9,p.z-(indoors?0:1.6)):new T.Vector3(-3,2.5,3);
  const cameraBlend=1-Math.exp(-dt*6);
  camera.position.lerp(target,cameraBlend);
  mainCameraAim.lerp(aim,cameraBlend);camera.lookAt(mainCameraAim);
  const zone=world.applyView(p,state.running,camera);world.makerDoor.visible=(zone==='outside'||zone==='maker'||zone==='makerCorridor')&&(!session||(!session.teacher&&!makerOpen)); if(state.running)audio.environment(zone,p.x,p.z,state.dialog);
  const inside=zone!=='outside';
  ambient.intensity=T.MathUtils.lerp(ambient.intensity,inside?.82:1.32,1-Math.exp(-dt*5));
  sun.visible=!inside; sun.target.position.set(p.x,0,p.z);sun.position.set(p.x-12,20,p.z+10);sun.target.updateMatrixWorld();
  world.updateShadowLight(p,zone,dt,compactGraphics);
  for(const n of outsideNpcs) n.g.visible = (zone==='outside');
  for(const n of receptionNpcs) n.g.visible = (zone==='reception');
  for(const n of patioNpcs) n.g.visible = (zone==='patio'); professor.g.visible=zone==='ti'; netProfessor.g.visible=zone==='net';
  let guideTarget=null;
  // Corridor waypoints point toward the new room entrances, not the old cantina route.
  function routeLab(door,desk,room){if(zone===room)return desk;if(zone==='reception')return {x:-8.5,z:0};if(zone==='corridor')return Math.abs(p.x-door.x)>.7?{x:door.x,z:0}:door;if(zone==='ti'||zone==='net')return zone==='ti'?world.marks.tiDoor:world.marks.netDoor;if(zone==='patio')return {x:-24.5,z:0};return world.marks.lobby;}
  if(state.running&&state.enrolled&&!state.satTI&&(!state.lessonDone||!state.assemblyDone))guideTarget=routeLab(world.marks.tiDoor,world.marks.tiSeat,'ti');
  if(state.running&&state.enrolled&&state.diagnosisDone&&!state.satTI&&!state.ipDone)guideTarget=routeLab(world.marks.netDoor,world.marks.netDesk,'net');
  const gps=navigation.update(now,p,player.g.rotation.y);if(gps?.active)guideTarget=gps.target;
  if(guideTarget){ guideArrow.visible=true; guideArrow.position.set(guideTarget.x, 2.55 + Math.sin(now*0.006)*0.18, guideTarget.z); } else guideArrow.visible=false;
  refinePose(player,state.satTI);syncWorld(now,dt,zone);rpg.update(now,navigation.status());for(const r of remote.values())refinePose(r.person,r.seated);renderer.render(scene,camera);
}
camera.position.set(18,45,75); requestAnimationFrame(frame);
})();
