(function(root){'use strict';
const lessons=[
 {name:'Conhecendo o multímetro',mode:'OFF',jack:'VΩ',power:false,red:'',black:'',value:'OFF · PRONTO',tip:'Identifique o visor, o seletor de função e as entradas. Para preparar o instrumento, deixe o seletor em OFF, a ponta preta em COM, a vermelha em VΩ e as pontas desconectadas do circuito.'},
 {name:'Tensão contínua',mode:'V DC',jack:'VΩ',power:true,red:'A',black:'B',value:'9.00 V',tip:'Meça a diferença de potencial da bateria virtual de 9 V: pontas em paralelo, vermelho no positivo A e preto no negativo B.'},
 {name:'Tensão alternada (AC)',mode:'V AC',jack:'VΩ',power:true,red:'A',black:'B',value:'6.00 V AC',tip:'Meça a tensão eficaz de uma fonte alternada virtual isolada de 6 V, em paralelo entre A e B. Não utilize tomadas reais.'},
 {name:'Resistência',mode:'Ω',jack:'VΩ',power:false,red:'A',black:'B',value:'100 Ω',tip:'Desligue a fonte. O resistor virtual de 100 Ω está isolado entre A e B. Meça sua resistência.'},
 {name:'Continuidade',mode:'Continuidade',jack:'VΩ',power:false,red:'A',black:'B',value:'0.3 Ω · BIP',tip:'Com a alimentação desligada, teste o condutor virtual entre A e B.'},
 {name:'Corrente contínua',mode:'mA DC',jack:'mA',power:true,red:'A',black:'B',value:'90.0 mA',tip:'Fonte de 9 V e resistor de 100 Ω. O circuito possui uma abertura A–B para o amperímetro em série. Desligue a fonte antes de conectar; depois ligue para medir.'},
 {name:'Montagem na protoboard',mode:'V DC',jack:'VΩ',power:true,red:'A',black:'B',value:'2.00 V',tip:'Monte um circuito de 5 V com resistor de 330 Ω, LED e interruptor. Escolha cada componente e conecte seus dois terminais aos furos. Feche o interruptor, ligue a fonte e meça a tensão no LED.'}
];
// Modelo didático de topologia: três componentes em série entre + e −.
function boardCheck(parts,closed){
 const keys=['resistor','led','switch'];if(keys.some(k=>!parts[k]||parts[k].length!==2))return 'Instale resistor, LED e interruptor.';
 if(keys.some(k=>parts[k][0]===parts[k][1]))return 'Os dois terminais de cada peça devem ocupar nós diferentes.';
 let paths=[];function walk(node,used,path){if(node==='N'){paths.push(path);return;}for(const k of keys){if(used.includes(k))continue;const [a,b]=parts[k];if(a===node||b===node)walk(a===node?b:a,[...used,k],[...path,{k,forward:a===node}]);}}walk('P',[],[]);
 if(paths.length!==1||paths[0].length!==3)return 'Monte um único caminho em série entre + e −, sem desvios.';
 if(!paths[0].find(p=>p.k==='led').forward)return 'Inverta o LED: ânodo voltado ao positivo.';
 if(!closed)return 'Feche o interruptor.';return null;
}
function evaluate(i,s){const l=lessons[i];if(i===6){const err=boardCheck(s.parts||{},s.closed);if(err)return err;}if(s.mode!==l.mode)return 'Selecione a função correta do multímetro.';if(s.jack!==l.jack)return 'Escolha a entrada correta para a ponta vermelha. A preta permanece em COM.';if(s.power!==l.power)return l.power?'Ligue a fonte virtual para medir.':'Desligue a fonte antes desta medição.';if(s.red!==l.red||s.black!==l.black)return l.mode==='OFF'?'Deixe as pontas desconectadas do circuito.':'Conecte a ponta vermelha em A e a preta em B.';return null;}
function open(d,close){
 let i=0,passed=new Set(),s;let ctx,selected="red",drag=null;
 const reset=()=>s={mode:'OFF',jack:'VΩ',power:false,red:'',black:'',connectedSafe:false,parts:{},closed:false};
 reset();
 d.style.cssText='position:absolute;inset:56px 1.5% 2%;z-index:25;background:#0d2842;border:1px solid #5e7f99;border-radius:16px;padding:14px;overflow:hidden;touch-action:pan-y;color:white;box-sizing:border-box';
 d.innerHTML=`<style>
 .el-build-tools{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0}.el-build-tools button{font-size:11px!important;padding:5px!important}.el-build-tools button[aria-pressed=true]{outline:2px solid #fff}.el-build-status{font-size:11px;margin:3px 0;color:#c9e2ef}#el-build[hidden]{display:none}#el-build svg{max-height:132px;width:100%;touch-action:none}#el-left.el-building #el-board{max-height:112px}#el-left.el-building .el-note{display:none}#el-left.el-building label{margin:4px 0}#el-left.el-building .el-probe-status{margin:3px 0}.el-menu{gap:4px!important}.el-menu button{padding:7px!important} .el-shell{height:100%;display:grid;grid-template-columns:230px minmax(0,1fr);gap:14px;overflow:hidden}
 .el-sidebar,.el-main{min-height:0}
 .el-sidebar{background:#132f49;border:1px solid #426784;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px;overflow:hidden}
 .el-branding{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap}
 .el-branding b{color:#ffb04f}
 .el-progress{margin:0;font-size:13px;color:#c9d9e8}
 .el-menu{display:flex;flex-direction:column;gap:8px;overflow:hidden}
 .el-menu button{padding:10px 12px;border-radius:8px;text-align:left;background:#244763;color:#fff;border:1px solid #66849c;cursor:pointer;font:inherit;line-height:1.2}
 .el-menu button[aria-current=step]{background:#875419;border-color:#ffb04f}
 .el-menu small{display:block;color:#b9cfe4;font-size:11px;margin-top:3px}
 .el-main{display:flex;flex-direction:column;gap:12px;overflow:hidden}
 .el-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
 .el-top h2{margin:0;color:#fff;font-size:20px}
 .el-top p{margin:0;color:#d9e7f2;font-size:14px;max-width:900px}
 .el-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,.88fr);gap:14px;align-items:start;min-height:0;flex:1}
 .el-card{background:#17354f;border:1px solid #4c718d;border-radius:12px;padding:12px;min-width:0;min-height:0;overflow:hidden}
 .el-card label{display:block;margin:10px 0;font-size:14px}
 .el-card select,.el-card button{padding:9px;border-radius:6px;max-width:100%;font:inherit}
 .el-card select{background:#eaf0f5;color:#14263a}
 .el-card button{background:#f7941d;color:#102849;font-weight:bold;border:0;cursor:pointer}
 .el-card button:disabled{opacity:.45;cursor:default}
 .el-card svg{width:100%;max-height:240px;display:block}
 .el-display{background:#b7d4a4;color:#162d22;font:bold 27px monospace;padding:14px;text-align:right;border:7px solid #23333e;border-radius:8px}
 .el-meter{box-sizing:border-box;max-width:292px;margin:0 auto 8px;padding:12px 14px 14px;background:#e7a522;border:3px solid #a76b13;border-radius:24px;box-shadow:inset 0 0 0 5px #f5bd45,0 7px 14px #0005;color:#f4f6f7}
 .el-brand,.el-dial,.el-jacks,.el-function,.el-meter-note{background:#26333c}
 .el-brand{padding:8px 10px;border-radius:12px 12px 0 0;font:bold 14px monospace;letter-spacing:1px}.el-brand small{float:right;font-size:10px;color:#b7c5ce}
 .el-meter .el-display{margin:0;font-size:clamp(18px,2.4vw,28px);height:36px;padding:8px 10px;display:flex;align-items:center;justify-content:flex-end;white-space:nowrap;letter-spacing:1px;border:8px solid #26333c;border-radius:0}
 .el-dial{height:188px;position:relative;touch-action:none}
 .el-card .el-dial button{position:absolute;transform:translate(-50%,-50%);font:bold 11px monospace;padding:6px 5px;border:1px solid transparent;color:#f4f5f6;background:#35434c;white-space:nowrap;z-index:2}
 .el-card .el-dial button[aria-pressed=true]{background:#f4b533;color:#17252d;border-color:#ffe8a0}
 .el-knob{position:absolute;left:50%;top:50%;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#53616a,#1c242a 72%);box-shadow:0 0 0 5px #151e24,0 0 0 7px #61707a,0 5px 8px #0009;transition:transform .12s;pointer-events:none}
 .el-knob span{display:block;position:absolute;left:36px;top:6px;width:20px;height:64px;background:linear-gradient(90deg,#77848b,#b0bcc2,#52616a);border-radius:7px}
 .el-knob span:before{content:'';position:absolute;top:3px;left:5px;width:10px;height:8px;background:#f5b52f;border-radius:2px}
 .el-function{text-align:center;font:bold 12px monospace;color:#f5cf75;padding:0 0 8px}
 .el-jacks{display:flex;justify-content:space-around;gap:8px;padding:10px 6px}.el-card .el-jacks button,.el-com{display:flex;flex-direction:column;align-items:center;gap:6px;background:transparent;color:#fff;font:bold 12px monospace;padding:4px;border:1px solid transparent;border-radius:7px}
 .el-jacks i{display:block;width:24px;height:24px;border:5px solid #d64c43;background:#10151a;border-radius:50%;box-sizing:border-box;box-shadow:0 0 0 2px #84919a}
 .el-com i{border-color:#15191c;background:#0b0e11;box-shadow:0 0 0 2px #84919a,inset 0 0 0 4px #454d52}
 .el-card .el-jacks button[aria-pressed=true] i{background:#ef6053;box-shadow:0 0 0 3px #ffd67b}
 .el-meter-note{display:block;text-align:center;font-size:10px;padding:6px;border-radius:0 0 10px 10px}
 .el-help{font-size:12px;color:#c2d7e5;margin:6px 0 10px}
 .el-card select[hidden]{display:none}
 .el-probe{cursor:grab;touch-action:none;outline:none}.el-probe:active{cursor:grabbing}.el-probe:focus-visible .probe-grip{stroke:#fff;stroke-width:3}.el-terminal{cursor:pointer;touch-action:none}.el-terminal:focus-visible{stroke:#fff;stroke-width:3}.el-probe-tools{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.el-card .el-probe-tools button{font-size:12px;padding:7px;background:#244763;color:white;border:1px solid #66849c}.el-card .el-probe-tools button[aria-pressed=true]{border-color:#ffba55;background:#875419}.el-circuit-board{touch-action:none}.el-probe-status{font-size:12px;color:#c9d9e8;margin:5px 0}.el-card .el-probe-tools button:disabled{opacity:.45}.el-card svg{max-height:clamp(145px,32vh,240px)}
 .el-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
 .el-feedback{min-height:22px;margin:8px 0 6px;font-size:14px}
 .el-note{font-size:11px;color:#c9d8e4;display:block;line-height:1.35}
 .el-title{margin:0 0 6px 0;color:#fff;font-size:16px}
 .el-tip{margin:0 0 10px 0;color:#dce7f1;line-height:1.35;font-size:14px}
 @media(max-width:980px){.el-shell{grid-template-columns:1fr}.el-sidebar{max-height:none}.el-menu{display:grid;grid-template-columns:1fr 1fr;overflow:auto}.el-grid{grid-template-columns:1fr}.el-main{overflow:auto}}
 @media(max-height:760px) and (min-width:981px){.el-sidebar{padding:10px}.el-menu button{padding:8px 10px;font-size:13px}.el-grid{gap:10px}.el-card{padding:10px}.el-card svg{max-height:200px}.el-dial{height:170px}.el-meter{max-width:270px;padding:10px 12px 12px}.el-top h2{font-size:18px}.el-top p,.el-card label,.el-tip{font-size:13px}.el-actions button{padding:8px 10px}}
 </style>
 <div class="el-shell">
   <aside class="el-sidebar">
     <div class="el-branding"><b>LABORATÓRIO DE ELETRICIDADE</b><button class="stj-activity-exit" id="el-exit">Sair da atividade</button></div>
     <p id="el-progress" class="el-progress"></p>
     <nav id="el-menu" class="el-menu" aria-label="Escolher prática"></nav>
   </aside>
   <main class="el-main">
     <header class="el-top"><div><h2 id="el-title"></h2><p id="el-tip"></p></div></header>
     <div class="el-grid">
       <section class="el-card" id="el-left">
         <div id="el-build" hidden></div>
         <svg id="el-board" class="el-circuit-board" viewBox="0 0 360 220" role="group" aria-label="Circuito virtual e pontas de prova arrastáveis"><defs><linearGradient id="el-metal" x2="0" y2="1"><stop stop-color="#f0f5fa"/><stop offset="1" stop-color="#8395a4"/></linearGradient><linearGradient id="el-battery" x2="1" y2="0"><stop stop-color="#9d702b"/><stop offset=".45" stop-color="#efc16b"/><stop offset="1" stop-color="#a7752e"/></linearGradient></defs><rect x="4" y="4" width="352" height="212" rx="10" fill="#0c2134"/><g id="el-circuit"></g><path id="el-redline" stroke="#ef514d" stroke-width="4" fill="none" pointer-events="none"/><path id="el-blackline" stroke="#778795" stroke-width="5" fill="none" pointer-events="none"/><g id="el-terminals"><circle data-terminal="A" class="el-terminal" tabindex="0" role="button" aria-label="Ponto A" cx="110" cy="100" r="12" fill="#ef635d" stroke="#f8b4a9" stroke-width="2"/><circle data-terminal="B" class="el-terminal" tabindex="0" role="button" aria-label="Ponto B" cx="250" cy="100" r="12" fill="#b8c5d0" stroke="#e5edf4" stroke-width="2"/><text x="110" y="80" fill="white" text-anchor="middle" pointer-events="none">A</text><text x="250" y="80" fill="white" text-anchor="middle" pointer-events="none">B</text></g><g id="el-probes"></g><text x="180" y="211" text-anchor="middle" fill="#9eb7cc" font-size="10" pointer-events="none">Arraste as pontas metálicas até A ou B</text></svg>
         <label><input type="checkbox" id="el-power"> Fonte virtual ligada</label>
         <div class="el-probe-tools"><button type="button" data-probe-choice="red" aria-pressed="true">🔴 Vermelha</button><button type="button" data-probe-choice="black" aria-pressed="false">⚫ Preta</button><button type="button" id="el-disconnect">Desconectar selecionada</button></div>
         <p class="el-probe-status" id="el-probe-status" aria-live="polite"></p>
         <small class="el-note">Arraste com mouse ou toque. Alternativa: selecione a ponta e clique no ponto A ou B.</small>
       </section>
       <section class="el-card">
         <div class="el-meter" role="group" aria-label="Multímetro digital virtual"><div class="el-brand">TECH METER <small>DM-01</small></div><div class="el-display" id="el-display">OFF</div><div class="el-dial" id="el-dial" aria-label="Seletor rotativo"><div class="el-knob" id="el-knob"><span></span></div></div><div class="el-function" id="el-function">OFF</div><div class="el-jacks"><button type="button" data-jack="mA" title="Entrada de corrente"><i></i>mA</button><div class="el-com"><i></i>COM</div><button type="button" data-jack="VΩ" title="Entrada de tensão e resistência"><i></i>VΩ</button></div><small class="el-meter-note">Preta: COM · Vermelha: entrada selecionada</small><select id="el-mode" hidden><option>OFF</option><option>V DC</option><option>V AC</option><option>Ω</option><option>Continuidade</option><option>mA DC</option></select><select id="el-jack" hidden><option>VΩ</option><option>mA</option></select></div>
         <p class="el-help">Clique nas posições do seletor ou use a roda do mouse. Clique na entrada vermelha desejada.</p>
         <div class="el-actions"><button id="el-test">Realizar medição</button><button id="el-next" disabled>Próxima prática</button></div>
         <p id="el-feedback" class="el-feedback" role="status"></p>
         <small class="el-note">Simulação educativa de baixa tensão. Não utilize estes exercícios como instruções para medir tomadas ou redes elétricas reais.</small>
       </section>
     </div>
   </main>
 </div>`;
 const q=id=>d.querySelector('#el-'+id);
 let part='resistor',first=null;
 const nodes=['P','N','1','2','3','4'];
 function drawBuild(){const host=q('build');if(i!==6)return;const colors={resistor:'#bd8c4d',led:'#e44b45',switch:'#526f88'};const names={resistor:'Resistor 330 Ω',led:'LED (A → K)',switch:'Interruptor'};
 const x=n=>30+nodes.indexOf(n)*60;
 const active=s.power&&!boardCheck(s.parts,s.closed);
 host.innerHTML=`<div class="el-build-tools">${Object.keys(names).map(k=>`<button data-part="${k}" aria-pressed="${part===k}">${names[k]}</button>`).join('')}<button id="el-switch">${s.closed?'Abrir':'Fechar'} chave</button><button id="el-clear">Limpar</button></div><svg viewBox="0 0 360 140" aria-label="Protoboard virtual de seis nós"><rect x="4" y="4" width="352" height="132" rx="8" fill="#d6dce0"/>${nodes.map((n,j)=>`<g data-node="${n}" tabindex="0" role="button" aria-label="Nó ${n}"><rect x="${x(n)-23}" y="10" width="46" height="116" rx="4" fill="${first===n?'#fbd36b':'#b8c5ce'}"/><text x="${x(n)}" y="25" text-anchor="middle" font-size="12" font-weight="bold" fill="${j===0?'#b92424':'#152b40'}">${j===0?'+5V':j===1?'GND':n}</text>${[40,55,70,85,100,115].map(y=>`<circle cx="${x(n)}" cy="${y}" r="4" fill="#26333c"/>`).join('')}</g>`).join('')}${Object.entries(s.parts).map(([k,[a,b]])=>{const y=44+Object.keys(names).indexOf(k)*32,mid=(x(a)+x(b))/2;return `<g pointer-events="none"><path d="M${x(a)} ${y}H${x(b)}" stroke="#555" stroke-width="3"/><rect x="${mid-19}" y="${y-8}" width="38" height="16" rx="4" fill="${k==='led'&&active?'#53ee78':colors[k]}" stroke="#222"/><text x="${mid}" y="${y+4}" text-anchor="middle" fill="white" font-size="10">${k==='led'?(x(a)<x(b)?'A→K':'K←A'):k==='resistor'?'330Ω':s.closed?'ON':'OFF'}</text></g>`;}).join('')}</svg><p class="el-build-status">${first?'Escolha o segundo nó.':'Escolha uma peça e dois nós. LED: ânodo primeiro.'} ${active?'● LED aceso.':''}</p>`;
 host.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{part=b.dataset.part;first=null;drawBuild();});
 function edit(fn){if(s.power){q('feedback').textContent='Desligue a fonte antes de alterar a montagem.';return;}fn();q('next').disabled=true;q('display').textContent='—';drawBuild();}
 host.querySelectorAll('[data-node]').forEach(g=>{const pick=()=>edit(()=>{const n=g.dataset.node;if(first===null)first=n;else{if(n!==first)s.parts[part]=[first,n];first=null;}});g.onclick=pick;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick();}};});
 q('switch').onclick=()=>{s.closed=!s.closed;q('next').disabled=true;q('display').textContent='—';drawBuild();};q('clear').onclick=()=>edit(()=>{s.parts={};s.closed=false;first=null;});}

 const positions=[['OFF','OFF',0],['V DC','V⎓',60],['V AC','V~',120],['Ω','Ω',180],['Continuidade','BIP',240],['mA DC','mA⎓',300]];
 function choose(k,v){q(k).value=v;q(k).onchange();syncMeter();}
 function syncMeter(){const pos=positions.find(p=>p[0]===s.mode);q('knob').style.transform=`rotate(${pos[2]}deg)`;q('function').textContent=pos[0];q('dial').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===s.mode)));d.querySelectorAll('[data-jack]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jack===s.jack)));}
 for(const [mode,label,angle] of positions){const b=document.createElement('button');b.type='button';b.dataset.mode=mode;b.textContent=label;b.title=mode;b.setAttribute('aria-label',mode);const r=angle*Math.PI/180;b.style.left=(50+38*Math.sin(r))+'%';b.style.top=(50-40*Math.cos(r))+'%';b.onclick=()=>choose('mode',mode);q('dial').append(b);} 
 q('dial').addEventListener('wheel',e=>{e.preventDefault();const n=positions.findIndex(p=>p[0]===s.mode);choose('mode',positions[(n+(e.deltaY>0?1:5))%6][0]);},{passive:false});
 d.querySelectorAll('[data-jack]').forEach(b=>b.onclick=()=>choose('jack',b.dataset.jack));
 for(let j=0;j<lessons.length;j++){const b=document.createElement('button');b.innerHTML=`${j+1} · ${lessons[j].name}<small>${lessons[j].mode}</small>`;b.onclick=()=>{i=j;reset();render();};q('menu').append(b);} 
 function render(){
   const l=lessons[i];first=null;q('build').hidden=i!==6;q('left').classList.toggle('el-building',i===6);drawBuild();
   Array.from(q('menu').children).forEach((b,j)=>{b.setAttribute('aria-current',j===i?'step':'false');});
   q('progress').textContent=`Prática ${i+1}/${lessons.length} · ${passed.size}/${lessons.length} concluídas nesta sessão`;
   q('title').textContent=l.name;
   q('tip').textContent=l.tip;
   q('mode').value=s.mode;q('jack').value=s.jack;drag=null;q('power').checked=s.power;
   syncMeter();q('display').textContent='OFF';q('feedback').textContent='';q('next').disabled=true;q('next').textContent=i===lessons.length-1?'Voltar à sala':'Próxima prática';
   q('circuit').innerHTML=l.mode==='OFF'?'<rect x="140" y="28" width="80" height="44" rx="5" fill="#e4a32e"/><text x="180" y="55" text-anchor="middle" fill="#14263a">OFF</text>':l.mode==='V AC'?'<path d="M110 100V40H250V100" stroke="#77b3d4" stroke-width="4" fill="none"/><circle cx="180" cy="40" r="23" fill="#e69c35"/><path d="M163 40Q172 23 180 40T197 40" fill="none" stroke="#14263a" stroke-width="3"/><text x="180" y="80" fill="white" text-anchor="middle">6 V AC</text>':l.mode==='V DC'?'<path d="M110 100V40H250V100" stroke="#77b3d4" stroke-width="4" fill="none"/><rect x="143" y="19" width="74" height="48" rx="5" fill="url(#el-battery)" stroke="#f4d28c"/><rect x="146" y="42" width="68" height="23" rx="3" fill="#263746"/><rect x="137" y="31" width="7" height="13" fill="url(#el-metal)"/><rect x="217" y="28" width="8" height="19" fill="url(#el-metal)"/><text x="180" y="39" text-anchor="middle" fill="#14263a" font-weight="bold">9 V</text><text x="180" y="57" text-anchor="middle" fill="white" font-size="10">BATERIA DC</text><text x="94" y="100" fill="#ffaaa0" text-anchor="end">+</text><text x="266" y="100" fill="white">−</text>':l.mode==='Ω'?'<path d="M110 100H155M205 100H250" stroke="#77b3d4" stroke-width="4"/><rect x="150" y="86" width="60" height="28" rx="12" fill="#d6b17b" stroke="#f4d4a0"/><path d="M164 87V113" stroke="#784329" stroke-width="5"/><path d="M174 87V113" stroke="#171a20" stroke-width="5"/><path d="M184 87V113" stroke="#784329" stroke-width="5"/><path d="M200 89V111" stroke="#c5a14e" stroke-width="4"/><text x="180" y="70" text-anchor="middle" fill="white">100 Ω</text>':l.mode==='Continuidade'?'<path d="M110 100C140 100 140 48 180 48S220 100 250 100" stroke="#121b24" stroke-width="10" fill="none"/><path d="M110 100C140 100 140 48 180 48S220 100 250 100" stroke="#46a8d5" stroke-width="6" fill="none"/>':'<path d="M110 100V40H250V100" stroke="#77b3d4" stroke-width="4" fill="none"/><rect x="145" y="28" width="35" height="24" fill="#e69c35"/><rect x="195" y="28" width="35" height="24" fill="#d6b17b"/><text x="162" y="20" fill="white" text-anchor="middle">9 V</text><text x="212" y="20" fill="white" text-anchor="middle">100 Ω</text><text x="180" y="119" fill="white" text-anchor="middle">Abertura em série</text>';
   if(i===6)q('circuit').innerHTML='<path d="M110 100H160M200 100H250" stroke="#77b3d4" stroke-width="4"/><path d="M160 85L195 100L160 115Z M195 85V115" stroke="#e8a64b" fill="none" stroke-width="3"/><text x="180" y="45" fill="white" text-anchor="middle">LED · pontos de teste A/K</text>';
   lines();
 }
 const board=q('board'), NS='http://www.w3.org/2000/svg', probes={};
 const home={red:{x:75,y:157},black:{x:285,y:157}};
 function point(k){return drag?.key===k?drag.point:s[k]?{x:s[k]==='A'?110:250,y:100}:home[k];}
 function selectProbe(k){selected=k;d.querySelectorAll('[data-probe-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.probeChoice===k)));}
 function connect(k,v){if(lessons[i].mode==='mA DC'&&s.power){q('feedback').textContent='Desligue a fonte antes de alterar a ligação.';q('feedback').style.color='#ffbb75';lines();return;}s[k]=v;lines();q('display').textContent=s.mode==='OFF'?'OFF':'—';q('next').disabled=true;q('feedback').textContent='';}
 function coords(e){const m=board.getScreenCTM();if(!m)return null;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());return {x:Math.max(10,Math.min(350,p.x)),y:Math.max(12,Math.min(175,p.y))};}
 for(const k of ['red','black']){const g=document.createElementNS(NS,'g');g.classList.add('el-probe');g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',k==='red'?'Ponta vermelha':'Ponta preta');g.innerHTML=`<rect x="-14" y="-5" width="28" height="50" fill="transparent"/><path d="M0 0L-2 12H2Z" fill="url(#el-metal)"/><rect class="probe-grip" x="-6" y="11" width="12" height="31" rx="4" fill="${k==='red'?'#df413d':'#172029'}" stroke="${k==='red'?'#ff8b82':'#8797a5'}"/><path d="M-4 25H4M-4 29H4M-4 33H4" stroke="#ffffff44"/><rect x="-3" y="40" width="6" height="6" rx="2" fill="#172029"/>`;q('probes').append(g);probes[k]=g;
 g.addEventListener('pointerdown',e=>{if(drag||e.button!==0)return;selectProbe(k);if(lessons[i].mode==='mA DC'&&s.power){connect(k,s[k]);return;}const p=coords(e);if(!p)return;drag={key:k,id:e.pointerId,point:{...point(k)},offset:{x:point(k).x-p.x,y:point(k).y-p.y}};g.setPointerCapture(e.pointerId);e.preventDefault();});
 g.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId||drag.key!==k)return;const p=coords(e);if(p){drag.point={x:Math.max(10,Math.min(350,p.x+drag.offset.x)),y:Math.max(12,Math.min(175,p.y+drag.offset.y))};lines();}});
 g.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId||drag.key!==k)return;const p=drag.point;drag=null;const target=Math.hypot(p.x-110,p.y-100)<25?'A':Math.hypot(p.x-250,p.y-100)<25?'B':'';connect(k,target);});
 g.addEventListener('lostpointercapture',()=>{if(drag?.key===k){drag=null;lines();}});g.addEventListener('pointercancel',()=>{drag=null;lines();});g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectProbe(k);}});
 }
 d.querySelectorAll('[data-probe-choice]').forEach(b=>b.onclick=()=>selectProbe(b.dataset.probeChoice));q('disconnect').onclick=()=>connect(selected,'');
 board.querySelectorAll('[data-terminal]').forEach(t=>{t.addEventListener('click',()=>connect(selected,t.dataset.terminal));t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();connect(selected,t.dataset.terminal);}});});
 function lines(){for(const k of ['red','black']){const p=point(k),anchor=k==='red'?325:35;probes[k].setAttribute('transform',`translate(${p.x} ${p.y})`);q(k+'line').setAttribute('d',`M${anchor} 202 C${anchor} 182 ${p.x} 218 ${p.x} ${p.y+43}`);}q('probe-status').textContent=`Vermelha: ${s.red||'desconectada'} · Preta: ${s.black||'desconectada'}`;}
 for(const k of ['mode','jack','power'])q(k).onchange=()=>{if(lessons[i].mode==='mA DC'&&s.power&&k!=='power'){q(k).value=s[k];q('feedback').textContent='Desligue a fonte antes de alterar a ligação.';return;}s[k]=k==='power'?q(k).checked:q(k).value;lines();q('display').textContent=s.mode==='OFF'?'OFF':'—';q('next').disabled=true;q('feedback').textContent='';drawBuild();};
 q('test').onclick=()=>{const err=evaluate(i,s);q('feedback').textContent=err||'Medição correta!';q('feedback').style.color=err?'#ffbb75':'#7ce5aa';q('display').textContent=err?'—':lessons[i].value;q('next').disabled=!!err;if(!err){passed.add(i);q('progress').textContent=`Prática ${i+1}/${lessons.length} · ${passed.size}/${lessons.length} concluídas nesta sessão`;if(lessons[i].mode==='Continuidade')try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=850;g.gain.value=.07;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.25);}catch{}}};
 q('next').onclick=()=>{if(!passed.has(i))return;if(i===lessons.length-1){ctx?.close();close();return;}i++;reset();render();};
 q('exit').onclick=()=>{ctx?.close();close();};
 render();
}
const api={lessons,evaluate,boardCheck,open};if(typeof module!=='undefined')module.exports=api;else root.STJElectric=api;
})(typeof window!=='undefined'?window:globalThis);
