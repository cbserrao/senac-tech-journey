# V5.8.1 — Teclado VR

WASD direto como alternativa ao analógico esquerdo, sem reativar E convencional. Clique no cenário para dar foco; no emulador, habilite o modo teclado por aba.

# V5.7.7 — Troca de curso e aula na mesma turma

No HUB do professor, encerre a aula atual e selecione qualquer curso da área cadastrada. O curso original permanece como referência; a aula ativa determina as práticas liberadas. O histórico é mantido. Nenhuma migração SQL necessária.

# v5.5.2 — Skins premium

32 skins cosplay em voxel (228 itens totais), com preço entre 160 e 320 TC. Nova categoria Skins, pesquisa por personagem ou franquia, prévia giratória e equipar/remover via inventário. O avatar base é preservado; a skin ativa fica no wallet validado pelo servidor, com salvamento local ou no Supabase existente e sincronização multiplayer. Mantidos 150 TC por prática e todos os preços/IDs anteriores. Modelos são aproximações geométricas não oficiais, sem habilidades extras, imagens licenciadas ou armas. Verificar autorização dos titulares antes de publicação/distribuição pública de conteúdo baseado em franquias. Atualizar GitHub e Render; sem migração SQL.

# v5.5.1 — Economia e catálogo ampliados

150 TC por prática inédita, 8.850 TC no total. Preços anteriores reduzidos aproximadamente pela metade, arredondados para múltiplos de 5. Saldo recalculado também para compras antigas, mantendo IDs e posse. 196 itens (8 pets, 98 roupas, 90 acessórios). Novos itens são variações de modelos e cores existentes. Exposição física limitada a oito manequins para preservar a circulação.

# v5.5.0 — Tech Store física

Loja no jardim frontal; atalho Loja leva à entrada. E/OK abre catálogo. Prévia 3D rotacionável, animações demonstrativas e nome persistente do pet equipado. Espelho decorativo.

# v5.4.9 — Tech Store

28 itens cosméticos: 8 pets, 8 roupas e 12 acessórios. 50 TechCoins por prática inédita, inclusive progresso anterior; saldo calculado pelas conclusões menos compras. Em turma, compras e pet ativo são validados pelo servidor e persistidos no JSON existente; no modo individual, salvamento local. A personalização original continua gratuita. Pets acompanham o avatar como modelos voxel, sem colisão própria ou sistema de cuidados. Atualize GitHub e Render; nenhuma migração SQL.

# v5.4.4.3 — Aterramento e bancada ESD em voxel 3D

- Aterramento: quatro elementos 3D selecionáveis e associação de finalidades.
- ESD: sequência de seis ações seguras, conexões visualizadas, testador e placa-mãe voxel. Ações inseguras bloqueadas.
- Rotação, zoom, deslocamento, seleção por mouse e alternativa por botões. Modelos didáticos, sem ligações reais.
- Progresso temporário; teste visual no navegador pendente.

# v5.0.0 — Sala Maker e Tech Arena

- Sala Maker 3D no jardim direito, com seis estações. PC 01: arena 2D online de laser tag com robôs; PC 02–06 reservados.
- Professor: painel > Sala Maker > Liberar/Fechar. Alunos: botão Maker para chegar à entrada; caminhe até o PC 01 e pressione E/OK.
- Somente alunos autenticados da mesma turma podem jogar, com liberação validada no servidor. Até 16 participantes; rodadas de 3 minutos, WASD/setas, mouse e clique/espaço, controles de toque.
- A liberação é persistida no registro existente da turma. A partida e seus pontos são temporários, não alteram XP acadêmico. Fechar a sala encerra a arena.
- Atualize todos os arquivos no GitHub e aguarde deploy Render. Não é necessário mudar o SQL ou as variáveis do Supabase.
- Testes locais: `node test-maker.js`, `node test-persistencia.js`, `node --check` nos scripts. Interface 3D e latência online ainda precisam de teste no navegador.

---

# Senac Tech Journey 2.0.0

Bancada lowpoly procedural: chave Phillips, seis parafusos da placa-mãe, tampa lateral e quatro parafusos. Clique na chave e depois nos pontos amarelos quatro vezes cada. Conexões externas e POST anteriores preservados. BIOS e instalador ficam para versões futuras.

## v2.1.0
Travas CPU e DIMM, pasta térmica, fixação do cooler e conexões ATX/CPU/SATA guiadas. Modelos procedurais; operações simplificadas por clique.

## v2.2.0
Pendrive 3D, POST simulado, BIOS DEL/F2, prioridade USB, F10 e tela inicial do instalador. Instalação completa prevista para v2.3.

## v2.3.0
Escolha de ISO Windows 11 ou Ubuntu Linux, gravação USB virtual, particionamento GPT, formatação NTFS/ext4, instalação, retirada virtual do USB e área de trabalho simulada. Não acessa discos reais.

## v2.4.0
Instaladores Windows/Ubuntu em seis etapas, particionamento virtual com tamanho configurável, formatação e exclusão de partições. Dia 3 desbloqueado após instalação: cinco chamados de diagnóstico em painel interativo, com inspeção, desligamento, correção e teste. Nenhum acesso ao hardware ou disco real. Diagnóstico em painel, não em bancada 3D. Progresso da sessão não persistente.

## v2.5.0
Dia 3 com bancada 3D, chave Phillips, tampa, quatro parafusos, cinco falhas, teste e avaliação por erros e tempo. Modelos procedurais e interações simplificadas; progresso em sessão.

## v2.5.1
Dia 3: tampa deve ser recolocada antes do aperto dos parafusos. Teste bloqueado até a fixação completa. Zoom de 100% a 240% por roda do mouse e botões, com restauração da visão geral.


Atualização visual v2.5.2: peças procedurais com mais detalhes visuais (chips, conectores, rótulos, grelhas, cabos e acabamentos) sem depender de modelos Blender.


Atualização v2.6.0: corrigido o carregamento do Dia 3 (helper 3D de cabos), badge visual de versão na tela, placa-mãe com mais detalhes, interior do gabinete melhorado e kits/variações visuais de peças na montagem.


v2.6.1: menu inicial, salvamento local por atividade concluída, detalhes 3D nos três dias, periféricos e correção da ordem de inicialização das ventoinhas. Continuar retoma a sala de TI, não uma montagem em andamento.

## v2.7.0
Áudio procedural original via Web Audio, voz pt-BR sintetizada em WAV (eSpeak), música ambiente, efeitos e controles de volume persistentes. O áudio inicia após interação.


## v2.8.0
Vozes sintetizadas PT-BR em MP3, narração por etapa, ambiente procedural por região, atenuação por distância e panorama estéreo de portas e ambientes, ventoinha contínua durante teste/boot. Controles de ambiente e voz independentes. Sons não são gravações reais.


## v2.8.1
- Corrigida a progressão da fixação de parafusos no Dia 2 com avanço automático após concluir os pontos amarelos.
- Badge de versão movido para o topo central para não cobrir os botões e mensagens do rodapé.


## v2.8.2
- Corrigido o travamento ao concluir os parafusos da fixação e da tampa no Dia 2.
- Ajustado o avanço automático para a próxima etapa.
- Renomeada internamente a porta de áudio para evitar conflito com o sistema de som do jogo.


## v2.8.3
Voz a 82% por padrão, ajuste de 65–100%, preservação de tom pelo navegador, início após 220 ms, cancelamento de falas antigas e redução automática de música/ambiente durante narração. Corrigida chamada antecipada da próxima peça na montagem.

## v2.8.4
Narração natural via SpeechSynthesis em português brasileiro, quando uma voz de qualidade está disponível. Seleção de voz e botão de teste em Áudio; fallback para os arquivos existentes. Não inclui voz Alexa nem serviço neural próprio. Vozes disponíveis dependem do sistema/navegador.

## v2.9.0
Modo Libras / legendas com painel lateral, preferência local, integração oficial VLibras sob demanda e texto das instruções independente do volume. Abra o ícone oficial do VLibras e clique no texto para traduzir; não há tradução automática por chamada de API. A tradução depende da conexão e do serviço externo. Revisão por profissional de Libras recomendada.


## v3.0.0 — Sala de Redes
Novo laboratório ao norte da cantina, com racks, switches, roteador, patch panels, servidores, PCs, ferramentas e cabos. A entrada fica no caminho leste da cantina. Após concluir os cinco chamados do Dia 3, levante da bancada e siga a seta. Pressione E/OK perto do professor. Dia 4.1 inclui sete equipamentos, explicações, narrações e quiz com progresso salvo. As atividades 4.2 a 4.5 aparecem como em desenvolvimento. A narração usa as vozes naturais do navegador quando disponíveis e MP3 sintetizado como fallback.

