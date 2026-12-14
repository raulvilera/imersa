{
/* ---------- estado: conta no servidor; progresso neste navegador ---------- */
const K = 'imersa.v1';
const novo = () => ({user:null, ass:{temas:[], discs:[], completo:false, prof:false}, prog:{}, banco:[], cenas:{}});
let S = novo();
try { const s = JSON.parse(localStorage.getItem(K) || 'null'); if (s && s.user) S = Object.assign(novo(), s); } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };

const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const app = $('#app'), modal = $('#modal');
const DISC = window.DISC, DM = Object.fromEntries(DISC.map(d => [d.id, d]));
/* ---------- conta com digital (passkey): cadastro, entrada e confirmação ---------- */
const KT = 'imersa.token';
let TOKEN = ''; try { TOKEN = localStorage.getItem(KT) || ''; } catch (e) {}
const guardaToken = t => { TOKEN = t || ''; try { t ? localStorage.setItem(KT, t) : localStorage.removeItem(KT); } catch (e) {} };
const temDigital = () => !!(window.PublicKeyCredential && navigator.credentials && window.SimpleWebAuthnBrowser);
let TS_KEY = null, TS_PRONTO = null;
async function chamar(caminho, dados, metodo){
 if (typeof API_OK !== 'undefined' && !API_OK) throw new Error('Esta é uma prévia. Para criar conta, entrar e assinar, abra imersa.vercel.app.');
 const h = {'Content-Type': 'application/json'}; if (TOKEN) h.Authorization = 'Bearer ' + TOKEN;
 let r; try { r = await fetch('/api/' + caminho, {method: metodo || 'POST', headers: h, body: metodo === 'GET' ? undefined : JSON.stringify(dados || {})}); }
 catch (e) { throw new Error('Sem conexão com o servidor. Verifique a internet.'); }
 const j = await r.json().catch(() => ({}));
 if (r.status === 401 && TOKEN && caminho !== 'admin') { guardaToken(''); }
 if (!r.ok) { const e = new Error(j.erro || 'Não foi possível concluir. Tente de novo.'); e.status = r.status; e.dados = j; throw e; }
 return j;
}
const apiC = (acao, dados) => chamar('conta', Object.assign({acao}, dados || {}));
/* mensagens claras para quando a pessoa cancela ou o aparelho não tem leitor */
function erroDigital(e){
 const n = e && e.name;
 if (n === 'NotAllowedError' || n === 'AbortError') return 'A confirmação foi cancelada ou o tempo acabou. Tente de novo.';
 if (n === 'InvalidStateError') return 'Esta digital já está cadastrada neste aparelho.';
 if (n === 'NotSupportedError' || n === 'SecurityError') return 'Este navegador não permite entrar pela digital aqui. Atualize o navegador ou use o Chrome ou o Safari.';
 return (e && e.message) || 'Não foi possível usar a digital.';
}
/* Cloudflare Turnstile (anti-robô): só aparece quando a chave estiver configurada */
function carregaTurnstile(){
 if (TS_PRONTO) return TS_PRONTO;
 TS_PRONTO = fetch('/api/conta', {method: 'GET'}).then(r => r.json()).then(j => { TS_KEY = j.turnstile || null; if (!TS_KEY) return false;
  return new Promise(res => { const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); }); }).catch(() => false);
 return TS_PRONTO;
}
async function tokenHumano(alvo){
 if (!(await carregaTurnstile()) || !window.turnstile) return undefined;
 return new Promise((res, rej) => { const el = typeof alvo === 'string' ? $(alvo) : alvo; if (!el) return res(undefined); el.innerHTML = '';
  window.turnstile.render(el, {sitekey: TS_KEY, language: 'pt-br', appearance: 'interaction-only', callback: t => res(t), 'error-callback': () => rej(new Error('Não foi possível confirmar que você não é um robô.')), 'timeout-callback': () => rej(new Error('Tempo esgotado na verificação anti-robô.'))}); });
}
function aplicaUsuario(u){
 if (!S.user || S.user.id !== u.id) { const ant = S; S = novo(); if (ant.user && !ant.user.id) { S.prog = ant.prog || {}; S.banco = ant.banco || []; S.cenas = ant.cenas || {}; } }
 S.user = Object.assign({}, S.user, u, {criado: String(u.criado || '').slice(0, 10)}); salva();
}
async function cadastrarComDigital(perfil, alvoTs){
 if (!temDigital()) throw new Error('Este navegador não permite criar acesso pela digital. Atualize o navegador ou use o Chrome ou o Safari.');
 const turnstile = await tokenHumano(alvoTs);
 const {desafio, opcoes} = await apiC('opcoes-cadastro', {perfil, turnstile});
 let resposta; try { resposta = await SimpleWebAuthnBrowser.startRegistration({optionsJSON: opcoes}); } catch (e) { throw new Error(erroDigital(e)); }
 const j = await apiC('cadastrar', {desafio, resposta});
 guardaToken(j.token); aplicaUsuario(j.usuario); return j.usuario;
}
async function entrarComDigital(alvoTs){
 if (!temDigital()) throw new Error('Este navegador não permite entrar pela digital. Atualize o navegador ou use o Chrome ou o Safari.');
 const turnstile = await tokenHumano(alvoTs);
 const {desafio, opcoes} = await apiC('opcoes-login', {turnstile});
 let resposta; try { resposta = await SimpleWebAuthnBrowser.startAuthentication({optionsJSON: opcoes}); } catch (e) { throw new Error(erroDigital(e)); }
 const j = await apiC('entrar', {desafio, resposta});
 guardaToken(j.token); aplicaUsuario(j.usuario); return j.usuario;
}
/* pede a digital de novo para ações sensíveis (pagar, área administrativa, apagar conta) */
async function confirmaDigital(){
 const {desafio, opcoes} = await apiC('opcoes-confirmar');
 let resposta; try { resposta = await SimpleWebAuthnBrowser.startAuthentication({optionsJSON: opcoes}); } catch (e) { throw new Error(erroDigital(e)); }
 await apiC('confirmar', {desafio, resposta}); return true;
}
async function adicionaDigital(){
 const {desafio, opcoes} = await apiC('opcoes-adicionar');
 let resposta; try { resposta = await SimpleWebAuthnBrowser.startRegistration({optionsJSON: opcoes}); } catch (e) { throw new Error(erroDigital(e)); }
 await apiC('adicionar', {desafio, resposta}); return true;
}
const icoDigital = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11v3a7 7 0 0 1-1 3.5M8.5 7.5A5 5 0 0 1 17 11v1.5M7 11a5 5 0 0 1 .2-1.4M17 16a12 12 0 0 1-.6 3M4.5 14.5A9 9 0 0 1 4 11a8 8 0 0 1 13.5-5.8M20 11v.5M9 11a3 3 0 0 1 6 0v2a10 10 0 0 1-1.4 5.2"/></svg>';

const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const rotAno = a => a <= 9 ? a + 'º ano' : a <= 12 ? (a - 9) + 'ª série EM' : 'Superior';

/* ---------- catálogo ---------- */
const SIMS = window.SIMULADORES, SM = Object.fromEntries(SIMS.map(s => [s.id, s]));
const TEMAS = [];
for (const d in window.BNCC) for (const a in window.BNCC[d]) window.BNCC[d][a].forEach((t, i) => TEMAS.push({id: d + '-' + a + '-' + i, d, a: +a, t,
 sims: SIMS.filter(s => s.temas.some(([dd, aa, tt]) => dd === d && aa === +a && tt === t)).map(s => s.id)}));
const TM = Object.fromEntries(TEMAS.map(t => [t.id, t]));
/* ---------- configuração do administrador ---------- */
const KA = 'imersa.admin', KO = 'imersa.ocorrencias';
const CFG0 = {ocultos:[], precos:{tema:14.90, disc:24.90, completo:39.90, prof:49.90}, aviso:'', pin:null, atualizado:null};
let CFG = JSON.parse(JSON.stringify(CFG0));
try { const c = JSON.parse(localStorage.getItem(KA) || 'null'); if (c) CFG = Object.assign(CFG, c, {precos: Object.assign({}, CFG0.precos, c.precos)}); } catch (e) {}
const salvaCfg = () => { CFG.atualizado = new Date().toISOString(); try { localStorage.setItem(KA, JSON.stringify(CFG)); } catch (e) {} };
const visivel = m => !!m && !CFG.ocultos.includes(m.id);
const reais = v => 'R$ ' + (+v).toFixed(2).replace('.', ',');
/* demonstração gratuita sem cadastro: um simulador completo, sem conta, sem tutor de IA e sem dados de usuário */
const DEMO_ID = 'planeta-terra';
const DESC_PLANO = {tema:'Um simulador completo, com tutor de IA com limite de uso.', disc:'Todos os simuladores de uma disciplina.', completo:'Todos os simuladores da plataforma, com tutor e correção de dissertativas.', prof:'Todos os simuladores, gerador de atividades, roteiros e relatórios de até 5 turmas.'};
const cartoesPlanos = () => ['tema','disc','completo','prof'].map(k =>
 '<div class="card plano"><h3>' + {tema:'Só este simulador',disc:'Toda a disciplina',completo:'Todas as disciplinas',prof:'Plano Professor'}[k] + '</h3>' +
 '<div class="preco"><span data-preco="' + k + '">' + reais(CFG.precos[k]) + '</span><span class="small muted">/mês</span></div>' +
 '<p class="small muted">' + DESC_PLANO[k] + '</p></div>').join('');
const ocorr = () => { try { return JSON.parse(localStorage.getItem(KO) || '[]'); } catch (e) { return []; } };
function registra(o){ const L = ocorr(); L.unshift(Object.assign({quando: new Date().toISOString(), aparelho: aparelho()}, o)); try { localStorage.setItem(KO, JSON.stringify(L.slice(0, 200))); } catch (e) {} }
function aparelho(){ const u = navigator.userAgent, m = /Mobi|Android|iPhone|iPad/.test(u) ? 'Celular' : 'Computador';
 const b = /Edg\//.test(u) ? 'Edge' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /FxiOS|Firefox/.test(u) ? 'Firefox' : /Safari/.test(u) ? 'Safari' : 'Outro';
 const so = /iPhone|iPad/.test(u) ? 'iOS' : /Android/.test(u) ? 'Android' : /Mac OS/.test(u) ? 'macOS' : /Windows/.test(u) ? 'Windows' : /Linux/.test(u) ? 'Linux' : '';
 return m + ' · ' + b + (so ? ' · ' + so : '') + ' · ' + innerWidth + '×' + innerHeight; }
const temWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };
const IC = {
 sims:'<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
 prog:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 turmas:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
 ativ:'<path d="M9 3h6v3H9zM6 5H4v16h16V5h-2"/><path d="m9 14 2 2 4-4"/>',
 cur:'<path d="M12 3 4 7v6c0 4.5 3.4 7.5 8 8 4.6-.5 8-3.5 8-8V7z"/><path d="M9 12h6M12 9v6"/>',
 planos:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
 conta:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 dados:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 adm:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
 sair:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
 volta:'<path d="M15 18l-6-6 6-6"/>', chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
 tela:'<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
 alerta:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', recarga:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'};
const ico = k => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';

const SEG = [{id:'ini', nome:'Anos iniciais', anos:[1,2,3,4,5]}, {id:'fin', nome:'Anos finais', anos:[6,7,8,9]}, {id:'em', nome:'Ensino Médio', anos:[10,11,12]}];
const segDe = a => SEG.find(s => s.anos.includes(a)) || SEG[2];
/* Administrador (desenvolvedor) tem acesso a todos os simuladores, sem assinatura */
const ehAdm = () => !!(S.user && S.user.admin);
const temSim = sim => ehAdm() || liberaPago(sim) || S.ass.completo || S.ass.prof || S.ass.temas.includes(sim.id) || sim.disc.some(d => S.ass.discs.includes(d));
const ehProf = () => S.user && S.user.perfil === 'prof';
const idade = () => S.user && S.user.nasc ? new Date().getFullYear() - S.user.nasc : 99;
const guiado = () => !ehProf() && (idade() < 12 || (S.user.ano || 9) <= 5);
const anoIA = () => ehProf() ? 'prof' : S.user.ano;

let VIVO = null; const fechaViewer = () => { document.body.classList.remove('jogando'); };

/* ---------- topo e navegação ---------- */
let VIEW = 'entrar';
const NAV = {
 aluno:[['explorar','Simuladores'],['progresso','Meu progresso'],['planos','Planos']],
 prof:[['explorar','Simuladores'],['turmas','Turmas'],['atividades','Atividades'],['curadoria','Curadoria'],['planos','Planos']]};
const TABS = {aluno:[['explorar','Simuladores','sims'],['progresso','Progresso','prog'],['planos','Planos','planos'],['conta','Conta','conta']],
 prof:[['explorar','Simuladores','sims'],['turmas','Turmas','turmas'],['atividades','Atividades','ativ'],['curadoria','Curadoria','cur'],['conta','Conta','conta']]};
