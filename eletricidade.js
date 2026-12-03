(function(root){'use strict';
const lessons=[
 {name:'Conhecendo o multímetro',mode:'OFF',jack:'VΩ',power:false,red:'',black:'',value:'OFF · PRONTO',tip:'Identifique o visor, o seletor de função e as entradas. Para preparar o instrumento, deixe o seletor em OFF, a ponta preta em COM, a vermelha em VΩ e as pontas desconectadas do circuito.'},
 {name:'Tensão contínua',mode:'V DC',jack:'VΩ',power:true,red:'A',black:'B',value:'9.00 V',tip:'Meça a diferença de potencial da bateria virtual de 9 V: pontas em paralelo, vermelho no positivo A e preto no negativo B.'},
 {name:'Tensão alternada (AC)',mode:'V AC',jack:'VΩ',power:true,red:'A',black:'B',value:'6.00 V AC',tip:'Meça a tensão eficaz de uma fonte alternada virtual isolada de 6 V, em paralelo entre A e B. Não utilize tomadas reais.'},
 {name:'Resistência',mode:'Ω',jack:'VΩ',power:false,red:'A',black:'B',value:'100 Ω',tip:'Desligue a fonte. O resistor virtual de 100 Ω está isolado entre A e B. Meça sua resistência.'},
 {name:'Continuidade',mode:'Continuidade',jack:'VΩ',power:false,red:'A',black:'B',value:'0.3 Ω · BIP',tip:'Com a alimentação desligada, teste o condutor virtual entre A e B.'},
 {name:'Corrente contínua',mode:'mA DC',jack:'mA',power:true,red:'A',black:'B',value:'90.0 mA',tip:'Fonte de 9 V e resistor de 100 Ω. O circuito possui uma abertura A–B para o amperímetro em série. Desligue a fonte antes de conectar; depois ligue para medir.'}
];
function evaluate(i,s){const l=lessons[i];if(s.mode!==l.mode)return 'Selecione a função correta do multímetro.';if(s.jack!==l.jack)return 'Escolha a entrada correta para a ponta vermelha. A preta permanece em COM.';if(s.power!==l.power)return l.power?'Ligue a fonte virtual para medir.':'Desligue a fonte antes desta medição.';if(s.red!==l.red||s.black!==l.black)return l.mode==='OFF'?'Deixe as pontas desconectadas do circuito.':'Conecte a ponta vermelha em A e a preta em B.';return null;}
function open(d,close){
 let i=0,passed=new Set(),s;let ctx;
 const reset=()=>s={mode:'OFF',jack:'VΩ',power:false,red:'',black:'',connectedSafe:false};
 reset();
 d.style.cssText='position:absolute;inset:56px 1.5% 2%;z-index:25;background:#0d2842;border:1px solid #5e7f99;border-radius:16px;padding:14px;overflow:hidden;touch-action:pan-y;color:white;box-sizing:border-box';
 d.innerHTML=`<style>
 .el-shell{height:100%;display:grid;grid-template-columns:230px minmax(0,1fr);gap:14px;overflow:hidden}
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
       <section class="el-card">
         <svg viewBox="0 0 360 200" role="img" aria-label="Circuito virtual com pontos de prova A e B"><rect x="4" y="4" width="352" height="192" rx="10" fill="#0c2134"/><g id="el-circuit"></g><circle cx="110" cy="100" r="8" fill="#ef635d"/><circle cx="250" cy="100" r="8" fill="#c4d2e0"/><text x="110" y="83" fill="white" text-anchor="middle">A</text><text x="250" y="83" fill="white" text-anchor="middle">B</text><path id="el-redline" stroke="#ff6868" stroke-width="4" fill="none"/><path id="el-blackline" stroke="#a5bbd0" stroke-width="4" fill="none"/></svg>
         <label><input type="checkbox" id="el-power"> Fonte virtual ligada</label>
         <label>Ponta vermelha <select id="el-red"><option value="">Desconectada</option><option>A</option><option>B</option></select></label>
         <label>Ponta preta (COM) <select id="el-black"><option value="">Desconectada</option><option>A</option><option>B</option></select></label>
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
 const positions=[['OFF','OFF',0],['V DC','V⎓',60],['V AC','V~',120],['Ω','Ω',180],['Continuidade','BIP',240],['mA DC','mA⎓',300]];
 function choose(k,v){q(k).value=v;q(k).onchange();syncMeter();}
 function syncMeter(){const pos=positions.find(p=>p[0]===s.mode);q('knob').style.transform=`rotate(${pos[2]}deg)`;q('function').textContent=pos[0];q('dial').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===s.mode)));d.querySelectorAll('[data-jack]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jack===s.jack)));}
 for(const [mode,label,angle] of positions){const b=document.createElement('button');b.type='button';b.dataset.mode=mode;b.textContent=label;b.title=mode;b.setAttribute('aria-label',mode);const r=angle*Math.PI/180;b.style.left=(50+38*Math.sin(r))+'%';b.style.top=(50-40*Math.cos(r))+'%';b.onclick=()=>choose('mode',mode);q('dial').append(b);} 
 q('dial').addEventListener('wheel',e=>{e.preventDefault();const n=positions.findIndex(p=>p[0]===s.mode);choose('mode',positions[(n+(e.deltaY>0?1:5))%6][0]);},{passive:false});
 d.querySelectorAll('[data-jack]').forEach(b=>b.onclick=()=>choose('jack',b.dataset.jack));
 for(let j=0;j<lessons.length;j++){const b=document.createElement('button');b.innerHTML=`${j+1} · ${lessons[j].name}<small>${lessons[j].mode}</small>`;b.onclick=()=>{i=j;reset();render();};q('menu').append(b);} 
 function render(){
   const l=lessons[i];
   Array.from(q('menu').children).forEach((b,j)=>{b.setAttribute('aria-current',j===i?'step':'false');});
   q('progress').textContent=`Prática ${i+1}/${lessons.length} · ${passed.size}/${lessons.length} concluídas nesta sessão`;
   q('title').textContent=l.name;
   q('tip').textContent=l.tip;
   q('mode').value=s.mode;q('jack').value=s.jack;q('red').value=s.red;q('black').value=s.black;q('power').checked=s.power;
   syncMeter();q('display').textContent='OFF';q('feedback').textContent='';q('next').disabled=true;q('next').textContent=i===lessons.length-1?'Voltar à sala':'Próxima prática';
   q('circuit').innerHTML=l.mode==='OFF'?'<rect x="140" y="28" width="80" height="44" rx="5" fill="#e4a32e"/><text x="180" y="55" text-anchor="middle" fill="#14263a">OFF</text>':l.mode==='V AC'?'<path d="M110 100V40H250V100" stroke="#77b3d4" stroke-width="4" fill="none"/><circle cx="180" cy="40" r="23" fill="#e69c35"/><path d="M163 40Q172 23 180 40T197 40" fill="none" stroke="#14263a" stroke-width="3"/><text x="180" y="80" fill="white" text-anchor="middle">6 V AC</text>':l.mode==='V DC'?'<path d="M110 100V40H250V100" stroke="#77b3d4" stroke-width="4" fill="none"/><rect x="155" y="24" width="50" height="32" rx="3" fill="#e69c35"/><text x="180" y="45" text-anchor="middle" fill="#14263a">9 V</text>':l.mode==='Ω'?'<path d="M110 100H155M205 100H250" stroke="#77b3d4" stroke-width="4"/><rect x="155" y="88" width="50" height="24" fill="#d6b17b"/><text x="180" y="70" text-anchor="middle" fill="white">100 Ω</text>':l.mode==='Continuidade'?'<path d="M110 100H250" stroke="#77b3d4" stroke-width="5"/>':'<path d="M110 100V40H250V100" stroke="#77b3d4" stroke-width="4" fill="none"/><rect x="145" y="28" width="35" height="24" fill="#e69c35"/><rect x="195" y="28" width="35" height="24" fill="#d6b17b"/><text x="162" y="20" fill="white" text-anchor="middle">9 V</text><text x="212" y="20" fill="white" text-anchor="middle">100 Ω</text><text x="180" y="119" fill="white" text-anchor="middle">Abertura em série</text>';
   lines();
 }
 function lines(){q('redline').setAttribute('d',s.red?`M75 185 Q75 125 ${s.red==='A'?110:250} 100`:''),q('blackline').setAttribute('d',s.black?`M285 185 Q285 125 ${s.black==='A'?110:250} 100`:'');}
 for(const k of ['mode','jack','red','black','power'])q(k).onchange=()=>{if(lessons[i].mode==='mA DC'&&s.power&&k!=='power'){q(k).value=s[k];q('feedback').textContent='Desligue a fonte antes de alterar a ligação.';return;}s[k]=k==='power'?q(k).checked:q(k).value;lines();q('display').textContent=s.mode==='OFF'?'OFF':'—';q('next').disabled=true;q('feedback').textContent='';};
 q('test').onclick=()=>{const err=evaluate(i,s);q('feedback').textContent=err||'Medição correta!';q('feedback').style.color=err?'#ffbb75':'#7ce5aa';q('display').textContent=err?'—':lessons[i].value;q('next').disabled=!!err;if(!err){passed.add(i);q('progress').textContent=`Prática ${i+1}/${lessons.length} · ${passed.size}/${lessons.length} concluídas nesta sessão`;if(lessons[i].mode==='Continuidade')try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=850;g.gain.value=.07;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.25);}catch{}}};
 q('next').onclick=()=>{if(!passed.has(i))return;if(i===lessons.length-1){ctx?.close();close();return;}i++;reset();render();};
 q('exit').onclick=()=>{ctx?.close();close();};
 render();
}
const api={lessons,evaluate,open};if(typeof module!=='undefined')module.exports=api;else root.STJElectric=api;
})(typeof window!=='undefined'?window:globalThis);
