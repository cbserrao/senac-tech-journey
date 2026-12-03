const assert=require('node:assert/strict');
const {model}=require('./missoes');const {modules}=require('./eletricidade');
const diag=Array.from({length:5},(_,i)=>'TI '+i),net=Array.from({length:8},(_,i)=>'Rede '+i);
let s={electricProgress:{}};let m=model(s,modules,diag,net);assert.equal(m.total,59);assert.equal(m.xp,0);assert.equal(m.badges.filter(b=>b.unlocked).length,0);assert.deepEqual(m.groups.map(g=>g.tasks.length),[7,12,40]);
for(let i=0;i<5;i++)s.electricProgress['0:'+i]={done:true,attempts:4};m=model(s,modules,diag,net);assert.equal(m.xp,500);assert.equal(m.rank,'Bronze');assert.equal(m.badges[0].unlocked,true);assert.equal(m.badges[1].unlocked,false);
s.electricProgress['99:0']={done:true};assert.equal(model(s,modules,diag,net).xp,500);
for(let i=0;i<modules.length;i++)for(let j=0;j<modules[i][1].length;j++)s.electricProgress[i+':'+j]={done:true};for(const k of ['lessonDone','assemblyDone','netDone','crimpDone','networkDone','ipDone'])s[k]=true;s.diagnosisCases=Array(5).fill(true);s.netDiag=Array(8).fill({score:100});m=model(s,modules,diag,net);assert.equal(m.done,59);assert.equal(m.xp,5900);assert.equal(m.rank,'Mestre');assert.equal(m.badges.filter(b=>b.unlocked).length,5);console.log('OK: 59 atividades, XP, grupos, conquistas, registros inválidos ignorados.');