function itensConta(){
 const L = [['dados', 'Meus dados e privacidade', 'dados']];
 if (ehProf()) L.push(['planos', 'Planos e assinaturas', 'planos']);
 if (S.user.admin || ehProf()) L.push(['admin', 'Área administrativa', 'adm']);
 L.push(['sair', 'Sair', 'sair']); return L;
}
function sair(){ apiC('sair').catch(() => {}); guardaToken(''); PAG.itens = []; salvaPag(); try { sessionStorage.removeItem('imersa.adm.ok'); } catch (e) {} S = novo(); salva(); FILTRO = null; ir('entrar'); }
function topo(){
 const nav = $('#nav'), who = $('#who'), tb = $('#tabbar'), av = $('#aviso');
 av.hidden = !CFG.aviso; av.textContent = CFG.aviso || '';
 document.body.classList.toggle('logado', !!S.user);
 if (!S.user) { nav.innerHTML = ''; tb.hidden = true; tb.innerHTML = '';
  const lp = VIEW === 'entrar';
  nav.innerHTML = lp ? '<div class="lpnav"><a href="#recursos">Recursos</a><a href="#galeria">Simuladores</a><a href="#planos">Planos e preços</a><a href="#cadastro">Criar acesso</a></div>' : '';
  who.innerHTML = lp ? '<button class="btn" id="tentrar">' + icoDigital + 'Entrar</button>' : '';
  if (lp) $('#tentrar').onclick = () => { const b = $('#bentrar'); if (b) { scrollTo({top: 0, behavior: 'smooth'}); b.click(); } };
  return; }
 const p = S.user.perfil, atual = VIEW === 'player' ? 'explorar' : VIEW;
 nav.innerHTML = NAV[p].map(([k, n]) => '<button data-v="' + k + '" aria-current="' + (atual === k) + '">' + n + '</button>').join('');
 const contaAtiva = ['conta', 'dados', 'admin'].includes(atual) || (atual === 'planos' && p === 'prof');
 tb.hidden = false;
 tb.innerHTML = TABS[p].map(([k, n, i]) => '<button data-v="' + k + '" aria-current="' + (k === 'conta' ? contaAtiva : atual === k) + '">' + ico(i) + '<span>' + n + '</span></button>').join('');
 who.innerHTML = '<button class="eu" id="eu" aria-haspopup="true" aria-expanded="false" aria-label="Minha conta"><span class="av">' + esc((S.user.nome.trim()[0] || '?').toUpperCase()) + '</span><span class="nm">' + esc(S.user.nome) + '</span><span class="pf">' + (ehProf() ? 'Professor' : rotAno(S.user.ano)) + '</span></button>' +
  '<div class="menu" id="menu" hidden role="menu">' + itensConta().map(([k, n, i]) => '<button role="menuitem" data-v="' + k + '">' + ico(i) + n + '</button>').join('') + '</div>';
 const eu = $('#eu'), menu = $('#menu');
 eu.onclick = e => { e.stopPropagation(); if (matchMedia('(max-width:800px)').matches) return ir('conta'); menu.hidden = !menu.hidden; eu.setAttribute('aria-expanded', !menu.hidden); };
 $$('button', menu).forEach(b => b.onclick = () => { menu.hidden = true; b.dataset.v === 'sair' ? sair() : ir(b.dataset.v); });
 $$('button', nav).forEach(b => b.onclick = () => ir(b.dataset.v));
 $$('button', tb).forEach(b => b.onclick = () => ir(b.dataset.v));
}
document.addEventListener('click', () => { const m = $('#menu'); if (m && !m.hidden) { m.hidden = true; $('#eu').setAttribute('aria-expanded', 'false'); } });
function ir(v, arg){ fechaViewer(); if (v !== 'admin' && location.hash === '#admin') history.replaceState(null, '', location.pathname); VIEW = v; topo(); window.scrollTo(0, 0); (TELAS[v] || TELAS.explorar)(arg); }
$('#home').onclick = () => ir(S.user ? 'explorar' : 'entrar');

/* ---------- entrada e cadastro com LGPD ---------- */
function entrar(){
 const nT = TEMAS.length, nS = SIMS.length, nC = TEMAS.filter(t => t.sims.length).length;
 const VITR = ['planeta-terra', 'laboratorio-quimica', 'matematica', 'arte', 'leitura', 'linha-do-tempo'].filter(id => SM[id]);
 const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
 const FEAT = [
  ['<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>', 'Modelos reais em 3D', 'Anatomia, planetas com texturas reais, circuitos com medidores e microrganismos. Toque em cada estrutura para ver o que é.'],
  ['<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8 11h8M8 14h5"/>', 'Um tutor por disciplina', 'Agentes de IA explicam na linguagem de cada idade, sem pedir dados pessoais.'],
  ['<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 9v11"/>', 'Alinhado à BNCC', nC + ' temas da Base Nacional Comum Curricular ligados a simuladores, do 1º ano ao Ensino Médio.'],
  ['<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>', 'Feito para o professor', 'Turmas, relatórios por habilidade, gerador de atividades e roteiros de aula prontos.']];
 app.innerHTML = `<section class="wrap lp-hero">
  <div>
   <span class="eyebrow"><i></i>Simuladores 3D · BNCC</span>
   <h1>Aprender explorando <span class="grad">em 3D</span></h1>
   <p class="lead">Simuladores completos, com modelos reais e conteúdo aprofundado. Professor e estudante entram cada um no seu ambiente, do Ensino Fundamental ao Médio.</p>
   <div class="cta"><button class="btn pri" id="bdemo">Testar grátis, sem cadastro</button><a class="btn" href="#planos">Ver planos e preços</a><button class="btn" id="bentrar">${icoDigital}Entrar com a digital</button></div>
   <p class="note" style="margin:10px 0 0">Na demonstração você explora o Planeta Terra 3D completo, sem criar conta. Planos a partir de <span data-preco="tema">${reais(CFG.precos.tema)}</span>/mês.</p>
   <div id="ts-l" style="margin-top:10px"></div><p class="note" id="lerr" role="alert" style="color:var(--bad);margin:8px 0 0"></p>
   <div class="stats"><div><b>${nS}</b><span>simuladores completos</span></div><div><b>${nC}</b><span>temas da BNCC</span></div><div><b>${DISC.length}</b><span>tutores de IA</span></div></div>
  </div>
  <div class="holo" aria-hidden="true">
   <div class="tela">${VITR.map((id, i) => '<img src="capas/' + id + '.jpg" alt=""' + (i ? ' loading="lazy"' : ' class="on"') + '>').join('')}
    <div class="leg"><div><b id="vnome">${esc(SM[VITR[0]].nome)}</b><span id="vdisc">${SM[VITR[0]].disc.map(d => DM[d].nome).join(' · ')}</span></div><div class="pontos">${VITR.map((_, i) => '<i' + (i ? '' : ' class="on"') + '></i>').join('')}</div></div></div>
   <div class="flt f1"><span class="ic">${svg('<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>')}</span><span><b>Gire, aproxime, explore</b>Toque e arraste em qualquer modelo</span></div>
   <div class="flt f2"><span class="ic">${svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>')}</span><span><b>Tutor de IA</b>Tira dúvidas na hora</span></div>
   <div class="flt f3"><span class="ic">${svg('<path d="M12 11v3a7 7 0 0 1-1 3.5M8.5 7.5A5 5 0 0 1 17 11v1.5M9 11a3 3 0 0 1 6 0v2a10 10 0 0 1-1.4 5.2"/>')}</span><span><b>Entrada pela digital</b>Sem senha para lembrar</span></div>
  </div></section>
 <section class="wrap band" id="recursos"><div class="sec-h"><span class="eyebrow"><i></i>Por que a Aprenviva</span><h2 style="margin-top:14px">Ciência que se vê, se toca e se gira</h2><p>Cada simulador junta modelo 3D, explicação, quiz e desafio num só lugar.</p></div>
  <div class="feat4">${FEAT.map(([i, t, d]) => '<div class="card"><div class="ic">' + svg(i) + '</div><h3>' + t + '</h3><p>' + d + '</p></div>').join('')}</div></section>
 <section class="wrap band" id="galeria" style="padding-top:0"><div class="sec-h"><h2>${nS} simuladores, ${DISC.length} disciplinas</h2><p>De Ciências e Matemática a Arte, Filosofia e Educação Financeira.</p></div>
  <div class="galeria">${['planeta-terra', 'laboratorio-quimica', 'matematica', 'linha-do-tempo', 'arte', 'financeira', 'robotica', 'leitura'].map(id => SM[id]).filter(visivel).map(m => '<figure><img src="capas/' + m.id + '.jpg" alt="" loading="lazy"><figcaption>' + esc(m.nome) + '<span>' + m.disc.map(d => DM[d].nome).join(' · ') + '</span></figcaption></figure>').join('')}</div></section>
 <section class="wrap band" id="planos" style="padding-top:0"><div class="sec-h"><span class="eyebrow"><i></i>Planos e preços</span><h2 style="margin-top:14px">Preço claro, sem surpresa</h2><p>Teste o Planeta Terra 3D grátis e sem cadastro. Para liberar os demais simuladores, escolha um plano mensal:</p></div>
  <div class="grid">${cartoesPlanos()}</div>
  <p class="muted small" style="margin-top:16px">Pagamento pelo Mercado Pago: Pix, boleto ou cartão à vista valem por 1 mês; no cartão de crédito, a cobrança renova todo mês e você cancela quando quiser em Planos. Para assinar, crie seu acesso abaixo.</p>
  <div class="cta" style="margin-top:8px"><button class="btn pri" id="bdemo2">Testar grátis, sem cadastro</button><a class="btn" href="#cadastro">Criar meu acesso e assinar</a></div></section>
 <section class="wrap band" id="cadastro"><div class="cad"><div><span class="eyebrow"><i></i>Comece agora</span><h2 style="margin-top:14px">Crie seu acesso em 1 minuto</h2><p class="muted">O perfil que você escolher define o ambiente que abre a cada entrada.</p>
  <ol class="passos"><li><div><b>Escolha o perfil</b><span>Estudante ou professor.</span></div></li><li><div><b>Preencha o básico</b><span>Só o necessário, conforme a LGPD e o ECA Digital.</span></div></li><li><div><b>Confirme com a digital</b><span>Ou com o Face ID ou o PIN do aparelho. Sem senha.</span></div></li></ol></div>
  <div class="card">
  <form class="form" id="fc" novalidate>
   <div class="perfil" role="group" aria-label="Perfil">
    <button type="button" data-p="aluno" aria-pressed="false"><b>Estudante</b><span class="small muted">Simuladores, questões e tutor</span></button>
    <button type="button" data-p="prof" aria-pressed="false"><b>Professor</b><span class="small muted">Turmas, quizzes 3D e relatórios</span></button>
    <button type="button" disabled aria-pressed="false"><b>Escola</b><span class="small muted">Em breve: licenças em volume</span></button></div>
   <div id="campos"></div>
  </form></div></div></section>`;
 /* vitrine: troca o simulador em destaque a cada 4 s */
 { const imgs = $$('.tela img'), pts = $$('.pontos i'); let k = 0;
   if (imgs.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const tm = setInterval(() => { if (!document.body.contains(imgs[0])) return clearInterval(tm);
    imgs[k].classList.remove('on'); pts[k].classList.remove('on'); k = (k + 1) % imgs.length; imgs[k].classList.add('on'); pts[k].classList.add('on');
    const m = SM[imgs[k].getAttribute('src').slice(6, -4)]; if (m) { $('#vnome').textContent = m.nome; $('#vdisc').textContent = m.disc.map(d => DM[d].nome).join(' · '); } }, 4000); } }
 const abreDemo = () => ir('player', DEMO_ID);
 $('#bdemo').onclick = abreDemo; const bd2 = $('#bdemo2'); if (bd2) bd2.onclick = abreDemo;
 $('#bentrar').onclick = async () => { const b = $('#bentrar'); b.disabled = true; $('#lerr').textContent = '';
  try { await entrarComDigital('#ts-l'); FILTRO = null; ir('explorar'); sincroniza().catch(() => {}); }
  catch (e) { $('#lerr').textContent = e.message; b.disabled = false; } };
 carregaTurnstile();
 let perfil = null;
 $$('.perfil button[data-p]').forEach(b => b.onclick = () => { perfil = b.dataset.p; $$('.perfil button').forEach(x => x.setAttribute('aria-pressed', x === b)); campos(perfil); });
 const fc = $('#fc');
 function campos(p){
  const anos = Array.from({length:12}, (_, i) => i + 1);
  $('#campos').innerHTML = (p === 'prof' ? `
   <div class="two"><label class="f">Como quer ser chamado<input type="text" name="nome" maxlength="40" required></label>
   <label class="f">E-mail<input type="email" name="email" required></label></div>
   <div><span class="f">Disciplinas que você leciona</span><div class="chips" id="dsel" style="margin-top:6px">${DISC.map(d => '<button type="button" class="chip" aria-pressed="false" data-d="' + d.id + '">' + d.nome + '</button>').join('')}</div></div>`
  : `<div class="two"><label class="f">Apelido (não use seu nome completo)<input type="text" name="nome" maxlength="24" required></label>
   <label class="f">Ano escolar<select name="ano">${anos.map(a => '<option value="' + a + '"' + (a === 6 ? ' selected' : '') + '>' + rotAno(a) + '</option>').join('')}</select></label></div>
   <div class="two"><label class="f">Ano de nascimento<input type="number" name="nasc" min="1950" max="${new Date().getFullYear() - 4}" inputmode="numeric" required></label>
   <label class="f">Código da turma (se o professor passou)<input type="text" name="turma" maxlength="12"></label></div>
   <div id="resp" hidden class="lgpd"><b>Autorização do responsável</b><p style="margin:6px 0">Para menores de 18 anos, um responsável precisa autorizar o uso da plataforma.</p>
    <label class="f">E-mail do responsável<input type="email" name="remail"></label>
    <label class="check" style="margin-top:10px"><input type="checkbox" name="raut"> Sou o responsável e autorizo o uso da plataforma e o tratamento dos dados descritos abaixo.</label></div>`) + `
   <div class="lgpd"><b>Como cuidamos dos seus dados (LGPD e ECA Digital)</b><ul>
    <li>Coletamos só o necessário: ${p === 'prof' ? 'nome, e-mail e disciplinas' : 'apelido, ano escolar, ano de nascimento e desempenho nas atividades'}.</li>
    <li>Não há publicidade e não vendemos nem compartilhamos dados.</li>
    <li>Os agentes de IA recebem só o tema e o ano escolar, nunca seus dados pessoais.</li>
    <li>Você pode ver, copiar ou apagar seus dados a qualquer momento em "Meus dados".</li></ul></div>
   <label class="check"><input type="checkbox" name="termos"> Li e aceito os termos de uso e a política de privacidade.</label>
   ${p === 'aluno' ? '<label class="check"><input type="checkbox" name="comp" checked> Compartilhar meu desempenho com meu professor, se eu entrar numa turma.</label>' : ''}
   <p class="note" id="erro" role="alert"></p>
   <div id="ts-c"></div><button class="btn pri" type="submit">${icoDigital}Criar acesso com a digital</button>
   <p class="note">Você vai confirmar com a digital, o rosto (Face ID) ou o PIN do aparelho. Não precisa de senha: a digital nunca sai do seu aparelho.</p>`;
  $$('#dsel .chip').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
  const nasc = fc.elements.nasc; if (nasc) nasc.oninput = () => { const i = new Date().getFullYear() - +nasc.value; $('#resp').hidden = !(nasc.value.length === 4 && i < 18); };
 }
 fc.onsubmit = e => { e.preventDefault(); const f = fc.elements, err = m => { $('#erro').textContent = m || ''; };
  if (!perfil) return err('Escolha um perfil.');
  const nome = f.nome.value.trim(); if (!nome) return err('Preencha como quer ser chamado.');
  if (!f.termos.checked) return err('Para continuar, é preciso aceitar os termos e a política de privacidade.');
  const u = {perfil, nome, criado: hoje(), consent:{versao:'termos-v1', data: hoje(), por:'proprio'}};
  if (perfil === 'prof') { if (!/^\S+@\S+\.\S+$/.test(f.email.value)) return err('Informe um e-mail válido.'); u.email = f.email.value.trim(); u.discs = $$('#dsel .chip[aria-pressed=true]').map(b => b.dataset.d); }
  else { const n = +f.nasc.value, a = new Date().getFullYear() - n; if (!(n > 1950 && a >= 4)) return err('Informe o ano de nascimento com 4 dígitos.');
   u.ano = +f.ano.value; u.nasc = n; u.turma = f.turma.value.trim().toUpperCase(); u.consent.compartilha = f.comp.checked;
   if (a < 18) { if (!/^\S+@\S+\.\S+$/.test(f.remail.value) || !f.raut.checked) return err('Para menores de 18 anos, informe o e-mail do responsável e a autorização dele.'); u.consent.por = 'responsavel'; u.consent.responsavel = f.remail.value.trim(); } }
  const bt = $('button[type=submit]', fc); bt.disabled = true; err('');
  cadastrarComDigital({perfil: u.perfil, nome: u.nome, email: u.email, discs: u.discs, ano: u.ano, nasc: u.nasc, consent: {responsavel: u.consent.responsavel, autorizado: u.consent.por === 'responsavel', compartilha: u.consent.compartilha}}, '#ts-c')
   .then(() => { if (u.turma) { S.user.turma = u.turma; salva(); } FILTRO = null; ir('explorar'); })
   .catch(e => { err(e.message); bt.disabled = false; }); };
}

