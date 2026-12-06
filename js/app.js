{
/* ---------- estado (só neste navegador, no protótipo) ---------- */
const K = 'imersa.v1';
const novo = () => ({user:null, ass:{temas:[], discs:[], completo:false, prof:false}, prog:{}, banco:[], cenas:{}});
let S = novo();
try { const s = JSON.parse(localStorage.getItem(K) || 'null'); if (s && s.user) S = Object.assign(novo(), s); } catch (e) {}
const salva = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };

const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const app = $('#app'), modal = $('#modal');
const DISC = window.DISC, DM = Object.fromEntries(DISC.map(d => [d.id, d]));
const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const rotAno = a => a <= 9 ? a + 'º ano' : a <= 12 ? (a - 9) + 'ª série EM' : 'Superior';

/* ---------- catálogo ---------- */
const SIMS = window.SIMULADORES, SM = Object.fromEntries(SIMS.map(s => [s.id, s]));
const TEMAS = [];
for (const d in window.BNCC) for (const a in window.BNCC[d]) window.BNCC[d][a].forEach((t, i) => TEMAS.push({id: d + '-' + a + '-' + i, d, a: +a, t,
 sims: SIMS.filter(s => s.temas.some(([dd, aa, tt]) => dd === d && aa === +a && tt === t)).map(s => s.id)}));
const TM = Object.fromEntries(TEMAS.map(t => [t.id, t]));
const SEG = [{id:'ini', nome:'Anos iniciais', anos:[1,2,3,4,5]}, {id:'fin', nome:'Anos finais', anos:[6,7,8,9]}, {id:'em', nome:'Ensino Médio', anos:[10,11,12]}];
const segDe = a => SEG.find(s => s.anos.includes(a)) || SEG[2];
const temSim = sim => S.ass.completo || S.ass.prof || S.ass.temas.includes(sim.id) || sim.disc.some(d => S.ass.discs.includes(d));
const ehProf = () => S.user && S.user.perfil === 'prof';
const idade = () => S.user && S.user.nasc ? new Date().getFullYear() - S.user.nasc : 99;
const guiado = () => !ehProf() && (idade() < 12 || (S.user.ano || 9) <= 5);
const anoIA = () => ehProf() ? 'prof' : S.user.ano;

let VIVO = null; const fechaViewer = () => { document.body.classList.remove('jogando'); };

/* ---------- topo e navegação ---------- */
let VIEW = 'entrar';
const NAV = {
 aluno:[['explorar','Simuladores'],['progresso','Meu progresso'],['planos','Planos'],['dados','Meus dados']],
 prof:[['explorar','Simuladores'],['turmas','Turmas e relatórios'],['atividades','Criar atividades'],['curadoria','Curadoria e agentes'],['planos','Planos'],['dados','Meus dados']]};
function topo(){
 const nav = $('#nav'), who = $('#who');
 if (!S.user) { nav.innerHTML = ''; who.innerHTML = ''; return; }
 nav.innerHTML = NAV[S.user.perfil].map(([k, n]) => '<button data-v="' + k + '" aria-current="' + (VIEW === k) + '">' + n + '</button>').join('');
 who.innerHTML = '<span class="pill">' + esc(S.user.nome) + ' · ' + (ehProf() ? 'Professor' : rotAno(S.user.ano)) + '</span>';
 $$('button', nav).forEach(b => b.onclick = () => ir(b.dataset.v));
}
function ir(v, arg){ fechaViewer(); VIEW = v; topo(); window.scrollTo(0, 0); (TELAS[v] || TELAS.explorar)(arg); }
$('#home').onclick = () => ir(S.user ? 'explorar' : 'entrar');

