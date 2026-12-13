(function(root){'use strict';
// All incidents, telemetry and controls are fictional, local and inert.
const modules=[
 {id:'c0',name:'Malware por e-mail',icon:'✉️',scenario:'Funcionário na mesa com e-mail suspeito',simTitle:'Simulação visual: e-mail suspeito',simText:'Um funcionário está sentado na mesa com o servidor de e-mail aberto. A proposta é mostrar os dois lados: clicar no e-mail suspeito e não clicar.',cases:[
   {event:'Chegou um e-mail suspeito com anexo urgente',evidence:'Remetente desconhecido; assunto: "Atualize sua senha agora"; anexo executável; tom de urgência.',options:['Clicar no e-mail e abrir o anexo','Não clicar, denunciar e confirmar pelo canal oficial','Encaminhar para os colegas abrirem'],correct:1},
   {event:'O e-mail foi aberto e o computador apresentou comportamento malicioso',evidence:'Tela com alerta, execução suspeita, lentidão e tentativa de alterar arquivos locais.',options:['Continuar usando o computador normalmente','Isolar a máquina e avisar a equipe de TI/segurança','Desativar o antivírus para liberar o anexo'],correct:1}
 ]},
 {id:'c1',name:'Phishing',icon:'🎣',scenario:'Caixa de entrada e validação do remetente',simTitle:'Simulação de tentativa de golpe',simText:'Analise a caixa de entrada, identifique urgência artificial e valide o remetente antes de agir.',cases:[
   {event:'Mensagem: sua conta será bloqueada hoje. Confirme sua senha.',evidence:'Remetente: suporte@conta-exemplo.invalid; urgência; solicitação de senha.',options:['Responder com a senha','Denunciar e verificar pelo canal oficial','Abrir o endereço recebido'],correct:1},
   {event:'Mensagem de fornecedor solicita alteração urgente de dados bancários.',evidence:'Remetente semelhante ao habitual; dados de pagamento alterados.',options:['Confirmar por telefone já cadastrado','Pagar imediatamente','Encaminhar para todos'],correct:0}
 ]},
 {id:'c2',name:'Engenharia social',icon:'👥',scenario:'Central de atendimento e validação de identidade',simTitle:'Simulação de manipulação social',simText:'A ameaça se aproveita de confiança, autoridade e pressa. Observe o pedido e valide a identidade.',cases:[
   {event:'Pessoa por telefone afirma ser do suporte e pede código MFA.',evidence:'Identidade não confirmada; pedido de código temporário.',options:['Informar o código','Desativar MFA','Recusar e confirmar pelo suporte oficial'],correct:2},
   {event:'Visitante pede acesso à sala de servidores alegando emergência.',evidence:'Sem identificação nem autorização registrada.',options:['Acompanhar sem registro','Validar autorização com responsável','Entregar o crachá'],correct:1}
 ]},
 {id:'c3',name:'Malware',icon:'🦠',scenario:'Estação de trabalho com alerta de ameaça',simTitle:'Simulação de contaminação local',simText:'O foco é observar sinais de execução suspeita e decidir as ações de contenção.',cases:[
   {event:'Antivírus detectou arquivo suspeito após instalação não autorizada.',evidence:'PC-03: alerta de execução suspeita; arquivo em quarentena.',options:['Isolar e informar a equipe de segurança','Restaurar o arquivo','Desativar a proteção'],correct:0},
   {event:'Vários computadores apresentam alertas semelhantes.',evidence:'PC-02, PC-04 e PC-05: indicadores coincidentes.',options:['Ignorar os demais','Investigar o alcance e conter os afetados','Compartilhar o arquivo'],correct:1}
 ]},
 {id:'c4',name:'Ransomware',icon:'🔒',scenario:'Arquivos corporativos bloqueados',simTitle:'Simulação de arquivos indisponíveis',simText:'Veja o impacto do sequestro de arquivos e pratique a resposta adequada sem pagar resgate.',cases:[
   {event:'Arquivos ficaram inacessíveis e apareceu pedido de resgate.',evidence:'PC-02: alterações em massa; backup offline disponível.',options:['Conectar o backup agora','Isolar o equipamento e acionar resposta','Apagar os registros'],correct:1},
   {event:'A ameaça foi removida e existe backup validado.',evidence:'Equipe autorizou recuperação em ambiente limpo.',options:['Restaurar e verificar integridade','Reativar tudo sem verificar','Excluir o backup'],correct:0}
 ]},
 {id:'c5',name:'Segurança de senhas',icon:'🔑',scenario:'Monitor de autenticação',simTitle:'Simulação de credenciais em risco',simText:'Observe tentativas de acesso e vazamento de senha para decidir como proteger a conta.',cases:[
   {event:'Conta com muitas tentativas de login malsucedidas.',evidence:'Monitor fictício: 120 falhas em cinco minutos.',options:['Desativar logs','Permitir tentativas ilimitadas','Limitar tentativas e investigar'],correct:2},
   {event:'Uma senha reutilizada apareceu em alerta de vazamento.',evidence:'Conta corporativa: MFA ainda desligado.',options:['Trocar por senha única e ativar MFA','Reutilizar a senha antiga','Enviar a senha por mensagem'],correct:0}
 ]},
 {id:'c6',name:'Ataques de rede',icon:'🌐',scenario:'Conexões e certificados',simTitle:'Simulação de risco em rede',simText:'A prática foca em Wi-Fi suspeito e avisos de certificado.',cases:[
   {event:'Rede Wi‑Fi desconhecida imita o nome da rede da empresa.',evidence:'SSID parecido; ponto de acesso não autorizado.',options:['Conectar e ignorar avisos','Não conectar e comunicar à TI','Desativar criptografia'],correct:1},
   {event:'Navegador exibe aviso de certificado em sistema interno.',evidence:'Identidade do servidor não validada.',options:['Ignorar sempre','Enviar credenciais','Interromper acesso e verificar com TI'],correct:2}
 ]},
 {id:'c7',name:'DoS e DDoS',icon:'📈',scenario:'Disponibilidade de serviços',simTitle:'Simulação de sobrecarga no portal',simText:'Observe telemetria fictícia de alto volume e pratique mitigação defensiva.',cases:[
   {event:'Portal fica lento com volume anormal de requisições.',evidence:'Telemetria fictícia: tráfego 10 vezes acima da referência.',options:['Acionar mitigação e monitorar disponibilidade','Desligar monitoramento','Atacar a origem'],correct:0},
   {event:'Serviço continua sobrecarregado mesmo após filtragem inicial.',evidence:'Capacidade saturada; provedor disponível.',options:['Apagar registros','Coordenar proteção adicional com provedor','Liberar todo tráfego'],correct:1}
 ]},
 {id:'c8',name:'Segurança de aplicações',icon:'💻',scenario:'Aplicação web em revisão',simTitle:'Simulação de falhas de aplicação',simText:'Examine falhas típicas de entrada e saída de dados em sistemas.',cases:[
   {event:'Revisão detectou consulta construída por concatenação de entrada.',evidence:'Achado fictício: validação insuficiente na camada de dados.',options:['Ocultar a interface','Usar consultas parametrizadas','Confiar em toda entrada'],correct:1},
   {event:'Página apresenta conteúdo do usuário sem tratamento de saída.',evidence:'Achado fictício: conteúdo não confiável exibido como HTML.',options:['Aplicar codificação contextual de saída','Desativar autenticação','Ignorar o achado'],correct:0}
 ]},
 {id:'c9',name:'Resposta a incidentes',icon:'🛡️',scenario:'Centro de operações',simTitle:'Simulação de resposta coordenada',simText:'Treine a sequência de contenção, preservação de evidências e recuperação.',cases:[
   {event:'Alerta confirmado de acesso indevido a uma estação.',evidence:'Sessão suspeita ativa; evidências disponíveis.',options:['Apagar todos os logs','Ignorar até amanhã','Conter, preservar evidências e acionar equipe'],correct:2},
   {event:'Incidente encerrado após recuperação e validação.',evidence:'Serviço normal; relatório ainda pendente.',options:['Documentar causa, impacto e melhorias','Excluir relatório','Desativar alertas'],correct:0}
 ]}
];

function assess(index,stage,choice){const c=modules[index]?.cases[stage];return !!c&&Number.isInteger(choice)&&choice===c.correct;}

function mount(host,index,{valid=()=>true,onDone=()=>{},onBack=()=>{}}={}){
 const m=modules[index];
 let stage=0,inspected=false,solved=false,reported=false,attempts=0,simChoice='',simDone=false;
 const el=(tag,t,p)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(p)p.append(e);return e;};
 const btn=(p,t,f)=>{const b=el('button',t,p);b.type='button';b.onclick=f;return b;};
 function renderSimulation(section){
   const wrap=el('div',undefined,section);wrap.className='sim-grid';
   const scene=el('article',undefined,wrap);scene.className='scene';
   const ui=el('article',undefined,wrap);ui.className='side';
   el('h3',m.simTitle,scene);
   const office=el('div',undefined,scene);office.className='office';
   const mailBody=simChoice==='click'?'Anexo executado. Processo malicioso iniciado.':(simChoice==='safe'?'E-mail não aberto. Máquina preservada.':'Clique em uma das ações ao lado para simular.');
   const statusLabel=simChoice==='click'?'Vírus entrou no computador':(simChoice==='safe'?'A ameaça foi evitada':'Nenhuma ação executada ainda');
   office.innerHTML=`
     <div class="person-area">
       <div class="person">👨‍💼</div>
       <div class="desk"></div>
       <div class="caption">Funcionário na mesa</div>
     </div>
     <div class="pc-area">
       <div class="monitor ${simChoice==='click'?'infected':''} ${simChoice==='safe'?'safe':''}">
         <div class="monitor-top">Servidor de e-mail</div>
         <div class="mail-row normal">RH Interno — Cronograma da semana</div>
         <div class="mail-row suspicious ${simChoice?'selected':''}">⚠ suporte@seguranca-urgente.invalid — "Atualize sua senha agora"</div>
         <div class="mail-body">${mailBody}</div>
       </div>
       <div class="status-bar ${simChoice==='click'?'danger':simChoice==='safe'?'good':''}">${statusLabel}</div>
     </div>`;
   el('h3','Pratique os dois lados',ui);
   el('p',m.simText,ui);
   const actionWrap=el('div',undefined,ui);
   const a1=btn(actionWrap,'Simular: clicar no e-mail suspeito',()=>{if(!valid())return;simChoice='click';simDone=true;render();});
   const a2=btn(actionWrap,'Simular: não clicar e denunciar',()=>{if(!valid())return;simChoice='safe';simDone=true;render();});
   const feedback=el('div',undefined,ui);feedback.className='sim-feedback';
   if(simChoice==='click'){
     feedback.innerHTML='<b>Resultado da simulação:</b><br>Ao clicar no e-mail suspeito e abrir o anexo, o processo malicioso começa a rodar. Isso pode gerar infecção, lentidão e alteração de arquivos.';
   }else if(simChoice==='safe'){
     feedback.innerHTML='<b>Resultado da simulação:</b><br>Ao não clicar e denunciar o e-mail, a ameaça não é executada e a equipe de TI pode investigar com segurança.';
   }else{
     feedback.textContent='Use os dois botões para ver os dois resultados possíveis.';
   }
   const hint=el('p','Objetivo: experimentar as duas decisões e compreender o impacto de cada uma antes de iniciar a prática.',ui);
   hint.className='alert';
   const next=btn(ui,'Ir para a prática',()=>{if(!valid())return;stage=1;inspected=false;solved=false;render();});
   next.disabled=!simDone;
 }
 function renderCase(section,caseIndex,label,nextLabel){
   const c=m.cases[caseIndex],g=el('div',undefined,section);g.className='grid';
   const a=el('article',undefined,g),b=el('article',undefined,g);
   el('h3',m.scenario,a);
   el('small','INC-'+index+'0'+(caseIndex+1)+' · '+(solved?'CONTIDO':'EM INVESTIGAÇÃO'),a);
   el('h3',c.event,a).className='alert';
   const scene=el('div',undefined,a);scene.className='evidence-scene';
   scene.textContent=caseIndex===0?'📧 Caixa de entrada aberta · decisão do usuário pendente':'🖥️ Máquina comprometida · contenção necessária';
   const log=el('pre',inspected?c.evidence:'Evidências ainda não examinadas.',a);
   const scan=btn(a,'Examinar evidências',()=>{if(!valid())return;inspected=true;log.textContent=c.evidence;choices.querySelectorAll('button').forEach(x=>x.disabled=solved);scan.disabled=true;});
   scan.disabled=inspected;
   el('h3',label,b);
   el('p','Selecione a ação mais adequada para o cenário simulado.',b);
   const choices=el('div',undefined,b);choices.className='choices';
   const feedback=el('p',solved?'✓ Decisão correta.':'Aguardando investigação.',b);feedback.setAttribute('role','status');
   const next=btn(b,nextLabel,()=>{if(!valid()||!solved)return;if(caseIndex===0){stage=2;inspected=false;solved=false;render();}else if(!reported){reported=true;onDone();next.disabled=true;feedback.textContent='✓ Simulação concluída. Tentativas: '+attempts;}});
   next.disabled=!solved||reported;
   c.options.forEach((t,i)=>{const x=btn(choices,t,()=>{if(!valid()||!inspected||solved)return;attempts++;if(assess(index,caseIndex,i)){solved=true;feedback.textContent='✓ Ação correta. Incidente tratado de forma segura.';choices.querySelectorAll('button').forEach(y=>y.disabled=true);next.disabled=false;scan.disabled=true;}else feedback.textContent='Ação inadequada. Releia a evidência e tente novamente.';});x.disabled=!inspected||solved;});
 }
 function render(){
   host.replaceChildren();
   el('style',`.cy{font:15px Arial;color:#dce9f7;background:#081625;padding:20px;border:1px solid #256077;border-radius:14px;min-height:85%;line-height:1.5}.cy h2,.cy h3{color:#53e1cf}.cy button{font:600 15px Arial;color:#e9ffff;background:#205569;border:1px solid #428a98;border-radius:8px;padding:12px;cursor:pointer;margin:5px 5px 5px 0}.cy button:disabled{opacity:.45;cursor:default}.cy .grid,.cy .sim-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px}.cy article{background:#112a40;border:1px solid #31596f;border-radius:12px;padding:18px}.cy pre{white-space:pre-wrap;background:#071321;padding:14px;color:#83e9cc;border-radius:8px}.cy .step{display:inline-block;padding:8px 13px;border-radius:7px;background:#19384e;margin:4px}.cy .active{background:#226e70;color:white}.cy .alert{color:#ffcc8a}.cy .choices button{display:block;width:100%;text-align:left}.office{display:grid;grid-template-columns:160px 1fr;gap:18px;align-items:end;margin-top:12px}.person-area{position:relative;height:230px;background:linear-gradient(180deg,#20384b,#132230);border-radius:12px;padding:16px}.person{font-size:86px;position:absolute;left:34px;bottom:56px}.desk{position:absolute;left:18px;right:18px;bottom:30px;height:28px;background:#8a6041;border-radius:8px}.caption{position:absolute;left:20px;bottom:6px;color:#bad3e0;font-size:13px}.pc-area{display:flex;flex-direction:column;gap:10px}.monitor{background:#dbe8f2;border:8px solid #233847;border-radius:14px;padding:10px;min-height:210px;color:#1d2935}.monitor-top{background:#50697c;color:#fff;padding:8px 10px;border-radius:8px;margin-bottom:8px;font-weight:700}.mail-row{padding:8px 10px;border-radius:8px;margin:6px 0;font-size:14px}.mail-row.normal{background:#f5f7fb}.mail-row.suspicious{background:#ffe2e0;border:1px solid #f18b82;color:#7b2219;font-weight:700}.mail-row.selected{box-shadow:0 0 0 2px #ff6f61 inset}.mail-body{margin-top:10px;padding:12px;border-radius:10px;background:#fff;min-height:56px}.monitor.infected .mail-body{background:#381417;color:#ffd7d0;border:2px solid #ff5c5c}.monitor.safe .mail-body{background:#153227;color:#d5ffea;border:2px solid #31c781}.status-bar{padding:12px;border-radius:10px;background:#173042;color:#d0e8f3;font-weight:700}.status-bar.danger{background:#5b1d22;color:#ffd3d3}.status-bar.good{background:#173c2a;color:#d8ffeb}.sim-feedback{background:#0d1d2b;border:1px solid #31596f;border-radius:10px;padding:12px;margin-top:10px}.evidence-scene{background:#0c1d2d;border:1px dashed #3d748f;border-radius:10px;padding:12px;margin:10px 0;color:#bcdbea}@media(max-width:780px){.cy .grid,.cy .sim-grid,.office{grid-template-columns:1fr}}`,host);
   const h=el('section',undefined,host);h.className='cy';
   el('small','SENAC TECH JOURNEY / SOC / LABORATÓRIO FICTÍCIO',h);
   el('h2',m.icon+' '+m.name,h);
   btn(h,'Voltar aos cards',onBack);
   const steps=el('div',undefined,h);['Simulação','Praticar','Desafio'].forEach((t,i)=>{const e=el('span',(i+1)+' · '+t,steps);e.className='step'+(stage===i?' active':'');});
   if(stage===0){renderSimulation(h);return;}
   if(stage===1){renderCase(h,0,'Prática guiada','Ir para o desafio');return;}
   renderCase(h,1,'Desafio final','Concluir atividade');
 }
 render();
}

const api={modules,assess,mount};
if(typeof module!=='undefined')module.exports=api;else root.STJCyber=api;
})(typeof window!=='undefined'?window:globalThis);