/* ---------- catálogo ---------- */
let FILTRO = null;
const cartaoSim = m => '<button class="simc" data-sim="' + m.id + '" style="--c:' + m.cor + '"><img src="capas/' + m.id + '.jpg" alt="" loading="lazy"><span class="corpo"><span class="d">' + m.disc.map(d => DM[d].nome).join(' · ') + ' · ' + rotAno(m.anos[0]) + ' ao ' + rotAno(m.anos[m.anos.length - 1]) + '</span><b>' + esc(m.nome) + '</b><span class="small muted">' + esc(m.resumo) + '</span><span class="rod">' + (temSim(m) ? '<span class="tag ext">Assinado</span>' : '<span class="lock">Assinar</span>') + '</span></span></button>';
function explorar(){
 if (!FILTRO) { const a = ehProf() ? 8 : S.user.ano; FILTRO = {seg: segDe(a).id, ano: a, d: 'todas', busca: ''}; }
 const seg = SEG.find(s => s.id === FILTRO.seg), meus = SIMS.filter(visivel).filter(m => m.anos.some(a => seg.anos.includes(a)));
 const rec = Object.keys(S.prog).filter(id => SM[id] && visivel(SM[id])).sort((x, y) => (S.prog[y].ts || 0) - (S.prog[x].ts || 0)).slice(0, 8);
 app.innerHTML = `<section class="wrap band"><h1>${rec.length ? 'Olá, ' + esc(S.user.nome) : 'Simuladores'}</h1>
  ${rec.length ? '<h2 style="margin-top:18px;font-size:19px">Continue de onde parou</h2><div class="cont" id="gcont">' + rec.map(id => cartaoSim(SM[id])).join('') + '</div><h2 style="margin-top:26px">Todos os simuladores</h2>' : ''}
  <p class="muted">Simuladores 3D completos, cada um com modelos reais, explicações, simulações, quiz e desafios.</p>
  <div class="chips" id="fseg" style="margin:14px 0 18px">${SEG.map(s => '<button class="chip" data-s="' + s.id + '" aria-pressed="' + (s.id === FILTRO.seg) + '">' + s.nome + '</button>').join('')}</div>
  <div class="grid sims" id="gsims">${meus.length ? meus.map(cartaoSim).join('') : '<div class="empty">Os simuladores deste segmento estão em produção.</div>'}</div>
  <h2 style="margin-top:40px">Temas da BNCC</h2>
  <p class="muted">Veja quais temas já têm simulador completo. Os demais estão em produção, no mesmo padrão de qualidade.</p>
  <div class="filtros">
   <div class="chips" id="fano">${seg.anos.map(a => '<button class="chip" data-a="' + a + '" aria-pressed="' + (a === FILTRO.ano) + '">' + rotAno(a) + '</button>').join('')}</div>
   <div class="chips" id="fd"><button class="chip" data-d="todas" aria-pressed="${FILTRO.d === 'todas'}">Todas</button>${DISC.filter(d => TEMAS.some(t => t.d === d.id && t.a === FILTRO.ano)).map(d => '<button class="chip" data-d="' + d.id + '" aria-pressed="' + (FILTRO.d === d.id) + '">' + d.nome + '</button>').join('')}</div>
   <label class="f" style="max-width:420px">Buscar tema<input type="text" id="busca" value="${esc(FILTRO.busca)}" placeholder="Ex.: célula, energia, vacinas"></label>
  </div><div class="grid" id="lista"></div></section>`;
 $$('#gsims .simc, #gcont .simc').forEach(b => b.onclick = () => abrirSim(SM[b.dataset.sim]));
 $$('#fseg .chip').forEach(b => b.onclick = () => { FILTRO.seg = b.dataset.s; FILTRO.ano = SEG.find(s => s.id === b.dataset.s).anos[0]; FILTRO.d = 'todas'; explorar(); });
 $$('#fano .chip').forEach(b => b.onclick = () => { FILTRO.ano = +b.dataset.a; FILTRO.d = 'todas'; explorar(); });
 $$('#fd .chip').forEach(b => b.onclick = () => { FILTRO.d = b.dataset.d; explorar(); });
 $('#busca').oninput = e => { FILTRO.busca = e.target.value; lista(); };
 lista();
}
function lista(){
 const q = FILTRO.busca.trim().toLowerCase();
 const ts = TEMAS.filter(t => q ? t.t.toLowerCase().includes(q) : t.a === FILTRO.ano && (FILTRO.d === 'todas' || t.d === FILTRO.d));
 ts.sort((a, b) => b.sims.length - a.sims.length);
 $('#lista').innerHTML = ts.length ? ts.map(t => { const d = DM[t.d];
  return '<div class="tema" style="--c:' + d.cor + '"><span class="d">' + d.nome + ' · ' + rotAno(t.a) + '</span><b>' + esc(t.t) + '</b><span class="rod">' +
   (t.sims.filter(id => visivel(SM[id])).length ? t.sims.filter(id => visivel(SM[id])).map(id => '<button class="tag ext abre" data-sim="' + id + '">' + esc(SM[id].nome) + '</button>').join(' ') : '<span class="tag">Em produção</span>') + '</span></div>'; }).join('')
  : '<div class="empty">Nenhum tema encontrado.</div>';
 $$('#lista .abre').forEach(b => b.onclick = () => abrirSim(SM[b.dataset.sim]));
}
function abrirSim(m){ if (temSim(m)) ir('player', m.id); else assinar(m); }

/* ---------- planos e preços ---------- */
const NPLANO = {tema:'Só este simulador', disc:'Toda a disciplina', completo:'Todas as disciplinas', prof:'Plano Professor'};
const PRECOS = new Proxy({}, {get: (_, k) => [NPLANO[k], reais(CFG.precos[k]) + '/mês']});
/* ---------- pagamento (Mercado Pago, pelas funções /api do servidor) ---------- */
const KP = 'imersa.pagamentos';
const API_OK = /(^|\.)imersa[a-z0-9-]*\.vercel\.app$/.test(location.hostname) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const SITE = 'https://imersa.vercel.app';
let PAG = {email: '', itens: [], consultado: null};
try { PAG = Object.assign(PAG, JSON.parse(localStorage.getItem(KP) || '{}')); } catch (e) {}
const salvaPag = () => { try { localStorage.setItem(KP, JSON.stringify(PAG)); } catch (e) {} };
const pagos = () => (PAG.itens || []).filter(i => i.ativo);
function liberaPago(sim){
 return pagos().some(i => i.tipo === 'completo' || i.tipo === 'prof' || (i.tipo === 'tema' && i.alvo === sim.id) || (i.tipo === 'disc' && sim.disc.includes(i.alvo)));
}
const api = (caminho, dados) => chamar(caminho, dados);
async function sincroniza(){
 if (!API_OK || !TOKEN) return false;
 const j = await api('status', {});
 PAG.itens = j.itens || []; PAG.consultado = j.consultado; salvaPag(); return true;
}
const nomePlano = i => NPLANO[i.tipo] + (i.tipo === 'disc' && DM[i.alvo] ? ': ' + DM[i.alvo].nome : i.tipo === 'tema' && SM[i.alvo] ? ': ' + SM[i.alvo].nome : '');
const dataBR = s => s ? new Date(s).toLocaleDateString('pt-BR') : '';
const ST = {authorized: ['Ativa', 'ok'], pending: ['Aguardando pagamento', 'av'], paused: ['Pausada', 'av'], cancelled: ['Cancelada', 'no'], approved: ['Pago', 'ok'], in_process: ['Em análise', 'av'], rejected: ['Recusado', 'no'], refunded: ['Devolvido', 'no'], charged_back: ['Contestado', 'no']};
function assinar(m, so){
 const d0 = m.disc[0];
 let ops = ehProf() ? [['prof', 'prof', '', 'Todos os simuladores, gerador de atividades, roteiros e relatórios de até 5 turmas']]
  : [['tema', 'tema', m.id, esc(m.nome)], ['disc', 'disc', d0, 'Todos os simuladores de ' + DM[d0].nome], ['completo', 'completo', '', 'Todos os simuladores da plataforma']];
 if (so) ops = ops.filter(o => o[0] === so);
 const emailIni = PAG.email || (S.user && (S.user.email || (S.user.consent && S.user.consent.responsavel))) || '';
 if (API_OK && !TOKEN) { avisoPag('Sua sessão expirou. Entre com a digital para assinar.', false); return ir('entrar'); }
 modal.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">Assinar ' + esc(m.nome) + '</h2><p class="muted">' + esc(m.resumo) + '</p>' +
  '<fieldset style="border:0;padding:0;margin:0"><legend class="small" style="font-weight:700;margin-bottom:6px">Plano</legend>' +
  ops.map(([k, t, a, d], i) => '<label class="opcao"><input type="radio" name="pl" value="' + i + '"' + (i ? '' : ' checked') + '><span><b>' + PRECOS[k][0] + ' · ' + PRECOS[k][1] + '</b><br><span class="small muted">' + d + '</span></span></label>').join('') + '</fieldset>' +
  '<fieldset style="border:0;padding:0;margin:10px 0 0"><legend class="small" style="font-weight:700;margin-bottom:6px">Forma de pagamento</legend>' +
  '<label class="opcao"><input type="radio" name="mt" value="pix" checked><span><b>Pix · 1 mês</b><br><span class="small muted">O QR Code e o Pix copia e cola aparecem aqui mesmo. Acesso liberado na hora, por 31 dias.</span></span></label>' +
  '<label class="opcao"><input type="radio" name="mt" value="cartao"><span><b>Cartão de crédito · renova sozinho todo mês</b><br><span class="small muted">Cobrança mensal automática. Cancele quando quiser em Planos.</span></span></label>' +
  '<label class="opcao"><input type="radio" name="mt" value="avulso"><span><b>Boleto ou cartão à vista · 1 mês</b><br><span class="small muted">Pelo site do Mercado Pago. Boleto compensa em até 2 dias úteis.</span></span></label></fieldset>' +
  '<label class="f" style="margin-top:10px">' + (ehProf() || idade() >= 18 ? 'Seu e-mail' : 'E-mail do responsável que vai pagar') + '<input type="email" id="pem" value="' + esc(emailIni) + '" autocomplete="email" style="width:100%;min-height:46px;border:1px solid var(--ln);background:var(--sf);border-radius:12px;padding:10px 12px;font-size:16px"></label>' +
  '<p class="note">Primeiro você confirma com a sua digital; depois vai para o ambiente seguro do Mercado Pago. Os dados do cartão não passam pela Aprenviva.</p><p class="note" id="perr" role="alert" style="color:var(--bad)"></p>' +
  '<div class="row"><button class="btn pri" id="ok">' + (API_OK ? 'Ir para o pagamento' : 'Abrir o site para pagar') + '</button><button class="btn" id="cx">Cancelar</button></div></div>';
 modal.hidden = false; $('#ok').focus();
 const rotOk = () => { if (API_OK) $('#ok').textContent = $('input[name=mt]:checked', modal).value === 'pix' ? 'Gerar Pix' : 'Ir para o pagamento'; };
 $$('input[name=mt]', modal).forEach(r => r.onchange = rotOk); rotOk();
 $('#cx').onclick = () => modal.hidden = true;
 $('#ok').onclick = async () => {
  if (!API_OK) { window.open(SITE, '_blank', 'noopener'); return; }
  const [k, tipo, alvo] = ops[+$('input[name=pl]:checked', modal).value], metodo = $('input[name=mt]:checked', modal).value, email = $('#pem').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { $('#perr').textContent = 'Informe um e-mail válido.'; return; }
  const ok = $('#ok'); ok.disabled = true; ok.textContent = 'Preparando o pagamento…'; $('#perr').textContent = '';
  try {
   ok.textContent = 'Confirme com a sua digital…'; await confirmaDigital();
   ok.textContent = 'Preparando o pagamento…'; PAG.email = email; salvaPag();
   const j = await api('checkout', {tipo, alvo, metodo, email});
   if (j.modo === 'pix') return telaPix(j.pix, m);
   location.href = j.url;
  } catch (e) { $('#perr').textContent = e.message; ok.disabled = false; rotOk(); }
 };
}
modal.onclick = e => { if (e.target === modal) modal.hidden = true; };
document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.hidden = true; });

