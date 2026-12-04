(function(root){'use strict';
const electric=typeof module!=='undefined'?require('./eletricidade').modules:root.STJElectric.modules;
const items=[...['Componentes do computador','Montagem do computador',...Array.from({length:5},(_,i)=>'Diagnóstico de TI '+(i+1)),'Equipamentos de rede','Crimpagem RJ45','Montagem LAN','Configuração IP',...Array.from({length:8},(_,i)=>'Diagnóstico de rede '+(i+1))].map((name,i)=>({id:String(i),name,room:i<7?'ti':'net'})),...electric.flatMap((m,i)=>m[1].map((name,j)=>({id:`e${i}:${j}`,name:m[0]+' · '+name,room:'electric'}))),{id:'p0',name:'Lógica · Sequência de comandos',room:'ti'},{id:'p1',name:'Lógica · Estrutura condicional',room:'ti'},{id:'p2',name:'Lógica · Repetição',room:'ti'}];
const rooms={ti:'Sala de TI',net:'Sala de Redes',electric:'Laboratório de Eletricidade'};
const courses=[{id:'hardware',name:'Suporte e manutenção de computadores',room:'ti',ids:items.filter(x=>x.room==='ti'&&!x.id.startsWith('p')).map(x=>x.id)},{id:'programacao',name:'Programação',room:'ti',ids:['p0','p1','p2']},{id:'redes',name:'Redes de computadores',room:'net',ids:items.filter(x=>x.room==='net').map(x=>x.id)},{id:'eletrica',name:'Eletricidade e eletrônica',room:'electric',ids:items.filter(x=>x.room==='electric').map(x=>x.id)}];
const areas=[{id:"ti",name:"Tecnologia da Informação",courses:courses.map(c=>c.id)}];
function profile(area,courseId){const a=areas.find(x=>x.id===area);if(!a||!a.courses.includes(courseId))throw Error("Selecione uma área e um curso existentes.");return {area:a.id,course:courseId};}
const item=id=>items.find(x=>x.id===String(id));const course=id=>courses.find(x=>x.id===id);
function selection(b){const c=course(b.course);if(!c||!Array.isArray(b.ids)||!b.ids.length||b.ids.length>59||b.ids.some(id=>!c.ids.includes(id)))throw Error('Selecione atividades válidas do curso');return {course:c.id,room:c.room,ordered:b.ordered===true,ids:[...new Set(b.ids)],instructions:String(b.instructions||'').slice(0,1200),minutes:Math.max(5,Math.min(480,Math.round(Number(b.minutes)||60)))};}
function permitted(lesson,id){return !!lesson&&lesson.status==='active'&&lesson.ids.includes(String(id));}
const api={items,rooms,courses,areas,profile,item,course,selection,permitted};if(typeof module!=='undefined')module.exports=api;else root.STJAulas=api;
})(typeof window!=='undefined'?window:globalThis);