/* ---------- entrada e cadastro com LGPD ---------- */
function entrar(){
 const nT = TEMAS.length, nS = SIMS.length, nC = TEMAS.filter(t => t.sims.length).length;
 app.innerHTML = `<section class="wrap band"><div class="hero">
  <div><h1>Aprender explorando em 3D</h1>
   <p style="font-size:18px">Simuladores 3D completos, com modelos reais e conteúdo aprofundado, organizados pela BNCC. Cada pessoa entra no ambiente feito para ela: professor ou estudante, do Ensino Fundamental ao Médio.</p>
   <div class="nums"><div><b>${nS}</b><span>simuladores completos</span></div><div><b>${nC}</b><span>temas da BNCC cobertos</span></div><div><b>${DISC.length}</b><span>agentes especialistas</span></div></div>
   <div class="row"><a class="btn pri" href="#cadastro">Criar meu acesso</a><span id="cont"></span></div></div>
  <div class="vitrine">${SIMS.slice(0, 5).map((m, i) => '<figure class="v' + i + '"><img src="capas/' + m.id + '.jpg" alt="Tela do ' + esc(m.nome) + '"><figcaption>' + esc(m.nome) + '</figcaption></figure>').join('')}</div></div></section>
 <section class="wrap band" style="padding-top:0"><div class="grid feat">
  <div class="card"><h3>Modelos reais, conteúdo de verdade</h3><p class="muted small">Modelos anatômicos, texturas reais de planetas, circuitos com medidores, microrganismos em 3D. Cada estrutura com imagem e explicação.</p></div>
  <div class="card"><h3>Um especialista por disciplina</h3><p class="muted small">Agentes de IA fazem a curadoria de cada área e conversam com o estudante na linguagem da idade, sem pedir dados pessoais.</p></div>
  <div class="card"><h3>Alinhado à BNCC</h3><p class="muted small">Cada simulador está ligado aos temas e habilidades da Base Nacional Comum Curricular.</p></div>
  <div class="card"><h3>Feito para o professor</h3><p class="muted small">Turmas, relatórios por habilidade, gerador de atividades e roteiros de novos simuladores.</p></div></div></section>
 <section class="wrap band" id="cadastro"><div class="card"><h2>Criar acesso</h2><p class="muted">O perfil que você escolher define o ambiente que abre a cada entrada.</p>
  <form class="form" id="fc" novalidate>
   <div class="perfil" role="group" aria-label="Perfil">
    <button type="button" data-p="aluno" aria-pressed="false"><b>Estudante</b><span class="small muted">Simuladores, questões e tutor</span></button>
    <button type="button" data-p="prof" aria-pressed="false"><b>Professor</b><span class="small muted">Turmas, quizzes 3D e relatórios</span></button>
    <button type="button" disabled aria-pressed="false"><b>Escola</b><span class="small muted">Em breve: licenças em volume</span></button></div>
   <div id="campos"></div>
  </form></div></section>`;
 let ant = null; try { ant = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
 if (ant && ant.user) { $('#cont').innerHTML = '<button class="btn">Continuar como ' + esc(ant.user.nome) + '</button>'; $('#cont button').onclick = () => { S = Object.assign(novo(), ant); S.user.sessao = true; salva(); FILTRO = null; ir('explorar'); }; }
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
   <button class="btn pri" type="submit">Criar acesso e entrar</button>`;
  $$('#dsel .chip').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
  const nasc = fc.elements.nasc; if (nasc) nasc.oninput = () => { const i = new Date().getFullYear() - +nasc.value; $('#resp').hidden = !(nasc.value.length === 4 && i < 18); };
 }
 fc.onsubmit = e => { e.preventDefault(); const f = fc.elements, err = m => { $('#erro').textContent = m; };
  if (!perfil) return err('Escolha um perfil.');
  const nome = f.nome.value.trim(); if (!nome) return err('Preencha como quer ser chamado.');
  if (!f.termos.checked) return err('Para continuar, é preciso aceitar os termos e a política de privacidade.');
  const u = {perfil, nome, criado: hoje(), consent:{versao:'termos-v1', data: hoje(), por:'proprio'}};
  if (perfil === 'prof') { if (!/^\S+@\S+\.\S+$/.test(f.email.value)) return err('Informe um e-mail válido.'); u.email = f.email.value.trim(); u.discs = $$('#dsel .chip[aria-pressed=true]').map(b => b.dataset.d); }
  else { const n = +f.nasc.value, a = new Date().getFullYear() - n; if (!(n > 1950 && a >= 4)) return err('Informe o ano de nascimento com 4 dígitos.');
   u.ano = +f.ano.value; u.nasc = n; u.turma = f.turma.value.trim().toUpperCase(); u.consent.compartilha = f.comp.checked;
   if (a < 18) { if (!/^\S+@\S+\.\S+$/.test(f.remail.value) || !f.raut.checked) return err('Para menores de 18 anos, informe o e-mail do responsável e a autorização dele.'); u.consent.por = 'responsavel'; u.consent.responsavel = f.remail.value.trim(); } }
  S = novo(); S.user = u; salva(); ir('explorar'); };
}

/* ---------- catálogo ---------- */
let FILTRO = null;
const cartaoSim = m => '<button class="simc" data-sim="' + m.id + '" style="--c:' + m.cor + '"><img src="capas/' + m.id + '.jpg" alt="" loading="lazy"><span class="corpo"><span class="d">' + m.disc.map(d => DM[d].nome).join(' · ') + ' · ' + rotAno(m.anos[0]) + ' ao ' + rotAno(m.anos[m.anos.length - 1]) + '</span><b>' + esc(m.nome) + '</b><span class="small muted">' + esc(m.resumo) + '</span><span class="rod">' + (temSim(m) ? '<span class="tag ext">Assinado</span>' : '<span class="lock">Assinar</span>') + '</span></span></button>';
function explorar(){
 if (!FILTRO) { const a = ehProf() ? 8 : S.user.ano; FILTRO = {seg: segDe(a).id, ano: a, d: 'todas', busca: ''}; }
 const seg = SEG.find(s => s.id === FILTRO.seg), meus = SIMS.filter(m => m.anos.some(a => seg.anos.includes(a)));
 app.innerHTML = `<section class="wrap band"><h1>Simuladores</h1>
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
 $$('#gsims .simc').forEach(b => b.onclick = () => abrirSim(SM[b.dataset.sim]));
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
   (t.sims.length ? t.sims.map(id => '<button class="tag ext abre" data-sim="' + id + '">' + esc(SM[id].nome) + '</button>').join(' ') : '<span class="tag">Em produção</span>') + '</span></div>'; }).join('')
  : '<div class="empty">Nenhum tema encontrado.</div>';
 $$('#lista .abre').forEach(b => b.onclick = () => abrirSim(SM[b.dataset.sim]));
}
function abrirSim(m){ if (temSim(m)) ir('player', m.id); else assinar(m); }

