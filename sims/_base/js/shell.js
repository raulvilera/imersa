/* =========================================================================
   ESFERVIA — Estrutura comum dos simuladores
   Abas (Explorar, Roteiros, BNCC, Quiz, Desafio, Saiba mais), módulos 3D,
   lateral de controles, busca, tema, foto e tela cheia.
   Cada simulador fornece: módulos, conteúdo, roteiros e desafios.
   ========================================================================= */
import { Cena } from './cena.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const nf = (x, d = 0) => Number(x).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const nfv = (x, max = 3) => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: max });
export const embaralhar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function seg(id, opcoes, atual) { return `<div class="seg" id="${id}">${opcoes.map(([v, t]) => `<button data-v="${v}" class="${String(v) === String(atual) ? 'ativo' : ''}">${t}</button>`).join('')}</div>`; }
export function ligarSeg(id, fn, raiz = document) { $$(`#${id} button`, raiz).forEach(b => b.onclick = () => { $$(`#${id} button`, raiz).forEach(x => x.classList.toggle('ativo', x === b)); fn(b.dataset.v); }); }
export function lista(id, itens, atual) { return `<div class="lista-btn" id="${id}">${itens.map(([v, t, sub]) => `<button data-v="${v}" class="${v === atual ? 'ativo' : ''}">${t}${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`; }
export function ligarLista(id, fn, raiz = document) { $$(`#${id} button`, raiz).forEach(b => b.onclick = () => { $$(`#${id} button`, raiz).forEach(x => x.classList.toggle('ativo', x === b)); fn(b.dataset.v); }); }
export function faixa(id, rotulo, min, max, passo, valor, fmt = v => v) { return `<label class="campo">${rotulo} <span class="val" id="v-${id}">${fmt(valor)}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${passo}" value="${valor}"></label>`; }
export function ligarFaixa(id, fn, fmt = v => v) { const r = $('#' + id); if (!r) return; r.oninput = () => { $('#v-' + id).textContent = fmt(+r.value); fn(+r.value); }; }

export function iniciarSimulador(cfg) {
  const cena = new Cena($('#palco'));
  const S = { modo: cfg.inicial, aba: 'explorar', quiz: null, desafio: null };
  const app = { cena, S, cfg, $, $$, esc, nf, nfv, embaralhar, modo, aba, dica, atualizarPainel, atualizarLateral, atualizarRelogio, desafioMC };
  const M = {}; for (const [id, Cls] of Object.entries(cfg.modulos)) M[id] = new Cls(app);
  app.M = M;
  window.__imersa = app;

  /* ---------- topo ---------- */
  $$('.aba').forEach(b => b.onclick = () => aba(b.dataset.aba));
  $$('.modulos button').forEach(b => b.onclick = () => { if (S.desafio) S.desafio.ativo = false; modo(b.dataset.modo); aba('explorar'); });
  $('#btnTema').onclick = () => { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = t; try { localStorage.setItem(cfg.chave + '.tema', t); } catch (e) { } };
  $('#btnFoto').onclick = () => { const a = document.createElement('a'); a.href = cena.foto(); a.download = cfg.id + '.png'; a.click(); };
  $('#btnTela').onclick = () => { document.body.classList.toggle('tela-cheia'); setTimeout(() => cena.redimensionar(), 50); };
  $('#btnReset').onclick = () => M[S.modo].montar();
  $('#btnAjustes').onclick = () => document.body.classList.toggle('ajustes-abertos');
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('tela-cheia', 'ajustes-abertos'); cena.redimensionar(); } });
  // busca
  const inp = $('#busca'), sug = $('#sugestoes');
  if (cfg.busca && inp) {
    inp.placeholder = cfg.busca.placeholder; inp.setAttribute('aria-label', cfg.busca.placeholder);
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    inp.oninput = () => {
      const q = norm(inp.value.trim()); if (!q) { sug.hidden = true; return; }
      const res = cfg.busca.itens().filter(x => norm(x.rotulo).includes(q)).slice(0, 8);
      sug.innerHTML = res.map((x, i) => `<button data-i="${i}">${x.html || esc(x.rotulo)}</button>`).join('') || '<div class="mini" style="padding:8px 12px">Nada encontrado</div>';
      sug.hidden = false;
      $$('button', sug).forEach(b => b.onclick = () => { res[+b.dataset.i].acao(); sug.hidden = true; inp.value = ''; });
    };
    inp.onkeydown = e => { if (e.key === 'Enter') { const b = $('button', sug); if (b) b.click(); } };
    document.addEventListener('click', e => { if (!e.target.closest('.busca-wrap')) sug.hidden = true; });
  } else if (inp) $('.busca-wrap').style.display = 'none';

  function dica(t, ms = 5600) { const d = $('#dica'); d.textContent = t; d.hidden = false; clearTimeout(dica._t); dica._t = setTimeout(() => d.hidden = true, ms); }
  function atualizarRelogio() { const r = $('#relogio'), t = M[S.modo].relogio ? M[S.modo].relogio() : ''; r.innerHTML = t; r.style.display = t ? '' : 'none'; }
  function atualizarLateral() { const el = $('#lateral'), m = M[S.modo]; el.innerHTML = m.lateral ? m.lateral() : ''; if (m.ligar) m.ligar(el); }
  function atualizarPainel() { if (S.aba !== 'explorar') return; const el = $('#aba-explorar'), m = M[S.modo]; el.innerHTML = m.painel ? m.painel() : ''; if (m.ligarPainel) m.ligarPainel(el); }
  function modo(id) {
    S.modo = id; $$('.modulos button').forEach(b => b.classList.toggle('ativo', b.dataset.modo === id));
    cena.limpar(); M[id].montar(); atualizarLateral(); atualizarRelogio(); atualizarPainel();
  }
  function aba(a) {
    S.aba = a; $$('.aba').forEach(b => b.classList.toggle('ativo', b.dataset.aba === a));
    $$('.conteudo-aba').forEach(c => c.hidden = c.id !== 'aba-' + a);
    ({ explorar: atualizarPainel, simular: painelRoteiros, bncc: painelBNCC, quiz: painelQuiz, desafio: painelDesafio, saiba: painelSaiba })[a]();
    $('#painel').scrollTop = 0;
  }

  /* ---------- Roteiros ---------- */
  function painelRoteiros() {
    const el = $('#aba-simular');
    el.innerHTML = `<h2>Roteiros guiados</h2><p class="muted">Cada roteiro prepara o simulador numa situação para observar e discutir.</p>${lista('rots', cfg.roteiros.map((r, i) => [i, `<b>${r.t}</b>`, r.n]))}`;
    ligarLista('rots', i => { document.body.classList.remove('ajustes-abertos'); cfg.roteiros[+i].f(app); aba('explorar'); }, el);
  }
  /* ---------- BNCC ---------- */
  function painelBNCC() {
    const el = $('#aba-bncc'), C = cfg.conteudo;
    el.innerHTML = `<h2>Habilidades da BNCC</h2><p class="muted">Habilidades que este simulador ajuda a desenvolver (texto oficial).</p>
      ${C.BNCC.map(b => `<div class="bncc-item"><header><span class="cod">${b[0]}</span><small>${b[1]}</small></header><p>${b[2]}</p>${b[3] ? `<button class="btn" data-m="${b[3]}">Abrir: ${cfg.nomesModulos[b[3]]}</button>` : ''}</div>`).join('')}
      <p class="fonte">Fonte: Ministério da Educação — Base Nacional Comum Curricular.</p>`;
    $$('button[data-m]', el).forEach(b => b.onclick = () => { modo(b.dataset.m); aba('explorar'); });
  }
  /* ---------- Quiz ---------- */
  function painelQuiz() {
    const el = $('#aba-quiz'), q = S.quiz, Q = cfg.conteudo.QUIZ;
    if (!q) {
      let rec = null; try { rec = JSON.parse(localStorage.getItem(cfg.chave + '.quiz') || 'null'); } catch (e) { }
      const niveis = [[1, 'Anos iniciais', '1º ao 5º ano'], [2, 'Anos finais', '6º ao 9º ano'], [3, 'Ensino Médio', 'aprofundamento']].filter(([n]) => Q.some(x => x.n === n));
      el.innerHTML = `<h2>Quiz</h2><p class="muted">Escolha o nível. São 8 perguntas, com explicação depois de cada resposta.</p>
        ${lista('niveis', [...niveis.map(([n, t, s]) => [n, `<b>${t}</b>`, s]), [0, '<b>Misturado</b>', 'todos os níveis']])}
        ${rec ? `<p class="mini" style="margin-top:12px">Seu melhor resultado neste aparelho: ${rec.a} de ${rec.t}.</p>` : ''}`;
      ligarLista('niveis', v => {
        const n = +v; let banco = Q.filter(x => !n || x.n === n);
        if (n && banco.length < 8) banco = banco.concat(embaralhar(Q.filter(x => !banco.includes(x) && Math.abs(x.n - n) === 1)).slice(0, 8 - banco.length));
        S.quiz = { lista: embaralhar(banco).slice(0, 8).map(x => ({ ...x, ordem: embaralhar(x.o.map((_, i) => i)) })), i: 0, acertos: 0 }; painelQuiz();
      }, el);
      return;
    }
    if (q.i >= q.lista.length) {
      try { const r = JSON.parse(localStorage.getItem(cfg.chave + '.quiz') || 'null'); if (!r || q.acertos / q.lista.length > r.a / r.t) localStorage.setItem(cfg.chave + '.quiz', JSON.stringify({ a: q.acertos, t: q.lista.length })); } catch (e) { }
      el.innerHTML = `<h2>Resultado</h2><div class="placar"><div><b>${q.acertos}/${q.lista.length}</b><small>acertos</small></div><div><b>${Math.round(100 * q.acertos / q.lista.length)}%</b><small>aproveitamento</small></div></div>
        <p style="margin-top:14px">${q.acertos >= 7 ? 'Excelente! Você domina o assunto.' : q.acertos >= 5 ? 'Bom resultado! Revise as explicações das que errou.' : 'Continue explorando os módulos e tente de novo.'}</p><button class="btn pri bloco" id="qNovo">Novo quiz</button>`;
      $('#qNovo').onclick = () => { S.quiz = null; painelQuiz(); }; return;
    }
    const it = q.lista[q.i];
    el.innerHTML = `<p class="mini">Pergunta ${q.i + 1} de ${q.lista.length}</p><div class="q-prog"><span style="width:${100 * q.i / q.lista.length}%"></span></div>
      <h3 style="font-size:1.08rem">${it.p}</h3><div class="opcoes">${it.ordem.map(k => `<button data-k="${k}">${it.o[k]}</button>`).join('')}</div><div id="qFb"></div>`;
    $$('.opcoes button', el).forEach(b => b.onclick = () => {
      const k = +b.dataset.k, ok = k === it.c; if (ok) q.acertos++;
      $$('.opcoes button', el).forEach(x => { x.disabled = true; if (+x.dataset.k === it.c) x.classList.add('certa'); else if (x === b) x.classList.add('errada'); });
      $('#qFb').innerHTML = `<div class="feedback"><b class="${ok ? 'ok' : 'er'}">${ok ? 'Correto!' : 'Não foi dessa vez.'}</b> ${it.e}</div><button class="btn pri bloco" id="qProx">${q.i + 1 < q.lista.length ? 'Próxima' : 'Ver resultado'}</button>`;
      $('#qProx').onclick = () => { q.i++; painelQuiz(); };
    });
  }
  /* ---------- Desafio ---------- */
  function painelDesafio() {
    const el = $('#aba-desafio'), d = S.desafio;
    if (!d) {
      el.innerHTML = `<h2>Desafios</h2><p class="muted">Quanto mais rápido, mais pontos.</p>${lista('desafs', cfg.desafios.map((x, i) => [i, `<b>${x.t}</b>`, x.sub]))}`;
      ligarLista('desafs', i => { S.desafio = cfg.desafios[+i].iniciar(app); S.desafio.ativo = true; aba('desafio'); }, el);
      return;
    }
    d.render(el);
  }
  /* desafio genérico de múltipla escolha por rodadas; cada rodada pode preparar a cena (antes) */
  function desafioMC({ itens, rodadas = 8 }) {
    const lista_ = embaralhar(itens).slice(0, rodadas).map(x => ({ ...x, ordem: embaralhar(x.o.map((_, i) => i)) }));
    const d = { i: 0, acertos: 0, pontos: 0, t0: performance.now(), resp: null, preparado: -1 };
    d.render = el => {
      if (d.i >= lista_.length) {
        d.ativo = false;
        el.innerHTML = `<h2>Fim do desafio</h2><div class="placar"><div><b>${d.acertos}/${lista_.length}</b><small>acertos</small></div><div><b>${d.pontos}</b><small>pontos</small></div></div><button class="btn pri bloco" style="margin-top:14px" id="dNovo">Voltar aos desafios</button>`;
        $('#dNovo').onclick = () => { S.desafio = null; painelDesafio(); }; return;
      }
      const it = lista_[d.i];
      if (d.preparado !== d.i) { d.preparado = d.i; d.t0 = performance.now(); if (it.antes) it.antes(app); }
      el.innerHTML = `<p class="mini">Rodada ${d.i + 1} de ${lista_.length} · ${d.pontos} pontos</p><div class="q-prog"><span style="width:${100 * d.i / lista_.length}%"></span></div>
        <h3 style="font-size:1.08rem">${it.p}</h3><div class="opcoes">${it.ordem.map(k => `<button data-k="${k}">${it.o[k]}</button>`).join('')}</div><div id="dFb"></div>`;
      $$('.opcoes button', el).forEach(b => b.onclick = () => {
        const k = +b.dataset.k, ok = k === it.c, pts = ok ? 100 + Math.max(0, Math.round(50 - (performance.now() - d.t0) / 1000 * 3)) : 0;
        if (ok) { d.acertos++; d.pontos += pts; }
        $$('.opcoes button', el).forEach(x => { x.disabled = true; if (+x.dataset.k === it.c) x.classList.add('certa'); else if (x === b) x.classList.add('errada'); });
        $('#dFb').innerHTML = `<div class="feedback"><b class="${ok ? 'ok' : 'er'}">${ok ? `Acertou! +${pts} pontos` : 'Não foi dessa vez.'}</b> ${it.e || ''}</div><button class="btn pri bloco" id="dProx">${d.i + 1 < lista_.length ? 'Próxima' : 'Ver resultado'}</button>`;
        $('#dProx').onclick = () => { d.i++; d.render(el); };
      });
    };
    return d;
  }
  /* ---------- Saiba mais ---------- */
  function painelSaiba() {
    const el = $('#aba-saiba'), C = cfg.conteudo;
    const link = f => f[1] ? `<a href="${f[1]}" target="_blank" rel="noopener">${esc(f[0])}</a>` : esc(f[0]);
    el.innerHTML = `<h2>Saiba mais</h2>${cfg.saibaExtra ? cfg.saibaExtra(app) : ''}
      ${C.GLOSSARIO ? `<div class="cartao"><h3>Glossário</h3><dl class="glossario">${C.GLOSSARIO.map(g => `<dt>${g[0]}</dt><dd>${g[1]}</dd>`).join('')}</dl></div>` : ''}
      ${C.CREDITOS ? `<div class="cartao"><h3>Dados e créditos</h3><ul class="creditos" style="padding-left:18px;margin:0">${C.CREDITOS.map(c => `<li><b>${c[0]}:</b> ${c[2] ? `<a href="${c[2]}" target="_blank" rel="noopener">${esc(c[1])}</a>` : esc(c[1])}</li>`).join('')}</ul></div>` : ''}
      ${C.FONTES ? `<div class="cartao"><h3>Fontes</h3><ul class="fontes-lista" style="padding-left:18px;margin:0">${Object.values(C.FONTES).map(f => `<li>${link(f)}</li>`).join('')}</ul></div>` : ''}`;
  }

  /* ---------- início ---------- */
  requestAnimationFrame(() => setTimeout(() => {
    const c = $('#carregando'); c.classList.add('some'); setTimeout(() => c.remove(), 600);
    modo(cfg.inicial); aba('explorar'); if (cfg.dicaInicial) dica(cfg.dicaInicial);
  }, 50));
  return app;
}
