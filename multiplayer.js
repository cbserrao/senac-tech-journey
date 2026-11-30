(function(){'use strict';
const defaults={skin:0xc9956e,shirt:0xf7941d,pants:0x274564,hair:0x38291f,hairStyle:'short',accessory:'none',outfit:'tee'};
const choices={hairStyle:['short','long','curly','mohawk','bald','bun','fade','sidepart','afro','bob','ponytail','braids','spiky','fringe'],accessory:['none','glasses','cap','headphones','backpack','sunglasses','beanie','headband','necklace','scarf','mask','earrings','watch','badge'],outfit:['tee','hoodie','jacket','uniform','polo','social','suit','labcoat','vest','sport','striped','sweater']};
function normalize(v){const a={...defaults};for(const k of ['skin','shirt','pants','hair'])if(Number.isInteger(v?.[k])&&v[k]>=0&&v[k]<=0xffffff)a[k]=v[k];for(const k in choices)if(choices[k].includes(v?.[k]))a[k]=v[k];return a;}
function load(){try{return normalize(JSON.parse(localStorage.getItem('stj-avatar')));}catch{return {...defaults};}}
function save(a){try{localStorage.setItem('stj-avatar',JSON.stringify(a));}catch{}}
async function api(action,data){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);try{const r=await fetch('./api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal});let v;try{v=await r.json();}catch{throw Error('Servidor de turma indisponível. Abra o jogo pelo endereço do servidor Node.js.');}if(!r.ok){const e=Error(v.error||'Falha na comunicação');e.status=r.status;throw e;}return v;}finally{clearTimeout(timer);}}
window.STJMulti={defaults,choices,normalize,load,save,api};
})();