/* ---------- assinatura (demonstração) ---------- */
const PRECOS = {tema:['Só este simulador','R$ 14,90/mês'], disc:['Toda a disciplina','R$ 24,90/mês'], completo:['Todas as disciplinas','R$ 39,90/mês'], prof:['Plano Professor','R$ 49,90/mês']};
function assinar(m){
 const d0 = m.disc[0];
 const ops = ehProf() ? [['prof', 'Todos os simuladores, gerador de atividades, roteiros e relatórios de até 5 turmas']]
  : [['tema', esc(m.nome)], ['disc', 'Todos os simuladores de ' + DM[d0].nome], ['completo', 'Todos os simuladores da plataforma']];
 modal.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">Assinar ' + esc(m.nome) + '</h2><p class="muted">' + esc(m.resumo) + '</p><ul class="small">' + m.destaques.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
  ops.map(([k, d], i) => '<label class="opcao"><input type="radio" name="pl" value="' + k + '"' + (i ? '' : ' checked') + '><span><b>' + PRECOS[k][0] + ' · ' + PRECOS[k][1] + '</b><br><span class="small muted">' + d + '</span></span></label>').join('') +
  '<p class="note">Demonstração: nenhuma cobrança é feita. Na versão comercial, o pagamento será por Pix, cartão ou boleto.</p><div class="row"><button class="btn pri" id="ok">Assinar (demonstração)</button><button class="btn" id="cx">Cancelar</button></div></div>';
 modal.hidden = false; $('#ok').focus();
 $('#cx').onclick = () => modal.hidden = true;
 $('#ok').onclick = () => { const k = $('input[name=pl]:checked', modal).value;
  if (k === 'tema') S.ass.temas.push(m.id); if (k === 'disc') S.ass.discs.push(d0); if (k === 'completo') S.ass.completo = true; if (k === 'prof') S.ass.prof = true;
  S.ass.desde = S.ass.desde || hoje(); salva(); modal.hidden = true; ir('player', m.id); };
}
modal.onclick = e => { if (e.target === modal) modal.hidden = true; };
document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.hidden = true; });

