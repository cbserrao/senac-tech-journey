(function(root){'use strict';
// Restricted Python-shaped sequential language, not a general Python runtime.
const missions=[
 {name:'Primeiros passos',map:['#######','#######','#######','#S...T#','#######'],dir:0,hint:'Use robo.frente(4) e robo.coletar().'},
 {name:'A primeira curva',map:['#######','#######','####.T#','####.##','#S...##','#######'],dir:0,hint:'Vire à esquerda quando chegar ao fim do corredor.'},
 {name:'Corredores do laboratório',map:['#######','#T....#','#####.#','#S....#','#######'],dir:0,hint:'Avance, vire à esquerda, avance e vire à esquerda novamente.'},
 {name:'O caminho em zigue-zague',map:['########','#...T###','#.######','#....###','####.###','#S...###','########'],dir:0,hint:'Divida o caminho em trechos retos e curvas de 90 graus.'},
 {name:'Desafio do tesouro',map:['########','#T.....#','######.#','#......#','#.######','#S.....#','########'],dir:0,hint:'Planeje cada curva antes de escrever. O aventureiro começa olhando para a direita.'}
];
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function start(m){const y=m.map.findIndex(r=>r.includes('S'));return {x:m.map[y].indexOf('S'),y,dir:m.dir,got:false};}
function findPath(m){const st=start(m);let tx=0,ty=0;for(let y=0;y<m.map.length;y++){const x=m.map[y].indexOf('T');if(x>=0){tx=x;ty=y;break;}}const q=[{x:st.x,y:st.y}],seen=new Set([st.x+','+st.y]),prev={};while(q.length){const a=q.shift();if(a.x===tx&&a.y===ty)break;for(const [dx,dy] of dirs){const x=a.x+dx,y=a.y+dy,key=x+','+y;if(!m.map[y]||!m.map[y][x]||m.map[y][x]==='#'||seen.has(key))continue;seen.add(key);prev[key]=a.x+','+a.y;q.push({x,y});}}const path=[];let key=tx+','+ty;if(!seen.has(key))return path;while(key){const [x,y]=key.split(',').map(Number);path.push({x,y});key=prev[key];}return path.reverse();}
function execute(m,code){
 let s=start(m),frames=[],output=[],error='',line=0;const vars=Object.create(null);const fail=t=>{throw Error('Linha '+line+': '+t);};
 const value=t=>{t=t.trim();if(/^[-+]?\d+$/.test(t)){const n=Number(t);if(!Number.isSafeInteger(n))fail('Número fora do limite.');return n;}if(/^[-+]?\d+\.\d+$/.test(t)){const n=Number(t);if(!Number.isFinite(n))fail('Número fora do limite.');return n;}if(t==='True'||t==='False')return t==='True';const text=t.match(/^(['"])(.*?)\1$/);if(text)return text[2];if(/^[A-Za-z_][A-Za-z_0-9]*$/.test(t)){if(!Object.hasOwn(vars,t))fail('Variável não definida: '+t);return vars[t];}fail('Valor inválido. Use número, texto, True, False ou uma variável.');};
 const fmt=v=>typeof v==='boolean'?(v?'True':'False'):String(v);const frame=extra=>{if(frames.length>=240)fail('Limite de ações excedido.');frames.push({...s,line,vars:{...vars},...extra});};
 try{if(code.length>6000)throw Error('Código muito longo.');for(const raw of code.split('\n')){line++;const t=raw.trim();if(!t||t.startsWith('#'))continue;
 const assign=t.match(/^([A-Za-z_][A-Za-z_0-9]*)\s*=\s*(.+)$/);if(assign){const [,name,expr]=assign;if(['robo','print','True','False','None','if','else','for','while','def','return','import','class','and','or','not','in','is','pass','break','continue','from','as','try','except','finally','with','lambda','raise','assert','del','global','nonlocal','yield','async','await','elif'].includes(name))fail('Nome reservado. Escolha outro nome.');vars[name]=value(expr);frame({});continue;}
 const msg=t.match(/^print\((.*?)\)\s*(?:#.*)?$/);if(msg){const text=fmt(value(msg[1]));output.push(text);frame({msg:text});continue;}
 const cmd=t.match(/^robo\.(frente|direita|esquerda|coletar)\((.*?)\)\s*(?:#.*)?$/);if(!cmd)fail('Comando não reconhecido. Confira a sintaxe e os parênteses.');const [,op,arg]=cmd;if(op!=='frente'&&arg.trim())fail('Este comando não recebe argumentos.');if(op==='frente'){const n=arg.trim()?value(arg):1;if(!Number.isInteger(n)||n<1||n>20)fail('Use um número inteiro entre 1 e 20 passos.');for(let i=0;i<n;i++){const [dx,dy]=dirs[s.dir],x=s.x+dx,y=s.y+dy;if(!m.map[y]||!m.map[y][x]||m.map[y][x]==='#')fail('O aventureiro encontrou uma parede.');s={...s,x,y};frame({});}}else if(op==='coletar'){if(m.map[s.y][s.x]!=='T')fail('Chegue à gema antes de coletar.');s={...s,got:true};frame({});}else{s={...s,dir:(s.dir+(op==='direita'?1:3))%4};frame({});}}}catch(e){error=e.message;}return {frames,output,error,win:!error&&s.got,vars:{...vars}};
}
function mount(host,index,{valid=()=>true,onDone=()=>{},onBack=()=>{},done=[]}={}){
 const m=missions[index];let active=true,timer=0,runId=0,completed=false;
 host.innerHTML=`<style>
 .pa{font:15px Arial;color:#f7e3c1;background:radial-gradient(ellipse at top,#203756 0%,#111826 58%,#0a1019 100%);padding:14px;border:2px solid #b77b35;border-radius:14px;box-shadow:inset 0 0 35px #0008;min-height:100%}
 .pa *{box-sizing:border-box}.pa h2{margin:6px 0;color:#ffbe44;font-size:28px;letter-spacing:.4px;text-shadow:0 2px #1a120d}.pa h3{margin:5px 0 12px;color:#ffdca0}.pa button{border:1px solid #bf8b49;border-radius:8px;background:linear-gradient(#7b532b,#3b2618);color:#fff1d1;padding:10px;cursor:pointer;font-weight:bold;box-shadow:inset 0 1px #ffffff30,0 2px 4px #0006}.pa button:hover:not(:disabled){filter:brightness(1.18)}.pa button:disabled{opacity:.5;cursor:default}
 .pa-grid{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(320px,1fr);gap:14px;align-items:stretch}.pa-card{background:repeating-linear-gradient(0deg,#43291b 0px,#5f3b22 2px,#54341f 33px,#2b1a12 35px,#382317 37px);border:3px solid #b07c43;border-radius:12px;padding:12px;min-width:0;box-shadow:inset 0 0 15px #0008,0 4px 8px #0006}
 .pa-stage{position:relative;background:#171511;border:2px solid #8f6337;border-radius:8px;overflow:hidden}.pa canvas{width:100%;display:block;background:#181716;aspect-ratio:3/2}.pa-objectives{position:absolute;top:8px;left:8px;background:linear-gradient(115deg,#ffe7a7,#dfbd7e);color:#342319;border:2px solid #b77735;border-radius:8px;padding:8px 12px;font-size:12px;box-shadow:0 3px 10px #0008;pointer-events:none}.pa-objectives b{display:block;color:#734517;margin-bottom:4px}
 .pa textarea{resize:vertical;width:100%;min-height:250px;height:clamp(250px,37vh,420px);color:#251d50;background:radial-gradient(ellipse at 35% 40%,#fff5d8,#f0d7a3 85%);border:2px solid #c28c48;padding:12px;font:15px/1.65 monospace;tab-size:4;outline-color:#d98c23;border-radius:6px;box-shadow:inset 0 0 22px #b97b3e44}
 .pa pre{white-space:pre-wrap;background:#171b25;border:1px solid #9b733e;padding:10px;color:#a7e7bd;min-height:65px;max-height:120px;overflow:auto;margin:6px 0;border-radius:6px}.pa-nav{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0}.pa small{color:#e6cea8}.pa .primary{background:linear-gradient(#ffb442,#dd570a);border:2px solid #ffcf74;color:white;font-size:17px;flex:1;text-shadow:0 2px #854018}.pa [role=status]{min-height:24px;color:#ffe2a6}.pa-guide{background:linear-gradient(120deg,#263c68,#14233f);border:2px solid #7894ca;border-radius:10px;padding:12px;margin-top:10px}.pa-guide b{color:#ffc65b}.pa-victory{position:absolute;inset:0;z-index:10;background:#070a13cc;display:grid;place-items:center;padding:16px}.pa-victory[hidden]{display:none}.pa-victory article{width:min(440px,100%);text-align:center;padding:25px;background:repeating-linear-gradient(0deg,#51301a 0,#78502b 42px,#332012 44px);border:4px solid #d9a24e;box-shadow:0 10px 35px #000;border-radius:12px}.pa-victory h2{font-size:40px;color:#ffd05c}.pa-victory .gem{font-size:56px;color:#7ee8ff;text-shadow:0 0 20px #00bfff}.pa-rewards{display:flex;justify-content:center;gap:12px;margin:20px 0;flex-wrap:wrap}.pa-rewards span{background:#fff0c3;color:#58351b;border:2px solid #cb9346;padding:14px;font-weight:bold;border-radius:5px}.pa-legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px}.pa-legend div{background:#1d2533;border:1px solid #645844;padding:8px;border-radius:8px}@media(max-width:850px){.pa-grid{grid-template-columns:1fr}.pa textarea{height:240px}.pa-objectives{font-size:10px}}
 </style>
 <section class="pa">
 <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><small>SENAC TECH JOURNEY / SALA DE TI</small><h2>Python Academy · Jornada do Aventureiro</h2></div><button data-back>Voltar às atividades</button></div>
 <div class="pa-nav">${missions.map((v,i)=>`<span style="padding:8px;border:1px solid ${i===index?'#ffb45a':'#36546e'};border-radius:8px;color:${i===index?'#ffcc87':'#afc9dc'}">${done.includes(i)?'✓ ':''}0${i+1} ${v.name}</span>`).join('')}</div>
 <div class="pa-grid">
 <section class="pa-card"><h3>Missão 0${index+1} · ${m.name}</h3><div class="pa-stage"><canvas width="960" height="640" aria-label="Mapa da masmorra"></canvas><div class="pa-objectives"><b>⚑ OBJETIVOS DA MISSÃO</b>◇ Chegue até a gema<br>◇ Siga o caminho iluminado<br>◇ Evite as paredes e os espinhos<br><span data-goal>□ Colete a gema</span></div><div class="pa-victory" data-victory hidden><article><h2>VITÓRIA!</h2><div class="gem">◆</div><p>Você conquistou o tesouro do calabouço!</p><div class="pa-rewards"><span>100 XP*</span><span>+ 1 gema</span><span>✓ Missão concluída</span></div><small>*Pontuação ilustrativa desta missão.</small><p><button class="primary" data-continue>Continuar jornada →</button></p></article></div></div><div class="pa-guide"><b>✦ Mestre da Trilha</b><p>Guie o aventureiro escrevendo comandos simples em Python. O personagem se move como em um jogo de masmorra. Agora o caminho seguro aparece iluminado no chão, com setas douradas indicando a direção, e os espinhos ficam fora da rota principal.</p><p data-status role="status">Escreva o código para começar.</p></div></section>
 <section class="pa-card"><h3>⟨/⟩ Programação em Python · main.py</h3><small>Editor didático · comandos e variáveis</small><textarea spellcheck="false" aria-label="Código Python"># Minha missão\n</textarea><div class="pa-nav"><button class="primary" data-run>▶ RODAR</button><button data-reset>Reiniciar aventureiro</button><button data-hint>Dica</button></div><small>Variáveis em memória</small><pre data-vars aria-live="polite">Nenhuma variável definida.</pre><small>Console / execução</small><pre data-console aria-live="polite">Aguardando código...</pre></section></div>
 <section class="pa-card" style="margin-top:14px"><b>Comandos disponíveis · Introdução às variáveis</b><p>Uma variável guarda um valor. Experimente <code>passos = 4</code> e depois <code>robo.frente(passos)</code>. Use <code>print(passos)</code> para conferir o valor. Ajuste a quantidade para cada trecho da missão.</p><div class="pa-nav">${['robo.frente(1)','robo.direita()','robo.esquerda()','robo.coletar()','print("Olá!")','passos = 4','robo.frente(passos)','print(passos)'].map((v,i)=>`<button data-insert="${i}">${v.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</button>`).join('')}</div><div class="pa-legend"><div><b>robo.frente(n)</b><br><small>Anda a quantidade de passos.</small></div><div><b>robo.direita()</b><br><small>Gira o aventureiro para a direita.</small></div><div><b>robo.esquerda()</b><br><small>Gira o aventureiro para a esquerda.</small></div><div><b>robo.coletar()</b><br><small>Coleta a gema ao chegar no objetivo.</small></div></div><p data-tip hidden style="margin-top:10px">${m.hint}</p></section></section>`;
 const q=s=>host.querySelector(s),cv=q('canvas'),c=cv.getContext('2d'),editor=q('textarea'),status=q('[data-status]'),out=q('[data-console]'),run=q('[data-run]');let s=start(m);
 const W=960,H=640,cols=m.map[0].length,rows=m.map.length,tile=Math.min(96,Math.floor(700/cols),Math.floor(420/rows)),ox=(W-cols*tile)/2,oy=110+(420-rows*tile)/2;
 const rnd=(x,y,k=0)=>{const n=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return n-Math.floor(n)};
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const floorCells=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(m.map[y][x]!=='#')floorCells.push({x,y});
 const pathCells=findPath(m), pathSet=new Set(pathCells.map(p=>p.x+','+p.y));
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function strokeRect(x,y,w,h,color,lw=1){c.strokeStyle=color;c.lineWidth=lw;c.strokeRect(x,y,w,h)}
 function poly(points,fill,stroke,lw=1){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function glow(x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#00000000');circle(x,y,r,g)}
 function line(x1,y1,x2,y2,color,w=2){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
 function stoneBlock(x,y,w,h,seed,wall=false){const shade=wall?['#6d5b57','#7c655f','#8a7365','#61524e']:['#8f7d6d','#9b8878','#7d7064','#a89279'];const col=shade[Math.floor(rnd(x,y,seed)*shade.length)];poly([[x+4,y+2],[x+w-6,y+2],[x+w-2,y+8],[x+w-4,y+h-5],[x+w-11,y+h-2],[x+5,y+h-2],[x+2,y+h-8],[x+2,y+8]],col,'#433932',1.5);rect(x+7,y+5,w-14,3,'#cdb69833');rect(x+7,y+h-7,w-14,4,'#2c262277');for(let i=0;i<6;i++)rect(x+8+rnd(seed,i)*Math.max(10,w-18),y+9+rnd(i,seed)*Math.max(10,h-18),2+rnd(i,seed,9)*4,1,'#2f2a2744')}
 const scenery=document.createElement('canvas');scenery.width=W;scenery.height=H;const sc=scenery.getContext('2d');
 function withScene(draw){const old=c.canvas;const oldCtx=c;return draw(sc)}
 function sceneRect(x,y,w,h,color){sc.fillStyle=color;sc.fillRect(x,y,w,h)}
 function scenePoly(points,fill,stroke,lw=1){sc.beginPath();points.forEach((p,i)=>i?sc.lineTo(...p):sc.moveTo(...p));sc.closePath();if(fill){sc.fillStyle=fill;sc.fill()}if(stroke){sc.strokeStyle=stroke;sc.lineWidth=lw;sc.stroke()}}
 function sceneCircle(x,y,r,color){sc.fillStyle=color;sc.beginPath();sc.arc(x,y,r,0,Math.PI*2);sc.fill()}
 function sceneStone(x,y,w,h,seed,wall=false){const shade=wall?['#6d5b57','#7c655f','#8a7365','#61524e']:['#8f7d6d','#9b8878','#7d7064','#a89279'];const col=shade[Math.floor(rnd(x,y,seed)*shade.length)];scenePoly([[x+4,y+2],[x+w-6,y+2],[x+w-2,y+8],[x+w-4,y+h-5],[x+w-11,y+h-2],[x+5,y+h-2],[x+2,y+h-8],[x+2,y+8]],col,'#433932',1.5);sceneRect(x+7,y+5,w-14,3,'#cdb69833');sceneRect(x+7,y+h-7,w-14,4,'#2c262277');for(let i=0;i<6;i++)sceneRect(x+8+rnd(seed,i)*Math.max(10,w-18),y+9+rnd(i,seed)*Math.max(10,h-18),2+rnd(i,seed,9)*4,1,'#2f2a2744')}
 function buildScene(){
  sceneRect(0,0,W,H,'#15110f');
  const bgGrad=sc.createLinearGradient(0,0,0,H);bgGrad.addColorStop(0,'#3d3029');bgGrad.addColorStop(.38,'#241b18');bgGrad.addColorStop(1,'#110d0d');sceneRect(0,0,W,H,bgGrad);
  // Far stone wall
  for(let y=0;y<H;y+=40){for(let x=-20;x<W+20;x+=78)sceneStone(x+((Math.floor(y/40)%2)*38),y,74,38,1,true)}
  // Wooden beams and chains
  for(let i=0;i<6;i++){const bx=95+i*150;sceneRect(bx,0,16,H,'#261a13');sceneRect(bx+2,0,3,H,'#7e5430')} 
  for(let i=0;i<5;i++){const cx=150+i*180;for(let y=0;y<135;y+=24){sceneRect(cx,y,8,16,'#79716a');sceneRect(cx+3,y+14,2,14,'#342f2d')}}
  // Main arena frame
  sceneRect(ox-18,oy-24,cols*tile+36,rows*tile+44,'#251c17');sceneRect(ox-10,oy-16,cols*tile+20,rows*tile+28,'#402e24');
  const spikes=[];const torches=[];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const px=ox+x*tile,py=oy+y*tile,wall=m.map[y][x]==='#';
    if(wall){sceneRect(px,py,tile,tile,'#392d28');for(let j=0;j<2;j++)for(let k=0;k<2;k++)sceneStone(px+j*tile/2,py+k*tile/2,tile/2,tile/2,j+k+2,true);sceneRect(px+2,py+tile-8,tile-4,6,'#2b221e');if((x+y)%4===0){for(let j=0;j<8;j++)sceneCircle(px+8+rnd(x,y,j)*tile*.6,py+tile-8-rnd(y,x,j)*13,2+rnd(x,y,j+2)*3,['#70803d','#41502a','#89964a'][j%3])}if((x*2+y*3)%11===0&&torches.length<8)torches.push([px+tile/2,py+tile*.70]);if((x*5+y*7)%17===0){const z=tile*.42;sceneRect(px+tile*.3,py+tile*.3,z,z,'#6b4224');for(let j=0;j<4;j++)sceneRect(px+tile*.3+j*z/4,py+tile*.3,z/4-2,z,'#ae6f3a')}}
    else{sceneRect(px,py,tile,tile,'#7e6a5d');for(let j=0;j<2;j++)for(let k=0;k<2;k++)sceneStone(px+j*tile/2,py+k*tile/2,tile/2,tile/2,j+k+1,false);sceneRect(px,py,tile,3,'#352d28');if(m.map[y][x]!=='S'&&m.map[y][x]!=='T'&&!pathSet.has(x+','+y)&&rnd(x,y,99)>.63&&spikes.length<Math.max(3,Math.floor(floorCells.length/3)))spikes.push({x,y,phase:rnd(x,y,101)*Math.PI*2});if(rnd(x,y,77)>.8){sceneRect(px+tile*.72,py+tile*.17,5,tile*.42,'#6d4325');scenePoly([[px+tile*.60,py+tile*.16],[px+tile*.89,py+tile*.16],[px+tile*.86,py+tile*.30],[px+tile*.61,py+tile*.30]],'#96592a','#4f2d17')}}
  }
  // Front wooden rail
  sceneRect(40,H-72,W-80,20,'#3b271b');sceneRect(55,H-55,W-110,12,'#6c4728');
  return {spikes,torches,pathCells};
 }
 const sceneData=buildScene();
 function drawTorch(x,y,now){const phase=reduced?0:now/180;const flick=.82+.18*Math.sin(phase+x*.02);glow(x,y-10,tile*1.3,`rgba(255,141,32,${.34*flick})`);rect(x-5,y-4,10,22,'#352119');poly([[x-12,y-5],[x+12,y-5],[x+7,y+5],[x-7,y+5]],'#9b5a26','#2a1910');poly([[x-9,y-6],[x-13,y-20],[x-3,y-37-3*Math.sin(phase)],[x+2,y-25],[x+9,y-33],[x+13,y-16],[x+7,y-5]],'#ff8e1c');poly([[x-5,y-7],[x-6,y-19],[x+1,y-29],[x+7,y-13],[x+4,y-7]],'#fff1a0')}
 function drawSpikeTrap(px,py,anim){const baseY=py+tile*.82;rect(px+tile*.12,baseY,tile*.76,6,'#402f25');for(let i=0;i<5;i++){const sx=px+tile*.18+i*tile*.14;const h=tile*(.18+.08*anim*(i%2?1:.8));poly([[sx,baseY],[sx+tile*.07,baseY-h],[sx+tile*.14,baseY]],'#9bc9e6','#cfeeff')}}
function drawPath(now){const pulse=.55+.45*Math.sin(now/260);for(let i=0;i<sceneData.pathCells.length;i++){const cell=sceneData.pathCells[i],px=ox+cell.x*tile,py=oy+cell.y*tile;const isStart=m.map[cell.y][cell.x]==='S',isGoal=m.map[cell.y][cell.x]==='T';const hue=isGoal?'#6fe7ff':'#f6d17a';const alpha=isGoal?.30:.22+.12*pulse;glow(px+tile*.5,py+tile*.5,tile*.38,isGoal?'rgba(111,231,255,.28)':`rgba(246,209,122,${.15+.12*pulse})`);rect(px+tile*.14,py+tile*.14,tile*.72,tile*.72,`rgba(${isGoal?'111,231,255':'246,209,122'},${alpha})`);strokeRect(px+tile*.14,py+tile*.14,tile*.72,tile*.72,hue,3);if(i<sceneData.pathCells.length-1){const n=sceneData.pathCells[i+1];const cx=px+tile*.5,cy=py+tile*.5,nx=ox+n.x*tile+tile*.5,ny=oy+n.y*tile+tile*.5;line(cx,cy,nx,ny,hue,6);circle(cx,cy,5,hue);const mx=(cx+nx)/2,my=(cy+ny)/2;const dx=nx-cx,dy=ny-cy;const len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,pxv=-uy,pyv=ux;poly([[mx+ux*14,my+uy*14],[mx-ux*10+pxv*9,my-uy*10+pyv*9],[mx-ux*10-pxv*9,my-uy*10-pyv*9]],'#ffe8a6','#a86f18',2);}if(!isStart&&!isGoal){const cx=px+tile*.5,cy=py+tile*.58;poly([[cx-14,cy+4],[cx,cy-12],[cx+14,cy+4],[cx,cy+14]],'#ffe9a0','#9a6a1d',2);}}}
function drawFootprints(now){for(let i=0;i<footprints.length;i++){const f=footprints[i];const age=(now-f.t)/1000;if(age>1.6)continue;const alpha=Math.max(0,.42-age*.22);const px=ox+(f.x+.5)*tile,py=oy+(f.y+.7)*tile;const offset=((i%2)?-1:1)*7;circle(px-7,py+offset*.25,6,`rgba(120,228,255,${alpha})`);circle(px+7,py-offset*.25,6,`rgba(120,228,255,${alpha})`);circle(px-9,py-8+offset*.15,3,`rgba(220,248,255,${alpha})`);circle(px+9,py-8-offset*.15,3,`rgba(220,248,255,${alpha})`);glow(px,py,tile*.18,`rgba(120,228,255,${alpha*.35})`);}}
 function drawGem(px,py,now){const bob=reduced?0:Math.sin(now/280)*5;glow(px,py,tile*.85,'#79efff55');poly([[px,py-tile*.24+bob],[px+tile*.15,py-tile*.08+bob],[px+tile*.08,py+tile*.13+bob],[px,py+tile*.23+bob],[px-tile*.08,py+tile*.13+bob],[px-tile*.15,py-tile*.08+bob]],'#28c8f4','#d8fcff',2);poly([[px,py-tile*.24+bob],[px,py+tile*.23+bob],[px-tile*.15,py-tile*.08+bob]],'#8df0ff');poly([[px,py-tile*.24+bob],[px+tile*.15,py-tile*.08+bob],[px,py+tile*.23+bob]],'#0f7cd2');for(let i=0;i<4;i++)line(px+Math.cos(now/400+i)*tile*.28,py+Math.sin(now/450+i)*tile*.28+bob,px+Math.cos(now/400+i)*tile*.37,py+Math.sin(now/450+i)*tile*.37+bob,'#d8fcff',2)}
 function drawHero(px,py,dir,now,moving){const step=moving&&!reduced?Math.sin(now/95)*1:0;const sway=moving&&!reduced?Math.sin(now/130)*3:0;const facing=dir===2?-1:1; c.save(); c.translate(px,py); if(dir===2)c.scale(-1,1);
  glow(0,28,28,'#22b6ff33');
  // shadow
  c.fillStyle='rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0,31,20,8,0,0,Math.PI*2); c.fill();
  // legs
  rect(-10,12+step,8,18,'#4b2f1f'); rect(3,12-step,8,18,'#4b2f1f'); rect(-12,27+step,10,5,'#1b1411'); rect(3,27-step,10,5,'#1b1411');
  // torso and cape
  poly([[-20,11],[0,-10],[20,11],[12,23],[-12,23]],'#7c2e2a','#3c1412',2); poly([[-14,-4],[0,-20],[14,-4],[12,11],[-12,11]],'#2f86c9','#1a4e75',2);
  rect(-8,-1,16,14,'#efc372');
  // arms
  rect(-24,-2+sway*.08,10,18,'#efc372'); rect(14,2-sway*.08,10,18,'#efc372'); rect(-24,8+sway*.08,10,10,'#274763'); rect(14,12-sway*.08,10,10,'#274763');
  // head
  circle(0,-24,15,'#f3c89a'); circle(0,-31,15,'#5d3a22'); rect(-15,-28,30,9,'#5d3a22');
  // face
  circle(-5,-25,1.9,'#1f1714'); circle(5,-25,1.9,'#1f1714'); line(-3,-19,3,-19,'#8a5d4e',1.5);
  // belt and sword
  rect(-10,9,20,4,'#7d5126'); rect(14,18,4,17,'#6a6f7f'); rect(16,30,2,12,'#bcc4d5');
  // facing marker / torch highlight
  const arrow=[[0,-46],[8,-34],[-8,-34]]; if(dir===0)poly(arrow.map(([x,y])=>[x+30,y+32]),'#ffe16f','#d59a1a',1); if(dir===2)poly(arrow.map(([x,y])=>[-x-30,y+32]),'#ffe16f','#d59a1a',1); if(dir===1)poly(arrow.map(([x,y])=>[y*.55,x+8]),'#ffe16f','#d59a1a',1); if(dir===3)poly(arrow.map(([x,y])=>[-y*.55,-x-42]),'#ffe16f','#d59a1a',1);
  c.restore();
 }
 function drawHUD(now){
   // top right health / progress board
   const x=W-286,y=22,w=248,h=62; rect(x,y,w,h,'#17120ee0'); strokeRect(x,y,w,h,'#c8944d',2); rect(x+12,y+12,108,12,'#3b2820'); rect(x+12,y+12,108,12,'#56cb5c'); c.fillStyle='#ffdf9f'; c.font='bold 14px Arial'; c.fillText('Aventureiro',x+12,y+42); c.fillText('Vida',x+12,y+23); c.fillText('Missão 0'+(index+1),x+138,y+23); c.fillText('XP da fase: 100',x+138,y+42); c.fillText((s.got?'Gema coletada':'Coletar gema'),x+138,y+60);
   // bottom hint bar
   rect(18,H-46,W-36,28,'#17120ee8'); strokeRect(18,H-46,W-36,28,'#5f4b37',1); c.fillStyle='#ffe0a2'; c.font='bold 15px Arial'; c.fillText('Siga as setas douradas e o caminho iluminado para conduzir o aventureiro.',32,H-27);
 }
 let raf=0,shown={...s}; const footprints=[]; let lastFootCell='';
 function paint(now=performance.now()){
   c.drawImage(scenery,0,0);
   drawPath(now);
   for(const [tx,ty] of sceneData.torches) drawTorch(tx,ty,now);
   for(const spike of sceneData.spikes){const px=ox+spike.x*tile,py=oy+spike.y*tile;const anim=.5+.5*Math.sin(now/250+spike.phase);drawSpikeTrap(px,py,anim)}
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++) if(m.map[y][x]==='T'&&!s.got) drawGem(ox+(x+.5)*tile,oy+(y+.47)*tile,now);
   shown.x+=(s.x-shown.x)*(reduced?1:.28); shown.y+=(s.y-shown.y)*(reduced?1:.28);
   const cellKey=s.x+','+s.y; if(lastFootCell!==cellKey){ lastFootCell=cellKey; footprints.push({x:s.x,y:s.y,t:now}); if(footprints.length>18) footprints.shift(); }
   drawFootprints(now);
   const px=ox+(shown.x+.5)*tile,py=oy+(shown.y+.62)*tile; const moving=Math.abs(shown.x-s.x)>.005||Math.abs(shown.y-s.y)>.005;
   drawHero(px,py,s.dir,now,moving);
   if(s.got){const gy=oy+(s.y+.47)*tile;glow(px,gy-tile*.4,65,'rgba(126,232,255,.22)');for(let i=0;i<9;i++)line(px,gy-tile*.35,px+Math.cos(now/180+i)*42,gy-tile*.35+Math.sin(now/180+i)*42,'#8cf4ff',2)}
   const vignette=c.createRadialGradient(W/2,H/2,190,W/2,H/2,600); vignette.addColorStop(0,'#0000'); vignette.addColorStop(1,'#08060bb0'); rect(0,0,W,H,vignette);
   drawHUD(now);
   q('[data-goal]').textContent=s.got?'✓ Gema coletada':'□ Colete a gema';
 }
 function animate(now){if(!active||!host.isConnected||!host.contains(cv))return;paint(now);raf=requestAnimationFrame(animate)}
 function stop(){runId++;clearTimeout(timer);run.disabled=completed;}
 function reset(){stop();s=start(m);shown={...s};footprints.length=0;lastFootCell='';paint();status.textContent='Aventureiro na posição inicial. Siga as setas douradas e o caminho iluminado até a gema.';out.textContent='Aguardando código...';q('[data-vars]').textContent='Nenhuma variável definida.';q('[data-victory]').hidden=true;}
 q('[data-continue]').onclick=()=>{active=false;stop();cancelAnimationFrame(raf);onBack();};
 q('[data-back]').onclick=()=>{active=false;stop();cancelAnimationFrame(raf);onBack();};
 q('[data-reset]').onclick=reset; q('[data-hint]').onclick=()=>q('[data-tip]').hidden=false;
 host.querySelectorAll('[data-insert]').forEach(b=>b.onclick=()=>{const value=['robo.frente(1)','robo.direita()','robo.esquerda()','robo.coletar()','print("Olá!")','passos = 4','robo.frente(passos)','print(passos)'][+b.dataset.insert];editor.value+=(editor.value.endsWith('\n')?'':'\n')+value+'\n';editor.focus();});
 run.onclick=()=>{if(completed||!valid())return;reset();run.disabled=true;const token=++runId,result=execute(m,editor.value);let i=0;out.textContent='';function tick(){if(!active||!host.isConnected||token!==runId)return;if(!valid()){run.disabled=false;status.textContent='Aula pausada ou encerrada.';return;}if(i<result.frames.length){s=result.frames[i++];q('[data-vars]').textContent=Object.entries(s.vars||{}).map(([k,v])=>k+' = '+(typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'True':'False'):v)+'  ['+(typeof v==='string'?'str':typeof v==='boolean'?'bool':Number.isInteger(v)?'int':'float')+']').join('\n')||'Nenhuma variável definida.';paint();if(s.msg!==undefined)out.textContent+=s.msg+'\n';status.textContent='Executando linha '+s.line;timer=setTimeout(tick,230);return;}run.disabled=false;if(result.win){completed=true;run.disabled=true;status.textContent='✓ Missão concluída! Gema coletada.';out.textContent+='\nExecução concluída com sucesso.';onDone();q('[data-victory]').hidden=false;}else{status.textContent=result.error||'A gema ainda não foi coletada. Revise o código.';out.textContent+='\n'+status.textContent;}}tick();};
 paint();raf=requestAnimationFrame(animate);return ()=>{active=false;stop();cancelAnimationFrame(raf);};
}
const api={missions,start,execute,mount};if(typeof module!=='undefined')module.exports=api;else root.STJPython=api;
})(typeof window!=='undefined'?window:globalThis);