## v3.1.1
Atividade 4.2: crimpagem virtual de cabo direto T568A ou T568B, duas pontas, seleção dos oito fios, teste e progresso salvo. Controles por clique/toque, bancada 3D e instruções textuais para VLibras. Atividades 4.3–4.5 permanecem em desenvolvimento.

## v3.1.3
Vista superior em todas as etapas de crimpagem, enquadramento adaptativo, oito pinos de tamanho fixo e testador isolado com conectores visíveis.


## v3.1.5
- Melhoria visual do alicate de crimpagem com corpo mais detalhado, garras metálicas e cabos emborrachados.
- Reposicionamento do alicate para a frente do conector RJ45 na etapa de crimpagem, evitando cobrir os fios.

## v3.1.6
- Plugue com paredes translúcidas, canais e contatos dourados; condutores cilíndricos com listras; alicate articulado e inserção animada.

## v3.2.0
- Atividade 4.3: montagem de LAN em estrela, nove conexões, validação simulada e progresso salvo.

## v3.2.1
- Painel 4.3 responsivo, mapa de conexões, novos detalhes 3D de bancada, rack e PCs. Mantida ligação LAN e nove conexões originais.

## v3.2.2
- Rotação orbital de 360° na atividade 4.3, inclinação, zoom pela roda e restauração da câmera. Arrastar o fundo gira a câmera; arrastar uma porta mantém a conexão.

## v3.2.3
- PCs com gabinete separado do monitor, teclado e mouse; Ethernet traseira.
- Painéis de portas ampliados interativos em 2D para origem e destino, com confirmação e feedback.
- Mantém bancada 3D, órbita e nove conexões.


## v3.2.4
- Rotas de cabos LAN pela traseira dos computadores, com trajetos independentes sobre a bancada e patch cords curtos no rack.
- Uplink do roteador separado dos demais patch cords.
- Preserva animação, portas, cores e progresso.

## v3.3.0
- Atividade 4.4: configuração IPv4 manual e DHCP simulado, quatro PCs, detecção de conflitos, terminal e animação de pacotes. Conclusão após configuração válida e ping ao gateway em cada PC.

## v3.4.0
Oito chamados de diagnóstico de redes, bancada 3D, comandos simulados, correções e relatório individual salvo.

## v4.0.0 — Avatares e turmas multiplayer
Editor 3D de avatar no menu inicial e durante a exploração. Nome da matrícula acima do personagem, posição, direção e caminhada sincronizadas. Atividades individuais e progresso local preservados.

### Abrir uma turma na rede local (Windows)
1. Instale Node.js LTS no computador do professor e extraia o ZIP.
2. Execute `iniciar-servidor.bat` (ou `node server.js` no terminal da pasta). Deixe a janela aberta. Se solicitado, autorize acesso somente na rede privada no firewall.
3. Professor: abra `http://localhost:8080`, personalize o avatar, faça a matrícula (ou continue). Na exploração, clique em Turma > Professor — criar turma, informe nome da turma e chave mostrada no terminal. Não compartilhe essa chave.
4. Alunos: conectados à mesma rede local, abram o endereço `http://IP-DO-PROFESSOR:8080` mostrado no terminal. Personalizem o avatar, façam a matrícula no atendimento e cliquem em Turma para informar o código de seis caracteres. Nome e avatar ficam visíveis aos colegas da turma.
5. Para sair, clique em Turma > Sair da turma. Após 45 segundos sem comunicação, o jogador deixa de aparecer online. A sessão permanece recuperável por até 12 horas de inatividade.

O modo individual continua funcionando no GitHub Pages. Para multiplayer, todos devem usar o mesmo servidor Node.js. Não há dependências npm. Salas e presença ficam em memória e são perdidas ao reiniciar o servidor. O progresso e avatar são locais ao navegador, não centralizados. Limite programado de 60 participantes por sala, sem teste de carga. Matrícula e chave local são controles didáticos, não autenticação institucional. Use em rede privada confiável, não exponha a porta HTTP à internet. Para acesso externo, hospede com HTTPS, autenticação e proteção adequada. Three.js e VLibras continuam dependendo de recursos externos via internet. Use nomes de exibição ou nomes autorizados.

## v4.0.1 — Estabilidade multiplayer
- Presença independente da renderização, com tentativas de reconexão em falhas temporárias.
- Presença offline após 45 segundos; sessão preservada por até 12 horas de inatividade. Salas expiram após 12 horas sem atividade. Reiniciar o servidor ainda apaga as salas.
- Atualize todos os clientes e reinicie o servidor.


## v4.1.0
Editor de avatar com categorias, miniaturas vetoriais, paletas, preview 3D com rotação e zoom, aleatório e restaurar. Mantém o catálogo e protocolo multiplayer da v4.0.1.

## v4.1.1
Catálogo ampliado: 14 cabelos, 12 roupas, 14 opções de acessórios (incluindo nenhum). Miniaturas individuais por categoria. Servidor e cliente aceitam os mesmos identificadores.


## v4.1.2 — Fachada Senac Roraima
- Fachada modular com arcos laranja, entrada azul, estacionamento à esquerda e avenida.
- Estacionamento com vagas, veículos e cobertura parcial. Limite frontal ampliado e sincronizado no servidor.
- Reconstrução artística baseada nas referências; não é uma planta arquitetônica.

## v4.1.3
- Fechamentos com colisão na entrada lateral e fundos; corredor de acesso pela portaria.
- Camisas e calças separadas (6 estilos de calça); acessórios por grupos combináveis, com migração do perfil anterior e sincronização no servidor.

## v4.1.4
- SesClin ornamental atrás do Senac, fora dos limites de movimentação, com fachada ciano, torre, janelas, jardim e grades. Sem ações ou missões.


## v4.1.5 — Entorno urbano
- Comércios, imóveis, obra, farmácia e cruzamento decorativos. Posicionamento artístico baseado nas referências, sem acesso ou missões. Limites multiplayer preservados.

## v4.1.6
- Câmera externa mais horizontal, com transição suave para a visão interna original por região.
- Rua decorativa em frente ao SesClin, com calçadas e sinalização; clínica recuada para acomodar a via.
- Limites jogáveis e multiplayer preservados.

## v4.1.7
- SesClin girado 90 graus para a rua lateral direita do Senac, com colisões reposicionadas.
- Rua lateral conectada à avenida, com faixa de pedestres e grade de separação.


## v4.2.0 — Painel do professor (base v4.1.7)
Crie uma turma com a chave do professor. Feche a janela Turma e clique em Professor. Acompanhe presença, localização e 19 atividades, consulte notas/tempos/erros dos oito chamados de rede, exporte CSV e envie comunicados. Os dados são declarados pelo cliente, não são avaliação certificada; ficam em memória enquanto a sessão existir. Não há bloqueio remoto de atividades nem chat bidirecional nesta versão.

## v4.3.0
- Turmas persistidas em turmas.json (arquivo local não servido por HTTP); cópia a cada 5 segundos e ao encerrar normalmente. Faça backup e copie este arquivo ao atualizar.
- Histórico e reabertura com chave atual do professor. Chat com últimas 100 mensagens. Bloqueios de atividades na interface, sem substituir pré-requisitos pedagógicos.
- Sessão retomada na mesma aba; entrar novamente sem token cria novo registro. Não é autenticação institucional. Progresso informado pelo cliente, não avaliação segura.

## v4.3.1 — Entrada do professor
- Menu inicial separado para aluno e professor. Professor informa nome de exibição e chave do servidor, cria ou reabre turma antes de entrar. Portaria liberada; sem matrícula ou atividades de aluno. E/OK abre painel administrativo.
- Aluno entra por matrícula e código; progresso local do aluno não é sobrescrito pelo professor. Preserve turmas.json ao atualizar.

## v4.4.0 — Hospedagem online (piloto)
Render: New > Web Service, conecte o repositório, runtime Node, build `npm install`, start `npm start`. Use uma instância paga com disco persistente montado em `/opt/render/project/src/storage` (1 GB inicial). Configure `DATA_DIR=/opt/render/project/src/storage`, `NODE_ENV=production` e `TEACHER_KEY` (segredo aleatório de pelo menos 24 caracteres). Health check `/health`. Não configure PORT manualmente. Use a URL HTTPS fornecida pelo Render para todos os participantes e no portal Canva. Uma única instância; não escale horizontalmente. Não publique turmas.json nem chaves no GitHub. A versão local continua disponível. Não há autenticação individual institucional: códigos de turma e tokens de sessão não substituem contas autenticadas; use nomes fictícios em testes externos. Antes de uso real, implemente autenticação individual, autorização institucional, política de retenção, backups e teste de carga. Dados existentes não são migrados automaticamente. Não há garantia de disponibilidade ou capacidade para 60 alunos simultâneos.

