/* Senac Tech Journey v5.8.52 — carregador experimental para Canva Code. */
(function(){'use strict';
 const base='https://senac-tech-journey.onrender.com/';
 const version='5.8.52';
 if(window.STJCanvaReady)return;
 window.STJConfig=Object.freeze({apiBase:base,assetBase:base,embedded:true});
 const status=document.createElement('div');status.setAttribute('role','status');status.style.cssText='position:fixed;inset:0;z-index:2147483640;background:#102849;color:white;display:grid;place-content:center;text-align:center;padding:24px;font:16px Arial';document.body.append(status);
 const show=t=>{status.textContent=t;};
 function load(url){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.async=false;let timer=setTimeout(()=>{s.remove();reject(Error('Tempo excedido: '+url));},90000);s.onload=()=>{clearTimeout(timer);resolve();};s.onerror=()=>{clearTimeout(timer);s.remove();reject(Error('Falha ao carregar '+url));};document.head.append(s);});}
 window.STJCanvaReady=(async()=>{
  try{
   show('Senac Tech Journey — conectando ao servidor…');
   const r=await fetch(base+'health',{cache:'no-store',signal:AbortSignal.timeout(90000)});if(!r.ok||!(await r.json()).ok)throw Error('Servidor indisponível');
   if(!window.THREE){show('Carregando motor 3D…');await load('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js');}
   if(!window.THREE||String(window.THREE.REVISION)!=='160')throw Error('Three.js versão 160 necessária');
   for(const file of ['cenario.js','acessibilidade.js','audio.js','multiplayer.js','celular.js','maker.js','coop-physics.js','coop.js','eletricidade.js','missoes.js','loja.js','navegacao.js','hud.js','cyber-academy.js','aulas.js','webxr.js','python-academy.js','simulador.js']){show('Carregando '+file+'…');await load(base+file+'?v='+version);}
   const game=document.getElementById('tech-journey');if(!game||!game.querySelector('canvas')||!window.STJMulti||!window.STJAudio)throw Error('Inicialização incompleta do simulador');
   // Limita a rolagem do documento do jogo, sem interferir nos painéis internos.
   const viewportStyle=document.createElement('style');viewportStyle.textContent=`html:has(#tech-journey:not([hidden])){overflow:hidden!important;height:100%!important}body:has(#tech-journey:not([hidden])){overflow:hidden!important;margin:0!important;height:100%!important;min-height:0!important}#tech-journey{box-sizing:border-box}`;document.head.append(viewportStyle);
   status.remove();window.dispatchEvent(new Event('resize'));
   window.dispatchEvent(new CustomEvent('stj-canva-ready',{detail:{version}}));
   return game;
  }catch(e){show('Não foi possível iniciar o jogo. '+e.message+' — confira o Console (F12). Recarregue a página para tentar novamente.');window.dispatchEvent(new CustomEvent('stj-canva-error',{detail:String(e)}));throw e;}
 })();
 window.STJCanvaReady.catch(()=>{});
})();
