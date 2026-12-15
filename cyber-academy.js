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

// Pixel art: each map tile is exactly 32 logical pixels. No external artwork.
const OFFICE_MAP=[
'##############################',
'#............................#',
'#.DDDD.....#....#....DDD..RR.#',
'#.DDDD.....#....#....DDD..RR.#',
'#..N.......#....#.....N......#',
'#..........#....#............#',
'####..######....######..######',
'#............................#',
'#............................#',
'######..####....####..########',
'#..........#....#............#',
'#.DDD..DDD.#....#...DCD..P...#',
'#..N....N..#....#...DND......#',
'#..........#....#............#',
'#.DDD..DDD.#....#...DDD..P...#',
'#..N....N..#....#............#',
'######..####....####..########',
'#............................#',
'#.SSS..P..............P..SSS.#',
'#............................#',
'#############....#############'];
const OFFICE_TARGET={x:21,y:11};
function officeWalkable(x,y){return OFFICE_MAP[y]?.[x]==='.';}
function officeNear(x,y){return Math.abs(x-OFFICE_TARGET.x)+Math.abs(y-OFFICE_TARGET.y)<=2;}
function mountPixelOffice(host,{valid,onDone,onBack}){
 const make=(tag,txt,p)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(p)p.append(e);return e;};
 const button=(p,t,fn)=>{const e=make('button',t,p);e.type='button';e.onclick=()=>{if(valid())fn();};return e;};
 host.replaceChildren();host.style.padding='8px';host.style.inset='48px 1% 1%';host.style.overflow='hidden';
 const style=make('style',` .pxoffice{height:100%;display:flex;flex-direction:column;gap:6px;background:#102344;color:#fff;font:14px Arial;position:relative;overflow:hidden;box-sizing:border-box}.pxoffice *{box-sizing:border-box}.pxoffice button{background:#234c79;color:white;border:2px solid #80bdeb;padding:7px 12px;font:bold 13px Arial;cursor:pointer;border-radius:3px}.pxoffice button:disabled{opacity:.45}.pxoffice .bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;background:#162e54;padding:8px 12px;border:2px solid #4d8ab5}.pxoffice .mission{color:#ffdb72;font-weight:bold}.pxoffice .world{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#07192c}.pxoffice canvas{display:block;max-width:100%;max-height:100%;object-fit:contain;image-rendering:pixelated;outline:none}.pxoffice .foot{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap}.pxoffice .overlay{position:absolute;inset:0;background:#071426bb;display:flex;align-items:center;justify-content:center;padding:12px;z-index:3}.pxoffice .window{background:#eff5fc;color:#152c48;border:4px solid #487eb4;box-shadow:0 0 0 3px #10274b;width:min(900px,100%);max-height:100%;display:flex;flex-direction:column;overflow:auto}.pxoffice .winhead{background:#17447d;color:white;padding:8px;display:flex;justify-content:space-between;align-items:center;font-weight:bold}.pxoffice .inbox{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:0}.pxoffice .messages{max-height:300px;overflow:auto}.pxoffice .messages button{display:block;width:100%;text-align:left;background:white;color:#17344d;border:0;border-bottom:1px solid #b7c8d8;border-radius:0;padding:10px}.pxoffice .messages button.sel{background:#d0e5ff;box-shadow:inset 4px 0 #2475bd}.pxoffice .detail{padding:14px;overflow-wrap:anywhere}.pxoffice .notice{padding:10px;background:#dce9f8;color:#17344d}.pxoffice .bad{background:#852e35;color:white}.pxoffice .good{background:#246b50;color:white}@media(max-width:650px){.pxoffice .inbox{grid-template-columns:1fr}.pxoffice .messages{max-height:160px}.pxoffice .bar{font-size:12px}}`,host);
 const shell=make('section',undefined,host);shell.className='pxoffice';
 const bar=make('div',undefined,shell);bar.className='bar';make('b','SENAC TECH JOURNEY  /  CYBER SECURITY',bar);const score=make('b','CHAMADO #001 · 0/3',bar);button(bar,'Voltar aos cards',()=>{cleanup();onBack();});
 const mission=make('div','Novo chamado · Financeiro: mensagem suspeita recebida',shell);mission.className='mission';
 const world=make('div',undefined,shell);world.className='world';const canvas=make('canvas',undefined,world);canvas.width=960;canvas.height=672;canvas.tabIndex=0;canvas.setAttribute('aria-label','Empresa em pixel art, utilize WASD ou setas para andar');const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 const foot=make('div',undefined,shell);foot.className='foot';const status=make('span','Técnico de TI · dirija-se ao Financeiro',foot);const pad=make('div',undefined,foot);const keys=new Set();let x=14,y=19,face=0,step=0,phase=0,overlay=null,selected=-1,infected=false,done=false,raf=0,last=0,feedback='',isolated=false;
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
 function sprite(px,py,hair,shirt,walk=0,dir=0){rect(px+6,py+27,20,3,'#38566e');rect(px+9,py+22,5,7+(walk?2:0),'#19293e');rect(px+18,py+22,5,7-(walk?2:0),'#19293e');rect(px+6,py+13,20,12,'#203249');rect(px+8,py+14,16,9,shirt);rect(px+5,py+16,4,7,'#dca77e');rect(px+23,py+16,4,7,'#dca77e');rect(px+11,py+15,3,8,'#edf2f8');rect(px+15,py+17,4,4,'#95d6ed');rect(px+6,py+3,20,14,'#17273a');rect(px+8,py+5,16,11,hair);rect(px+10,py+9,13,8,'#edba91');rect(px+10,py+7,10,3,hair);if(dir!==2){rect(px+12,py+11,2,2,'#243044');rect(px+19,py+11,2,2,'#243044');}else rect(px+9,py+7,14,10,hair);}
 function plant(px,py){rect(px+10,py+21,13,9,'#d6dce2');rect(px+8,py+19,17,4,'#edf3f4');rect(px+15,py+7,3,15,'#226a43');for(const [a,b] of [[5,8],[18,4],[10,1],[20,12],[3,15]]){rect(px+a,py+b,9,7,'#216d46');rect(px+a+1,py+b+1,6,4,'#69c975');}}
 function desk(px,py,pc){rect(px+1,py+10,30,21,'#76523e');rect(px+1,py+5,30,19,'#e3b77b');rect(px+2,py+5,28,3,'#ffe0aa');rect(px+3,py+25,10,5,'#8d9eab');rect(px+19,py+25,10,5,'#8d9eab');if(pc){rect(px+6,py,22,16,'#172e48');rect(px+8,py+2,18,11,'#4ca9dd');rect(px+10,py+4,12,2,'#d7f7ff');rect(px+15,py+16,5,4,'#364c62');rect(px+7,py+21,18,3,'#e4ecf3');}else{rect(px+5,py+10,10,8,'#f1f4f8');rect(px+6,py+12,7,1,'#6d91ad');rect(px+22,py+9,5,6,'#42637e');}}
 function label(txt,px,py){c.font='bold 13px monospace';const w=Math.ceil(c.measureText(txt).width)+12;rect(px,py,w,20,'#213b60');rect(px,py,w,2,'#80b6da');c.fillStyle='#f1f8ff';c.fillText(txt,px+6,py+14);}
 function draw(now){rect(0,0,960,672,'#11233b');for(let j=0;j<OFFICE_MAP.length;j++)for(let i=0;i<30;i++){const t=OFFICE_MAP[j][i],px=i*32,py=j*32;const hall=(i>=12&&i<=15)||[7,8,17,19].includes(j);rect(px,py,32,32,hall?'#549acc':'#c0d1df');rect(px+1,py+1,30,30,hall?((i+j)%2?'#65addb':'#6bb5e3'):((i+j)%2?'#dbe5ec':'#cfdee9'));rect(px+1,py+1,30,1,'#e0f0f5');if(t==='#'){rect(px,py,32,32,'#65768d');rect(px,py,32,5,'#e1e8f0');rect(px,py+5,32,20,'#a9b7ca');rect(px,py+25,32,7,'#354b67');rect(px+1,py+7,1,16,'#dae3eb');if(j===0&&i%3!==0){rect(px+2,py+7,28,16,'#287aa8');rect(px+4,py+8,24,13,'#79d5f6');rect(px+7,py+9,3,11,'#c5f3ff');}}else if(t==='D'||t==='C'){desk(px,py,t==='C'||i%3===0);}else if(t==='N'){rect(px+5,py+5,24,24,'#62788c');sprite(px,py,['#332c35','#8e4635','#c79337'][i%3],['#5e7db0','#d66a72','#76967a'][i%3]);}else if(t==='P'){plant(px,py);}else if(t==='S'){rect(px+1,py+4,30,26,'#8c5232');rect(px+2,py+3,28,18,'#e7a04d');rect(px+4,py+6,24,12,'#ffc56d');rect(px+1,py+22,30,6,'#bd783f');}else if(t==='R'){rect(px+3,py+2,26,30,'#253c53');rect(px+6,py+4,20,25,'#10283e');for(let k=0;k<4;k++){rect(px+8,py+6+k*6,16,4,'#3b5975');rect(px+10,py+7+k*6,3,2,'#7cee79');rect(px+20,py+7+k*6,2,2,'#f3d66c');}}}
 label('RECEPÇÃO',40,35);label('TI / SERVIDORES',555,35);label('ADMINISTRATIVO',40,324);label('FINANCEIRO · PC-01',555,324);label('ENTRADA',414,645);
 if(!done){const px=OFFICE_TARGET.x*32,py=OFFICE_TARGET.y*32; c.strokeStyle='#ffe15e';c.lineWidth=3;c.strokeRect(px-2,py-2,36,36);rect(px+12,py-13,8,8,Math.floor(now/350)%2?'#ffe45c':'#fff2a2');rect(px+14,py-5,4,4,'#ffe45c');}
 const px=x*32,py=y*32;rect(px+3,py+29,26,2,'#f5faff');sprite(px,py,'#252c40','#286bc2',step%2,face);rect(px+13,py-7,6,4,'#ffe15e');rect(px+15,py-3,2,2,'#ffe15e');}
 function move(dx,dy){if(overlay||done||!valid())return;face=dy<0?2:dy>0?0:dx<0?3:1;if(officeWalkable(x+dx,y+dy)){x+=dx;y+=dy;step++;}if(officeNear(x,y)){phase=Math.max(1,phase);mission.textContent='Financeiro · pressione E para acessar o computador';status.textContent='Estação PC-01 ao alcance';}else{mission.textContent='Chamado #001 · vá até o computador destacado no Financeiro';status.textContent='Técnico de TI · WASD / setas';}score.textContent='CHAMADO #001 · '+phase+'/3';}
 for(const [t,dx,dy] of [['↑',0,-1],['←',-1,0],['↓',0,1],['→',1,0]])button(pad,t,()=>move(dx,dy));button(foot,'E · Interagir',()=>{if(officeNear(x,y))openMail();else status.textContent='Aproxime-se do PC-01 para interagir.';});
 const messages=[['RH','Calendário de férias','rh@empresa.example','Segue calendário interno.','Calendario.pdf'],['Compras','Pedido de materiais','compras@empresa.example','Pedido aprovado pelo setor.','Pedido.pdf'],['Diretoria','Reunião de alinhamento','diretoria@empresa.example','Reunião amanhã às 9h.',''],['Suporte técnico','Atualização de segurança urgente','suporte@atualizacao.invalid','Instale imediatamente a atualização em anexo.','Atualizacao.exe'],['Financeiro','Relatório mensal','financeiro@empresa.example','Relatório para conferência.','Relatorio.pdf'],['Recepção','Visitantes da semana','recepcao@empresa.example','Agenda de visitas.',''],['RH','Comunicado interno','rh@empresa.example','Confira as novas orientações internas.',''],['Logística','Entrega confirmada','logistica@empresa.example','Material entregue ao almoxarifado.',''],['Comercial','Agenda de clientes','comercial@empresa.example','Agenda atualizada.',''],['TI interno','Manutenção programada','ti@empresa.example','Manutenção no sábado. Nenhum anexo necessário.',''],['Coordenação','Pauta da reunião','coordenacao@empresa.example','Pauta para amanhã.','Pauta.pdf'],['Almoxarifado','Inventário semanal','estoque@empresa.example','Inventário concluído.','']];
 function closeMail(){overlay?.remove();overlay=null;keys.clear();canvas.focus();}
 function openMail(){if(!valid()||!officeNear(x,y)||done)return;keys.clear();phase=2;showMail();}
 function showMail(){overlay?.remove();overlay=make('div',undefined,shell);overlay.className='overlay';const win=make('div',undefined,overlay);win.className='window';const head=make('div',undefined,win);head.className='winhead';make('span',done?'Chamado concluído':'Correio corporativo · Caixa de entrada (12)',head);button(head,'Fechar',closeMail);
 if(done){make('div','✓ Mensagem reportada e removida. Chamado encerrado.',win).className='notice good';button(win,'Voltar aos cards',()=>{cleanup();onBack();});return;}
 if(infected){make('div',isolated?'Estação isolada. Acione a equipe de segurança para análise e recuperação.':'ALERTA SIMULADO · execução de anexo malicioso. A estação apresenta alterações suspeitas.',win).className='notice bad';if(!isolated)button(win,'Isolar estação da rede',()=>{isolated=true;showMail();});else button(win,'Reiniciar cenário de prevenção',()=>{infected=false;isolated=false;selected=-1;feedback='Ambiente fictício restaurado. Analise novamente.';showMail();});return;}
 const inbox=make('div',undefined,win);inbox.className='inbox';const list=make('div',undefined,inbox);list.className='messages';messages.forEach((m,i)=>{const b=button(list,m[0]+' — '+m[1],()=>{selected=i;feedback='';showMail();});if(i===selected)b.className='sel';});const detail=make('div',undefined,inbox);detail.className='detail';if(selected<0)make('p','Selecione uma mensagem para examinar o remetente e o anexo. A leitura da mensagem, por si só, não executa o anexo.',detail);else{const m=messages[selected];make('h3',m[1],detail);make('p','De: '+m[2],detail);make('p',m[3],detail);if(m[4]){make('p','Anexo: '+m[4],detail);button(detail,'Abrir anexo (simulado)',()=>{if(selected===3){infected=true;showMail();}else{feedback='Documento fictício sem alerta.';showMail();}});}button(detail,'Reportar e excluir mensagem',()=>{if(selected!==3){feedback='Esta mensagem é legítima. Examine as outras evidências.';showMail();return;}done=true;phase=3;score.textContent='CHAMADO #001 · 3/3';mission.textContent='Chamado concluído · ameaça evitada';onDone();showMail();});}if(feedback)make('div',feedback,win).className='notice';}
 const mapKeys={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};
 function down(e){if(!host.isConnected||!valid())return;const k=e.key.toLowerCase();if(overlay){if(k==='escape'){e.preventDefault();e.stopImmediatePropagation();closeMail();}return;}if(mapKeys[k]||k==='e'){e.preventDefault();e.stopImmediatePropagation();if(k==='e'){if(!e.repeat)openMail();}else if(!keys.has(k)){keys.add(k);move(...mapKeys[k]);last=performance.now();}}}
 function up(e){keys.delete(e.key.toLowerCase());}function blur(){keys.clear();}function cleanup(){cancelAnimationFrame(raf);window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',up,true);window.removeEventListener('blur',blur);}
 function frame(now){if(!host.isConnected||!valid()){cleanup();return;}if(keys.size&&now-last>120){const k=keys.values().next().value;move(...mapKeys[k]);last=now;}draw(now);raf=requestAnimationFrame(frame);}
 window.addEventListener('keydown',down,true);window.addEventListener('keyup',up,true);window.addEventListener('blur',blur);canvas.focus();raf=requestAnimationFrame(frame);
}