## v4.4.1 — Teste CORS Canva
Permite requisições de https://senac-rr.my.canva.site em /health e /api/, inclusive OPTIONS. CANVA_ORIGINS pode definir uma lista de origens HTTPS exatas separadas por vírgula. Não permite origem null ou wildcard. O Canva pode usar uma origem de sandbox diferente; verificar DevTools. Não integra ainda o jogo ao Canva.

## v4.5.0 — Integração experimental Canva Code
- Carregador externo executa os scripts originais na ordem correta, usando o Render como origem dos recursos e API. Não utiliza iframe adicional. O portal deve ocultar sua interface antes de carregar o script, em uma página publicada de teste. Não carregar a cena de demonstração simultaneamente.
- Origem real do Canva Code deve continuar na lista CANVA_ORIGINS; se mudar após republicar, verificar o Console e autorizar exclusivamente a nova origem. Não use `*` ou `null`.
- Endereço do carregador: https://senac-tech-journey.onrender.com/carregador-canva.js?v=4.5.0
- O jogo direto no GitHub e Render continua usando URLs relativas. Dentro do Canva, progresso local e sessões podem ficar isolados do site original. Testar teclado, áudio, Libras, persistência, API POST e dois participantes antes do uso pedagógico real.
- A compatibilidade de scripts externos com o Canva Code não é garantida pelo teste de saúde. Se o Canva bloquear scripts, não contornar as políticas da plataforma; usar o jogo diretamente no Render.

## v4.5.1 — Menu compacto
- Título TECH JOURNEY em uma linha, botões compactos e adaptação ao tamanho real do menu.
- Rolagem do documento interno limitada durante o jogo incorporado; painéis internos mantêm rolagem. O documento pai do Canva controla sua própria altura e não pode ser redimensionado diretamente pelo jogo.
- O carregador anterior com query v=4.5.0 continua apontando ao mesmo arquivo no Render (Cache-Control: no-cache). Não é necessário republicar o Canva para esta atualização.


## v4.5.2
- Botão Tela cheia e atalho F, mediante permissão do navegador e do Canva.
- Título com span inline obrigatório para evitar estilos externos.
- A página externa do Canva e seu rodapé não podem ser controlados pelo documento interno; se fullscreen for bloqueado, utilize o acesso direto ao Render.
- Não altera CORS nem dados de turma.

## v4.6.0 — acesso direto e tela cheia
Portal Canva: aponte os três botões para https://cbserrao.github.io/senac-tech-journey/ sem iframe ou carregador externo. O GitHub Pages usa a API do Render; o servidor autoriza explicitamente a origem https://cbserrao.github.io. Acesso direto pelo Render e servidor local preservados. Ao escolher novo jogo, continuar ou professor, o clique solicita Fullscreen; ESC sai, F alterna. Se negado, use F11. Botão Portal retorna ao Canva. O perfil continua sendo escolhido no jogo. Não publique turmas.json nem chaves. O plano gratuito não garante persistência.

## v4.6.1
Menu inicial redesenhado com logotipo tipográfico SENAC TECH JOURNEY, painel translúcido, ícones SVG, realces azul e laranja e layout responsivo. Mantidos os manipuladores originais e a cena 3D ao fundo.


## v4.6.2 — Acesso do professor
Opção voluntária para lembrar nome e chave após uma operação administrativa autorizada. Os dados ficam no localStorage do navegador, em texto legível por scripts da mesma origem. Use somente em computador pessoal; não ative em computadores compartilhados. O botão Esquecer chave salva apaga o registro local. A chave continua sendo validada pelo servidor; não é incluída no código público.

## v4.6.3 — Autorização do navegador do professor
- Primeiro acesso: informe TEACHER_KEY. O servidor entrega uma credencial assinada, individual, com validade de 30 dias. Nos próximos acessos o campo é somente leitura e contém apenas uma máscara visual. A chave mestra não é guardada pelo novo cliente.
- Migração: uma chave anteriormente lembrada na v4.6.2 é trocada pela credencial no próximo acesso autorizado e removida do armazenamento.
- Atualize server.js e os arquivos do cliente juntos. Sem novas variáveis no Render. A credencial permanece válida entre reinicializações se TEACHER_KEY permanecer igual.
- Use apenas no computador pessoal: a credencial é um token de portador armazenado no navegador, não é vinculada criptograficamente ao hardware; quem a extrair pode usá-la até expirar. Esquecer autorização apaga a cópia local, não revoga cópias externas. Alterar TEACHER_KEY invalida todas as credenciais de navegador emitidas antes da troca (não encerra sessões de turma já existentes).

## v4.6.4 — Recuperação automática
A abertura da tela verifica a credencial existente no servidor e migra a chave antiga automaticamente. Para um navegador novo, informe a chave uma vez e clique Autorizar este navegador, sem precisar criar turma. Atualize cliente e server.js juntos. O armazenamento é por origem e perfil do navegador: use sempre o mesmo endereço GitHub Pages. O prazo de chamadas administrativas remotas é de 90 segundos para acomodar a inicialização do Render. Falhas de rede não apagam a credencial; rejeição 403 exige nova autorização.


## v4.6.5 — Acesso experimental aberto
Qualquer pessoa pode criar uma identidade de professor usando nome e credencial pessoal de 6–128 caracteres. Não há verificação de vínculo institucional. O histórico e a reabertura são limitados à identidade derivada do nome e da credencial; turmas anteriores continuam acessíveis somente via API administrativa legada. Use credenciais fortes e dados fictícios. O servidor mantém TEACHER_KEY como segredo de assinatura; alterá-la invalida tokens e muda as identidades experimentais, portanto mantenha-a estável. O modo pode ser desativado com OPEN_TEACHER_MODE=false no Render (não encerra sessões já abertas). Dados dependem de armazenamento persistente. Atualize GitHub e Render juntos.

## v4.6.6 — Portal inicial gamificado

Menu responsivo com arte ilustrativa do campus, seis áreas de aprendizagem, três modos de acesso e botões de progresso/avatar/créditos. O card de energia é uma prévia de conteúdo futuro, não uma nova atividade jogável. Entrada em turma solicita nome e código e efetua matrícula simulada para o aluno. O acesso experimental do professor permanece igual à v4.6.5. Envie também assets/portal/ ao GitHub e deixe o Render atualizar server.js.

## v4.6.7 — Senac Tech Journey Metaverso
Nova identidade visual baseada na arte aprovada: logo transparente, campus ilustrativo, seis cards de aprendizagem e três modos funcionais. Navegação Início, Como funciona e Missões. Sem óculos RV, ranking ou recompensas no portal. A atividade de eletricidade permanece prevista. Removido o card duplicado RJ48 da referência. Servidor e lógica de jogo preservados.


## v4.6.8 — Refinamento visual

Renderização com antialiasing e resolução adaptada à tela; sombras externas de 2048 no desktop; avatares com chanfros, feições, costuras e acessórios detalhados; texturas procedurais de gramado, asfalto e calçada; cúpulas suavizadas, árvores e paisagismo. Mantidas as colisões, missões, menu e servidor da versão anterior. Nenhuma dependência nova.


## v4.6.9
Corrige recursão infinita na criação de personagens detalhados: a referência à função original de geometria agora é capturada fora do escopo da função local. Mantém as melhorias gráficas da v4.6.8.

## v4.7.0 — Voxel HD
Modelos procedurais facetados, membros articulados, detalhes de roupas e calçados, quatro estilos de barba sincronizados pelo servidor. Mantém o cenário, as missões e o menu 4.6.9. Atualize cliente e servidor.


## v4.7.1 — Voxel facetado
Modelagem procedural com anéis octogonais no rosto, tronco, braços, pernas e tênis; olhos com íris e reflexos, cabelo em mechas, gola, botões, cinto e mochila detalhada. Preserva as opções de avatar e articulações da versão 4.7.0.

## v4.8.0 — Celular virtual TechZap
Após a matrícula, o aluno recebe mensagem de boas-vindas. Ao entrar em turma, recebe convite local para o grupo. Abra o celular pelo botão ou tecla P. O professor também pode abrir o celular. O chat compartilha mensagens com o chat anterior; fotos são capturas da cena 3D, comprimidas em JPEG, carregadas sob demanda e restritas à turma autenticada. A galeria local dura a sessão; o servidor guarda até 100 mensagens e 20 fotos por turma, sujeito à persistência do Render. Não é WhatsApp real. Modo experimental: use dados fictícios, não há identidade institucional nem moderação de conteúdo. Atualize GitHub e Render juntos.