/* Pix dentro da Aprenviva: QR Code, copia e cola e liberação automática */
let PIXVIG = null;
function telaPix(px, m){
 clearInterval(PIXVIG);
 modal.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="pxt" style="max-width:440px;text-align:center"><h2 id="pxt">Pague com Pix</h2><p class="muted" style="margin-top:-4px">' + reais(px.valor) + ' · válido por <b id="pxc">30:00</b></p>' +
  (px.qr ? '<div style="background:#fff;border-radius:16px;padding:12px;width:min(260px,70vw);margin:14px auto"><img alt="QR Code do Pix" src="data:image/png;base64,' + px.qr + '" style="width:100%;display:block"></div>' : '') +
  '<p class="small muted">Abra o app do seu banco, escolha Pix e leia o QR Code, ou copie o código abaixo.</p>' +
  '<textarea readonly id="pxcod" rows="3" style="width:100%;font:12px/1.4 ui-monospace,monospace;padding:10px;border-radius:12px;resize:none">' + esc(px.copiaecola) + '</textarea>' +
  '<div class="row" style="justify-content:center;margin-top:10px"><button class="btn pri" id="pxcp">Copiar código Pix</button><button class="btn" id="pxx">Fechar</button></div>' +
  '<p class="note" id="pxs" role="status" style="margin-top:14px"><span class="spin" style="width:14px;height:14px;border-width:2px;vertical-align:-2px"></span> Aguardando o pagamento… o acesso é liberado sozinho.</p></div>';
 modal.hidden = false;
 $('#pxcp').onclick = async () => { try { await navigator.clipboard.writeText(px.copiaecola); $('#pxcp').textContent = 'Código copiado!'; } catch (e) { $('#pxcod').select(); document.execCommand && document.execCommand('copy'); $('#pxcp').textContent = 'Código copiado!'; } };
 const fecha = () => { clearInterval(PIXVIG); modal.hidden = true; };
 $('#pxx').onclick = fecha;
 const fim = new Date(px.expira).getTime(); let n = 0;
 PIXVIG = setInterval(async () => {
  if (modal.hidden || !$('#pxs')) return clearInterval(PIXVIG);
  const r = Math.max(0, fim - Date.now()); $('#pxc').textContent = String(Math.floor(r / 60e3)).padStart(2, '0') + ':' + String(Math.floor(r / 1e3) % 60).padStart(2, '0');
  if (!r) { clearInterval(PIXVIG); $('#pxs').textContent = 'Este código expirou. Feche e gere um novo.'; return; }
  if (++n % 4) return;
  try { await sincroniza(); } catch (e) { return; }
  if (temSim(m) || (PAG.itens || []).some(i => i.ativo && i.modo === 'avulso' && Date.now() - new Date(i.ate) > -31.5 * 864e5 && Date.now() - new Date(i.ate) < -30 * 864e5)) {
   clearInterval(PIXVIG); $('#pxs').innerHTML = '<b style="color:var(--ok)">Pagamento confirmado!</b> Seus simuladores estão liberados.';
   setTimeout(() => { modal.hidden = true; if (SM[m.id] && temSim(SM[m.id])) ir('player', m.id); else ir('planos'); }, 1800);
  }
 }, 1000);
}
function planos(){
 const a = S.ass, adm = [];
 if (a.prof) adm.push('Plano Professor'); if (a.completo) adm.push('Todas as disciplinas');
 a.discs.forEach(d => adm.push('Disciplina: ' + DM[d].nome)); a.temas.filter(id => SM[id]).forEach(id => adm.push('Simulador: ' + SM[id].nome));
 const cards = (ehProf() ? ['prof'] : ['tema', 'disc', 'completo']).map(k => '<div class="card plano"><h3>' + PRECOS[k][0] + '</h3><div class="preco">' + PRECOS[k][1].replace('/mês', '<span class="small muted">/mês</span>') + '</div><p class="small muted">' +
  DESC_PLANO[k] + '</p>' +
  (k === 'tema' || k === 'disc' ? '<p class="small">Escolha o simulador no catálogo para assinar.</p>' : '<button class="btn pri" data-k="' + k + '">Assinar</button>') + '</div>').join('');
 app.innerHTML = '<section class="wrap band"><h1>Planos</h1><p class="muted">Pague com cartão (renovação mensal automática) ou com Pix, boleto ou cartão para 1 mês. Pagamento processado pelo Mercado Pago.</p><div class="grid">' + cards + '</div>' +
  '<div class="row" style="justify-content:space-between;margin-top:32px"><h2 style="margin:0">Minhas assinaturas</h2><button class="btn" id="psync">' + ico('recarga') + ' Atualizar</button></div><div id="mass" style="margin-top:12px"></div><div id="mcod"></div></section>';
 $$('[data-k]', app).forEach(b => b.onclick = () => assinar(Object.assign({}, SIMS[0], {nome: 'a Aprenviva', resumo: b.dataset.k === 'prof' ? 'Acesso de professor a toda a plataforma.' : 'Acesso a todos os simuladores da plataforma.'}), b.dataset.k));
 const pinta = (msg) => {
  const L = PAG.itens || [];
  $('#mass').innerHTML = (msg ? '<p class="note">' + msg + '</p>' : '') + (L.length || adm.length ? '<div class="card scroll"><table><thead><tr><th>Plano</th><th>Forma</th><th>Situação</th><th>Validade</th><th></th></tr></thead><tbody>' +
   L.map(i => { const s = ST[i.status] || [i.status, 'av']; return '<tr><td><b>' + esc(nomePlano(i)) + '</b></td><td class="small">' + (i.modo === 'mensal' ? 'Cartão, renova todo mês' : 'Pagamento de 1 mês') + '</td><td><span class="st ' + (i.ativo ? 'ok' : s[1]) + '">' + (i.ativo && i.modo === 'avulso' ? 'Ativo' : s[0]) + '</span></td>' +
    '<td class="small">' + (i.ate ? (i.modo === 'mensal' && i.ativo ? 'Próxima cobrança perto de ' : 'Até ') + dataBR(i.ate) : '') + '</td><td>' +
    (i.modo === 'mensal' && ['authorized', 'pending', 'paused'].includes(i.status) ? '<button class="btn" data-cancela="' + esc(i.id) + '">Cancelar renovação</button>' : '') + '</td></tr>'; }).join('') +
   adm.map(n => '<tr><td><b>' + esc(n) + '</b></td><td class="small">Liberação do administrador</td><td><span class="st ok">Ativo</span></td><td></td><td></td></tr>').join('') + '</tbody></table></div>'
   : '<div class="empty">Você ainda não tem assinaturas. Escolha um simulador no catálogo.</div>');
  $$('[data-cancela]', app).forEach(b => b.onclick = async () => {
   if (!confirmar('Cancelar a renovação? O acesso termina e não haverá novas cobranças.')) return;
   b.disabled = true; try { await api('cancelar', {id: b.dataset.cancela}); await sincroniza(); pinta('Renovação cancelada.'); } catch (e) { pinta(esc(e.message)); } });
  $('#mcod').innerHTML = '<p class="note" style="margin-top:12px">Suas assinaturas ficam na sua conta: entre com a sua digital em qualquer aparelho para usar.</p>';
 };
 pinta(API_OK ? '' : 'Os pagamentos funcionam no site imersa.vercel.app.');
 const sync = async () => { if (!API_OK) return; $('#psync').disabled = true; try { if (await sincroniza()) pinta(PAG.consultado ? 'Situação conferida com o Mercado Pago às ' + new Date(PAG.consultado).toLocaleTimeString('pt-BR', {timeStyle: 'short'}) + '.' : ''); } catch (e) { pinta(esc(e.message)); } $('#psync').disabled = false; };
 $('#psync').onclick = sync; if (TOKEN) sync();
}
const confirmar = t => window.confirm(t);
/* volta do Mercado Pago (?pagamento=...) e link de outro aparelho (?acesso=...) */
async function retornoPagamento(){
 const q = new URLSearchParams(location.search), st = q.get('pagamento'), cod = null;
 if (!st) return;
 history.replaceState(null, '', location.pathname + location.hash);
 if (st === 'falhou') return avisoPag('O pagamento não foi concluído. Você pode tentar de novo quando quiser.', false);
 avisoPag('Confirmando o pagamento com o Mercado Pago…', null);
 for (let i = 0; i < 6; i++) {
  try { await sincroniza(); } catch (e) {}
  if (pagos().length) { avisoPag('Pagamento confirmado! Seus simuladores já estão liberados.', true); if (VIEW === 'explorar') explorar(); return; }
  await new Promise(r => setTimeout(r, 2500));
 }
 avisoPag(st === 'pendente' || (PAG.itens || []).some(i => ['pending', 'in_process'].includes(i.status)) ? 'Pagamento recebido e aguardando confirmação (Pix e boleto podem levar alguns minutos; boleto até 2 dias úteis). O acesso é liberado sozinho: veja em Planos.' : (cod ? 'Acesso carregado. Se houver assinatura ativa, ela aparece em Planos.' : 'Ainda não recebemos a confirmação. Confira em Planos em alguns minutos.'), false);
}
function avisoPag(txt, ok){
 let t = $('#tpag'); if (!t) { t = document.createElement('div'); t.id = 'tpag'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
 t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:60;width:min(560px,92vw);box-sizing:border-box;padding:12px 16px;border-radius:14px;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;gap:12px;align-items:center;background:' + (ok ? 'var(--ok)' : ok === false ? 'var(--ink)' : 'var(--pri)') + ';color:#fff';
 t.innerHTML = '<span style="flex:1">' + esc(txt) + '</span>' + (ok === null ? '' : '<button class="btn" style="min-height:34px;color:var(--ink)">OK</button>');
 const b = $('button', t); if (b) b.onclick = () => t.remove();
 if (ok) setTimeout(() => t.remove(), 8000);
}

/* ---------- simulador em tela cheia, com tutor ao lado ---------- */
function player(id){
 const m = SM[id]; if (!m) return ir(S.user ? 'explorar' : 'entrar'); const d = DM[m.disc[0]];
 const demo = !S.user;
 if (demo && id !== DEMO_ID) return ir('entrar');
 if (!demo) { S.prog[id] = Object.assign(S.prog[id] || {}, {aberto: hoje(), ts: Date.now(), vezes: ((S.prog[id] || {}).vezes || 0) + 1}); salva(); }
 document.body.classList.add('jogando');
 app.innerHTML = `<section class="player"><div class="pbar"><button class="ib so" id="volta" aria-label="Voltar aos simuladores">${ico('volta')}<span class="txt">Voltar</span></button>
   <div class="tit"><b>${esc(m.nome)}</b><span class="small muted">${demo ? 'Demonstração gratuita, sem cadastro' : m.disc.map(x => DM[x].nome).join(' · ')}</span></div>
   ${demo ? '<button class="ib" id="bassina" style="background:var(--grad);border:0;color:#fff">Assinar a partir de ' + reais(CFG.precos.tema) + '/mês</button>' : '<button class="ib" id="tt" aria-expanded="false" aria-label="Tutor de IA">' + ico('chat') + '<span class="txt">Tutor de IA</span></button>'}
   ${demo ? '' : '<button class="ib so" id="rp" aria-label="Avisar um problema" title="Avisar um problema">' + ico('alerta') + '</button>'}
   <button class="ib so" id="fs" aria-label="Tela cheia" title="Tela cheia">${ico('tela')}</button></div>
  <div class="pcorpo"><iframe id="sim" title="${esc(m.nome)}" allow="fullscreen; autoplay" loading="eager"></iframe>
   <div class="pcarga" id="pc"><div class="cx"><span class="spin"></span><p>Abrindo o ${esc(m.nome)}…</p></div></div>
   <aside class="tutor" id="tut" hidden><div class="row" style="justify-content:space-between"><h3 style="margin:0">Tutor de ${esc(d.nome)}</h3><button class="btn" id="tx" aria-label="Fechar tutor">Fechar</button></div><div id="tab"></div></aside></div></section>`;
 $('#volta').onclick = () => ir(demo ? 'entrar' : 'explorar');
 if (demo) $('#bassina').onclick = () => conviteAssinar(m);
 const tut = $('#tut'), tt = $('#tt'); let iniciado = false;
 const alterna = on => { tut.hidden = !on; if (tt) tt.setAttribute('aria-expanded', on); if (on && !iniciado) { iniciado = true; tutor({d, t:{t: m.nome}}, $('#tab')); } };
 if (tt) tt.onclick = () => alterna(tut.hidden); $('#tx').onclick = () => alterna(false);
 const fs = $('#fs'), fr = $('#sim');
 if (!(fr.requestFullscreen || fr.webkitRequestFullscreen)) fs.hidden = true;
 fs.onclick = () => { try { (fr.requestFullscreen || fr.webkitRequestFullscreen).call(fr); } catch (e) {} };
 const rp = $('#rp'); if (rp) rp.onclick = () => reportar(m);
 carregaSim(m, demo);
}
/* convite ao fim da demonstração: preços reais e caminho para assinar */
function conviteAssinar(m){
 modal.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="ct"><h2 id="ct">Gostou do ' + esc(m.nome) + '?</h2>' +
  '<p class="muted">A demonstração é gratuita e sem cadastro. Para liberar todos os simuladores, o tutor de IA e, para professores, turmas e relatórios, escolha um plano:</p>' +
  '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))">' + cartoesPlanos() + '</div>' +
  '<p class="note" style="margin-top:12px">Pix, boleto ou cartão à vista valem por 1 mês; no cartão de crédito renova todo mês e cancela quando quiser. Pagamento pelo Mercado Pago.</p>' +
  '<div class="row"><button class="btn pri" id="cok">Criar meu acesso e assinar</button><button class="btn" id="ccx">Continuar testando</button></div></div>';
 modal.hidden = false;
 $('#ccx').onclick = () => modal.hidden = true;
 $('#cok').onclick = () => { modal.hidden = true; ir('entrar'); setTimeout(() => { const a = $('#planos'); if (a) a.scrollIntoView({behavior:'smooth'}); }, 50); };
}
/* abre o simulador vigiando falhas: aparelho sem 3D, demora, erro de script ou perda do 3D por falta de memória */
function carregaSim(m, demo){
 const fr = $('#sim'), pc = $('#pc'), erros = [];
 let ok = false, avisado = false, t1, t2;
 const aviso = (tit, txt, tipo, extra) => { if (!document.body.contains(pc)) return; clearTimeout(t1); clearTimeout(t2); pc.hidden = false;
  pc.innerHTML = '<div class="cx">' + ico('alerta').replace('class="ico"', 'class="ico" style="width:40px;height:40px;stroke:var(--ac)"') + '<h3>' + tit + '</h3><p>' + txt + '</p><div class="row" style="justify-content:center">' +
   '<button class="btn pri" id="pc-r">Tentar de novo</button><button class="btn" id="pc-v">Voltar</button><button class="btn" id="pc-a">Avisar o suporte</button></div>' + (extra || '') + '</div>';
  $('#pc-r').onclick = () => { pc.innerHTML = '<div class="cx"><span class="spin"></span><p>Abrindo de novo…</p></div>'; const n = fr.cloneNode(); n.removeAttribute('src'); fr.replaceWith(n); carregaSim(m, demo); };
  $('#pc-v').onclick = () => ir(demo ? 'entrar' : 'explorar');
  $('#pc-a').onclick = () => reportar(m, tit);
  registra({sim: m.id, tipo, msg: erros.slice(0, 3).join(' | ') || tit, auto: true}); };
 if (!temWebGL()) return aviso('Este aparelho não liberou o 3D', 'O navegador está com o WebGL desligado ou o aparelho não tem suporte. Atualize o navegador, desligue o modo de economia de energia ou abra no Chrome.', 'sem-webgl');
 t1 = setTimeout(() => { const p = pc.querySelector('p'); if (!ok && p) p.textContent = 'Ainda carregando os modelos 3D… em conexões lentas pode levar alguns segundos.'; }, 8000);
 t2 = setTimeout(() => { if (!ok) aviso('O simulador está demorando para abrir', 'A conexão pode estar lenta. Tente de novo; se continuar, avise o suporte.', 'demora'); }, 40000);
 const ignora = msg => /sw\.js|serviceWorker|ResizeObserver|fonts\.g|^Script error\.?$/i.test(msg || '');
 const erroVisivel = () => { if (avisado) return; avisado = true; setTimeout(() => {
  let cv = null; try { cv = fr.contentDocument && fr.contentDocument.querySelector('canvas'); } catch (e) {}
  if (!ok || !cv) aviso('O simulador não abriu direito', 'Houve um erro ao abrir este simulador neste aparelho. O problema já foi registrado.', 'erro', '<p class="small" style="opacity:.7">' + esc(erros[0] || '') + '</p>');
  else registra({sim: m.id, tipo: 'erro-parcial', msg: erros.slice(0, 3).join(' | '), auto: true}); }, 1500); };
 const vigia = w => { if (!w || w._vig) return; w._vig = 1;
  w.addEventListener('error', e => { const alvo = e.target && (e.target.src || e.target.href);
   const msg = (e.message || (alvo ? 'Falha ao carregar ' + String(alvo).split('/').slice(-2).join('/') : '')) + (e.filename ? ' @' + e.filename.split('/').slice(-2).join('/') + ':' + e.lineno : '');
   if (!msg || ignora(msg)) return; erros.push(msg); erroVisivel(); }, true);
  w.addEventListener('unhandledrejection', e => { const msg = String(e.reason && (e.reason.message || e.reason) || 'erro'); if (ignora(msg)) return; erros.push(msg); erroVisivel(); });
 };
 fr.addEventListener('load', () => { if (!fr.src || fr.src === 'about:blank') return; ok = true; clearTimeout(t1); clearTimeout(t2); if (!avisado) pc.hidden = true;
  try { const w = fr.contentWindow; vigia(w);
   const perda = () => aviso('O 3D foi interrompido', 'O aparelho ficou sem memória gráfica. Feche outros apps ou abas e tente de novo.', 'contexto-perdido');
   const liga = () => w.document.querySelectorAll('canvas').forEach(c => { if (!c._vig) { c._vig = 1; c.addEventListener('webglcontextlost', perda); } });
   liga(); setTimeout(liga, 3000); setTimeout(liga, 8000);
  } catch (e) {} });
 fr.src = 'sims/' + m.id + '/index.html';
}
function reportar(m, motivo){
 modal.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="rt"><h2 id="rt">Avisar um problema</h2><p class="muted small">' + esc(m.nome) + ' · ' + esc(aparelho()) + '</p>' +
  '<div class="chips" id="rtipo">' + ['Não abre', 'Tela preta ou travada', 'Botão não funciona', 'Informação errada', 'Lento', 'Outro'].map((t, i) => '<button class="chip" aria-pressed="' + (i === 0) + '">' + t + '</button>').join('') + '</div>' +
  '<label class="f" style="margin-top:12px">O que aconteceu (sem dados pessoais)<textarea id="rtx" maxlength="400" placeholder="Ex.: ao tocar em Quiz, a tela fica preta."></textarea></label>' +
  '<div class="row" style="margin-top:12px"><button class="btn pri" id="rok">Enviar aviso</button><button class="btn" id="rcx">Cancelar</button></div><p class="note" id="rm"></p></div>';
 modal.hidden = false;
 $$('#rtipo .chip').forEach(b => b.onclick = () => $$('#rtipo .chip').forEach(x => x.setAttribute('aria-pressed', x === b)));
 $('#rcx').onclick = () => modal.hidden = true;
 $('#rok').onclick = () => { registra({sim: m.id, tipo: $('#rtipo [aria-pressed=true]').textContent, msg: $('#rtx').value.trim() || motivo || '', auto: false}); $('#rm').textContent = 'Obrigado! O aviso foi registrado.'; setTimeout(() => modal.hidden = true, 900); };
}

function tutor(ctx, el){
 const hist = [], sug = guiado() ? ['O que estou vendo?', 'Me dá uma dica', 'Me dá um desafio'] : ['O que estou vendo no modelo?', 'Me dê uma missão difícil', 'Onde isso aparece no dia a dia?', 'Explique de outro jeito'];
 el.innerHTML = '<p class="small muted">Tutor: agente especialista de ' + ctx.d.nome + '. Não escreva dados pessoais.</p><div class="chat" id="chat"></div><div class="chips" id="sug">' + sug.map(s => '<button class="chip">' + s + '</button>').join('') + '</div>' +
  (guiado() ? '<p class="note">Para a sua idade, o tutor funciona com as perguntas prontas acima.</p>' : '<form class="row" id="fm" style="margin-top:10px"><input type="text" id="pg" maxlength="300" placeholder="Pergunte ao tutor" style="flex:1"><button class="btn pri">Enviar</button></form>');
 const chat = $('#chat'), add = (q, txt) => { const m = document.createElement('div'); m.className = 'msg ' + q; m.textContent = txt; chat.appendChild(m); chat.scrollTop = 1e6; return m; };
 const envia = async p => { if (!p) return; add('eu', p); hist.push({role:'user', content:p}); const m = add('ag', '…');
  try { const r = await window.IA.tutor(ctx.d, anoIA(), ctx.t.t, hist, txt => { m.textContent = txt; chat.scrollTop = 1e6; }); m.textContent = r; hist.push({role:'assistant', content:r}); }
  catch (e) { m.textContent = e && e.code === 'rate_limited' ? 'Muitas perguntas seguidas. Espere um pouco e tente de novo.' : 'O tutor não está disponível agora.'; hist.pop(); } };
 $$('#sug .chip').forEach(b => b.onclick = () => envia(b.textContent));
 const fm = $('#fm'); if (fm) fm.onsubmit = e => { e.preventDefault(); const v = $('#pg').value.trim(); $('#pg').value = ''; envia(v); };
}

/* ---------- estudante: progresso ---------- */
function progresso(){
 const ids = Object.keys(S.prog).filter(id => SM[id]);
 app.innerHTML = '<section class="wrap band"><h1>Meu progresso</h1><p class="muted">Simuladores que você abriu neste aparelho. Os pontos, quizzes e desafios ficam dentro de cada simulador.</p>' + (ids.length ? '<div class="grid sims">' + ids.map(id => cartaoSim(SM[id]).replace('</span></span></button>', '<span class="small">Aberto ' + S.prog[id].vezes + ' vez(es), último acesso em ' + S.prog[id].aberto.split('-').reverse().join('/') + '</span></span></span></button>')).join('') + '</div>' : '<div class="empty">Você ainda não abriu nenhum simulador.</div>') + '</section>';
 $$('.simc').forEach(b => b.onclick = () => abrirSim(SM[b.dataset.sim]));
}

/* ---------- professor: turmas e relatórios (dados de exemplo) ---------- */
const HAB = ['EF08CI01 · Fontes e tipos de energia', 'EF08CI02 · Circuitos elétricos', 'EF08CI12 · Fases da Lua e eclipses', 'EF08CI13 · Estações do ano'];
const TURMA = Array.from({length:14}, (_, i) => ({n: 'Estudante ' + String(i + 1).padStart(2, '0'), r: HAB.map((_, k) => Math.round(30 + ((i * 37 + k * 53 + i * k * 11) % 66)))}));
function turmas(){
 const med = HAB.map((_, k) => Math.round(TURMA.reduce((s, a) => s + a.r[k], 0) / TURMA.length));
 const cl = v => v < 50 ? 'b' : v < 70 ? 'w' : 'g';
 app.innerHTML = `<section class="wrap band"><h1>Turmas e relatórios</h1><p class="muted">8º ano A · Ciências · 4º bimestre. <b>Dados de exemplo</b> para demonstrar o relatório.</p>
  <div class="row" style="margin:12px 0 20px"><span class="pill">Código da turma: 8A-CIE</span><span class="small muted">Os alunos informam esse código no cadastro.</span></div>
  <div class="card"><h3>Acerto médio por habilidade</h3>${HAB.map((h, k) => '<div class="bar"><span>' + h + '</span><span class="tr"><i style="width:' + med[k] + '%;background:var(--' + (med[k] < 50 ? 'bad' : med[k] < 70 ? 'warn' : 'ok') + ')"></i></span><b class="n">' + med[k] + '%</b></div>').join('')}</div>
  <div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Análise do agente analista</h3><button class="btn pri" id="an">Gerar análise</button></div><div id="ao" class="ai" style="margin-top:12px"><span class="muted">O agente recebe só os percentuais e os números dos estudantes.</span></div></div>
  <div class="card scroll" style="margin-top:16px"><h3>Por estudante</h3><table><thead><tr><th>Estudante</th>${HAB.map(h => '<th>' + h.split(' · ')[0] + '</th>').join('')}</tr></thead><tbody>${TURMA.map(a => '<tr><td>' + a.n + '</td>' + a.r.map(v => '<td class="n ' + cl(v) + '">' + v + '%</td>').join('') + '</tr>').join('')}</tbody></table>
  <p class="note">Abaixo de 50%: retomada urgente · 50% a 69%: atenção · 70% ou mais: adequado.</p></div></section>`;
 $('#an').onclick = async () => { const ao = $('#ao'); ao.innerHTML = '<span class="spin"></span>';
  const resumo = HAB.map((h, k) => h + ': média ' + med[k] + '%').join('\n') + '\n' + TURMA.map(a => a.n + ': ' + a.r.join('%, ') + '%').join('\n');
  try { await window.IA.analise(resumo, txt => ao.textContent = txt); } catch (e) { ao.textContent = 'O agente analista não está disponível agora.'; } };
}

/* ---------- professor: criar atividades ---------- */
function atividades(){
 const opc = (arr, v) => arr.map(([k, n]) => '<option value="' + k + '"' + (k == v ? ' selected' : '') + '>' + esc(n) + '</option>').join('');
 app.innerHTML = `<section class="wrap band"><h1>Criar atividades</h1><p class="muted">O agente gerador propõe as questões. Você revisa e só as aprovadas vão para o banco.</p>
  <div class="card"><form class="form" id="fg" style="max-width:none"><div class="two">
   <label class="f">Disciplina<select name="d">${opc(DISC.map(d => [d.id, d.nome]), (S.user.discs || [])[0] || 'cie')}</select></label>
   <label class="f">Ano<select name="a"></select></label></div>
   <label class="f">Tema da BNCC<select name="t"></select></label>
   <div class="two"><label class="f">Objetivas<input type="number" name="no" min="0" max="8" value="3"></label><label class="f">Dissertativas<input type="number" name="nd" min="0" max="4" value="1"></label></div>
   <button class="btn pri">Gerar questões</button></form></div>
  <div id="gr"></div><h2 style="margin-top:32px">Banco de atividades</h2><div id="bk"></div></section>`;
 const f = $('#fg').elements;
 const anos = () => { const as = [...new Set(TEMAS.filter(t => t.d === f.d.value).map(t => t.a))]; f.a.innerHTML = opc(as.map(a => [a, rotAno(a)])); temas(); };
 const temas = () => { f.t.innerHTML = opc(TEMAS.filter(t => t.d === f.d.value && t.a === +f.a.value).map(t => [t.id, t.t])); };
 f.d.onchange = anos; f.a.onchange = temas; anos();
 $('#fg').onsubmit = async e => { e.preventDefault(); const t = TM[f.t.value], gr = $('#gr'); gr.innerHTML = '<div class="card" style="margin-top:16px"><span class="spin"></span> O agente de ' + DM[t.d].nome + ' está escrevendo as questões…</div>';
  try { const qs = await window.IA.questoes(DM[t.d], t.a, t.t, Math.min(8, +f.no.value || 0), Math.min(4, +f.nd.value || 0)); const L = (Array.isArray(qs) ? qs : []).slice(0, 12);
   gr.innerHTML = '<h2 style="margin-top:24px">Para revisar</h2>' + L.map((q, i) => '<div class="q" data-i="' + i + '"><span class="tag">' + (q.tipo === 'objetiva' ? 'Objetiva' : 'Dissertativa') + '</span> <span class="small muted">' + esc(q.habilidade) + '</span><p contenteditable="true" class="enun">' + esc(q.enunciado) + '</p>' +
    (q.tipo === 'objetiva' && Array.isArray(q.alternativas) ? '<ol type="A">' + q.alternativas.map((a, k) => '<li' + (k === +q.correta ? ' class="ok"' : '') + '>' + esc(a) + '</li>').join('') + '</ol><p class="small muted">' + esc(q.explicacao) + '</p>' : '<p class="small muted">Critérios: ' + esc((q.criterios || []).join('; ')) + '</p>') +
    '<div class="row"><button class="btn pri" data-a="ok">Aprovar</button><button class="btn" data-a="no">Descartar</button></div></div>').join('');
   $$('.q', gr).forEach(el => { const q = L[+el.dataset.i]; $$('button', el).forEach(b => b.onclick = () => { if (b.dataset.a === 'ok') { q.enunciado = $('.enun', el).textContent.trim(); S.banco.push({tipo:'questao', tema: t.id, q, data: hoje()}); salva(); banco(); } el.remove(); }); }); }
  catch (e) { gr.innerHTML = '<div class="card" style="margin-top:16px">O agente gerador não está disponível agora. Tente de novo em instantes.</div>'; } };
 banco();
}
function banco(){
 const bk = $('#bk'); if (!bk) return;
 bk.innerHTML = S.banco.length ? S.banco.map((b, i) => { const t = TM[b.tema]; return '<div class="q"><div class="row" style="justify-content:space-between"><span><span class="tag">' + (b.q.tipo === 'objetiva' ? 'Objetiva' : 'Dissertativa') + '</span> <b>' + esc(t ? t.t : '') + '</b> <span class="small muted">' + (t ? DM[t.d].nome + ' · ' + rotAno(t.a) : '') + '</span></span><button class="btn" data-i="' + i + '">Remover</button></div><p style="margin:8px 0 0">' + esc(b.q.enunciado) + '</p></div>'; }).join('') +
  '<button class="btn" id="cp" style="margin-top:10px">Copiar banco como texto</button> <span class="note" id="cpm"></span>' : '<div class="empty">Nenhuma atividade ainda. Gere questões acima.</div>';
 $$('button[data-i]', bk).forEach(b => b.onclick = () => { S.banco.splice(+b.dataset.i, 1); salva(); banco(); });
 const cp = $('#cp'); if (cp) cp.onclick = async () => { const txt = S.banco.map((b, i) => (i + 1) + '. ' + (b.q.enunciado + (b.q.alternativas ? '\n' + b.q.alternativas.map((a, k) => '   ' + String.fromCharCode(65 + k) + ') ' + a).join('\n') + '\n   Gabarito: ' + String.fromCharCode(65 + (+b.q.correta || 0)) : ''))).join('\n\n');
  try { await navigator.clipboard.writeText(txt); $('#cpm').textContent = 'Copiado.'; } catch (e) { $('#cpm').textContent = 'Não foi possível copiar neste navegador.'; } };
}

/* ---------- professor: curadoria e agentes ---------- */
function curadoria(){
 app.innerHTML = `<section class="wrap band"><h1>Curadoria e agentes especialistas</h1><p class="muted">Cada disciplina tem um agente especialista. Ele escreve o roteiro completo de novos simuladores (objetivos, habilidades, modelos 3D, interações, missões e questões), que vira a base da produção.</p>
  <h2 style="margin-top:28px">Pedir roteiro de um simulador novo</h2>
  <div class="card"><form class="form" id="fr" style="max-width:none"><div class="two"><label class="f">Agente especialista<select name="d">${DISC.map(d => '<option value="' + d.id + '">' + d.nome + '</option>').join('')}</select></label>
   <label class="f">Ano<select name="a">${Array.from({length:12}, (_, i) => '<option value="' + (i + 1) + '"' + (i === 5 ? ' selected' : '') + '>' + rotAno(i + 1) + '</option>').join('')}</select></label></div>
   <label class="f">Ideia do simulador<input type="text" name="i" maxlength="160" placeholder="Ex.: vulcão em erupção com placas tectônicas" required></label><button class="btn pri">Pedir roteiro</button></form><div id="ro" class="ai" style="margin-top:14px"></div></div>
  <h2 style="margin-top:28px">Os agentes</h2><div class="grid">${DISC.map(d => '<div class="tema" style="--c:' + d.cor + ';min-height:0"><span class="d">' + d.nome + '</span><span class="small">' + esc(d.agente) + '</span></div>').join('')}</div>
  </section>`;
 $('#fr').onsubmit = async e => { e.preventDefault(); const f = e.target.elements, ro = $('#ro'); if (!f.i.value.trim()) return; ro.innerHTML = '<span class="spin"></span>';
  try { await window.IA.roteiro(DM[f.d.value], +f.a.value, f.i.value.trim(), txt => ro.textContent = txt); } catch (err) { ro.textContent = 'O agente não está disponível agora.'; } };
}

/* ---------- meus dados (direitos do titular) ---------- */
function dados(){
 const u = S.user, c = u.consent || {};
 const linhas = [['Perfil', ehProf() ? 'Professor' : 'Estudante'], ['Nome ou apelido', u.nome], u.email && ['E-mail', u.email], u.ano && ['Ano escolar', rotAno(u.ano)], u.nasc && ['Ano de nascimento', u.nasc], u.turma && ['Turma', u.turma],
  ['Termos aceitos', (c.versao || '') + ' em ' + (c.data || '')], ['Consentimento dado por', c.por === 'responsavel' ? 'Responsável (' + c.responsavel + ')' : 'Próprio titular'], u.perfil === 'aluno' && ['Compartilhar desempenho com o professor', c.compartilha ? 'Sim' : 'Não']].filter(Boolean);
 app.innerHTML = `<section class="wrap band"><h1>Meus dados</h1><p class="muted">Você pode ver, copiar e apagar tudo o que a plataforma guarda sobre você.</p>
  <div class="card scroll"><table><tbody>${linhas.map(([k, v]) => '<tr><th>' + k + '</th><td>' + esc(v) + '</td></tr>').join('')}</tbody></table></div>
  <div class="card" style="margin-top:16px"><p>Também ficam guardados: ${Object.keys(S.prog).length} registros de uso de simuladores e ${S.banco.length} itens no banco de atividades.</p>
   ${u.perfil === 'aluno' ? '<label class="check"><input type="checkbox" id="cmp"' + (c.compartilha ? ' checked' : '') + '> Compartilhar meu desempenho com meu professor</label>' : ''}
   <div class="row" style="margin-top:14px"><button class="btn" id="cp">Copiar meus dados</button><button class="btn" id="sai">Sair</button><button class="btn" id="del" style="border-color:var(--bad);color:var(--bad)">Apagar todos os meus dados</button></div><p class="note" id="dm"></p></div>
  <div class="card" style="margin-top:16px"><h3>Minhas digitais</h3><p class="small muted">Aparelhos que podem entrar na sua conta. Cadastre também o celular e o computador que você usa. Se o seu celular sincroniza senhas (Google ou iCloud), a digital já vale nos outros aparelhos da mesma conta.</p><div id="dgl"><span class="spin"></span></div>
   <div class="row" style="margin-top:10px"><button class="btn pri" id="dga">${icoDigital}Cadastrar digital deste aparelho</button></div><p class="note" id="dgm"></p></div>
  <p class="note" style="margin-top:12px">Cadastro e assinaturas ficam no servidor da Aprenviva (banco de dados no Brasil, em São Paulo). Progresso e banco de atividades ficam neste navegador.</p></section>`;
 const listaDig = async () => { try { const j = await apiC('eu'); aplicaUsuario(j.usuario);
   $('#dgl').innerHTML = '<div class="scroll"><table><tbody>' + j.digitais.map(d => '<tr><td><b>' + esc(d.aparelho || 'Aparelho') + '</b><br><span class="small muted">Cadastrada em ' + new Date(d.criado).toLocaleDateString('pt-BR') + (d.ultimo_uso ? ' · último uso ' + new Date(d.ultimo_uso).toLocaleDateString('pt-BR') : '') + '</span></td><td style="text-align:right">' + (j.digitais.length > 1 ? '<button class="btn" data-rd="' + esc(d.id) + '">Remover</button>' : '') + '</td></tr>').join('') + '</tbody></table></div>';
   $$('[data-rd]').forEach(b => b.onclick = async () => { if (!confirm('Remover esta digital? Esse aparelho não vai mais conseguir entrar.')) return; try { await apiC('remover-digital', {id: b.dataset.rd}); listaDig(); } catch (e) { $('#dgm').textContent = e.message; } });
  } catch (e) { $('#dgl').textContent = e.message; } };
 listaDig();
 $('#dga').onclick = async () => { $('#dgm').textContent = ''; try { await adicionaDigital(); $('#dgm').textContent = 'Digital cadastrada.'; listaDig(); } catch (e) { $('#dgm').textContent = e.message; } };
 const cmp = $('#cmp'); if (cmp) cmp.onchange = () => { u.consent.compartilha = cmp.checked; salva(); $('#dm').textContent = 'Preferência salva.'; };
 $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify({conta: S.user, progresso: S.prog, banco: S.banco, assinaturas: PAG.itens}, null, 2)); $('#dm').textContent = 'Dados copiados.'; } catch (e) { $('#dm').textContent = 'Não foi possível copiar neste navegador.'; } };
 $('#sai').onclick = sair;
 $('#del').onclick = () => { modal.innerHTML = '<div role="dialog" aria-modal="true"><h2>Apagar todos os dados?</h2><p>Sua conta, suas digitais, seu progresso e o banco de atividades serão apagados. Assinaturas no cartão devem ser canceladas antes, em Planos. Não dá para desfazer.</p><p class="note" id="delm" style="color:var(--bad)"></p><div class="row"><button class="btn" id="sim" style="background:var(--bad);color:#fff;border-color:var(--bad)">Apagar</button><button class="btn" id="nao">Cancelar</button></div></div>'; modal.hidden = false;
  $('#nao').onclick = () => modal.hidden = true; $('#sim').onclick = async () => { try { await confirmaDigital(); await apiC('excluir'); } catch (e) { $('#delm').textContent = e.message; return; }
   guardaToken(''); try { localStorage.removeItem(K); localStorage.removeItem(KP); } catch (e) {} S = novo(); PAG = {itens: []}; FILTRO = null; modal.hidden = true; ir('entrar'); }; };
}

