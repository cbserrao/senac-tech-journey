'use strict';
const A=require('./aulas'),crypto=require('node:crypto');
function view(r,p){const l=r.lesson;if(!l)return null;const {results,attempts,participants,...rest}=l;return {...rest,mine:results?.[p.id]||[],...(p.role==='Professor'?{results:results||{},attempts:attempts||{}}:{})};}
async function handle({route,r,p,b,persist,code,json,res}){try{
 if(route==='lesson-state')return json(res,200,{lesson:view(r,p),...(p.role==='Professor'?{history:r.lessonHistory||[]}:{})});
 if(['lesson-begin','lesson-done','lesson-abandon'].includes(route)){
  const l=r.lesson,id=String(b.activity);if(p.role!=='Aluno'||!l||b.lesson!==l.id||!l.ids.includes(id))return json(res,403,{error:'Atividade não liberada nesta aula'});
  if(route==='lesson-begin'){
   if(l.status!=='active')return json(res,403,{error:'Aula não está ativa'});
   if(l.ordered&&l.ids.slice(0,l.ids.indexOf(id)).some(k=>!(l.results?.[p.id]||[]).includes(k)))return json(res,403,{error:'Conclua as práticas anteriores na sequência definida pelo professor.'});
   const all=l.attempts||(l.attempts={}),own=all[p.id]||(all[p.id]={}),prior=own[id]||{};
   own[id]={...prior,count:(prior.count||0)+1,started:Date.now(),inProgress:true};l.revision=(l.revision||0)+1;await persist(code);return json(res,200,{lesson:view(r,p),attempt:own[id].count});
  }
  const a=l.attempts?.[p.id]?.[id];if(!['active','paused'].includes(l.status)||!a||a.count!==b.attempt||(!a.inProgress&&!(route==='lesson-done'&&l.results?.[p.id]?.includes(id))))return json(res,403,{error:'Tentativa não está disponível nesta aula'});
  if(a.inProgress){a.inProgress=false;a.finished=Date.now();a.seconds=Math.max(0,Math.round((a.finished-a.started)/1000));a.outcome=route==='lesson-done'?'done':'abandoned';if(route==='lesson-done'){const results=l.results||(l.results={}),done=results[p.id]||(results[p.id]=[]);if(!done.includes(id))done.push(id);p.lessonCredits=[...new Set([...(p.lessonCredits||[]),id])];}l.revision=(l.revision||0)+1;await persist(code);}return json(res,200,{lesson:view(r,p)});
 }
 if(p.role!=='Professor')return json(res,403,{error:'Somente o professor pode gerenciar a aula'});
 if(route!=='lesson-control')return json(res,404,{error:'Ação desconhecida'});
 const l=r.lesson;
 if(b.action==='start'){if(l&&l.status!=='ended')throw Error('Encerre a aula anterior antes de iniciar outra.');const s=A.selection(b);if(r.course&&r.course!==s.course)throw Error("Esta turma está vinculada a outro curso.");r.guided=true;r.lesson={...s,id:crypto.randomUUID(),status:'active',started:Date.now(),teacher:p.name,results:{},attempts:{},revision:(l?.revision||0)+1};}
 else{if(!l||l.id!==b.lesson||l.status==='ended')throw Error('Aula não está disponível');if(b.action==='pause'&&l.status==='active')l.status='paused';else if(b.action==='resume'&&l.status==='paused')l.status='active';else if(b.action==='update')l.instructions=String(b.instructions||'').slice(0,1200);else if(b.action==='redo'){if(!l.ids.includes(b.activity)||!Object.hasOwn(l.results,b.student))throw Error('Atividade ou aluno inválido');l.results[b.student]=l.results[b.student].filter(x=>x!==b.activity);if(l.attempts?.[b.student]?.[b.activity])l.attempts[b.student][b.activity].inProgress=false;}else if(b.action==='end'){l.status='ended';l.ended=Date.now();l.participants=Object.fromEntries([...r.players.values()].filter(q=>q.role==='Aluno').map(q=>[q.id,q.name]));for(const attempts of Object.values(l.attempts||{}))for(const a of Object.values(attempts))if(a.inProgress){a.inProgress=false;a.outcome='interrupted';}r.lessonHistory=[...(r.lessonHistory||[]),JSON.parse(JSON.stringify(l))].slice(-50);}else throw Error('Transição inválida');l.revision=(l.revision||0)+1;}
 await persist(code);return json(res,200,{lesson:view(r,p)});
 }catch(e){return json(res,400,{error:e.message});}}
// Preserve existing lifetime progress; only new guided credits may grant new completion flags.
function filterProgress(r,p,incoming){const a={...incoming},credit=new Set(p.lessonCredits||[]);for(const [flag,id] of [['lessonDone','0'],['assemblyDone','1'],['netDone','7'],['crimpDone','8'],['networkDone','9'],['ipDone','10']])if(!credit.has(id))delete a[flag];a.diagnosisCases=Array.from({length:5},(_,i)=>credit.has(String(i+2))&&incoming.diagnosisCases?.[i]===true);a.netDiag=Array.from({length:8},(_,i)=>credit.has(String(i+11))?incoming.netDiag?.[i]:null);a.electricProgress={};for(const [key,value] of Object.entries(incoming.electricProgress||{})){if(!value||typeof value!=='object')continue;const id='e'+key;if(!A.item(id))continue;const authorized=credit.has(id)||!!r.lesson?.attempts?.[p.id]?.[id];if(authorized)a.electricProgress[key]={...value,done:credit.has(id)&&value.done===true};}if(!credit.has('1'))delete a.buildVariantCount;return a;}
module.exports={handle,view,filterProgress};