## v4.9.0 — Gestão de turmas e ranking
- Turmas permanecem no arquivo de dados até exclusão explícita pelo professor proprietário (ou administrador). Excluir remove os registros e mensagens; confirme antes.
- Alunos entram com código, mesmo nome e credencial pessoal (mín. 6 caracteres); no navegador já autorizado a credencial pode ser omitida. Guarde-a para entrar em outro dispositivo. Registros antigos sem credencial exigem o token anterior; se perdido, o professor pode remover o registro e o aluno cadastrar-se novamente (perde progresso antigo). Não há recuperação administrativa de senha nesta versão.
- Progresso por aluno e turma, sem retroceder atividades concluídas; XP = 100 por atividade inédita (até 1900). Bronze 500, Prata 1000, Ouro 1900; empates compartilham posição. Dados de desempenho são declarados pelo cliente, não certificados.
- Painel do professor mostra alunos offline, ranking e remoção de registros. Bloqueio manual removido; permanece a sequência pedagógica.
- TechZap é exclusivamente interno ao jogo, sem integração com WhatsApp.
- **Persistência em produção:** DATA_DIR deve apontar para um disco persistente real. O serviço gratuito do Render tem armazenamento efêmero; para manter os dados após deploy/reinício, configure disco persistente em serviço compatível e backups. Não publique turmas.json no GitHub. Mantenha TEACHER_KEY estável. Modo professor experimental: use dados fictícios.

## v4.9.1 — Recuperação de acesso
No painel do professor, selecione Redefinir acesso na linha do aluno. Confirme e copie a nova credencial gerada pelo servidor. O token anterior é revogado e o progresso, avatar, ID e XP permanecem. O aluno entra com o mesmo nome e código da turma e a nova credencial. A credencial antiga não é recuperável. Atualize também o servidor Render.


## v4.9.2 — Presença multiplayer
Credencial digitada prevalece sobre a salva. Removido reaproveitamento de sessão de outro nome. Homônimos podem criar registro separado com credencial distinta e opção explícita. Uma mesma identidade continua contando uma vez; o contador distingue professores e alunos. Avatares próximos aparecem mesmo na transição de regiões. Atualize GitHub e Render.

## v4.9.3 — Retorno do professor pelo código
Na área do professor, informe o mesmo nome e credencial pessoal (ou utilize a autorização salva), digite o código original e clique em Entrar em turma existente. O último código é lembrado no navegador; o histórico continua disponível. Não cria nova turma. A API existente verifica a propriedade. Preserve TEACHER_KEY e DATA_DIR persistente no Render.

## v4.9.4 — Consulta de credenciais
Professor pode consultar e copiar a credencial individual da turma, sob demanda. AES-256-GCM derivado de TEACHER_KEY; mantenha a chave estável e os dados persistentes. Credenciais antigas só ficam disponíveis após login com credencial válida ou redefinição. Não reutilize senhas de outros serviços. Não inclui credenciais no ranking, sincronização ou CSV.

## v4.9.5 — Persistência Supabase

Antes de publicar, preserve qualquer backup de `turmas.json` que ainda exista. Um novo deploy no Render gratuito pode apagar o arquivo antigo. A integração não recupera dados já apagados.

1. Crie um projeto em https://supabase.com/dashboard. No SQL Editor, execute o conteúdo de `supabase.sql` (Data API habilitada). A tabela `stj_rooms` usa JSONB por turma e RLS, sem acesso para anon/authenticated.
2. No painel do Supabase, obtenha a Project URL e a chave secreta `sb_secret_...` (Settings > API Keys). No Render, em Environment, configure `SUPABASE_URL` e `SUPABASE_SECRET_KEY`. É aceito também o formato legado `SUPABASE_SERVICE_ROLE_KEY`. Não coloque chaves no GitHub, no Canva ou no navegador. Mantenha exatamente a `TEACHER_KEY` existente, pois ela deriva as identidades dos professores e a criptografia das credenciais.
3. Se existir um backup válido `turmas.json` em `DATA_DIR` na primeira inicialização do banco, configure `STJ_IMPORT_LOCAL=true` para importá-lo. Remova esta variável após confirmar a importação. Se o backup estiver fora do Render, é necessário transferi-lo por meio privado para o servidor antes da inicialização; não publique o arquivo no repositório. Se não houver backup, o banco começa vazio. Em banco já inicializado, o arquivo local nunca sobrescreve o conteúdo remoto.
4. Publique todos os arquivos da versão 4.9.5 (incluindo `persistencia.js`), reinicie o Render e confira os logs `Supabase conectado: ... turmas recuperadas`. `/health` deve retornar `{ "ok": true, "storage": "supabase" }`. Crie uma turma de teste, entre como aluno, conclua uma atividade, reinicie o serviço e confirme que a turma e o XP continuam.

A versão online exige Supabase por padrão; `STJ_ALLOW_LOCAL_STORAGE=true` permite explicitamente modo local em produção (não usar no disco efêmero do Render). Execução local sem Supabase continua disponível. Use apenas uma instância Render, sem escalonamento horizontal; o estado multiplayer ao vivo permanece na memória e as revisões dos registros evitam sobrescritas concorrentes. Em caso de falha de gravação, o servidor retorna 503 e interrompe operações até reinicialização; não cria um banco local vazio como alternativa. Alterações de progresso, avatar, chat, fotos, avisos e gestão são confirmadas após a gravação; a posição em tempo real não é gravada a cada movimento. O limite atual de 100 turmas permanece. Backups independentes e políticas de retenção ainda são necessários. O acesso experimental não comprova identidade institucional; use dados fictícios até implementar autenticação adequada.

Teste local: `node test-persistencia.js` usa uma API REST simulada e verifica criação, reinício, histórico, retorno do aluno, XP, chat, isolamento, exclusão e falhas de gravação. Não substitui o teste real no Supabase e Render.


## v4.9.6 — Sair do jogo
Botão de saída com confirmação, sincronização final aguardada, presença offline e retorno ao menu inicial. Não exclui turma nem credenciais. Feche painéis e atividades antes de sair. Em caso de erro de gravação, permanece no jogo para tentar novamente.

## v5.0.1 — Ala Maker integrada ao prédio
- Sala Maker permanece no lado direito, com os seis computadores e a arena existentes.
- Entrada externa frontal fechada; acesso agora pela porta interna na parede oeste da Sala Maker.
- Corredor coberto em L ligado à recepção, com duas salas multiuso abertas para futura expansão, piso, luminárias e sinalização.
- Atalho Maker e retorno após bloqueio apontam para o corredor interno, não mais para o jardim.
- Controle do professor e limites da arena no servidor preservados; sem alteração no Supabase.
- Validação: sintaxe JavaScript e teste local `node test-maker.js`; renderização e percurso no navegador ainda não verificados.

## v5.0.4 — Ala Maker horizontal
Corredor à direita do atendimento, salas Multiuso 01 e 02 e Maker lado a lado. Entrada interna pela parede leste da recepção. Limites da arena atualizados no servidor. Atualize cliente e servidor juntos.

## v5.0.5 — Sala Maker dentro do terreno
Removidas as duas salas multiuso. Sala Maker única (x=9 a 23,5; z=-14,5 a -1,8), antes da cerca x=25 e da rua x=27 a 35. Mantidos dez PCs, acesso pelo corredor interno e decoração; duas bancadas frontais deixam passagem central livre. Limites da API Maker atualizados. Árvore e arbusto que invadiam a rua foram deslocados. Atualizar GitHub e Render juntos.

## v5.1.0 — Tech Arena 3D
PC 01: arena laser tag em primeira pessoa, mapa com obstáculos, energia, recarga, retorno após cinco segundos, placar por turma e rodadas de cinco minutos. O servidor valida movimento, colisões, disparos horizontais e pontuação. Mouse (captura ao clicar), WASD, Shift, espaço e R; controles de toque disponíveis. Modo todos contra todos; equipes, plataformas elevadas transitáveis, mira vertical efetiva e configuração de duração ficam para evolução futura. O professor pode consultar o placar e abrir/fechar a sala. Atualize GitHub e Render juntos; sem mudança de banco.

## v5.1.1 — Fluidez da arena
Predição visual local com correção do servidor, interpolação dos robôs, suspensão da renderização principal durante a arena, sombras estáticas e resolução reduzida. A presença na turma continua ativa. Atualize cliente e servidor juntos.


## v5.1.2 — Lobby e equipes Tech Arena
O PC 01 abre um lobby com o nome autenticado, código da turma e escolha de equipe. O servidor valida o equilíbrio e impede dano entre colegas de equipe. A câmera usa captura explícita do mouse ou arraste como alternativa. Os robôs virtuais recebem impactos por volumes 3D (cabeça 100, tronco 34, membros 20), com faíscas sem sangue. Atualize cliente e servidor juntos. Teste cada aluno em seu próprio perfil de navegador ou dispositivo; uma única identidade não representa dois jogadores.

