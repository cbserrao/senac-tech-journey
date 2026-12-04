'use strict';
// Adaptador exclusivo do servidor. Nenhuma chave é enviada ao navegador.
const crypto=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
function createStore({rooms,teacherKey,dataDir,cloud}){
 const url=(process.env.SUPABASE_URL||'').trim().replace(/\/+$/,'');
 const key=(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY||'').trim();
 const remote=!!(url||key);
 if(remote&&(!url||!key))throw Error('Configure SUPABASE_URL e SUPABASE_SECRET_KEY');
 if(remote){const u=new URL(url);if(u.username||u.password||u.search||u.hash||u.pathname!=='/'||!(u.protocol==='https:'||(!cloud&&process.env.NODE_ENV==='test'&&u.protocol==='http:'&&u.hostname==='127.0.0.1')))throw Error('SUPABASE_URL deve ser a URL HTTPS do projeto, sem /rest/v1');if(!key.startsWith('sb_secret_')&&!/^eyJ[\w.-]+$/.test(key))throw Error('Use uma chave secreta do servidor (não a publishable/anon)');}
 if(cloud&&!remote&&process.env.STJ_ALLOW_LOCAL_STORAGE!=='true')throw Error('Configure Supabase para persistência online. Não será iniciado com dados temporários.');
 const file=path.join(dataDir,'turmas.json');
 const fingerprint=crypto.createHmac('sha256',teacherKey).update('stj-storage-key-v1').digest('hex');
 const profiles=new Map(), profileFile=path.join(dataDir,'avatares.json');let metaRevision=1;
 const revisions=new Map();let fault=null,ready=false,queue=Promise.resolve();
 const serialize=r=>JSON.parse(JSON.stringify({...r,players:[...r.players]}));
 function hydrate(code,r){if(!/^[0-9A-F]{6}$/.test(code)||!r||!Array.isArray(r.players)||typeof r.owner!=='string')throw Error('Registro de turma inválido: '+code);r.players=new Map(r.players);r.locked=[];for(const p of r.players.values())p.seen=0;rooms.set(code,r);}
 function readLocal(){if(!fs.existsSync(file))return [];const data=JSON.parse(fs.readFileSync(file,'utf8'));if(!Array.isArray(data))throw Error('Backup turmas.json inválido');return data;}
 async function request(method,query='',data){const headers={apikey:key,'Content-Type':'application/json',Accept:'application/json',Prefer:'return=representation'};if(!key.startsWith('sb_secret_'))headers.Authorization='Bearer '+key;const res=await fetch(url+'/rest/v1/stj_rooms'+query,{method,headers,body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(15000)});if(!res.ok){await res.body?.cancel();throw Error('Supabase HTTP '+res.status+' ('+method+')');}return res.status===204?[]:await res.json();}
 async function init(){
  if(!remote){for(const [code,r] of readLocal())hydrate(code,r);if(fs.existsSync(profileFile))for(const [id,a] of JSON.parse(fs.readFileSync(profileFile,'utf8')))profiles.set(id,a);ready=true;return;}
  // Limite do aplicativo: 100 turmas. A linha de metadados evita importar backups antigos por engano.
  const meta=await request('GET','?code=eq.__meta__&select=code,data,revision');
  if(!meta.length){
   const exists=await request('GET','?select=code&limit=1');if(exists.length)throw Error('Banco possui registros sem metadados; interrompido para proteger os dados');
   let imported=[];
   if(process.env.STJ_IMPORT_LOCAL==='true'){if(!fs.existsSync(file))throw Error('STJ_IMPORT_LOCAL=true, mas turmas.json não existe em DATA_DIR');imported=readLocal();if(imported.length>100)throw Error('Backup excede limite de 100 turmas');for(const [code,r] of imported)hydrate(code,r);}
   else if(fs.existsSync(file))throw Error('Backup local encontrado. Defina STJ_IMPORT_LOCAL=true para importar na primeira inicialização, ou faça backup e mova o arquivo antes de iniciar vazio.');
   const rows=[{code:'__meta__',data:{schema:1,fingerprint},revision:1},...[...rooms].map(([code,r])=>({code,data:serialize(r),revision:1}))];
   await request('POST','',rows);rooms.clear();console.log('Supabase inicializado; turmas importadas: '+imported.length);
  }else if(meta.length!==1||meta[0].data?.fingerprint!==fingerprint||meta[0].data?.schema!==1)throw Error('TEACHER_KEY não corresponde ao banco existente ou versão de dados incompatível');
  if(meta.length){metaRevision=meta[0].revision;for(const [id,a] of Object.entries(meta[0].data.profiles||{}))profiles.set(id,a);}
  // Cada turma é lida separadamente, evitando respostas enormes quando há fotos.
  const ids=await request('GET','?code=neq.__meta__&select=code,revision&order=code&limit=101');if(ids.length>100)throw Error('Banco excede limite de turmas');
  for(const {code} of ids){if(!/^[0-9A-F]{6}$/.test(code))throw Error('Código inválido no banco');const rows=await request('GET','?code=eq.'+code+'&select=code,data,revision');if(rows.length!==1)throw Error('Banco mudou durante inicialização; reinicie');const row=rows[0];hydrate(row.code,row.data);revisions.set(code,row.revision);}
  ready=true;console.log('Supabase conectado: '+rooms.size+' turmas recuperadas');
 }
 function localSave(){fs.mkdirSync(dataDir,{recursive:true});fs.writeFileSync(file+'.tmp',JSON.stringify([...rooms].map(([code,r])=>[code,serialize(r)])),{mode:0o600});fs.renameSync(file+'.tmp',file);}
 async function persist(code){
  if(fault)throw fault;if(!ready)throw Error('Armazenamento não inicializado');
  if(!remote){try{localSave();}catch(e){fault=e;throw e;}return;}
  const row=rooms.has(code)?serialize(rooms.get(code)):null;
  // Captura o estado antes de aguardar a fila. CAS protege contra deploys sobrepostos.
  const job=queue.then(async()=>{if(fault)throw fault;const rev=revisions.get(code);if(row===null){if(rev===undefined)throw Error('Turma sem revisão para excluir');const result=await request('DELETE','?code=eq.'+code+'&revision=eq.'+rev+'&select=code');if(result.length!==1)throw Error('Conflito de revisão ao excluir');revisions.delete(code);return;}if(rev===undefined){const result=await request('POST','?select=revision',{code,data:row,revision:1});if(result.length!==1)throw Error('Inserção não confirmada');revisions.set(code,1);}else{const result=await request('PATCH','?code=eq.'+code+'&revision=eq.'+rev+'&select=revision',{data:row,revision:rev+1,updated_at:new Date().toISOString()});if(result.length!==1||result[0].revision!==rev+1)throw Error('Conflito de revisão ao salvar');revisions.set(code,rev+1);}});
  queue=job.catch(e=>{fault=e;console.error('Persistência interrompida:',e.message);});await job;
 }
 async function saveProfile(id,a){
  if(fault||!ready)throw fault||Error('Armazenamento não inicializado');
  profiles.set(id,a);
  if(!remote){try{fs.mkdirSync(dataDir,{recursive:true});fs.writeFileSync(profileFile+'.tmp',JSON.stringify([...profiles]),{mode:0o600});fs.renameSync(profileFile+'.tmp',profileFile);}catch(e){fault=e;throw e;}return;}
  const snapshot=Object.fromEntries(profiles);
  const job=queue.then(async()=>{if(fault)throw fault;const result=await request('PATCH','?code=eq.__meta__&revision=eq.'+metaRevision+'&select=revision',{data:{schema:1,fingerprint,profiles:snapshot},revision:metaRevision+1,updated_at:new Date().toISOString()});if(result.length!==1||result[0].revision!==metaRevision+1)throw Error('Conflito ao salvar avatar');metaRevision++;});
  queue=job.catch(e=>{fault=e;console.error('Persistência de avatar interrompida:',e.message);});await job;
 }
 return {init,persist,profiles,saveProfile,remote,healthy:()=>ready&&!fault,flush:()=>queue,localSave};
}
module.exports={createStore};