function mount(host,index,{valid=()=>true,onDone=()=>{},onBack=()=>{}}={}){
 if(index===0)return mountPixelOffice(host,{valid,onDone,onBack});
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
   const shell=el('section',undefined,root);shell.className='cy cy-top cy-pixel';
   el('small','SENAC TECH JOURNEY / CYBER SECURITY / EMPRESA PIXEL ART',shell);
   el('h2',m.icon+' '+m.name,shell);
   const topbar=el('div',undefined,shell);topbar.className='top-actions';
   btn(topbar,'Voltar aos cards',()=>{removeKeys();onBack();});

   const layout=el('div',undefined,shell);layout.className='top-layout pixel-layout';
   const left=el('article',undefined,layout);left.className='mission-card pixel-panel';
   const center=el('article',undefined,layout);center.className='game-card pixel-panel';
   const right=el('article',undefined,layout);right.className='mail-card pixel-panel';

   el('h3','Missão do profissional de TI',left);
   el('p','Entre na empresa em visão top down, atenda o chamado técnico e chegue até o computador do colaborador para analisar um e-mail suspeito.',left);
   const goals=el('div',undefined,left);goals.className='goal-list pixel-goals';
   const goalStates=[
     gamePhase>0,
     gamePhase>=2,
     gamePhase>=3,
     emailOpen,
     inboxAction==='infected'||inboxAction==='deleted',
     completed
   ];
   ['Receber chamado técnico','Ir até a sala solicitante','Chegar ao computador','Abrir a caixa de e-mail','Identificar o e-mail suspeito','Excluir o e-mail malicioso'].forEach((txt,i)=>{
     const item=el('div',txt,goals);
     item.className='goal-item pixel-goal'+(goalStates[i]?' done':'')+(!goalStates[i] && (i===0?gamePhase===0:(i===1&&gamePhase===1)||(i===2&&gamePhase===2)||(i===3&&gamePhase===3&&!emailOpen)||(i===4&&emailOpen&&!inboxAction)||(i===5&&inboxAction==='deleted'&&!completed))?' active':'');
   });

   const statusBox=el('div',undefined,left);statusBox.className='pixel-brief';
   const statusText = completed
     ? 'Chamado concluído com sucesso. O e-mail suspeito foi removido antes da execução do anexo.'
     : inboxAction==='infected'
       ? 'Falha simulada: o e-mail suspeito foi aberto e o malware comprometeu a estação.'
       : gamePhase===0
         ? 'Novo chamado: um colaborador recebeu um e-mail suspeito e precisa de atendimento.'
         : gamePhase===1
           ? 'Desloque-se pelos corredores da empresa até a sala do colaborador.'
           : gamePhase===2
             ? 'Você chegou ao setor. Aproxime-se do computador para iniciar a análise.'
             : gamePhase===3 && !emailOpen
               ? 'Perfeito. Agora abra a caixa de e-mail do colaborador.'
               : 'Analise a caixa de entrada cheia, encontre a mensagem suspeita e tome a decisão correta.';
   statusBox.innerHTML='<b>Status da missão</b><br>'+statusText;

   el('h3','Empresa simulada · Pixel art',center);
   const boardWrap=el('div',undefined,center);boardWrap.className='pixel-board-wrap';

   const boardMap=[
     'WWWWWWWWWWWWWWWW',
     'WrrrWW......pp.W',
     'WrrrWW..ss.....W',
     'W..............W',
     'W....pp..bbbb..W',
     'W...........c..W',
     'W....pp..eeee..W',
     'W......oo......W',
     'W......oo......W',
     'W..............W',
     'WWWWWWWWWWWWWWWW'
   ];
   const officeZone=(x,y)=>x>=8&&x<=13&&y>=4&&y<=8;
   const target={x:12,y:5};
   const board=el('div',undefined,boardWrap);board.className='pixel-board';
   board.style.gridTemplateColumns='repeat('+boardMap[0].length+', 1fr)';
   const sprite=(type)=>'<div class="px-sprite '+type+'"></div>';
   const blockMap=new Set(['W','b','e','c','s','p']);
   for(let y=0;y<boardMap.length;y++){
     for(let x=0;x<boardMap[y].length;x++){
       const ch=boardMap[y][x];
       const cell=el('div',undefined,board);cell.className='pxtile ' + (
         ch==='W'?'wall':
         ch==='r'?'reception-floor':
         ch==='o'?'office-floor':
         'hall-floor'
       );
       if(playerX===x && playerY===y){
         cell.innerHTML=sprite('player');
       }else if(ch==='s'){
         cell.innerHTML=sprite('server');
       }else if(ch==='p'){
         cell.innerHTML=sprite('plant');
       }else if(ch==='b'){
         cell.innerHTML=sprite('desk');
       }else if(ch==='e'){
         cell.innerHTML=sprite('employee');
       }else if(ch==='c'){
         cell.innerHTML=sprite('computer')+(gamePhase>=3?'<div class="target-ping"></div>':'');
       }
       if(x===1&&y===1) cell.innerHTML+='<div class="tile-tag">Recepção</div>';
       if(x===7&&y===7) cell.innerHTML+='<div class="tile-tag">Sala TI</div>';
     }
   }

   const hud=el('div',undefined,boardWrap);hud.className='pixel-hud';
   const pos=el('div',undefined,hud);pos.className='pixel-chip';pos.textContent='Posição: X'+playerX+' · Y'+playerY;
   const hint=el('div',undefined,hud);hint.className='pixel-chip';
   hint.textContent = gamePhase===0 ? 'Clique em "Aceitar chamado" para iniciar.' : completed ? 'Chamado resolvido.' : 'Use WASD ou setas para caminhar pela empresa.';

   const controls=el('div',undefined,center);controls.className='pad pixel-pad';
   if(gamePhase===0){
     const starter=btn(controls,'Aceitar chamado',()=>{if(!valid())return;gamePhase=1;render();});
     starter.className+=' primary';
   }else{
     const explain=el('div','Movimentação',controls);explain.className='pad-label';
     const r1=el('div',undefined,controls);r1.className='pad-row';btn(r1,'↑',()=>move(0,-1));
     const r2=el('div',undefined,controls);r2.className='pad-row';btn(r2,'←',()=>move(-1,0));btn(r2,'↓',()=>move(0,1));btn(r2,'→',()=>move(1,0));
     const helper=el('div',undefined,controls);helper.className='sim-actions';
     const bOpen=btn(helper,'Abrir caixa de e-mail',()=>{if(!valid()||gamePhase<3||emailOpen||completed)return;emailOpen=true;gamePhase=4;render();});
     bOpen.disabled=gamePhase<3||emailOpen||completed;
     const bReset=btn(helper,'Reiniciar análise',()=>{if(!valid())return;resetEmailState();});
     bReset.disabled=!emailOpen && inboxAction!== 'infected';
   }

   const dist = Math.abs(playerX-target.x)+Math.abs(playerY-target.y);
   if(gamePhase===1 && officeZone(playerX,playerY)) gamePhase=2;
   if(gamePhase<3 && dist===1) gamePhase=3;

   el('h3','Servidor de e-mail corporativo',right);
   const rightInfo=el('p',completed?'Incidente tratado sem executar o anexo malicioso.':(inboxAction==='infected'?'O anexo foi executado e a simulação mostrou a entrada do malware.':'A caixa de entrada do colaborador possui várias mensagens. Encontre o e-mail suspeito.'),right);
   rightInfo.className='hint';
   const mailBox=el('div',undefined,right);mailBox.className='mail-ui pixel-mail '+(inboxAction==='infected'?'infected':'')+(completed?' safe':'');
   mailBox.innerHTML=`
     <div class="mail-monitor">Caixa de entrada · colaborador</div>
     <div class="mail-list full pixel-list ${emailOpen?'opened':''}">
       <div class="mail-row normal">✉ RH Interno — Cronograma da semana</div>
       <div class="mail-row normal">✉ Financeiro — Prestação de contas do mês</div>
       <div class="mail-row suspicious ${inboxAction?'selected':''} ${inboxAction==='deleted'?'deleted':''}">⚠ suporte@seguranca-urgente.invalid — ${inboxAction==='deleted'?'[E-mail excluído]':'Atualize sua senha agora'}</div>
       <div class="mail-row normal">✉ Compras — Pedido de material</div>
       <div class="mail-row normal">✉ Coordenação — Reunião às 14h</div>
       <div class="mail-row normal">✉ Almoxarifado — Controle de entrega</div>
       <div class="mail-row normal">✉ Comercial — Relatório de vendas</div>
     </div>
     <div class="mail-body">${!emailOpen?'Aproxime-se do computador e clique em "Abrir caixa de e-mail".':inboxAction==='infected'?'O anexo foi executado. O malware entrou na estação do colaborador.':inboxAction==='deleted'?'Mensagem excluída com sucesso. Nenhuma execução suspeita foi iniciada.':'Analise os remetentes e identifique o e-mail malicioso no meio da caixa lotada.'}</div>`;
   const actions=el('div',undefined,right);actions.className='sim-actions';
   const openBad=btn(actions,'Abrir e-mail suspeito',()=>{if(!valid()||!emailOpen||completed)return;inboxAction='infected';render();});
   openBad.disabled=!emailOpen||completed;
   const delBad=btn(actions,'Excluir e-mail suspeito',()=>{if(!valid()||!emailOpen||completed)return;inboxAction='deleted';completed=true;gamePhase=5;if(!reported){reported=true;onDone();}render();});
   delBad.disabled=!emailOpen||completed;
   if(inboxAction==='infected'){
     const bad=el('div',undefined,right);bad.className='sim-feedback';
     bad.innerHTML='<b>Falha simulada:</b><br>O colaborador abriu o e-mail suspeito e o malware entrou no computador. Reinicie a análise e mostre a conduta correta.';
   }else if(completed){
     const ok=el('div',undefined,right);ok.className='sim-feedback';
     ok.innerHTML='<b>Resposta correta:</b><br>O profissional de TI encontrou o e-mail malicioso na caixa cheia e o removeu com segurança.';
   }else{
     const tip=el('div',undefined,right);tip.className='sim-feedback';
     tip.innerHTML='<b>Dica:</b><br>Procure urgência artificial, remetente estranho e pedido incomum antes de tomar a decisão.';
   }

   const keyHandler=(ev)=>{
     const k=ev.key.toLowerCase();
     if(['arrowup','w'].includes(k)){ev.preventDefault();move(0,-1);} else if(['arrowdown','s'].includes(k)){ev.preventDefault();move(0,1);} else if(['arrowleft','a'].includes(k)){ev.preventDefault();move(-1,0);} else if(['arrowright','d'].includes(k)){ev.preventDefault();move(1,0);} };
   host.__cyKeyHandler=keyHandler;
   window.addEventListener('keydown',keyHandler);

   function move(dx,dy){
     if(gamePhase<1||emailOpen&&inboxAction!=='infected'&&completed||!valid())return;
     const nx=playerX+dx,ny=playerY+dy,row=boardMap[ny];
     if(!row)return;
     const cell=row[nx];
     if(!cell||blockMap.has(cell))return;
     playerX=nx;playerY=ny;
     if(gamePhase===1&&officeZone(playerX,playerY))gamePhase=2;
     if(gamePhase<3&&Math.abs(playerX-target.x)+Math.abs(playerY-target.y)===1)gamePhase=3;
     render();
   }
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
   el('style',`.cy{font:15px Arial;color:#dce9f7;background:#081625;padding:20px;border:1px solid #256077;border-radius:14px;min-height:85%;line-height:1.5}.cy h2,.cy h3{color:#53e1cf}.cy button{font:600 15px Arial;color:#e9ffff;background:#205569;border:1px solid #428a98;border-radius:8px;padding:12px;cursor:pointer;margin:5px 5px 5px 0}.cy button:disabled{opacity:.45;cursor:default}.cy .grid,.cy .sim-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px}.cy article{background:#112a40;border:1px solid #31596f;border-radius:12px;padding:18px}.cy pre{white-space:pre-wrap;background:#071321;padding:14px;color:#83e9cc;border-radius:8px}.cy .step{display:inline-block;padding:8px 13px;border-radius:7px;background:#19384e;margin:4px}.cy .active{background:#226e70;color:white}.cy .alert{color:#ffcc8a}.cy .choices button{display:block;width:100%;text-align:left}.office{display:grid;grid-template-columns:160px 1fr;gap:18px;align-items:end;margin-top:12px}.story-steps{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 16px}.story-step{padding:7px 10px;border-radius:999px;background:#153246;color:#a9d5df;font-size:12px}.story-step.active{background:#2c7f83;color:#fff}.story-step.done{background:#225a68;color:#dffafa}.company-story{display:grid;grid-template-columns:minmax(220px,.95fr) minmax(0,1.2fr);gap:16px;align-items:start}.company-map{background:#0d2030;border:1px solid #31596f;border-radius:12px;padding:14px;min-height:260px}.map-title{font-weight:700;color:#cfefff;margin-bottom:12px}.route{position:relative;height:160px;background:linear-gradient(180deg,#1a2f40,#122334);border-radius:12px;padding:14px}.sector{position:absolute;width:108px;height:56px;border-radius:10px;background:#24465d;display:flex;align-items:center;justify-content:center;text-align:center;color:#e7f8ff;border:1px solid #4d839d;font-weight:700}.sector.reception{left:14px;top:14px}.sector.office{right:14px;bottom:18px}.corridor{position:absolute;left:72px;top:70px;right:72px;height:18px;background:repeating-linear-gradient(90deg,#8d6b4c,#8d6b4c 14px,#a17c59 14px,#a17c59 28px);border-radius:10px}.player{position:absolute;left:42px;top:88px;font-size:28px;transition:all .25s ease}.player.pos-0,.player.pos-1{left:42px;top:88px}.player.pos-2{left:120px;top:88px}.player.pos-3{right:42px;top:100px;left:auto}.player.pos-4,.player.pos-5{right:42px;top:100px;left:auto}.map-caption{margin-top:12px;color:#a7c8d8;font-size:13px}.workstation{min-width:0}.person-area{position:relative;height:230px;background:linear-gradient(180deg,#20384b,#132230);border-radius:12px;padding:16px}.person-area.compact{height:180px}.person{font-size:86px;position:absolute;left:34px;bottom:56px}.desk{position:absolute;left:18px;right:18px;bottom:30px;height:28px;background:#8a6041;border-radius:8px}.caption{position:absolute;left:20px;bottom:6px;color:#bad3e0;font-size:13px}.pc-area{display:flex;flex-direction:column;gap:10px}.monitor{background:#dbe8f2;border:8px solid #233847;border-radius:14px;padding:10px;min-height:210px;color:#1d2935}.monitor-top{background:#50697c;color:#fff;padding:8px 10px;border-radius:8px;margin-bottom:8px;font-weight:700}.mail-list{background:#f4f8fb;border-radius:10px;padding:8px;min-height:150px;max-height:175px;overflow:auto}.mail-list.full{max-height:none}.mail-row{padding:8px 10px;border-radius:8px;margin:6px 0;font-size:14px}.mail-row.normal{background:#f5f7fb}.mail-row.suspicious{background:#ffe2e0;border:1px solid #f18b82;color:#7b2219;font-weight:700}.mail-row.selected{box-shadow:0 0 0 2px #ff6f61 inset}.mail-row.deleted{opacity:.55;text-decoration:line-through}.mail-body{margin-top:10px;padding:12px;border-radius:10px;background:#fff;min-height:56px}.monitor.infected .mail-body,.mail-ui.infected .mail-body{background:#381417;color:#ffd7d0;border:2px solid #ff5c5c}.monitor.safe .mail-body,.mail-ui.safe .mail-body{background:#153227;color:#d5ffea;border:2px solid #31c781}.status-bar{padding:12px;border-radius:10px;background:#173042;color:#d0e8f3;font-weight:700}.status-bar.danger{background:#5b1d22;color:#ffd3d3}.status-bar.good{background:#173c2a;color:#d8ffeb}.sim-feedback{background:#0d1d2b;border:1px solid #31596f;border-radius:10px;padding:12px;margin-top:10px}.sim-actions{display:flex;gap:8px;flex-wrap:wrap}.evidence-scene{background:#0c1d2d;border:1px dashed #3d748f;border-radius:10px;padding:12px;margin:10px 0;color:#bcdbea}.cy-top .top-actions{display:flex;justify-content:flex-end}.top-layout{display:grid;grid-template-columns:minmax(240px,.9fr) minmax(340px,1.2fr) minmax(260px,1fr);gap:16px;align-items:start}.mission-card,.game-card,.mail-card{background:#112a40;border:1px solid #31596f;border-radius:12px;padding:18px}.goal-list{display:flex;flex-direction:column;gap:8px;margin:14px 0}.goal-item{padding:10px 12px;border-radius:10px;background:#18374f;color:#cce2ef}.goal-item.active{outline:2px solid #44c7c3;background:#1a4864}.goal-item.done{background:#1f5a53;color:#dffbf0}.top-board{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;background:#071321;border:1px solid #274d64;border-radius:12px;padding:10px;aspect-ratio:12/8}.cell{position:relative;display:flex;align-items:center;justify-content:center;border-radius:8px;min-height:44px;font-size:12px}.cell.floor{background:#d1d9df}.cell.wall{background:#243746}.cell.reception{background:#8dc2d1;color:#0b2233}.cell.office{background:#dbe9dd}.cell.desk{background:#8a6041}.cell.computer{background:#bcd5e6}.cell.employee{background:#d7c8a8}.cell .label{font-weight:700;text-align:center;padding:2px 4px}.cell .label.small{font-size:11px}.cell .avatar,.cell .npc,.cell .furniture{font-size:24px}.cell .marker{position:absolute;top:2px;right:5px;background:#ff6f61;color:#fff;border-radius:999px;font-size:11px;padding:1px 6px;font-weight:700}.pad{margin-top:14px;display:flex;flex-direction:column;gap:6px;align-items:center}.pad-row{display:flex;gap:6px;justify-content:center}.pad-row button{min-width:58px}.hint{color:#a8c8d9}.mail-placeholder,.mail-ui{background:#dbe8f2;border:8px solid #233847;border-radius:14px;padding:10px;color:#1d2935}.mail-monitor{background:#50697c;color:#fff;padding:10px 12px;border-radius:8px;font-weight:700;margin-bottom:8px}.mail-empty{background:#fff;border-radius:10px;padding:18px;min-height:220px;display:flex;align-items:center;justify-content:center;color:#60758a}.mail-ui .mail-body{margin-top:10px;padding:12px;border-radius:10px;background:#fff;min-height:56px}.mail-card .sim-actions button{flex:1 1 180px}.cy-pixel{background:linear-gradient(180deg,#06121f,#0d2035);border-color:#3c6b93;box-shadow:0 0 0 4px #091524 inset}.pixel-layout{grid-template-columns:minmax(250px,.9fr) minmax(420px,1.4fr) minmax(300px,1fr)}.pixel-panel{background:linear-gradient(180deg,#17304b,#0f2437);border:2px solid #44749b;box-shadow:0 0 0 3px #091523 inset}.pixel-goals{gap:10px}.pixel-goal{border-radius:0;border:2px solid #264964;background:#10273a;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25);font-family:monospace;text-transform:uppercase}.pixel-goal.active{background:#25567a;outline:none;box-shadow:0 0 0 2px #7ce7ff inset,inset 0 -4px 0 rgba(0,0,0,.25)}.pixel-goal.done{background:#1c6b60;color:#e9fffa}.pixel-brief{margin-top:14px;background:#0a1726;border:2px solid #335978;padding:14px;font-family:monospace;color:#dceeff}.pixel-board-wrap{display:flex;flex-direction:column;gap:12px}.pixel-board{display:grid;gap:2px;padding:10px;background:#0a1622;border:4px solid #395a78;box-shadow:0 0 0 4px #122231 inset;image-rendering:pixelated}.pxtile{position:relative;aspect-ratio:1/1;overflow:hidden}.pxtile.wall{background:#425567}.pxtile.wall::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.08),rgba(255,255,255,.08) 6px,transparent 6px,transparent 12px),repeating-linear-gradient(0deg,rgba(0,0,0,.12),rgba(0,0,0,.12) 6px,transparent 6px,transparent 12px)}.pxtile.hall-floor{background:repeating-linear-gradient(90deg,#6bb4ef,#6bb4ef 10px,#7cc0f6 10px,#7cc0f6 20px)}.pxtile.reception-floor{background:repeating-linear-gradient(90deg,#72a7db,#72a7db 10px,#86bbe9 10px,#86bbe9 20px)}.pxtile.office-floor{background:repeating-linear-gradient(90deg,#a8d4f0,#a8d4f0 10px,#b4def5 10px,#b4def5 20px)}.tile-tag{position:absolute;left:2px;right:2px;bottom:2px;background:rgba(3,13,22,.72);color:#fff;font:700 8px monospace;text-align:center;padding:1px 0}.px-sprite{position:absolute;left:50%;top:50%;width:24px;height:24px;transform:translate(-50%,-50%);image-rendering:pixelated}.px-sprite.player{background:linear-gradient(180deg,#0f2437 0 30%,#f0c39d 30% 48%,#153f73 48% 78%,#233847 78% 100%);box-shadow:-4px -10px 0 0 #161616,4px -10px 0 0 #161616,-6px -6px 0 0 #161616,6px -6px 0 0 #161616,-10px 0 0 0 #f0c39d,10px 0 0 0 #f0c39d,-6px 12px 0 0 #233847,6px 12px 0 0 #233847,0 -2px 0 0 #ffe2c7}.px-sprite.employee{background:linear-gradient(180deg,#8c3f2b 0 30%,#f3c89f 30% 48%,#922d5b 48% 78%,#3e3a7d 78% 100%);box-shadow:-8px -8px 0 0 #5a2f17,8px -8px 0 0 #5a2f17,-10px 0 0 0 #f3c89f,10px 0 0 0 #f3c89f,-6px 12px 0 0 #3e3a7d,6px 12px 0 0 #3e3a7d}.px-sprite.plant{background:#3f7d4f;box-shadow:0 10px 0 0 #7c5c39,-8px 2px 0 0 #5bb56d,8px 2px 0 0 #5bb56d,-4px -6px 0 0 #75d48a,4px -6px 0 0 #75d48a}.px-sprite.server{background:#1e2e3e;box-shadow:0 0 0 2px #3a5167 inset,0 8px 0 0 #2ee8a6,0 -8px 0 0 #86ffe0,-8px 0 0 0 #1e2e3e,8px 0 0 0 #1e2e3e}.px-sprite.desk{background:#8a6041;box-shadow:0 8px 0 0 #735038,-10px 0 0 0 #8a6041,10px 0 0 0 #8a6041,0 -8px 0 0 #d4d8dc}.px-sprite.computer{background:#203547;box-shadow:0 0 0 2px #0b1117 inset,0 -8px 0 0 #7bc7f2,0 8px 0 0 #5b6470,-8px 8px 0 0 #5b6470,8px 8px 0 0 #5b6470}.target-ping{position:absolute;left:50%;top:50%;width:32px;height:32px;border:2px dashed #ff5252;border-radius:50%;transform:translate(-50%,-50%);animation:ping 1s infinite}.pixel-hud{display:flex;gap:10px;flex-wrap:wrap}.pixel-chip{background:#0a1726;border:2px solid #335978;color:#d9f0ff;padding:8px 12px;font:700 12px monospace}.pixel-pad{align-items:flex-start}.pixel-pad .pad-label{font:700 12px monospace;color:#b6e8ff;text-transform:uppercase}.pixel-pad button.primary{background:#2b7daa}.pixel-mail{border:4px solid #395a78;border-radius:0;box-shadow:0 0 0 4px #122231 inset}.pixel-list{background:#eef3f7;border:3px solid #b6c7d4;border-radius:0}.mail-row{font-family:monospace}.mail-row.normal{background:#f9fbfd}.mail-row.suspicious{background:#ffd8d3}@keyframes ping{0%{transform:translate(-50%,-50%) scale(.7);opacity:.6}70%{transform:translate(-50%,-50%) scale(1.25);opacity:1}100%{transform:translate(-50%,-50%) scale(1.4);opacity:0}}@media(max-width:1180px){.pixel-layout,.top-layout{grid-template-columns:1fr}}@media(max-width:1080px){.cy-top .top-actions{justify-content:flex-start}}@media(max-width:780px){.cy .grid,.cy .sim-grid,.office,.company-story{grid-template-columns:1fr}}`,host);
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

const api={modules,assess,mount,OFFICE_MAP,officeWalkable,officeNear};
if(typeof module!=='undefined')module.exports=api;else root.STJCyber=api;
})(typeof window!=='undefined'?window:globalThis);