## v5.1.3 — Câmera FPS
Captura do mouse solicitada no clique de entrada no lobby; alternativa por movimento livre do cursor sobre a arena, sem segurar botão. Clique esquerdo dispara; Esc libera a captura; toque mantém controle por arraste.

## v5.1.4 — Estabilidade da câmera FPS
Correções de posição suaves somente durante movimento; ao parar, uma sincronização autoritativa única evita deriva contínua. Limite mínimo para correções pequenas, limpeza dos controles ao perder foco e salto por acionamento individual. Sem alterações no servidor.

## v5.1.5 — Arena desértica
Mapa original inspirado na planta aprovada, 60 × 56 unidades, pátios e corredores conectados, minimapa atualizado. Sem objetivos de bomba ou novas missões; equipes e regras anteriores mantidas. Geometria plana, sem escadas transitáveis. Atualizar frontend e servidor.

## v5.2.0 — Circuito Tech (PC 02)
Plataforma 2D cooperativa original, cinco fases, pareamento automático de dois alunos da mesma turma. A/D ou setas e espaço; controles de toque. Cada participante coleta o componente da sua função, e ambos chegam à saída. Partidas em memória, não geram XP pedagógico; sair ou perder a conexão por 25 segundos encerra a dupla. Fechar Maker encerra todas as duplas. Sem novas tabelas no Supabase.

## v5.2.1 — Circuito Tech: movimento e cooperação
Previsão local em passos de 60 Hz, comandos numerados, reconciliação com o servidor e interpolação do parceiro. Dupla ativa dois terminais simultaneamente após coletar os componentes; a saída então abre. Tempo de fase e medalha final recreativa, sem chat adicional ou alteração de XP. A renderização principal permanece suspensa no minigame.

## v5.2.2 — Circuito Tech: mecanismos e progresso
Trilha visual de cinco fases, plataformas ativadas por um parceiro, decoração de laboratório e desafio de energia com plataforma intermediária. Sem chat adicional. Física compartilhada e validação no servidor. Plataformas acionadas são estáticas enquanto energizadas, não elevadores animados.

## v5.2.3 — Circuito Tech: acabamento visual
- Personagens 2D facetados, uniformes diferenciados, mochilas, olhos, detalhes de calçados e orientação conforme movimento.
- Cinco paletas temáticas, racks detalhados, plataformas com acabamento, componentes iluminados e fundo em cache.
- Mantidas as cinco missões, física e mecânicas cooperativas da versão 5.2.2; sem chat.
- `node test-coop-all-stages.js`: percorre as cinco fases pela API com comandos de movimento, ativação de plataformas, coleta, terminais e saída. Não substitui teste visual no navegador.

## v5.2.4 — Circuito Tech Pixel Art
Renderização em resolução interna de 480 × 240 com ampliação sem suavização, sprites procedurais e laboratórios temáticos. Física e servidor inalterados.

## v5.2.5 — Circuito Tech Motion & Audio
- PC 02: elevadores auxiliares nas fases 2–5, acionados pelo terminal existente; posição e transporte calculados no servidor. Plataformas originais mantidas.
- Animações de repouso, salto e caminhada; sons sintetizados de passos, salto, pouso, coleta e conclusão, ativados pelo botão Som.
- Atualize GitHub e Render juntos. Sem alterações de configuração do Supabase.

## v5.2.6 — Circuito Tech: setores e desafios
- PC 02: cinco missões, três setores por missão, seis componentes por missão, três liberações cooperativas. Cada técnico recolhe seu item e permanece no botão correspondente até o parceiro ativar o outro.
- Portas bloqueadas na física compartilhada, validadas no servidor. Faixas de risco simuladas obrigam o salto; contato no chão retorna ao início do setor atual sem perder itens coletados.
- Elevadores auxiliares, pixel art, sons e duplas independentes preservados. Sem chat adicional. O PC 01 permanece inalterado.
- Testes: `node test-coop.js`, `node test-coop-prediction.js`, `node test-coop-all-stages.js`.

## v5.2.7 — Interface das atividades e acesso independente
- As atividades de TI e Redes, incluindo os chamados individuais, podem ser iniciadas em qualquer ordem. A matrícula e as regras de acesso da Sala Maker foram preservadas.
- Área de atividades separada dos controles globais. Tela cheia no topo, botões do mundo ocultos durante as aulas, rodapés com quebra de linha e rolagem.
- Saída da aula de componentes e bancada, inclusive durante BIOS e instalação; saídas existentes de Redes e diagnóstico identificadas. Atividades concluídas são preservadas; tentativas incompletas recomeçam.
- Rótulos clicáveis posicionados lateralmente na bancada e limpeza de recursos gráficos ao sair.
- Sem alteração no servidor, no Supabase ou nos minigames Maker. Testes locais de regressão e sintaxe executados; inspeção visual no navegador ainda necessária.


## v5.2.8 — Aula de componentes em duas colunas
Visualizador 3D à esquerda; descrição, respostas, feedback e avanço à direita. Layout responsivo, botão de saída preservado e resposta correta destacada. Sem alteração da API.


## v5.2.9 — Zoom da bancada (Dia 2)

Scroll do mouse e botões −, + e Restaurar visão; zoom de 75% a 280%. A projeção da câmera é atualizada para manter a seleção e o encaixe 3D. O zoom é restaurado ao mudar para inspeção ou periféricos.

## v5.3.0 — Laboratório de eletricidade
Sala em frente à Maker, acessível pelo corredor interno. Aproxime-se do centro e pressione E/OK. Quatro práticas de multímetro virtual: tensão DC, resistência, continuidade e corrente DC. Progresso das práticas nesta sessão, sem alterar ranking pedagógico. Som de continuidade sintetizado. Apenas circuitos virtuais de baixa tensão.

## v5.3.1 — Recuo da rua lateral
Rua, calçadas e iluminação deslocadas 6 unidades; cerca lateral em x=31, fechamento frontal ampliado, árvores reposicionadas e passeio de serviço interno. Limite leste de circulação e sincronização em x=43. Laboratórios e práticas preservados.

## v5.3.2 — Laboratório de corrente elétrica
Placa na entrada visível no corredor e na sala. E/OK abre as práticas em qualquer ponto interno, inclusive antes da matrícula, sem dependência de outra aula. Menu de seis práticas independentes (inclui introdução, AC virtual isolada de 6 V e as quatro medições anteriores). Progresso apenas durante a abertura do painel. Não utilizar como instruções para tomadas reais.

## v5.3.7 — Multímetro digital interativo
Instrumento visual com LCD, seletor rotativo clicável e por scroll, entradas VΩ/mA selecionáveis e COM fixa. Preserva as seis práticas e a validação anterior.

## v5.3.8
Bancadas perimetrais, oito módulos planejados, cinco práticas de fundamentos disponíveis. Multímetro e protoboard anteriores preservados; módulos restantes sinalizados como futuros. Progresso de fundamentos temporário.

## v5.3.9
Multímetro: faixas manuais e AUTO, indicação OL, polaridade DC, leitura em tempo real e desafio de escala 20 V. Modelo didático de baixa tensão; não representa todos os comportamentos de um aparelho real.

### v5.4.0
Módulo 03: cinco práticas de circuitos resistivos ideais, com fonte e resistores ajustáveis, multímetro virtual por pontos de teste, cálculo e validação de metas. Progresso de fundamentos e leis mantido durante a sessão do painel. Sem alterações no servidor.

## v5.4.1
Módulo 04: nove práticas de teste de componentes isolados, com três amostras por prática e diagnóstico. Modelos didáticos idealizados; progresso temporário.

## v5.4.2 — Corrente alternada e retificação
Cinco práticas com osciloscópio de dois canais, escalas V/div e ms/div, transformador ideal e retificação ideal. Progresso temporário.

## v5.4.3 — Montagem de circuitos
Mantém o circuito LED existente e adiciona três práticas com nós selecionáveis: reostato, acionamento NPN e ponte retificadora com filtragem. Modelos idealizados, fonte isolada de baixa tensão, medições por pontos predefinidos. Progresso temporário.

## v5.4.4 — Segurança elétrica e ESD
Três práticas: inspeção de riscos, associação das funções de aterramento e preparação de bancada ESD virtual. Cenário e módulos anteriores preservados. Progresso em sessão; sem alterações no servidor.

## v5.4.5
Módulo 08: diagnóstico, SMD/BGA e sequência didática de retrabalho em voxel 3D.

