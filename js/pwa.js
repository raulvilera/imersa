/* Instalação do app (PWA): registra o service worker e oferece "Instalar o app"
   quando o navegador permite. No iPhone, mostra como adicionar à Tela de Início. */
(function(){
 const EM_APP = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
 const CHAVE = 'imersa.pwa.dispensado';
 const dispensadoRecente = () => { try { const t = +localStorage.getItem(CHAVE); return t && Date.now() - t < 7 * 864e5; } catch (e) { return false; } };
 const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);

 if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
 }
 if (EM_APP || dispensadoRecente()) return;

 let evento = null;
 const botao = document.createElement('div');
 botao.id = 'pwa-instalar';
 botao.hidden = true;
 botao.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 76px);z-index:60;display:flex;gap:8px;align-items:center;background:var(--sf,#161a22);color:var(--ink,#e8eaf0);border:1px solid var(--ln,#2a3140);border-radius:14px;padding:8px 8px 8px 14px;box-shadow:0 8px 24px rgba(0,0,0,.25);font:500 14px/1.3 Inter,system-ui,sans-serif;max-width:calc(100vw - 24px)';
 botao.innerHTML = '<span>Instale a Aprenviva no seu aparelho</span><button type="button" id="pwa-ok" style="border:0;border-radius:10px;padding:8px 12px;background:#378ADD;color:#fff;font:inherit;font-weight:500;cursor:pointer">Instalar</button><button type="button" id="pwa-nao" aria-label="Fechar" style="border:0;background:transparent;color:inherit;padding:6px 8px;font-size:18px;cursor:pointer">×</button>';
 document.body.appendChild(botao);

 const fecha = () => { botao.hidden = true; try { localStorage.setItem(CHAVE, String(Date.now())); } catch (e) {} };
 botao.querySelector('#pwa-nao').onclick = fecha;

 window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); evento = e; botao.querySelector('span').textContent = 'Instale a Aprenviva no seu aparelho'; botao.hidden = false;
 });
 botao.querySelector('#pwa-ok').onclick = async () => {
  if (evento) { evento.prompt(); const r = await evento.userChoice.catch(() => null); evento = null; if (r && r.outcome === 'accepted') botao.hidden = true; else fecha(); return; }
  if (ios) { botao.querySelector('span').innerHTML = 'Toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.'; botao.querySelector('#pwa-ok').hidden = true; }
 };
 window.addEventListener('appinstalled', () => { botao.hidden = true; evento = null; });

 if (ios) { botao.querySelector('span').textContent = 'Instale a Aprenviva na tela inicial'; botao.hidden = false; }
})();