function planos(){
 const a = S.ass, lst = [];
 if (a.prof) lst.push(['Plano Professor', () => a.prof = false]); if (a.completo) lst.push(['Todas as disciplinas', () => a.completo = false]);
 a.discs.forEach(d => lst.push(['Disciplina: ' + DM[d].nome, () => a.discs = a.discs.filter(x => x !== d)]));
 a.temas.filter(id => SM[id]).forEach(id => lst.push(['Simulador: ' + SM[id].nome, () => a.temas = a.temas.filter(x => x !== id)]));
 const cards = (ehProf() ? ['prof'] : ['tema', 'disc', 'completo']).map(k => '<div class="card plano"><h3>' + PRECOS[k][0] + '</h3><div class="preco">' + PRECOS[k][1].replace('/mês', '<span class="small muted">/mês</span>') + '</div><p class="small muted">' +
  {tema:'Um simulador completo, com tutor de IA com limite de uso.', disc:'Todos os simuladores de uma disciplina.', completo:'Todos os simuladores da plataforma, com tutor e correção de dissertativas.', prof:'Todos os simuladores, gerador de atividades, roteiros e relatórios de até 5 turmas.'}[k] + '</p><p class="small">Anual com desconto de cerca de 2 meses.</p></div>').join('');
 app.innerHTML = '<section class="wrap band"><h1>Planos</h1><p class="muted">Preços de lançamento propostos. Demonstração: nenhuma cobrança é feita.</p><div class="grid">' + cards + '</div><h2 style="margin-top:32px">Minhas assinaturas</h2><div id="mass"></div></section>';
 $('#mass').innerHTML = lst.length ? '<div class="card">' + lst.map((x, i) => '<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--ln)"><span>' + esc(x[0]) + '</span><button class="btn" data-i="' + i + '">Cancelar</button></div>').join('') + '</div>' : '<div class="empty">Você ainda não tem assinaturas. Escolha um simulador.</div>';
 $$('#mass button').forEach(b => b.onclick = () => { lst[+b.dataset.i][1](); salva(); planos(); });
}

/* ---------- simulador em tela cheia, com tutor ao lado ---------- */
function player(id){
 const m = SM[id]; if (!m) return ir('explorar'); const d = DM[m.disc[0]];
 S.prog[id] = Object.assign(S.prog[id] || {}, {aberto: hoje(), vezes: ((S.prog[id] || {}).vezes || 0) + 1}); salva();
 document.body.classList.add('jogando');
 app.innerHTML = `<section class="player"><div class="pbar"><button class="btn" id="volta">← Simuladores</button><b>${esc(m.nome)}</b><span class="small muted esconde-m">${m.disc.map(x => DM[x].nome).join(' · ')}</span>
   <button class="btn" id="tt" aria-expanded="false" style="margin-left:auto">Tutor de IA</button><button class="btn" id="fs" aria-label="Tela cheia">Tela cheia</button></div>
  <div class="pcorpo"><iframe id="sim" src="sims/${m.id}/index.html" title="${esc(m.nome)}" allow="fullscreen" loading="eager"></iframe>
   <aside class="tutor" id="tut" hidden><div class="row" style="justify-content:space-between"><h3 style="margin:0">Tutor de ${esc(d.nome)}</h3><button class="btn" id="tx" aria-label="Fechar tutor">Fechar</button></div><div id="tab"></div></aside></div></section>`;
 $('#volta').onclick = () => ir('explorar');
 const tut = $('#tut'), tt = $('#tt'); let iniciado = false;
 const alterna = on => { tut.hidden = !on; tt.setAttribute('aria-expanded', on); if (on && !iniciado) { iniciado = true; tutor({d, t:{t: m.nome}}, $('#tab')); } };
 tt.onclick = () => alterna(tut.hidden); $('#tx').onclick = () => alterna(false);
 $('#fs').onclick = () => { const f = $('#sim'); try { (f.requestFullscreen || f.webkitRequestFullscreen).call(f); } catch (e) {} };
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
  <p class="note" style="margin-top:12px">Na versão comercial: encarregado de dados (DPO) com canal de contato, dados criptografados e servidores no Brasil.</p></section>`;
 const cmp = $('#cmp'); if (cmp) cmp.onchange = () => { u.consent.compartilha = cmp.checked; salva(); $('#dm').textContent = 'Preferência salva.'; };
 $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(S, null, 2)); $('#dm').textContent = 'Dados copiados.'; } catch (e) { $('#dm').textContent = 'Não foi possível copiar neste navegador.'; } };
 $('#sai').onclick = () => { S.user.sessao = false; salva(); S = novo(); FILTRO = null; ir('entrar'); };
 $('#del').onclick = () => { modal.innerHTML = '<div role="dialog" aria-modal="true"><h2>Apagar todos os dados?</h2><p>Cadastro, assinaturas, progresso e banco de atividades serão apagados deste aparelho. Não dá para desfazer.</p><div class="row"><button class="btn" id="sim" style="background:var(--bad);color:#fff;border-color:var(--bad)">Apagar</button><button class="btn" id="nao">Cancelar</button></div></div>'; modal.hidden = false;
  $('#nao').onclick = () => modal.hidden = true; $('#sim').onclick = () => { try { localStorage.removeItem(K); } catch (e) {} S = novo(); FILTRO = null; modal.hidden = true; ir('entrar'); }; };
}

const TELAS = {entrar, explorar, planos, player, progresso, turmas, atividades, curadoria, dados};
const inicia = () => { ir(S.user && S.user.sessao !== false ? 'explorar' : 'entrar'); };
inicia();
}