## v5.4.6 — Progresso pedagógico de eletricidade
- 40 práticas curriculares, identificadas por módulo e prática; 59 atividades no ranking geral, 100 XP por conclusão inédita (máximo 5900 XP).
- Resistência e continuidade constituem uma prática curricular única: requer as duas medições.
- O painel do professor e o CSV incluem status, tentativas de validação, acertos, erros e tempo aproximado entre validações. Os contadores são cumulativos por cliente; o servidor preserva o maior valor recebido (não soma sessões concorrentes). Cliques de exploração não são contabilizados; tempo de práticas abandonadas antes de validar não é registrado.
- Cinco conquistas de eletricidade, exibidas no menu. Os resultados são dados didáticos informados pelo cliente, não avaliação certificada.
- O campo electricProgress usa o JSONB existente em stj_rooms, sem migração SQL. Atualize frontend e servidor juntos. Conclusões de versões anteriores que eram temporárias não podem ser recuperadas.
- Teste: node test-persistencia.js (API REST simulada, não conecta ao Supabase real). Teste visual no navegador ainda necessário.


## v5.4.7 — Central de Missões e Conquistas
Botão Missões no menu do aluno matriculado. Quatro guias: visão geral, missões com filtros, conquistas e histórico agrupado. Acesso aos menus de atividades sem deslocar o avatar. Reutiliza o progresso da versão anterior, sem novas tabelas. Histórico não contém datas de conclusão. Atualizar GitHub e Render para disponibilizar missoes.js.

## v5.4.8 — Evolução do personagem
Cinco níveis derivados do XP existente; guia Evolução na Central de Missões, uniformes opcionais, insígnias voxel automáticas, títulos sobre o avatar local e remoto, avisos de níveis e conquistas ao retornar ao mundo. Não modifica tabelas ou regras de XP. Os uniformes usam a personalização existente; as insígnias são derivadas do progresso e não precisam de novos campos no banco.

## v5.5.3 — Revisão da Tech Store
Agrupamento de variantes em 18 cards de roupas e 13 de acessórios, mantendo os 228 IDs e preços. Prévia usa o modelo de avatar do jogo. Teste visual no navegador ainda necessário.


## v5.5.4 — Retratos das skins
- Retratos de rosto gerados em tempo de execução a partir dos avatares voxel existentes, cache por sessão e um renderizador compartilhado para os cards.
- Prévia ampliada com alternância Rosto / Corpo inteiro e rotação por arraste. Catálogo, preços e IDs preservados.
- Sem alteração no backend ou no Supabase.

## v5.5.5 — Inventário completo
Inventário abre em Todos, limpa a busca anterior, exibe cada variante comprada em seu próprio card e mantém filtros opcionais por categoria. Loja continua agrupada. Sem mudanças na persistência ou preços.

## v5.5.6 — Planta baixa do campus

- Alas reorganizadas em torno da recepção: TI e Redes à esquerda, cantina e dois banheiros na extremidade; seis salas à direita, incluindo Maker principal, Eletricidade e Maker 02 decorativa.
- Coberturas curvas azuis com faixas laranja sobre toda a edificação principal, com corte de visualização ao entrar.
- Sesclin reposicionado atrás do campus; Tech Store permanece no jardim frontal.
- Coordenadas das atividades, NPCs, setas de orientação, limites de presença multiplayer e permissões da Maker atualizados. Manter frontend e backend na mesma versão.
- Dimensões aproximadas em unidades do jogo; planta simplificada em paredes ortogonais. Maker 02 não acrescenta minigames. Sem migração do Supabase. Minimapa/GPS completo ainda não implementado.
- Testes: sintaxe JS, Maker, Coop (15 setores e previsão), inventário e missões. A validação visual e de circulação em navegador continua necessária.

## v5.5.7 — Minimapa e GPS
Mapa das regiões reais do cenário, posição do avatar, seleção de destinos e rota A* baseada nas colisões estáticas; seta existente orienta ao próximo ponto. Respeita liberação Maker e portaria. Sem alteração no banco de dados. Testes de rota sintéticos; validação visual e de cada percurso no navegador pendente.

## v5.5.8 — HUD RPG e qualidade gráfica
- Perfil com retrato procedural do avatar/skin, título, XP, barra até o próximo nível, TechCoins, missão atual e status do GPS.
- Atalhos para inventário completo, loja, missões, ampliação do mapa e ajustes. H alterna o modo imersivo, com botão de restauração; controles móveis e saída permanecem acessíveis.
- Notificações de XP/TechCoins e compra (variação observada de progresso/saldo); conquistas e níveis mantêm os avisos anteriores. Sem mudanças no armazenamento do progresso.
- Qualidade baixa/média/alta salva localmente: resolução do cenário principal e sombras; atividades 3D independentes mantêm qualidade original.
- Render: lista de arquivos públicos inclui hud.js e navegacao.js. Atualizar frontend e backend. Sem migração Supabase.
- Testes automatizados de lógica e sintaxe; enquadramento visual e FPS ainda precisam de teste no navegador.

## v5.5.9 — HUB de cursos e aula prática orientada

- Entrar como professor, criar/reabrir turma e entrar em TI, Redes ou Eletricidade: o HUB aparece ao entrar; também pode ser aberto com E/OK ou pelo botão **HUB de aulas** no painel Professor.
- Selecionar curso, práticas, ordem (setas), sequência obrigatória opcional, tempo previsto e orientações; iniciar aula. O tempo é informativo, sem encerramento automático.
- Cada turma é uma instância lógica independente: professores diferentes podem utilizar a mesma sala sem alterar a seleção de outras turmas. Alunos recebem a missão no HUD e GPS para o laboratório; E/OK abre apenas as práticas liberadas, exigindo presença no laboratório no cliente. Modo individual mantém a jornada livre anterior.
- Catálogo: 7 práticas de hardware/TI, 12 de redes, 40 de eletricidade, 3 novas práticas de lógica de programação (sequência de comandos de um robô em grade, condição de aprovação, laço de repetição com soma). Programação utiliza controles e código demonstrativo, sem executar código livre. As 3 novas práticas têm conclusão por aula, sem alterar a economia/XP da trilha original de 59 atividades.
- Pausar bloqueia novas tentativas, mas permite finalizar uma tentativa já iniciada; encerrar bloqueia registros posteriores. Professor acompanha última tentativa, tempo e conclusão por aluno, pode pedir que refaça e atualizar orientações. Histórico das 50 últimas aulas encerradas, exportável em CSV. Os registros de conclusão dependem do cliente, não são uma prova antifraude. O tempo corresponde à última tentativa, não à duração total de estudo.
- Sala Maker/minigames permanecem com autorização própria do professor; salas vazias reservadas para futuras áreas. Uma aula ativa por turma, sem reserva global de ambiente. Sem alterações de esquema SQL: persistência no JSON existente de cada turma, com campos opcionais compatíveis com dados anteriores. As turmas que iniciarem uma aula orientada passam a exigir crédito de conclusão da aula para novas conquistas da trilha original no servidor; progresso anterior é preservado.
- Publicação: enviar todos os arquivos do ZIP à raiz do GitHub, inclusive aulas.js, aulas-server.js, server.js, simulador.js, eletricidade.js, navegacao.js, index.html e carregador-canva.js. Atualizar GitHub Pages e Render, que precisam estar na mesma versão; não alterar chaves/variáveis do Supabase.
- Verificação: `node test-aulas.js`, `node test-persistencia.js`, `node test-maker.js`, testes de HUD/inventário/missões/coop, sintaxe de todos os JS. Teste isolado Chromium da prática elétrica filtrada e da bancada de resistência/continuidade. A navegação completa com o campus 3D e contas reais ainda precisa de teste de aceitação no navegador após a publicação.

## v5.6.0 — Cadastro por área e curso
- Área TI e quatro cursos existentes, seleção no acesso do professor. Preferência salva no navegador; vínculo da turma persistido no servidor (inclusive Supabase).
- HUB e API de aulas restringem novas turmas ao curso cadastrado. Para mudar de curso, selecione outro ao criar nova turma. Turmas antigas sem vínculo preservam acesso anterior.
- Atualize GitHub Pages e Render juntos. Não é necessária alteração SQL.

## V5.6.0 — pacote para Render

Use o serviço Web existente (não crie outro nem altere a TEACHER_KEY). Envie os arquivos da raiz ao GitHub. Em Settings, mantenha a branch atual, Root Directory vazio se o projeto estiver na raiz, runtime Node, Build Command `npm ci`, Start Command `npm start`, Health Check Path `/health`. Node 22.x está definido em package.json. O Render fornece PORT automaticamente. Em Environment mantenha NODE_ENV=production, TEACHER_KEY original, SUPABASE_URL, SUPABASE_SECRET_KEY (ou SUPABASE_SERVICE_ROLE_KEY legado) e CANVA_ORIGINS existentes. Não habilite armazenamento local efêmero. Não altere o plano existente. O render.yaml é opcional para provisionamento por Blueprint; não é necessário importar para atualizar um serviço existente. Depois do commit use Manual Deploy > Deploy latest commit. Verifique https://senac-tech-journey.onrender.com/health: ok=true, storage=supabase, version=5.6.0. A raiz do mesmo endereço serve o jogo e a API. GitHub Pages e Canva permanecem compatíveis. Nenhuma migração SQL adicional. Testes locais: npm test; não substituem a validação online.