/* ---------- conta (no celular, o menu do usuário vira uma tela) ---------- */
function conta(){
 if (!S.user) return ir('entrar');
 app.innerHTML = '<section class="wrap band"><div class="row" style="gap:14px;margin-bottom:18px"><span class="eu" style="border:0;padding:0"><span class="av" style="width:52px;height:52px;font-size:22px">' + esc(S.user.nome.trim()[0] || '?').toUpperCase() + '</span></span><div><h1 style="margin:0">' + esc(S.user.nome) + '</h1><span class="muted">' + (ehProf() ? 'Professor' : rotAno(S.user.ano)) + '</span></div></div>' +
  '<div class="card" style="padding:6px"><div class="menu" style="position:static;box-shadow:none;border:0;min-width:0">' + itensConta().map(([k, n, i]) => '<button data-v="' + k + '">' + ico(i) + n + '</button>').join('') + '</div></div></section>';
 $$('.menu button', app).forEach(b => b.onclick = () => b.dataset.v === 'sair' ? sair() : ir(b.dataset.v));
}

/* ---------- área administrativa ---------- */
let ADM = 'painel';
function admin(aba){
 if (aba) ADM = aba;
 if (!admLiberado()) return admEntrar();
 const ABAS = [['painel', 'Painel', 'prog'], ['divulgacao', 'Divulgação', 'planos'], ['sims', 'Simuladores', 'sims'], ['verificar', 'Verificar simuladores', 'recarga'], ['pag', 'Pagamentos', 'planos'], ['ocorr', 'Ocorrências', 'alerta'], ['precos', 'Planos e preços', 'prog'], ['usuarios', 'Usuários', 'turmas'], ['config', 'Configurações', 'adm']];
 const nO = ocorr().length;
 app.innerHTML = '<section class="wrap band"><div class="row" style="justify-content:space-between;margin-bottom:18px"><div><span class="tag ia">Administrador</span><h1 style="margin:6px 0 0">Área administrativa</h1></div><div class="row">' + (S.user ? '<button class="btn" id="avolta">Ir para a plataforma</button>' : '<button class="btn" id="avolta">Entrar na plataforma</button>') + '<button class="btn" id="asai">Sair da administração</button></div></div>' +
  '<div class="adm"><nav class="lado" aria-label="Administração">' + ABAS.map(([k, n, i]) => '<button data-a="' + k + '" aria-current="' + (ADM === k) + '">' + ico(i) + n + (k === 'ocorr' && nO ? ' <span class="tag" style="margin-left:auto">' + nO + '</span>' : '') + '</button>').join('') + '</nav><div id="acorpo"></div></div></section>';
 $$('.lado button', app).forEach(b => b.onclick = () => admin(b.dataset.a));
 $('#avolta').onclick = () => { history.replaceState(null, '', location.pathname); ir(TOKEN && S.user ? 'explorar' : 'entrar'); };
 $('#asai').onclick = () => { try { sessionStorage.removeItem(KS); } catch (e) {} ADMDADOS = null; history.replaceState(null, '', location.pathname); ir(S.user ? 'explorar' : 'entrar'); };
 ({pag: admPag, painel: admPainel, sims: admSims, verificar: admVerificar, divulgacao: el => typeof admDivulg === 'function' ? admDivulg(el, {esc, $, $$, reais, SIMS, visivel, CFG, SITE}) : el.innerHTML = '<div class="card"><h3>Divulgação</h3><p class="muted small">Esta página ainda não carregou. Atualize a página com Ctrl+F5 (no celular, feche e abra o navegador).</p></div>', ocorr: admOcorr, precos: admPrecos, usuarios: admUsuarios, config: admConfig})[ADM]($('#acorpo'));
}
const KS = 'imersa.adm.ok';
const admLiberado = () => { try { return !!(TOKEN && S.user && S.user.admin && sessionStorage.getItem(KS) === S.user.id); } catch (e) { return false; } };
let ADMDADOS = null;
async function admDados(forca){
 if (ADMDADOS && !forca) return ADMDADOS;
 ADMDADOS = await chamar('admin', null, 'GET'); return ADMDADOS;
}
function admEntrar(){
 const caixa = (tit, txt, corpo) => { app.innerHTML = '<section class="wrap band"><div class="card" style="max-width:480px;margin:0 auto"><span class="tag ia">Administrador</span><h1 style="margin:8px 0 6px;font-size:28px">' + tit + '</h1><p class="muted small">' + txt + '</p>' + corpo + '<p class="note" id="ae" role="alert" style="color:var(--bad)"></p></div></section>'; };
 const err = t => $('#ae').textContent = t;
 const volta = '<button class="btn" type="button" id="ax">Voltar</button>';
 const ligaVolta = () => { $('#ax').onclick = () => { history.replaceState(null, '', location.pathname); ir(TOKEN && S.user ? 'explorar' : 'entrar'); }; };
 if (!API_OK) { caixa('Área administrativa', 'A administração funciona no site oficial.', '<div class="row"><a class="btn pri" href="' + SITE + '/#admin">Abrir imersa.vercel.app</a>' + volta + '</div>'); return ligaVolta(); }
 if (!TOKEN || !S.user) {
  caixa('Entrar na administração', 'Entre com a digital da sua conta de administrador.', '<div id="ts-a"></div><div class="row"><button class="btn pri" id="aen">' + icoDigital + 'Entrar com a digital</button>' + volta + '</div>');
  ligaVolta(); $('#aen').onclick = async () => { try { await entrarComDigital('#ts-a'); topo(); admEntrar(); } catch (e) { err(e.message); } }; return;
 }
 if (!S.user.admin) {
  caixa('Tornar esta conta administradora', 'Digite a chave de administrador (ADMIN_KEY) uma única vez. Depois, você entra só com a sua digital.',
   '<form class="row" id="fa"><input type="password" name="k" autocomplete="off" placeholder="Chave de administrador" style="flex:1;min-width:200px;min-height:46px;border:1px solid var(--ln);background:var(--sf);border-radius:12px;padding:10px 12px;font-size:16px"><button class="btn pri">Confirmar</button>' + volta + '</form>');
  ligaVolta(); $('#fa').onsubmit = async e => { e.preventDefault(); try { const j = await apiC('virar-admin', {chave: e.target.elements.k.value.trim()}); aplicaUsuario(j.usuario); topo(); admEntrar(); } catch (er) { err(er.message); } }; return;
 }
 caixa('Confirme que é você', 'Por segurança, a área administrativa pede a sua digital a cada vez que é aberta.', '<div class="row"><button class="btn pri" id="acf">' + icoDigital + 'Confirmar com a digital</button>' + volta + '</div>');
 ligaVolta(); $('#acf').onclick = async () => { try { await confirmaDigital(); try { sessionStorage.setItem(KS, S.user.id); } catch (e) {} admin(); } catch (e) { err(e.message); } };
 $('#acf').focus();
}
function cobertura(){
 return DISC.map(d => { const ts = TEMAS.filter(t => t.d === d.id), c = ts.filter(t => t.sims.some(id => visivel(SM[id]))).length; return {d, total: ts.length, c, sims: SIMS.filter(m => m.disc.includes(d.id))}; });
}
function admPainel(el){
 const pub = SIMS.filter(visivel).length, cob = cobertura(), tc = TEMAS.filter(t => t.sims.some(id => visivel(SM[id]))).length;
 const O = ocorr(), sete = O.filter(o => Date.now() - new Date(o.quando) < 7 * 864e5);
 el.innerHTML = '<div class="kpis">' +
  [[pub + '<span style="font-size:18px;color:var(--mu)"> / ' + SIMS.length + '</span>', 'simuladores publicados'], [tc + '<span style="font-size:18px;color:var(--mu)"> / ' + TEMAS.length + '</span>', 'temas da BNCC com simulador'], [DISC.length, 'disciplinas com agente'], [sete.length, 'ocorrências nos últimos 7 dias'], [reais(CFG.precos.completo), 'plano completo, por mês']]
   .map(([v, t]) => '<div class="kpi"><b>' + v + '</b><span>' + t + '</span></div>').join('') + '</div>' +
  '<div class="card" style="margin-top:16px"><h3>Cobertura da BNCC por disciplina</h3>' + cob.map(x => { const p = x.total ? Math.round(100 * x.c / x.total) : 0; return '<div class="bar"><span>' + x.d.nome + ' <span class="small muted">(' + x.sims.length + ' sim.)</span></span><span class="tr"><i style="width:' + p + '%;background:' + x.d.cor + '"></i></span><b class="n">' + p + '%</b></div>'; }).join('') +
  '<p class="note">Percentual de temas da BNCC daquela disciplina que já têm ao menos um simulador publicado.</p></div>' +
  '<div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Últimas ocorrências</h3><button class="btn" id="vo">Ver todas</button></div>' + (O.length ? tabOcorr(O.slice(0, 5)) : '<p class="muted">Nenhuma ocorrência registrada neste aparelho.</p>') + '</div>';
 $('#vo').onclick = () => admin('ocorr');
}
function admSims(el){
 el.innerHTML = '<div class="card scroll"><h3>Simuladores</h3><p class="muted small">Desligue para ocultar um simulador do catálogo (por exemplo, enquanto corrige um problema).</p><table><thead><tr><th></th><th>Simulador</th><th class="esconde-m">Anos</th><th class="esconde-m">Temas</th><th>Publicado</th><th></th></tr></thead><tbody>' +
  SIMS.map(m => '<tr><td><img class="mini" src="capas/' + m.id + '.jpg" alt=""></td><td><b>' + esc(m.nome) + '</b><br><span class="small muted">' + m.disc.map(d => DM[d].nome).join(' · ') + '</span></td><td class="small esconde-m">' + rotAno(m.anos[0]) + ' ao ' + rotAno(m.anos[m.anos.length - 1]) + '</td><td class="n esconde-m">' + m.temas.length + '</td>' +
   '<td><input type="checkbox" class="sw" data-id="' + m.id + '" aria-label="Publicar ' + esc(m.nome) + '"' + (visivel(m) ? ' checked' : '') + '></td><td><div class="row"><button class="btn" data-ab="' + m.id + '">Abrir</button><button class="btn" data-te="' + m.id + '">Testar</button></div></td></tr>').join('') + '</tbody></table></div>';
 $$('.sw', el).forEach(c => c.onchange = () => { CFG.ocultos = CFG.ocultos.filter(x => x !== c.dataset.id); if (!c.checked) CFG.ocultos.push(c.dataset.id); salvaCfg(); });
 $$('[data-ab]', el).forEach(b => b.onclick = () => { history.replaceState(null, '', location.pathname); if (!S.user) return ir('entrar'); ir('player', b.dataset.ab); });
 $$('[data-te]', el).forEach(b => b.onclick = () => { ADM = 'verificar'; admin(); admVerificar($('#acorpo'), [b.dataset.te]); });
}
let VERIF = {};
function admVerificar(el, auto){
 el.innerHTML = '<div class="card"><h3>Verificar simuladores neste aparelho</h3><p class="muted small">Abre cada simulador aqui mesmo, espera carregar e confere se o 3D apareceu e se houve erro. Faça no celular e no computador: o resultado vale para o aparelho e o navegador em uso (' + esc(aparelho()) + ').</p>' +
  '<div class="row"><button class="btn pri" id="vt">Testar todos</button><span class="small muted" id="vs"></span></div>' +
  '<div style="margin-top:14px;display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:14px;align-items:start" id="vgr"><div class="scroll"><table><thead><tr><th>Simulador</th><th>Resultado</th><th>Tempo</th><th>Detalhe</th></tr></thead><tbody id="vtb"></tbody></table></div>' +
  '<div style="border-radius:12px;overflow:hidden;border:1px solid var(--ln);height:380px;background:#0f1626"><iframe id="vfr" title="Teste" style="width:100%;height:100%;border:0"></iframe></div></div></div>';
 if (matchMedia('(max-width:800px)').matches) { $('#vgr').style.gridTemplateColumns = '1fr'; }
 const pinta = () => { if (!$('#vtb')) return; $('#vtb').innerHTML = SIMS.map(m => { const r = VERIF[m.id]; return '<tr><td><b>' + esc(m.nome) + '</b></td><td>' + (r ? '<span class="st ' + r.c + '">' + r.st + '</span>' : '<span class="muted small">—</span>') + '</td><td class="n">' + (r && r.t ? (r.t / 1000).toFixed(1) + ' s' : '') + '</td><td class="small muted">' + esc(r ? r.det || '' : '') + '</td></tr>'; }).join(''); };
 pinta();
 const testa = m => new Promise(res => {
  const fr = $('#vfr'); if (!fr) return res();
  const erros = [], t0 = performance.now(); let fim = false;
  VERIF[m.id] = {st: 'Testando…', c: 'av'}; pinta();
  const conclui = r => { if (fim) return; fim = true; VERIF[m.id] = r; if (!r.auto) registra({sim: m.id, tipo: 'verificação: ' + r.st, msg: r.det || '', auto: true}); pinta(); res(); };
  const to = setTimeout(() => conclui({st: 'Não abriu', c: 'no', det: 'Passou de 40 s sem terminar de carregar', t: 40000}), 40000);
  const liga = w => { try { w.addEventListener('error', e => { const msg = e.message || (e.target && e.target.src ? 'Falha ao carregar ' + e.target.src.split('/').pop() : ''); if (msg && !/sw\.js|ResizeObserver|fonts\.g/i.test(msg)) erros.push(msg); }, true); w.addEventListener('unhandledrejection', e => erros.push(String(e.reason && (e.reason.message || e.reason)))); } catch (e) {} };
  fr.onload = () => { const tl = performance.now() - t0; liga(fr.contentWindow);
   setTimeout(() => { clearTimeout(to); let cv = null, gl = null;
    try { cv = fr.contentDocument.querySelector('canvas'); if (cv) gl = cv.getContext('webgl2') || cv.getContext('webgl'); } catch (e) {}
    if (erros.length) conclui({st: 'Com erro', c: 'no', det: erros[0], t: tl});
    else if (gl && gl.isContextLost()) conclui({st: '3D interrompido', c: 'no', det: 'Contexto WebGL perdido', t: tl});
    else if (!cv) conclui({st: 'Abriu (sem 3D na tela inicial)', c: 'av', det: 'A tela inicial não tem cena 3D', t: tl, auto: true});
    else conclui({st: 'Funcionando', c: 'ok', det: '', t: tl, auto: true}); }, 5000); };
  fr.src = 'sims/' + m.id + '/index.html?t=' + Date.now(); liga(fr.contentWindow);
 });
 const roda = async ids => { $('#vt').disabled = true; for (const [i, id] of ids.entries()) { if (!$('#vfr')) return; $('#vs').textContent = 'Testando ' + (i + 1) + ' de ' + ids.length + '…'; await testa(SM[id]); }
  if (!$('#vfr')) return; $('#vt').disabled = false; $('#vfr').src = 'about:blank';
  const r = ids.map(id => VERIF[id]), bad = r.filter(x => x.c === 'no').length; $('#vs').textContent = bad ? bad + ' com problema. Os detalhes foram para Ocorrências.' : 'Todos abriram sem erro neste aparelho.'; };
 $('#vt').onclick = () => roda(SIMS.map(m => m.id));
 if (auto) roda(auto);
}
function tabOcorr(O){
 return '<div class="scroll"><table><thead><tr><th>Quando</th><th>Simulador</th><th>Tipo</th><th>Aparelho</th><th>Detalhe</th></tr></thead><tbody>' + O.map(o => '<tr><td class="small">' + new Date(o.quando).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'}) + '</td><td>' + esc(SM[o.sim] ? SM[o.sim].nome : o.sim) + '</td><td><span class="tag' + (o.auto ? '' : ' hand') + '">' + esc(o.tipo) + '</span></td><td class="small">' + esc(o.aparelho) + '</td><td class="small muted" style="max-width:340px;word-break:break-word">' + esc(o.msg) + '</td></tr>').join('') + '</tbody></table></div>';
}
function admOcorr(el){
 const O = ocorr();
 el.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Ocorrências</h3><div class="row"><button class="btn" id="oc">Copiar como texto</button><button class="btn" id="ol">Limpar</button></div></div>' +
  '<p class="muted small">Falhas detectadas automaticamente ao abrir simuladores (laranja: avisos enviados por quem usa). Nesta versão, ficam no aparelho em que aconteceram.</p>' + (O.length ? tabOcorr(O) : '<div class="empty">Nenhuma ocorrência registrada neste aparelho.</div>') + '<p class="note" id="om"></p></div>';
 $('#oc').onclick = async () => { const t = O.map(o => [o.quando, o.sim, o.tipo, o.aparelho, o.msg].join(' | ')).join('\n'); try { await navigator.clipboard.writeText(t); $('#om').textContent = 'Copiado. Você pode colar e me enviar para eu corrigir.'; } catch (e) { $('#om').textContent = 'Não foi possível copiar.'; } };
 $('#ol').onclick = () => { try { localStorage.removeItem(KO); } catch (e) {} admin('ocorr'); };
}
function admPag(el){
 const carrega = async () => {
  if (!API_OK) { el.innerHTML = '<div class="card"><h3>Pagamentos</h3><p>Abra a área administrativa em <a href="' + SITE + '/#admin">imersa.vercel.app</a> para ver os pagamentos.</p></div>'; return; }
  el.innerHTML = '<div class="card"><span class="spin"></span> Consultando o Mercado Pago…</div>';
  try {
   const j = await admDados(true);
   const A = j.assinaturas || [], P = j.pagamentos || [];
   const ativas = A.filter(a => a.status === 'authorized'), mrr = ativas.reduce((s, a) => s + (+a.valor || 0), 0);
   const mes = new Date().toISOString().slice(0, 7), doMes = P.filter(p => p.status === 'approved' && String(p.data).slice(0, 7) === mes);
   const st = s => { const x = ST[s] || [s, 'av']; return '<span class="st ' + x[1] + '">' + x[0] + '</span>'; };
   el.innerHTML = '<div class="kpis">' + [[ativas.length, 'assinaturas mensais ativas'], [reais(mrr), 'receita recorrente por mês'], [doMes.length, 'pagamentos aprovados neste mês'], [reais(doMes.reduce((s, p) => s + (+p.liquido || +p.valor || 0), 0)), 'recebido neste mês (líquido)']]
     .map(([v, t]) => '<div class="kpi"><b>' + v + '</b><span>' + t + '</span></div>').join('') + '</div>' +
    '<div class="card scroll" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Assinaturas no cartão</h3><button class="btn" id="kr">' + ico('recarga') + ' Atualizar</button></div>' +
    (A.length ? '<table><thead><tr><th>Assinante</th><th>Plano</th><th>Valor</th><th>Situação</th><th class="esconde-m">Desde</th><th class="esconde-m">Próxima cobrança</th></tr></thead><tbody>' + A.map(a => '<tr><td class="small">' + esc(a.conta || '') + (a.conta ? '<br>' : '') + '<span class="muted">' + esc(a.email) + '</span></td><td>' + esc(a.tipo ? nomePlano(a) : a.plano) + '</td><td class="n">' + reais(a.valor || 0) + '</td><td>' + st(a.status) + '</td><td class="small esconde-m">' + dataBR(a.criada) + '</td><td class="small esconde-m">' + dataBR(a.proxima) + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">Nenhuma assinatura ainda.</p>') + '</div>' +
    '<div class="card scroll" style="margin-top:16px"><h3>Pagamentos</h3>' +
    (P.length ? '<table><thead><tr><th>Data</th><th>Pagador</th><th>Plano</th><th>Forma</th><th>Valor</th><th>Situação</th></tr></thead><tbody>' + P.map(p => '<tr><td class="small">' + dataBR(p.data) + '</td><td class="small">' + esc(p.email) + '</td><td>' + esc(p.tipo ? nomePlano(p) : p.plano) + '</td><td class="small">' + ({credit_card: 'Cartão', debit_card: 'Débito', bank_transfer: 'Pix', ticket: 'Boleto', account_money: 'Saldo MP'}[p.metodo] || esc(p.metodo || '')) + '</td><td class="n">' + reais(p.valor || 0) + '</td><td>' + st(p.status) + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">Nenhum pagamento ainda.</p>') +
    '<p class="note">Dados lidos agora do Mercado Pago (' + new Date(j.consultado).toLocaleString('pt-BR') + '). Estornos e saques ficam no painel do Mercado Pago.</p></div>';
   $('#kr').onclick = carrega;
  } catch (e) { el.innerHTML = '<div class="card"><p>' + esc(e.message) + '</p><button class="btn" id="kr">Tentar de novo</button></div>'; $('#kr').onclick = carrega; }
 };
 carrega();
}
function admPrecos(el){
 el.innerHTML = '<div class="card"><h3>Planos e preços</h3><p class="muted small">Valores mensais exibidos na página de planos e na assinatura.</p><form class="form" id="fp">' +
  Object.keys(NPLANO).map(k => '<label class="f">' + NPLANO[k] + ' (R$ por mês)<input type="number" name="' + k + '" min="0" step="0.01" value="' + (+CFG.precos[k]).toFixed(2) + '" inputmode="decimal"></label>').join('') +
  '<div class="row"><button class="btn pri">Salvar preços</button><span class="note" id="pm"></span></div></form><p class="note" style="margin-top:12px">Importante: o valor cobrado no Mercado Pago vem do arquivo publicado <code>dados/config.json</code>. Depois de mudar aqui, use Configurações → Baixar configurações e publique o arquivo para o novo preço valer na cobrança.</p></div>';
 $('#fp').onsubmit = e => { e.preventDefault(); const f = e.target.elements; Object.keys(NPLANO).forEach(k => { const v = parseFloat(String(f[k].value).replace(',', '.')); if (v >= 0) CFG.precos[k] = Math.round(v * 100) / 100; }); salvaCfg(); $('#pm').textContent = 'Preços salvos.'; };
}
function admUsuarios(el){
 el.innerHTML = '<div class="card"><span class="spin"></span> Carregando contas…</div>';
 admDados().then(j => {
  const U = j.usuarios || [], q = {prof: U.filter(u => u.perfil === 'prof').length, aluno: U.filter(u => u.perfil === 'aluno').length};
  const semana = U.filter(u => u.ultimo_acesso && Date.now() - new Date(u.ultimo_acesso) < 7 * 864e5).length;
  el.innerHTML = '<div class="kpis">' + [[U.length, 'contas criadas'], [q.prof, 'professores'], [q.aluno, 'estudantes'], [semana, 'entraram nos últimos 7 dias']].map(([v, t]) => '<div class="kpi"><b>' + v + '</b><span>' + t + '</span></div>').join('') + '</div>' +
   '<div class="card scroll" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Contas</h3><input type="search" id="ub" placeholder="Buscar por nome" style="min-height:40px;border:1px solid var(--ln);background:var(--sf);border-radius:10px;padding:6px 10px"></div>' +
   '<table><thead><tr><th>Nome</th><th>Perfil</th><th class="esconde-m">Criada</th><th class="esconde-m">Último acesso</th><th class="n">Digitais</th><th class="n">Compras</th></tr></thead><tbody id="utb"></tbody></table>' +
   '<p class="note">Por privacidade (LGPD e ECA Digital), esta lista não mostra e-mails nem dados de estudantes além do necessário. Pagamentos estão na aba Pagamentos.</p></div>';
  const pinta = f => { $('#utb').innerHTML = U.filter(u => !f || u.nome.toLowerCase().includes(f)).map(u => '<tr><td><b>' + esc(u.nome) + '</b>' + (u.admin ? ' <span class="tag ia">admin</span>' : '') + '</td><td class="small">' + (u.perfil === 'prof' ? 'Professor' : 'Estudante, ' + rotAno(u.ano)) + (u.consentimento === 'responsavel' ? '<br><span class="muted">autorizado pelo responsável</span>' : '') + '</td><td class="small esconde-m">' + dataBR(u.criado) + '</td><td class="small esconde-m">' + dataBR(u.ultimo_acesso) + '</td><td class="n">' + u.digitais + '</td><td class="n">' + u.compras + '</td></tr>').join('') || '<tr><td colspan="6" class="muted">Nenhuma conta.</td></tr>'; };
  pinta(''); $('#ub').oninput = e => pinta(e.target.value.trim().toLowerCase());
 }).catch(e => { el.innerHTML = '<div class="card"><p>' + esc(e.message) + '</p></div>'; });
}
function admConfig(el){
 el.innerHTML = '<div class="card"><h3>Aviso no topo</h3><p class="muted small">Uma mensagem curta mostrada em todas as telas (por exemplo, manutenção programada). Deixe vazio para não mostrar.</p><form class="row" id="fv"><input type="text" name="v" maxlength="140" value="' + esc(CFG.aviso) + '" style="flex:1;min-width:220px;min-height:46px;border:1px solid var(--ln);background:var(--sf);border-radius:12px;padding:10px 12px"><button class="btn pri">Salvar aviso</button></form></div>' +
  '<div class="card" style="margin-top:16px"><h3>Publicar estas configurações para todos</h3><p class="muted small">Simuladores ocultos, preços e aviso ficam salvos neste aparelho. Para valerem para todos, baixe o arquivo e envie para publicação: ele entra no site como <code>dados/config.json</code>.</p><div class="row"><button class="btn pri" id="cx">Baixar configurações</button><label class="btn" style="cursor:pointer">Carregar arquivo<input type="file" id="ci" accept="application/json" hidden></label><button class="btn" id="cr">Restaurar padrão</button></div></div>' +
  '<p class="note" id="cm" style="margin-top:12px"></p>';
 const msg = t => $('#cm').textContent = t;
 $('#fv').onsubmit = e => { e.preventDefault(); CFG.aviso = e.target.elements.v.value.trim(); salvaCfg(); topo(); msg('Aviso salvo.'); };
 $('#cx').onclick = () => { const {pin, atualizado, ...pub} = CFG; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(pub, null, 2)], {type: 'application/json'})); a.download = 'config.json'; a.click(); msg('Arquivo baixado.'); };
 $('#ci').onchange = async e => { try { const c = JSON.parse(await e.target.files[0].text()); CFG.ocultos = Array.isArray(c.ocultos) ? c.ocultos : []; CFG.precos = Object.assign({}, CFG0.precos, c.precos); CFG.aviso = String(c.aviso || ''); salvaCfg(); topo(); msg('Configurações carregadas.'); } catch (er) { msg('Arquivo inválido.'); } };
 $('#cr').onclick = () => { CFG = JSON.parse(JSON.stringify(CFG0)); salvaCfg(); topo(); msg('Padrão restaurado.'); };
}
/* configurações publicadas para todos (dados/config.json), usadas quando o aparelho não tem configuração própria do administrador */
(async () => { try { if (localStorage.getItem(KA)) return; const r = await fetch('dados/config.json', {cache: 'no-store'}); if (!r.ok) return; const c = await r.json();
 CFG.ocultos = Array.isArray(c.ocultos) ? c.ocultos : []; CFG.precos = Object.assign({}, CFG0.precos, c.precos); CFG.aviso = String(c.aviso || ''); topo(); $$('[data-preco]').forEach(e => e.textContent = reais(CFG.precos[e.dataset.preco])); if (VIEW === 'explorar' || VIEW === 'planos') (TELAS[VIEW])(); } catch (e) {} })();

const TELAS = {entrar, explorar, planos, player, progresso, turmas, atividades, curadoria, dados, conta, admin};
try { history.scrollRestoration = 'manual'; } catch (e) {}
const inicia = () => {
 if (!TOKEN && S.user) { S.user = null; }
 if (TOKEN) apiC('eu').then(j => { aplicaUsuario(j.usuario); topo(); }).catch(e => { if (e.status === 401) { S.user = null; salva(); ir('entrar'); avisoPag('Sua sessão expirou. Entre de novo com a sua digital.', false); } });
 const voltandoDoPagamento = /[?&]pagamento=/.test(location.search); retornoPagamento();
 if (TOKEN && !voltandoDoPagamento) sincroniza().then(ok => { if (ok && VIEW === 'explorar') explorar(); }).catch(() => {}); if (location.hash === '#admin') return ir('admin'); ir(TOKEN && S.user ? 'explorar' : 'entrar'); };
window.addEventListener('hashchange', () => { if (location.hash === '#admin') ir('admin'); });
$('#lkadm').onclick = e => { e.preventDefault(); history.replaceState(null, '', '#admin'); ir('admin'); };
inicia();
}
