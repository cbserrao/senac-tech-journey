(function(root){'use strict';
// All incidents, telemetry and controls are fictional, local and inert.
const modules=[
 {id:'c0',name:'Chamado técnico: e-mail suspeito',icon:'✉️',scenario:'Minijogo top down dentro de uma empresa',simTitle:'Minijogo: atendimento técnico na empresa',simText:'Ao clicar no card, o aluno entra em um minijogo top down. Como profissional de TI, ele recebe um chamado, caminha pela empresa, chega ao computador do funcionário e trata o e-mail suspeito.',cases:[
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
 let stage=0,inspected=false,solved=false,reported=false,attempts=0,simChoice='',simDone=false,simStep=0,deletedMalicious=false,gamePhase=0,emailOpen=false,inboxAction='',completed=false,playerX=1,playerY=6;
 const topMap=[
   'WWWWWWWWWWWW',
   'W....W.....W',
   'W.R..W..OO.W',
   'W....D..NO.W',
   'W....W..CO.W',
   'W....W..OO.W',
   'W..........W',
   'WWWWWWWWWWWW'
 ];
 const officeZone=(x,y)=>x>=7&&x<=10&&y>=2&&y<=5;
 const nearComputer=()=>Math.abs(playerX-8)+Math.abs(playerY-4)===1;
 const el=(tag,t,p)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(p)p.append(e);return e;};
 const btn=(p,t,f)=>{const b=el('button',t,p);b.type='button';b.onclick=f;return b;};
 function removeKeys(){if(host.__cyKeyHandler){window.removeEventListener('keydown',host.__cyKeyHandler);host.__cyKeyHandler=null;}}
 function move(dx,dy){if(gamePhase<1||emailOpen||completed||!valid())return;const nx=playerX+dx,ny=playerY+dy,row=topMap[ny];if(!row)return;const cell=row[nx];if(!cell||'WDCN'.includes(cell))return;playerX=nx;playerY=ny;if(gamePhase===1&&officeZone(playerX,playerY))gamePhase=2;if(gamePhase<=2&&nearComputer())gamePhase=3;render();}
 function resetEmailState(){emailOpen=false;inboxAction='';if(gamePhase>3)gamePhase=3;render();}

 function renderTopDownGame(root){
   removeKeys();
   const shell=el('section',undefined,root);shell.className='cy cy-top';
   el('small','SENAC TECH JOURNEY / CYBER SECURITY / EMPRESA SIMULADA',shell);
   el('h2',m.icon+' '+m.name,shell);
   const topbar=el('div',undefined,shell);topbar.className='top-actions';
   btn(topbar,'Voltar aos cards',()=>{removeKeys();onBack();});
   const layout=el('div',undefined,shell);layout.className='top-layout';
   const left=el('article',undefined,layout);left.className='mission-card';
   el('h3','Missão do chamado técnico',left);
   el('p','Ao clicar no card, o aluno entra diretamente em um minijogo top down dentro de uma empresa. A missão é atender o chamado, caminhar até a sala solicitante e tratar o e-mail suspeito.',left);
   const goals=el('div',undefined,left);goals.className='goal-list';
   ['Receber chamado técnico','Ir até a sala solicitante','Chegar ao computador do funcionário','Abrir a caixa de e-mail','Excluir o e-mail suspeito'].forEach((txt,i)=>{
     const g=el('div',undefined,goals);
     const done=i<gamePhase||(completed&&i===4);
     g.className='goal-item'+(done?' done':'')+(i===Math.min(gamePhase,4)&&!completed?' active':'');
     g.textContent=(i+1)+'. '+txt;
   });
   if(gamePhase===0){
     el('p','Clique em “Atender chamado” para iniciar a ocorrência.',left).className='alert';
   }else if(gamePhase===1){
     el('p','Use WASD, setas ou os botões direcionais para caminhar até a sala solicitante.',left).className='alert';
   }else if(gamePhase===2){
     el('p','Você chegou ao setor. Aproxime-se do computador do funcionário.',left).className='alert';
   }else if(gamePhase===3){
     el('p','Você está ao lado do computador. Abra o e-mail corporativo para analisar a ocorrência.',left).className='alert';
   }else if(completed){
     el('p','Ocorrência resolvida com sucesso. O e-mail suspeito foi excluído antes da execução do malware.',left).className='alert';
   }
   const primary=el('div',undefined,left);primary.className='sim-actions';
   if(gamePhase===0) btn(primary,'Atender chamado',()=>{if(!valid())return;gamePhase=1;render();});
   if(gamePhase>=3&&!emailOpen&&!completed) btn(primary,'Abrir e-mail corporativo',()=>{if(!valid())return;emailOpen=true;render();});
   if(inboxAction==='infected'&&!completed) btn(primary,'Reiniciar análise do e-mail',()=>{if(!valid())return;resetEmailState();});
   if(completed){ const doneBtn=btn(primary,'Concluir atividade',()=>{removeKeys();onBack();}); doneBtn.style.background='#2c7a55'; }

   const center=el('article',undefined,layout);center.className='game-card';
   el('h3','Empresa · visão top down',center);
   const subtitle=el('p','Minijogo em visão superior: caminhe pela empresa até a sala, pare ao lado do computador e trate a ameaça.',center);subtitle.className='hint';
   const board=el('div',undefined,center);board.className='top-board';
   topMap.forEach((row,y)=>{ [...row].forEach((cell,x)=>{
     const c=el('div',undefined,board); c.className='cell '+({W:'wall',R:'reception',O:'office',D:'desk',C:'computer',N:'employee','.':'floor'})[cell];
     if(x===playerX&&y===playerY){ const p=el('span','🧑‍💻',c); p.className='avatar'; }
     else if(cell==='R') c.innerHTML='<span class="label">Recepção</span>';
     else if(cell==='O'&&x===8&&y===2) c.innerHTML='<span class="label small">Sala TI</span>';
     else if(cell==='D') c.innerHTML='<span class="furniture">🪑</span>';
     else if(cell==='C') c.innerHTML='<span class="furniture">🖥️</span>'+(gamePhase>=2&&!completed?'<span class="marker">!</span>':'');
     else if(cell==='N') c.innerHTML='<span class="npc">👨‍💼</span>';
   });});
   const controls=el('div',undefined,center);controls.className='pad';
   const row1=el('div',undefined,controls),row2=el('div',undefined,controls),row3=el('div',undefined,controls);row1.className=row2.className=row3.className='pad-row';
   btn(row1,'↑',()=>move(0,-1));
   btn(row2,'←',()=>move(-1,0)); btn(row2,'↓',()=>move(0,1)); btn(row2,'→',()=>move(1,0));
   btn(row3,'WASD / Setas',()=>{}).disabled=true;
   const legend=el('p','Legenda: recepção à esquerda, sala solicitante à direita e computador do funcionário próximo ao colaborador.',center);legend.className='hint';

   const right=el('article',undefined,layout);right.className='mail-card';
   el('h3','Computador do funcionário',right);
   if(!emailOpen){
     el('p','A caixa de e-mail corporativa será aberta quando o profissional de TI chegar ao computador e clicar no botão de abertura.',right);
     const state=el('div',undefined,right);state.className='mail-placeholder';
     state.innerHTML='<div class="mail-monitor">Servidor de e-mail corporativo</div><div class="mail-empty">Aguardando abertura do e-mail...</div>';
   }else{
     const monitor=el('div',undefined,right);monitor.className='mail-ui'+(inboxAction==='infected'?' infected':inboxAction==='deleted'?' safe':'');
     monitor.innerHTML=`<div class="mail-monitor">Servidor de e-mail corporativo</div>
       <div class="mail-list full">
         <div class="mail-row normal">✉ RH Interno — Cronograma da semana</div>
         <div class="mail-row normal">✉ Financeiro — Prestação de contas do mês</div>
         <div class="mail-row suspicious ${inboxAction?'selected':''} ${inboxAction==='deleted'?'deleted':''}">⚠ suporte@seguranca-urgente.invalid — ${inboxAction==='deleted'?'[E-mail excluído]':'Atualize sua senha agora'}</div>
         <div class="mail-row normal">✉ Compras — Pedido de material</div>
         <div class="mail-row normal">✉ Coordenação — Reunião às 14h</div>
         <div class="mail-row normal">✉ Almoxarifado — Controle de entrega</div>
       </div>
       <div class="mail-body">${inboxAction==='infected'?'O anexo foi aberto e o malware começou a comprometer a estação.':inboxAction==='deleted'?'A mensagem foi excluída antes da execução do anexo. Máquina protegida.':'Analise a caixa de entrada cheia e tome a decisão correta.'}</div>`;
     const actions=el('div',undefined,right);actions.className='sim-actions';
     if(!completed){
       btn(actions,'Excluir o e-mail suspeito',()=>{if(!valid())return;inboxAction='deleted';completed=true;gamePhase=5;emailOpen=true;if(!reported){reported=true;onDone();}render();});
       btn(actions,'Abrir o e-mail suspeito',()=>{if(!valid())return;inboxAction='infected';render();});
     }
     const report=el('div',undefined,right);report.className='sim-feedback';
     if(inboxAction==='infected') report.innerHTML='<b>Falha simulada:</b><br>O malware entrou no computador porque o anexo suspeito foi executado. Reinicie a análise e escolha a ação correta.';
     else if(inboxAction==='deleted') report.innerHTML='<b>Resposta correta:</b><br>O profissional de TI identificou o e-mail malicioso no meio da caixa lotada e o removeu com segurança.';
     else report.textContent='A caixa de entrada está cheia. O desafio é identificar o e-mail suspeito entre as mensagens legítimas.';
   }
   const keyHandler=(ev)=>{
     const k=ev.key.toLowerCase();
     if(['arrowup','w'].includes(k)){ev.preventDefault();move(0,-1);} else if(['arrowdown','s'].includes(k)){ev.preventDefault();move(0,1);} else if(['arrowleft','a'].includes(k)){ev.preventDefault();move(-1,0);} else if(['arrowright','d'].includes(k)){ev.preventDefault();move(1,0);} };
   host.__cyKeyHandler=keyHandler;
   window.addEventListener('keydown',keyHandler);
 }

 function renderSimulation(section){
   const wrap=el('div',undefined,section);wrap.className='sim-grid';
   const scene=el('article',undefined,wrap);scene.className='scene';
   const ui=el('article',undefined,wrap);ui.className='side';
   el('h3',m.simTitle,scene);
   if(index===0){
     const pathTitles=['Receber chamado','Ir até a sala','Chegar ao computador','Abrir o e-mail','Identificar o suspeito','Excluir o e-mail'];
     const progress=el('div',undefined,scene);progress.className='story-steps';
     pathTitles.forEach((t,i)=>{const item=el('span',(i+1)+' · '+t,progress);item.className='story-step'+(i===simStep?' active':'')+(i<simStep?' done':'');});
     const story=el('div',undefined,scene);story.className='company-story';
     const left=el('div',undefined,story);left.className='company-map';
     left.innerHTML=`
       <div class="map-title">Empresa · chamado técnico</div>
       <div class="route ${simStep>=1?'go':''}">
         <div class="sector reception">Recepção</div>
         <div class="corridor"></div>
         <div class="sector office">Sala solicitante</div>
         <div class="player pos-${simStep}">🧑‍💻</div>
       </div>
       <div class="map-caption">Você é o profissional de TI responsável pelo atendimento.</div>`;
     const right=el('div',undefined,story);right.className='workstation';
     const inboxRows=[
       ['RH Interno','Cronograma da semana','normal'],
       ['Financeiro','Prestação de contas do mês','normal'],
       ['suporte@seguranca-urgente.invalid','Atualize sua senha agora','suspicious'],
       ['Compras','Pedido de material','normal'],
       ['Coordenação','Reunião às 14h','normal'],
       ['Almoxarifado','Controle de entrega','normal']
     ];
     const inboxHTML=inboxRows.map(([from,subj,kind])=>`<div class="mail-row ${kind}${kind==='suspicious'&&simStep>=4?' selected':''}${kind==='suspicious'&&deletedMalicious?' deleted':''}">${kind==='suspicious'?'⚠ ':'✉ '}${from} — ${deletedMalicious&&kind==='suspicious'?'[E-mail excluído]':subj}</div>`).join('');
     const mailBody=deletedMalicious?'E-mail suspeito removido com sucesso. Nenhum arquivo foi executado.':(simChoice==='click'?'O anexo foi aberto e o processo malicioso iniciou.':'Há um e-mail suspeito na caixa de entrada aguardando análise.');
     const statusLabel=deletedMalicious?'A ameaça foi evitada':(simChoice==='click'?'Malware executado na estação':'Análise em andamento');
     right.innerHTML=`
       <div class="office-stage ${simStep>=2?'visible':''}">
         <div class="person-area compact">
           <div class="person">👨‍💼</div>
           <div class="desk"></div>
           <div class="caption">Funcionário solicitante</div>
         </div>
         <div class="pc-area">
           <div class="monitor ${simChoice==='click'?'infected':''} ${deletedMalicious?'safe':''}">
             <div class="monitor-top">Servidor de e-mail corporativo</div>
             <div class="mail-list ${simStep>=3?'opened':''}">${inboxHTML}</div>
             <div class="mail-body">${mailBody}</div>
           </div>
           <div class="status-bar ${simChoice==='click'?'danger':deletedMalicious?'good':''}">${statusLabel}</div>
         </div>
       </div>`;
     el('h3','Missão do profissional de TI',ui);
     const narrative=[
       'Um colaborador da empresa abriu um chamado técnico informando que recebeu um e-mail estranho. Você entra na empresa como profissional de TI para investigar o caso.',
       'Siga até a sala que fez a solicitação técnica. O personagem deve atravessar a empresa e chegar ao setor certo para prestar o atendimento.',
       'Você chegou à sala. Aproxime-se do computador do funcionário para começar a análise da ocorrência.',
       'O servidor de e-mail foi aberto. A caixa de entrada está cheia e existe um e-mail suspeito escondido entre várias mensagens legítimas.',
       'Identifique visualmente a mensagem suspeita antes que alguém clique nela. Ela aparece destacada como potencial ameaça.',
       deletedMalicious?'Você excluiu o e-mail suspeito e evitou que o malware entrasse no computador.':'Agora exclua o e-mail suspeito para proteger a estação antes da execução do anexo.'
     ][simStep];
     el('p',narrative,ui);
     const actionWrap=el('div',undefined,ui);actionWrap.className='sim-actions';
     if(simStep===0) btn(actionWrap,'Atender chamado',()=>{if(!valid())return;simStep=1;render();});
     else if(simStep===1) btn(actionWrap,'Ir até a sala solicitante',()=>{if(!valid())return;simStep=2;render();});
     else if(simStep===2) btn(actionWrap,'Chegar perto do computador',()=>{if(!valid())return;simStep=3;render();});
     else if(simStep===3) btn(actionWrap,'Abrir caixa de e-mail',()=>{if(!valid())return;simStep=4;render();});
     else if(simStep===4) btn(actionWrap,'Identifiquei o e-mail suspeito',()=>{if(!valid())return;simStep=5;render();});
     else if(simStep===5) btn(actionWrap,'Excluir o e-mail suspeito',()=>{if(!valid())return;deletedMalicious=true;simChoice='safe';simDone=true;render();});
     const alt=btn(actionWrap,'Simular erro: abrir o e-mail suspeito',()=>{if(!valid())return;simChoice='click';simDone=true;render();});
     if(deletedMalicious) alt.disabled=true;
     const feedback=el('div',undefined,ui);feedback.className='sim-feedback';
     if(deletedMalicious){
       feedback.innerHTML='<b>Resultado da simulação:</b><br>O profissional de TI identificou o e-mail suspeito na caixa de entrada e o excluiu antes da execução do anexo. O computador permaneceu seguro.';
     }else if(simChoice==='click'){
       feedback.innerHTML='<b>Resultado da simulação:</b><br>Ao abrir o e-mail suspeito, o anexo foi executado e o malware passou a comprometer a estação do usuário.';
     }else{
       feedback.textContent='Siga a sequência do atendimento técnico para chegar ao computador, abrir a caixa de e-mail e tomar a decisão correta.';
     }
     const hint=el('p','Objetivo: vivenciar o atendimento como um profissional de TI dentro da empresa, indo até a sala e tratando a ameaça diretamente no computador do usuário.',ui);
     hint.className='alert';
     const next=btn(ui,'Ir para a prática',()=>{if(!valid())return;stage=1;inspected=false;solved=false;render();});
     next.disabled=!simDone;
     return;
   }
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
   btn(actionWrap,'Simular: clicar no e-mail suspeito',()=>{if(!valid())return;simChoice='click';simDone=true;render();});
   btn(actionWrap,'Simular: não clicar e denunciar',()=>{if(!valid())return;simChoice='safe';simDone=true;render();});
   const feedback=el('div',undefined,ui);feedback.className='sim-feedback';
   if(simChoice==='click') feedback.innerHTML='<b>Resultado da simulação:</b><br>Ao clicar no e-mail suspeito e abrir o anexo, o processo malicioso começa a rodar. Isso pode gerar infecção, lentidão e alteração de arquivos.';
   else if(simChoice==='safe') feedback.innerHTML='<b>Resultado da simulação:</b><br>Ao não clicar e denunciar o e-mail, a ameaça não é executada e a equipe de TI pode investigar com segurança.';
   else feedback.textContent='Use os botões para ver os resultados possíveis.';
   const hint=el('p','Objetivo: experimentar as decisões e compreender o impacto de cada uma antes de iniciar a prática.',ui); hint.className='alert';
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
   el('style',`.cy{font:15px Arial;color:#dce9f7;background:#081625;padding:20px;border:1px solid #256077;border-radius:14px;min-height:85%;line-height:1.5}.cy h2,.cy h3{color:#53e1cf}.cy button{font:600 15px Arial;color:#e9ffff;background:#205569;border:1px solid #428a98;border-radius:8px;padding:12px;cursor:pointer;margin:5px 5px 5px 0}.cy button:disabled{opacity:.45;cursor:default}.cy .grid,.cy .sim-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px}.cy article{background:#112a40;border:1px solid #31596f;border-radius:12px;padding:18px}.cy pre{white-space:pre-wrap;background:#071321;padding:14px;color:#83e9cc;border-radius:8px}.cy .step{display:inline-block;padding:8px 13px;border-radius:7px;background:#19384e;margin:4px}.cy .active{background:#226e70;color:white}.cy .alert{color:#ffcc8a}.cy .choices button{display:block;width:100%;text-align:left}.office{display:grid;grid-template-columns:160px 1fr;gap:18px;align-items:end;margin-top:12px}.story-steps{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 16px}.story-step{padding:7px 10px;border-radius:999px;background:#153246;color:#a9d5df;font-size:12px}.story-step.active{background:#2c7f83;color:#fff}.story-step.done{background:#225a68;color:#dffafa}.company-story{display:grid;grid-template-columns:minmax(220px,.95fr) minmax(0,1.2fr);gap:16px;align-items:start}.company-map{background:#0d2030;border:1px solid #31596f;border-radius:12px;padding:14px;min-height:260px}.map-title{font-weight:700;color:#cfefff;margin-bottom:12px}.route{position:relative;height:160px;background:linear-gradient(180deg,#1a2f40,#122334);border-radius:12px;padding:14px}.sector{position:absolute;width:108px;height:56px;border-radius:10px;background:#24465d;display:flex;align-items:center;justify-content:center;text-align:center;color:#e7f8ff;border:1px solid #4d839d;font-weight:700}.sector.reception{left:14px;top:14px}.sector.office{right:14px;bottom:18px}.corridor{position:absolute;left:72px;top:70px;right:72px;height:18px;background:repeating-linear-gradient(90deg,#8d6b4c,#8d6b4c 14px,#a17c59 14px,#a17c59 28px);border-radius:10px}.player{position:absolute;left:42px;top:88px;font-size:28px;transition:all .25s ease}.player.pos-0,.player.pos-1{left:42px;top:88px}.player.pos-2{left:120px;top:88px}.player.pos-3{right:42px;top:100px;left:auto}.player.pos-4,.player.pos-5{right:42px;top:100px;left:auto}.map-caption{margin-top:12px;color:#a7c8d8;font-size:13px}.workstation{min-width:0}.person-area{position:relative;height:230px;background:linear-gradient(180deg,#20384b,#132230);border-radius:12px;padding:16px}.person-area.compact{height:180px}.person{font-size:86px;position:absolute;left:34px;bottom:56px}.desk{position:absolute;left:18px;right:18px;bottom:30px;height:28px;background:#8a6041;border-radius:8px}.caption{position:absolute;left:20px;bottom:6px;color:#bad3e0;font-size:13px}.pc-area{display:flex;flex-direction:column;gap:10px}.monitor{background:#dbe8f2;border:8px solid #233847;border-radius:14px;padding:10px;min-height:210px;color:#1d2935}.monitor-top{background:#50697c;color:#fff;padding:8px 10px;border-radius:8px;margin-bottom:8px;font-weight:700}.mail-list{background:#f4f8fb;border-radius:10px;padding:8px;min-height:150px;max-height:175px;overflow:auto}.mail-list.full{max-height:none}.mail-row{padding:8px 10px;border-radius:8px;margin:6px 0;font-size:14px}.mail-row.normal{background:#f5f7fb}.mail-row.suspicious{background:#ffe2e0;border:1px solid #f18b82;color:#7b2219;font-weight:700}.mail-row.selected{box-shadow:0 0 0 2px #ff6f61 inset}.mail-row.deleted{opacity:.55;text-decoration:line-through}.mail-body{margin-top:10px;padding:12px;border-radius:10px;background:#fff;min-height:56px}.monitor.infected .mail-body,.mail-ui.infected .mail-body{background:#381417;color:#ffd7d0;border:2px solid #ff5c5c}.monitor.safe .mail-body,.mail-ui.safe .mail-body{background:#153227;color:#d5ffea;border:2px solid #31c781}.status-bar{padding:12px;border-radius:10px;background:#173042;color:#d0e8f3;font-weight:700}.status-bar.danger{background:#5b1d22;color:#ffd3d3}.status-bar.good{background:#173c2a;color:#d8ffeb}.sim-feedback{background:#0d1d2b;border:1px solid #31596f;border-radius:10px;padding:12px;margin-top:10px}.sim-actions{display:flex;gap:8px;flex-wrap:wrap}.evidence-scene{background:#0c1d2d;border:1px dashed #3d748f;border-radius:10px;padding:12px;margin:10px 0;color:#bcdbea}.cy-top .top-actions{display:flex;justify-content:flex-end}.top-layout{display:grid;grid-template-columns:minmax(240px,.9fr) minmax(340px,1.2fr) minmax(260px,1fr);gap:16px;align-items:start}.mission-card,.game-card,.mail-card{background:#112a40;border:1px solid #31596f;border-radius:12px;padding:18px}.goal-list{display:flex;flex-direction:column;gap:8px;margin:14px 0}.goal-item{padding:10px 12px;border-radius:10px;background:#18374f;color:#cce2ef}.goal-item.active{outline:2px solid #44c7c3;background:#1a4864}.goal-item.done{background:#1f5a53;color:#dffbf0}.top-board{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;background:#071321;border:1px solid #274d64;border-radius:12px;padding:10px;aspect-ratio:12/8}.cell{position:relative;display:flex;align-items:center;justify-content:center;border-radius:8px;min-height:44px;font-size:12px}.cell.floor{background:#d1d9df}.cell.wall{background:#243746}.cell.reception{background:#8dc2d1;color:#0b2233}.cell.office{background:#dbe9dd}.cell.desk{background:#8a6041}.cell.computer{background:#bcd5e6}.cell.employee{background:#d7c8a8}.cell .label{font-weight:700;text-align:center;padding:2px 4px}.cell .label.small{font-size:11px}.cell .avatar,.cell .npc,.cell .furniture{font-size:24px}.cell .marker{position:absolute;top:2px;right:5px;background:#ff6f61;color:#fff;border-radius:999px;font-size:11px;padding:1px 6px;font-weight:700}.pad{margin-top:14px;display:flex;flex-direction:column;gap:6px;align-items:center}.pad-row{display:flex;gap:6px;justify-content:center}.pad-row button{min-width:58px}.hint{color:#a8c8d9}.mail-placeholder,.mail-ui{background:#dbe8f2;border:8px solid #233847;border-radius:14px;padding:10px;color:#1d2935}.mail-monitor{background:#50697c;color:#fff;padding:10px 12px;border-radius:8px;font-weight:700;margin-bottom:8px}.mail-empty{background:#fff;border-radius:10px;padding:18px;min-height:220px;display:flex;align-items:center;justify-content:center;color:#60758a}.mail-ui .mail-body{margin-top:10px;padding:12px;border-radius:10px;background:#fff;min-height:56px}.mail-card .sim-actions button{flex:1 1 180px}@media(max-width:1080px){.top-layout{grid-template-columns:1fr}.cy-top .top-actions{justify-content:flex-start}}@media(max-width:780px){.cy .grid,.cy .sim-grid,.office,.company-story{grid-template-columns:1fr}}`,host);
   if(index===0){renderTopDownGame(host);return;}
   const h=el('section',undefined,host);h.className='cy';
   el('small','SENAC TECH JOURNEY / SOC / LABORATÓRIO FICTÍCIO',h);
   el('h2',m.icon+' '+m.name,h);
   btn(h,'Voltar aos cards',()=>{removeKeys();onBack();});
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