## V5.6.1 — Avatar pessoal entre turmas
- Alunos novos começam com o avatar básico, sem acessórios. O navegador não é fonte de identidade ou aparência no multiplayer.
- A aparência salva no editor é vinculada a um identificador HMAC do nome normalizado e da credencial pessoal. Use o mesmo nome e credencial em todas as turmas e dispositivos. XP, inventário, pets e skins premium permanecem específicos da turma.
- Perfis são armazenados em avatares.json no modo local ou no campo profiles da linha __meta__ da tabela stj_rooms no Supabase. Nenhuma migração SQL é necessária. Preserve TEACHER_KEY. Perfis permanecem após excluir turmas; faça backup da linha de metadados.
- Para alunos antigos, entre primeiro na turma anterior com a credencial para migrar o avatar salvo. Em caso de identidade antiga sem credencial recuperável, informe a credencial ao entrar.
- Atualize frontend e servidor juntos; clientes antigos não utilizam a nova rota avatar-save.

## V5.7.0 — WebXR experimental (Render)

O modo convencional continua sendo a entrada padrão. Abra diretamente a página HTTPS no navegador do Meta Quest (não dentro do Canva), entre no jogo e, com o personagem livre e sem painel aberto, clique em **Entrar em VR**. O botão depende da detecção de `immersive-vr` e a sessão exige `local-floor`. Analógico esquerdo: deslocamento relativo à direção da cabeça, sujeito às colisões existentes; analógico direito: rotação de 30 graus. A câmera acompanha a cabeça e o próprio avatar fica oculto localmente. O gatilho encerra a sessão imersiva e executa a interação convencional; os painéis HTML e bancadas continuam no modo convencional nesta etapa. O botão de saída do próprio headset também encerra VR. Sombras desativadas durante VR; resolução XR reduzida. A movimentação física dentro da área real não tem colisão virtual dedicada; permaneça em área segura, preferencialmente parado ou sentado. Não há teletransporte, mãos articuladas, manipulação de componentes, HUD imersivo ou sincronização das mãos nesta versão. Não validado em headset físico nem em emulador. O modo VR é experimental.

Publicação: substituir os arquivos no GitHub, manter as variáveis Render/Supabase, `npm ci`, `npm start`, `/health` (versão 5.7.0). Não exige SQL novo. O Canva mantém o acesso convencional; use o link direto para VR por causa das permissões de iframe. O teste `test-webxr.js` cobre mapeamento dos eixos e integração estática, não uma sessão real.

## V5.7.2 — Navegação VR e mãos voxel (Render)
- Analógico esquerdo: caminhar; direito lateral: giro de 30 graus. Empurre o analógico direito para frente e aponte para o piso; solte para teleportar. Verde indica destino válido; vermelho indica bloqueio. Alcance máximo de 7 unidades, com verificação do trajeto contra as colisões existentes, portas e áreas restritas. O teletransporte assume piso plano e não substitui colisão física do headset.
- Mãos voxel nos controles com cores de pele e roupa do avatar; painel de instruções fixo no controle esquerdo. Gatilho continua retornando ao modo convencional para interagir. Não há ainda manipulação de objetos nem menus VR interativos.
- Testes automatizados de eixos, alcance, colisões amostradas e interseção com o piso. Validar poses, conforto, navegação e desempenho no emulador e headset real.
- Publicação: substituir arquivos no GitHub e fazer deploy no Render. Sem migração SQL. Health: versão 5.7.2.

## V5.7.3 — Navegação VR ágil
- Velocidade VR padrão 3,8 unidades/s (antes 2,2); perfis Conforto 2,2 e Rápida 5,0 em Ajustes. Preferência local.
- Movimento baseado na pose atual da cabeça e rotação do rig. Passos menores para colisão e compensação limitada de frames lentos.
- Escala de renderização XR 0,65 (antes 0,75); modo convencional inalterado.
- Menus e atividades ainda usam modo convencional; teste visual e desempenho no headset pendentes. Sem migração SQL.

## V5.7.4 — Menu VR interativo
Abra o painel com X (controle esquerdo) ou gatilho. Aponte o controle direito para o painel e use o gatilho para trocar velocidade, fechar ou abrir a interação convencional. O movimento pausa enquanto o menu está aberto. O HUB não abre automaticamente durante VR; use a opção de interação. Atividades HTML ainda exigem saída da sessão VR. Teste físico pendente.

## V5.7.5 — Menu VR simplificado
Painel frontal ancorado na direção horizontal da cabeça ao abrir, sem necessidade de mirar no pulso. X/B abre ou fecha; ambos os analógicos navegam verticalmente; gatilho ou A confirma a opção destacada. Laser opcional. Movimento e teletransporte pausados durante o menu, com retorno ao neutro antes de retomar. Atividades existentes ainda abrem em 2D.

## V5.7.6 — Treino de manipulação VR

- No menu VR, selecione **Treino de componentes VR** usando o analógico e A/gatilho.
- Bancada experimental com processador, RAM e SSD e áreas de encaixe simplificadas. Aproxime o controle ou aponte para a peça; use Grip para segurar e soltar, ou A/gatilho para alternar. Mova e gire o controle para alinhar a peça à região laranja. Verde indica encaixe permitido. Uma tentativa incorreta devolve a peça à bancada.
- X/B encerra o treino e restaura a navegação. Não atribui XP, notas ou conclusão curricular; não altera o banco. Bancada local temporária, sem sincronização dos objetos entre jogadores. A interação curricular original continua em 2D.
- Testes Node cobrem regras de encaixe, seleção e regressões existentes. Posicionamento, controles e renderização precisam de validação no emulador e headset.


## V5.7.8 — Detecção WebXR
Verificação periódica e ao retornar à aba; botão permite nova tentativa de sessão sem depender de resultado anterior. O emulador deve estar ativo na aba do aluno. Apenas uma sessão imersiva por dispositivo pode ser permitida pelo runtime.

## V5.7.9 — Componentes em VR
Na Sala de TI, com a prática Componentes do computador liberada e pendente, abra o menu VR e selecione Abrir atividade / interação. Analógico vertical seleciona respostas, A/gatilho confirma e analógico direito horizontal gira a peça. X/B encerra a tentativa e volta ao campus. As sete perguntas originais registram a conclusão na aula ativa pelo servidor. Outras práticas permanecem em 2D; treino experimental continua independente. Botões de saída das atividades não dependem mais de confirm() do navegador.

## V5.8.0 — Correção de saída involuntária do VR
- Atalhos de teclado do campus não atuam durante a sessão XR.
- Menu separa Abrir atividade VR e Abrir em 2D; práticas não adaptadas exibem aviso dentro do VR.
- Componentes do computador permanece a primeira prática oficial adaptada.
- Testes Node aprovados; validação em headset/emulador pendente.

## V5.8.2 — Bancada e inspeção VR
Na prática oficial Componentes do computador, siga o círculo azul até a bancada da Sala de TI e abra a atividade pelo menu VR (raio de 1,6 unidades). Analógico esquerdo seleciona respostas, direito horizontal gira o modelo solto e direito vertical amplia/reduz o modelo. Grip segura a peça para inspeção e soltar devolve ao painel. O laser termina em ponto azul, com interseção nos elementos interativos ou projeção no piso/alcance padrão. Demais práticas mantêm os modos existentes.

## V5.8.4 — Foco por laser
O laser direito destaca as respostas ao passar sobre elas; gatilho ou A confirma. O analógico permanece disponível quando o laser não aponta para uma resposta.

## V5.8.5 — Bancada VR
Bancada no canto da TI, contorno azul pulsante e instrução flutuante a até 1,6 unidades. Gatilho ou A abre o menu ao mirar na bancada. Sem alterações no banco.

## V5.8.6 — Bancada de manutenção detalhada
A estação VR existente recebe gabinete aberto, placas, monitor, periféricos, armazenamento, cooler, ferramentas, pulseira ESD e cabos em geometria procedural. Objetos cenográficos fixos; a atividade oficial e o treino VR interativo continuam separados. Mãos articuladas previstas para etapa posterior.

## V5.8.7 — Mãos articuladas e circulação
- Cinco dedos segmentados por mão, curvatura suavizada pelo gatilho e grip; cores do avatar preservadas. Não é rastreamento óptico de dedos.
- Alunos abrem o HUB convencional voluntariamente por E/OK; aproximação das portas com alcance ampliado. Preserva a passagem pela portaria já realizada ao ingressar numa turma. Sala Maker continua protegida.
- Validação visual em WebXR ainda necessária.

## V5.8.10 — Menu pessoal e bancadas de aula
Menu pessoal VR com mapa, velocidade, ranking e saída do VR. O painel de práticas é exclusivo da bancada da aula ativa; práticas não convertidas são explicitamente identificadas como 2D e encerram a sessão XR ao escolhê-las. Seta e brilho independem do tipo de prática. Confirmações internas para encerramento de aula e saída do jogo. Mãos articuladas preservadas; distância da bancada 1,85 unidades. Teste visual em headset pendente.

## V5.8.12 — Montagem interna VR
Oito encaixes guiados em gabinete virtual, Grip ou laser, conclusão explícita e registro da prática 1. Versão simplificada: periféricos, parafusos, BIOS e instalação de SO permanecem na experiência convencional. Não testado em headset.

## V5.8.15 — Abertura da montagem VR
- Copia a pose durante o quadro XR e não reutiliza XRFrame após a autorização assíncrona.
- Bloqueia novas interações durante a abertura e mostra avisos separados do menu pessoal.
- Instrução da bancada na altura aproximada dos olhos.
- Validação em headset/emulador pendente.

## V5.8.17 — Guias visuais de montagem VR
Contorno ciano pulsante na peça atual enquanto estiver na bandeja; seta laranja animada sobre o encaixe, verde ao mirar corretamente com a peça em mãos. Indicadores removidos após concluir as oito etapas.

## v5.8.22 — Ocultação da bancada original
A mesa de manutenção, pernas e grupo de acessórios são identificados na criação do cenário. Durante a montagem VR, applyView respeita essa identificação a cada quadro; ao sair, a visibilidade normal retorna. Sem ocultação por distância.

### V5.8.22 — Montagem VR
Placa-mãe dedicada de 46 × 54 cm na escala virtual, socket e slots DIMM alinhados aos alvos; etiquetas sobre componentes disponíveis; zoom pelo analógico direito enquanto segura a peça (65% a 165%), restaurado ao encaixar ou devolver. Bancada centralizada. Validação visual em WebXR pendente.

### V5.8.23 — bancada VR
Gabinete com trilhos metálicos, suportes, grelha, passagens de cabos e baias; contornos de encaixe por componente; bandejas com escala de exposição independente; bancada centralizada sem alterar a orientação do headset. Oito etapas mantidas.

## V5.8.24
Montagem VR com 12 etapas: SSD M.2, GPU e duas ventoinhas adicionados. Modelos didáticos, encaixes guiados, sem alteração de banco.

### V5.8.25
Montagem VR: quatro parafusos guiados da placa-mãe antes do processador e tampa lateral ao final. 17 etapas. Fixação didática pelo gatilho; não simula torque.

### V5.8.26
Fase externa VR após fechamento: HDMI nas duas pontas, USB teclado/mouse e alimentação IEC/tomada simulada. Painel traseiro didático voltado para cima. Sem energização real ou teste de BIOS.

### V5.8.28 — Energização e POST simulado em VR
Após as 23 conexões e etapas internas, pressione POWER. LEDs, rotores demonstrativos e monitor apresentam a sequência simulada de POST. Conclusão somente após o teste. Não instala um sistema operacional.

### V5.8.31 — Sala de Redes: zoom técnico nas conexões 2D
Na atividade 4.3 (Montagem da rede LAN), ao selecionar conexões em PCs, patch panel, switch e roteador, o simulador abre um painel ampliado do equipamento. Para PCs, a traseira mostra alimentação, USB, HDMI, áudio e RJ45/Ethernet com destaque visual da porta correta. Para switch, patch panel e roteador, o equipamento aparece em vista ampliada, com a porta esperada destacada. Após a escolha correta, o painel fecha e a atividade retorna automaticamente à visualização normal da bancada.

### V5.8.30 — Conexões externas VR
Traseira voltada para o aluno, aproximação suave da bancada sem mover a câmera XR, alvos verticais, etiquetas ampliadas e linha dinâmica do cabo na mão. A montagem interna é ocultada na fase externa.

### V5.8.32 — Encaixes RJ45 em 2D
Seta vermelha animada na porta esperada, inserção ilustrada do conector, confirmação verde e efeito sonoro RJ45. Retorno à bancada após cada extremidade. As nove ligações e validação existentes são preservadas.

### V5.8.35 — Redes 2D
Painéis ampliados do roteador (4 LAN, WAN, alimentação e reset) e patch panel de passagem RJ45 com 24 posições, sem LEDs por ser passivo. Zoom animado na abertura. Nove conexões existentes preservadas; portas extras são ilustrativas. LED Power do switch fixo.


### V5.8.36 — Tráfego de dados na rede LAN
Teste didático sequencial dos quatro PCs: solicitação azul e resposta verde percorrem os cabos existentes, com LEDs ativos sincronizados, indicador de progresso e conclusão após quatro respostas. O teste pode ser repetido. Não transmite pacotes reais.

### V5.8.37 — Diagnóstico físico em Redes 2D
Atividade 4.5: painel de switch de 24 portas com indicadores simulados, variante de porta desativada no chamado 1, inspeção e reparo, quatro respostas de ping simuladas antes da conclusão. IDs e oito chamados preservados.


### V5.8.38 — Python Academy
Sala de TI: cinco missões sequenciais com mapa isométrico em Canvas, editor de comandos Python didáticos, animação, console e dicas. Curso Programação em Python no HUB; IDs p3–p7, histórico anterior preservado. No modo individual, progresso separado local. Interpretador restrito, sem execução geral de Python ou XP adicional.

## V5.8.39 — Python Academy: tema calabouço

Visual procedural com pedras, madeira, musgo, tochas animadas, gema luminosa, interface de pergaminho e vitória. Cinco mapas e interpretador restrito preservados. XP na vitória apenas ilustrativo.


## V5.8.42 — Python Academy: aventureiro medieval

Python Academy ganha herói estilo RPG, visual de masmorra reforçado, armadilhas animadas, tochas com brilho, barra de status, painel pedagógico refinado e sensação de jornada no calabouço. O interpretador didático e as cinco missões permanecem compatíveis com os comandos `robo.*`.


## V5.8.43 — Python Academy: variáveis

As cinco missões aceitam atribuições simples, valores inteiros, decimais, textos e booleanos, print de variáveis e movimento por variável inteira. Painel de memória durante a execução. Interpretador restrito; não executa Python geral.


## V5.8.44 — Python Academy: operadores aritméticos

Expressões numéricas em atribuições, print e movimentação: +, -, *, /, //, %, **, sinais unários e parênteses. Precedência e potência associativa à direita; erros de divisão por zero e limites numéricos. Interpretador restrito com números JavaScript, sem execução geral de Python. Cinco missões e visual preservados.


## V5.8.46 — Correção dos cards Python
O HUB do aluno em turma agora mostra os cinco cards de conteúdo, com cenários e bloqueio dos não liberados. O catálogo do professor usa os mesmos títulos, preservando IDs p3–p7. ZIP com arquivos na raiz.

## V5.8.47 — Aprender, praticar e desafio
Sete cards com três etapas. Novos desafios de comparação de velocidade e autorização de compra com entradas variadas. Interpretador restrito, operadores lógicos sem curto-circuito. IDs anteriores mantidos.


## V5.8.48 — Condicionais Python
Card p10: semáforo, if/elif/else com blocos indentados, prática com carro e desafio de quatro entradas. Interpretador didático restrito; preserva os IDs anteriores.

## V5.8.49 — Estruturas de repetição

Novo card p11: reposição no supermercado, com Aprender, Praticar e Desafio. Interpretador restrito: for com range(n), while, blocos aninhados e limite global de 100 iterações por execução. Preserva IDs anteriores.


## V5.8.54 — Cibersegurança em pixel art

A missão **Chamado técnico: e-mail suspeito** agora abre um minijogo **top down em pixel art** dentro de uma empresa. O aluno controla o profissional de TI com teclado ou setas, percorre os corredores, chega até a estação do colaborador e analisa uma caixa de entrada cheia para identificar e excluir o e-mail malicioso. O cenário ganhou aparência mais próxima de jogo, com visual em blocos, salas, corredor, recepção e computador-alvo destacado.

## V5.8.53 — Cyber Security Academy
Dez módulos com incidentes fictícios, evidências e decisões defensivas. Curso independente na Sala de TI. Sem tráfego ou ataques reais.

## V5.8.55 — Empresa pixel art 32×32
Canvas de 960×672, tiles de 32 pixels, movimentação com colisões, caixa de entrada interativa e contenção simulada. Primeiro card de Cibersegurança.
