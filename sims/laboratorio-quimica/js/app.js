/* =========================================================================
   LABORATÓRIO DE QUÍMICA 3D — Interface
   ========================================================================= */
import { Cena } from './cena.js';
import { Tabela, estadoEm, camadas, cfgHTML, bloco, num } from './tabela.js';
import { Atomo, camadasSimples } from './atomo.js';
import { Moleculas, Reacoes, subs, massaMolar, lerFormula } from './moleculas.js';
import { Estados, estadoSub, calorAgua } from './estados.js';
import * as C from './conteudo.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const html = (el, h) => { el.innerHTML = h; return el; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = (x, d = 0) => Number(x).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const nfv = (x, max = 3) => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: max });
const EL = window.ELEMENTOS;
const elS = s => EL.find(e => e.s === s);
const K2C = k => k - 273.15;
const embaralhar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const S = { modo: 'tabela', aba: 'explorar', elem: null, quiz: null, desafio: null };
const cena = new Cena($('#palco'));
const app = { escolherElemento };
const M = {
  tabela: new Tabela(cena, app), atomo: new Atomo(cena, app), moleculas: new Moleculas(cena, app),
  reacoes: new Reacoes(cena, app), estados: new Estados(cena, app),
};
window.__lq = { cena, M, S };

/* ---------- início ---------- */
function iniciar() {
  $('#carregando').classList.add('some'); setTimeout(() => $('#carregando').remove(), 600);
  ligarTopo(); modo('tabela'); aba('explorar');
  dica('Toque em um elemento para ver suas propriedades. Mude a cor e a altura das peças na lateral.');
}
requestAnimationFrame(() => setTimeout(iniciar, 50));

function ligarTopo() {
  $$('.aba').forEach(b => b.onclick = () => aba(b.dataset.aba));
  $$('.modulos button').forEach(b => b.onclick = () => { if (S.desafio && S.desafio.ativo) S.desafio.ativo = false; modo(b.dataset.modo); aba('explorar'); });
  $('#btnTema').onclick = () => { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = t; try { localStorage.setItem('lq3d.tema', t); } catch (e) { } };
  $('#btnFoto').onclick = () => { const a = document.createElement('a'); a.href = cena.foto(); a.download = 'laboratorio-quimica-3d.png'; a.click(); };
  $('#btnTela').onclick = () => { document.body.classList.toggle('tela-cheia'); setTimeout(() => cena.redimensionar(), 50); };
  $('#btnReset').onclick = () => M[S.modo].montar();
  $('#btnAjustes').onclick = () => document.body.classList.toggle('ajustes-abertos');
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('tela-cheia', 'ajustes-abertos'); cena.redimensionar(); } });
  const inp = $('#busca'), sug = $('#sugestoes');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  inp.oninput = () => {
    const q = norm(inp.value.trim()); if (!q) { sug.hidden = true; return; }
    const res = EL.filter(e => norm(e.n).includes(q) || e.s.toLowerCase() === q || String(e.z) === q).sort((a, b) => (b.s.toLowerCase() === q) - (a.s.toLowerCase() === q) || norm(a.n).indexOf(q) - norm(b.n).indexOf(q)).slice(0, 8);
    sug.innerHTML = res.map(e => `<button data-z="${e.z}"><b>${e.s}</b> · ${esc(e.n)} <span class="mini">(${e.z})</span></button>`).join('') || '<div class="mini" style="padding:8px 12px">Nenhum elemento encontrado</div>';
    sug.hidden = false;
    $$('button', sug).forEach(b => b.onclick = () => { if (S.modo !== 'tabela') modo('tabela'); escolherElemento(EL[+b.dataset.z - 1]); sug.hidden = true; inp.value = ''; });
  };
  inp.onkeydown = e => { if (e.key === 'Enter') { const b = $('button', sug); if (b) b.click(); } };
  document.addEventListener('click', e => { if (!e.target.closest('.busca-wrap')) sug.hidden = true; });
}
function dica(t, ms = 5200) { const d = $('#dica'); d.textContent = t; d.hidden = false; clearTimeout(dica._t); dica._t = setTimeout(() => d.hidden = true, ms); }
function relogio(t) { const r = $('#relogio'); r.innerHTML = t; r.style.display = t ? '' : 'none'; }

function aba(a) {
  S.aba = a;
  $$('.aba').forEach(b => b.classList.toggle('ativo', b.dataset.aba === a));
  $$('.conteudo-aba').forEach(c => c.hidden = c.id !== 'aba-' + a);
  ({ explorar: painelExplorar, simular: painelRoteiros, bncc: painelBNCC, quiz: painelQuiz, desafio: painelDesafio, saiba: painelSaiba })[a]();
  $('#painel').scrollTop = 0;
}
function modo(m) {
  S.modo = m;
  $$('.modulos button').forEach(b => b.classList.toggle('ativo', b.dataset.modo === m));
  M[m].montar();
  if (m === 'tabela' && S.elem) M.tabela.selecionar(S.elem);
  painelLateral(); atualizarRelogio();
  if (S.aba === 'explorar') painelExplorar();
}
function atualizarRelogio() {
  const m = S.modo;
  if (m === 'tabela') { const t = M.tabela; relogio(t.cor === 'estado' ? `Estados físicos a <b>${nf(K2C(t.T), 0)} °C</b> (${nf(t.T, 0)} K), 1 atm` : t.prop !== 'nenhuma' ? `Altura das peças: <b>${C.PROPRIEDADES[t.prop].nome}</b>` : '118 elementos · dados do PubChem'); }
  else if (m === 'atomo') relogio(M.atomo.modo === 'historico' ? 'Modelos atômicos ao longo da história' : M.atomo.modo === 'orbital' ? `Orbital ${M.atomo.orbital} do hidrogênio: nuvem de probabilidade` : 'Modelo de Bohr · tamanhos fora de escala');
  else if (m === 'moleculas') relogio(`<b>${M.moleculas.mol.f}</b> · ${M.moleculas.mol.fonte === 'exp' ? 'geometria experimental' : M.moleculas.mol.fonte === 'cristal' ? 'estrutura cristalina de referência' : 'geometria aproximada (valores típicos)'}`);
  else if (m === 'reacoes') relogio(`Reação: <b>${M.reacoes.reacao.nome}</b>`);
  else if (m === 'estados') { const e = M.estados; relogio(`<b>${e.sub.nome}</b> a <b>${nf(e.T, 0)} °C</b> · ${C.ESTADOS[estadoSub(e.sub, e.T)][0].toLowerCase()} (1 atm)`); }
}

/* ---------- lateral ---------- */
function seg(id, opcoes, atual) { return `<div class="seg" id="${id}">${opcoes.map(([v, t]) => `<button data-v="${v}" class="${v === atual ? 'ativo' : ''}">${t}</button>`).join('')}</div>`; }
function ligarSeg(id, fn) { $$(`#${id} button`).forEach(b => b.onclick = () => { $$(`#${id} button`).forEach(x => x.classList.toggle('ativo', x === b)); fn(b.dataset.v); }); }
function contador(id, rotulo, v, cor) { return `<div class="contador"><span>${cor ? `<i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${cor};margin-right:6px"></i>` : ''}${rotulo}</span><span class="ctl"><button data-c="${id}" data-d="-1" aria-label="Diminuir">−</button><b id="v-${id}">${v}</b><button data-c="${id}" data-d="1" aria-label="Aumentar">+</button></span></div>`; }

function painelLateral() {
  const el = $('#lateral'), m = S.modo; let h = '';
  if (m === 'tabela') {
    const t = M.tabela;
    h = `<section><h3>Cor das peças</h3>${seg('sCor', [['cat', 'Categoria'], ['estado', 'Estado físico'], ['bloco', 'Bloco']], t.cor)}
      <div id="legenda"></div></section>
      <section id="secTemp" ${t.cor === 'estado' ? '' : 'hidden'}><h3>Temperatura</h3>
      <label class="campo">${'Temperatura'} <span class="val" id="vT">${nf(K2C(t.T), 0)} °C</span><input type="range" id="rT" min="0" max="6000" step="1" value="${t.T}"></label>
      <div class="grade2"><button class="btn" data-t="298.15">25 °C</button><button class="btn" data-t="303.15">30 °C</button><button class="btn" data-t="1000">1.000 K</button><button class="btn" data-t="3000">3.000 K</button></div>
      <p class="mini" style="margin-top:8px">Pressão de 1 atm. Elementos sem dado medido aparecem em cinza.</p></section>
      <section><h3>Altura das peças</h3><div class="lista-btn" id="lProp">${Object.entries(C.PROPRIEDADES).map(([k, p]) => `<button data-p="${k}" class="${k === t.prop ? 'ativo' : ''}">${p.nome}${p.un ? ` <small>em ${p.un}${k === 'dens' ? ' (escala logarítmica)' : ''}</small>` : ''}</button>`).join('')}</div></section>`;
  } else if (m === 'atomo') {
    const a = M.atomo;
    h = `<section><h3>O que mostrar</h3>${seg('sAt', [['construir', 'Montar'], ['elemento', 'Elemento'], ['historico', 'História']], a.modo === 'orbital' ? 'historico' : a.modo)}</section>`;
    if (a.modo === 'construir') {
      h += `<section><h3>Partículas</h3>${contador('p', 'Prótons', a.p, '#ff5a5f')}${contador('n', 'Nêutrons', a.n, '#b9c3c9')}${contador('e', 'Elétrons', a.e, '#5ec8ff')}
        <p class="mini">Até o cálcio (20 prótons). A distribuição em camadas segue a regra 2, 8, 8, 2, válida até esse elemento.</p></section>`;
    } else if (a.modo === 'elemento') {
      h += `<section><h3>Elemento</h3><p class="mini">Escolha na tabela periódica ou aqui:</p><div class="grade2" id="atRap">${['H', 'He', 'C', 'O', 'Na', 'Cl', 'Fe', 'Au', 'U', 'Og'].map(s => `<button class="btn" data-s="${s}">${s} · ${esc(elS(s).n)}</button>`).join('')}</div>
        <p class="mini" style="margin-top:8px">O número de nêutrons é o do isótopo mais abundante na natureza (ou, sem isótopo estável, o do mais estável).</p></section>`;
    } else {
      h += `<section><h3>Linha do tempo</h3><div class="linha-tempo" id="ltempo">${C.MODELOS.map(md => `<button data-m="${md.id}" class="${(a.modo === 'orbital' ? 'quantico' : a.modelo) === md.id ? 'ativo' : ''}"><b>${md.ano}</b><span>${md.nome}</span></button>`).join('')}</div></section>`;
      if (a.modo === 'orbital' || a.modelo === 'quantico') h += `<section><h3>Orbital do hidrogênio</h3>${seg('sOrb', [['1s', '1s'], ['2s', '2s'], ['2p', '2p'], ['3d', '3d']], a.orbital)}<p class="mini">Cada ponto é uma posição possível do elétron, sorteada pela densidade de probabilidade calculada pela mecânica quântica.</p></section>`;
    }
  } else if (m === 'moleculas') {
    const mo = M.moleculas;
    h = `<section><h3>Representação</h3>${seg('sEst', [['bv', 'Bolas e varetas'], ['ep', 'Preenchimento']], mo.estilo)}
      <label class="chave"><span>Comprimentos das ligações</span><input type="checkbox" id="cMed" ${mo.medidas ? 'checked' : ''}></label></section>
      <section><h3>Substâncias</h3><div class="lista-btn" id="lMol">${C.MOLECULAS.map(x => `<button data-m="${x.id}" class="${x.id === mo.id ? 'ativo' : ''}"><span class="formula">${x.f}</span><small>${x.nome}</small></button>`).join('')}</div></section>`;
  } else if (m === 'reacoes') {
    h = `<section><h3>Reações</h3><div class="lista-btn" id="lReac">${C.REACOES.map(r => `<button data-r="${r.id}" class="${r.id === M.reacoes.id ? 'ativo' : ''}">${r.nome}</button>`).join('')}</div>
      <p class="mini" style="margin-top:8px">Todas começam com coeficientes 1. Ajuste no painel até os átomos ficarem iguais dos dois lados.</p></section>`;
  } else if (m === 'estados') {
    const e = M.estados, [a, b] = faixaT(e.sub);
    h = `<section><h3>Substância</h3><div class="lista-btn" id="lSub">${C.SUBSTANCIAS.map(s => `<button data-s="${s.id}" class="${s.id === e.sub.id ? 'ativo' : ''}">${s.nome} <small>${s.f} · funde a ${nfv(s.fus, 2)} °C, ferve a ${nfv(s.ebu, 2)} °C</small></button>`).join('')}</div></section>
      <section><h3>Temperatura</h3><label class="campo">Temperatura <span class="val" id="vTe">${nf(e.T, 0)} °C</span><input type="range" id="rTe" min="${a}" max="${b}" step="1" value="${e.T}"></label>
      <div class="grade2"><button class="btn" data-q="s">Sólido</button><button class="btn" data-q="l">Líquido</button><button class="btn" data-q="g">Gasoso</button><button class="btn" data-q="amb">25 °C</button></div>
      <p class="aviso-escala">As temperaturas de mudança de estado são reais (pressão de 1 atm). O movimento das partículas é um modelo ilustrativo.</p></section>`;
  }
  html(el, h); ligarLateral();
}
function faixaT(sub) { return [Math.max(-273, Math.floor(Math.min(sub.fus - 80, -20))), Math.ceil(Math.max(sub.ebu + 120, 120))]; }

function ligarLateral() {
  const m = S.modo;
  if (m === 'tabela') {
    const t = M.tabela;
    const leg = () => {
      const L = t.cor === 'cat' ? Object.values(C.CATEGORIAS) : t.cor === 'estado' ? Object.values(C.ESTADOS) : [['Bloco s', '#ff9f7a'], ['Bloco p', '#ffd36e'], ['Bloco d', '#7fd0ff'], ['Bloco f', '#c3a6ff']];
      $('#legenda').innerHTML = `<div class="leg-cat">${L.map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>` + (t.cor === 'estado' ? `<p class="mini" style="margin-top:6px" id="contEst"></p>` : '');
      contarEstados();
    };
    ligarSeg('sCor', v => { t.cor = v; t.atualizar(); $('#secTemp').hidden = v !== 'estado'; leg(); atualizarRelogio(); });
    leg();
    const rT = $('#rT'), setT = T => { t.T = T; rT.value = T; $('#vT').textContent = `${nf(K2C(T), 0)} °C`; t.atualizar(); contarEstados(); atualizarRelogio(); if (S.elem && S.aba === 'explorar') painelExplorar(); };
    rT.oninput = () => setT(+rT.value);
    $$('#secTemp [data-t]').forEach(b => b.onclick = () => setT(+b.dataset.t));
    $$('#lProp button').forEach(b => b.onclick = () => { t.prop = b.dataset.p; $$('#lProp button').forEach(x => x.classList.toggle('ativo', x === b)); t.atualizar(); atualizarRelogio(); });
  } else if (m === 'atomo') {
    const a = M.atomo;
    ligarSeg('sAt', v => { a.modo = v; if (v === 'historico') a.modelo = a.modelo || 'dalton'; if (v === 'elemento' && !a.elem) a.elem = S.elem || elS('C'); a.montar(); painelLateral(); atualizarRelogio(); painelExplorar(); });
    $$('.contador button').forEach(b => b.onclick = () => {
      const k = b.dataset.c, lim = { p: [1, 20], n: [0, 30], e: [0, 20] }[k];
      a[k] = Math.max(lim[0], Math.min(lim[1], a[k] + +b.dataset.d));
      $('#v-' + k).textContent = a[k]; a.montar(); painelExplorar();
      if (S.desafio && S.desafio.tipo === 'montar' && S.aba === 'desafio') painelDesafio();
    });
    $$('#atRap button').forEach(b => b.onclick = () => { a.elem = elS(b.dataset.s); S.elem = a.elem; a.montar(); painelExplorar(); });
    $$('#ltempo button').forEach(b => b.onclick = () => { a.modelo = b.dataset.m; a.modo = b.dataset.m === 'quantico' ? 'orbital' : 'historico'; a.montar(); painelLateral(); atualizarRelogio(); painelExplorar(); });
    ligarSeg('sOrb', v => { a.orbital = v; a.montar(); atualizarRelogio(); painelExplorar(); });
  } else if (m === 'moleculas') {
    const mo = M.moleculas;
    ligarSeg('sEst', v => { mo.estilo = v; mo.montar(); });
    $('#cMed').onchange = e => { mo.medidas = e.target.checked; mo.montar(); };
    $$('#lMol button').forEach(b => b.onclick = () => { mo.id = b.dataset.m; $$('#lMol button').forEach(x => x.classList.toggle('ativo', x === b)); mo.montar(); atualizarRelogio(); painelExplorar(); document.body.classList.remove('ajustes-abertos'); });
  } else if (m === 'reacoes') {
    $$('#lReac button').forEach(b => b.onclick = () => { M.reacoes.escolher(b.dataset.r); $$('#lReac button').forEach(x => x.classList.toggle('ativo', x === b)); M.reacoes.montar(); atualizarRelogio(); aba('explorar'); document.body.classList.remove('ajustes-abertos'); });
  } else if (m === 'estados') {
    const e = M.estados, r = $('#rTe');
    const setT = T => { e.definirT(T); r.value = T; $('#vTe').textContent = `${nf(T, 0)} °C`; atualizarRelogio(); atualizarEstadoPainel(); };
    r.oninput = () => setT(+r.value);
    $$('#lSub button').forEach(b => b.onclick = () => { e.trocarSubstancia(b.dataset.s); const [a, bb] = faixaT(e.sub); e.definirT(Math.max(a, Math.min(bb, 25))); painelLateral(); atualizarRelogio(); painelExplorar(); });
    $$('[data-q]').forEach(b => b.onclick = () => { const s = e.sub, q = b.dataset.q; setT(q === 'amb' ? 25 : q === 's' ? Math.round(s.fus - 30) : q === 'l' ? Math.round((s.fus + s.ebu) / 2) : Math.round(s.ebu + 60)); });
  }
}
function contarEstados() {
  const el = $('#contEst'); if (!el) return;
  const c = { s: 0, l: 0, g: 0, x: 0 }; for (const e of EL) c[estadoEm(e, M.tabela.T)]++;
  const liq = EL.filter(e => estadoEm(e, M.tabela.T) === 'l').map(e => e.s);
  el.innerHTML = `${c.s} sólidos · ${c.l} líquidos · ${c.g} gasosos · ${c.x} sem dado${liq.length && liq.length <= 8 ? `<br>Líquidos: ${liq.join(', ')}` : ''}`;
}

/* ---------- escolha de elemento ---------- */
function escolherElemento(e, deMolecula) {
  if (!e) return;
  if (S.desafio && S.desafio.ativo && S.desafio.tipo === 'achar' && S.modo === 'tabela') { responderDesafio(e); return; }
  S.elem = e;
  if (S.modo === 'tabela') M.tabela.selecionar(e);
  if (S.aba !== 'explorar') aba('explorar'); else painelExplorar();
  document.body.classList.remove('ajustes-abertos');
}

/* ---------- painel Explorar ---------- */
function painelExplorar() {
  const el = $('#aba-explorar'), m = S.modo;
  if (m === 'tabela') return html(el, S.elem ? cartaoElemento(S.elem) : introTabela()), ligarCartao();
  if (m === 'atomo') return html(el, explorarAtomo()), ligarCartao();
  if (m === 'moleculas') return html(el, explorarMolecula()), ligarCartao();
  if (m === 'reacoes') return explorarReacao(el);
  if (m === 'estados') return html(el, explorarEstados()), atualizarEstadoPainel();
}
function introTabela() {
  return `<div class="cartao"><h2>Tabela periódica 3D</h2>
    <p>Os 118 elementos químicos conhecidos, organizados por <b>número atômico</b> (quantidade de prótons). Elementos da mesma coluna (<b>grupo</b>) têm propriedades parecidas; cada linha (<b>período</b>) indica o número de camadas de elétrons.</p>
    <p><b>Toque num elemento</b> para ver seus dados. Na lateral, mude a cor das peças (categoria, estado físico numa temperatura, bloco) e use a altura para comparar propriedades.</p></div>
    <div class="cartao"><h3>Experimente</h3><ul style="margin:0;padding-left:18px;font-size:.9rem">
    <li>Cor por <b>estado físico</b> a 25 °C: só dois elementos são líquidos.</li>
    <li>Altura pela <b>eletronegatividade</b>: ela cresce para a direita e para cima.</li>
    <li>Altura pelo <b>raio atômico</b>: os maiores estão à esquerda e embaixo.</li></ul></div>
    <p class="fonte">Dados: PubChem (NIH). Lutécio (Lu) e laurêncio (Lr) aparecem no grupo 3, como recomenda a IUPAC.</p>`;
}
function fmtDens(d) { if (d == null) return '—'; return d < 0.01 ? `${nfv(d * 1000, 3)} g/L (gás, 0 °C)` : `${nfv(d, 3)} g/cm³`; }
function fmtT(k) { return k == null ? '—' : `${nfv(k, 2)} K (${nfv(K2C(k), 2)} °C)`; }
function cartaoElemento(e) {
  const cat = C.CATEGORIAS[e.cat] || ['—', '#888'], cam = camadas(e.cfg), x = C.EXCECOES[e.s];
  const est25 = C.ESTADOS[estadoEm(e, 298.15)][0];
  const isos = e.iso.filter(i => i[1] > 0).sort((a, b) => b[1] - a[1]);
  return `<div class="cartao destaque"><div class="cartela"><div><h2>${esc(e.n)}</h2><p class="muted" style="margin:0">${cat[0]} · ${e.g ? 'grupo ' + e.g + ' · ' : ''}período ${e.p} · bloco ${bloco(e)}</p></div>
    <div class="simb" style="background:${cat[1]}"><small>${e.z}</small>${e.s}<i>${e.m}</i></div></div>
    <dl class="kv" style="margin-top:12px">
      <dt>Número atômico (Z)</dt><dd>${e.z} prótons</dd>
      <dt>Massa atômica</dt><dd>${e.m} u</dd>
      <dt>Estado a 25 °C (1 atm)</dt><dd>${est25}</dd>
      <dt>Fusão</dt><dd>${x && x.sublima ? 'sublima' : x && x.semSolido ? 'não solidifica a 1 atm' : fmtT(e.fus)}</dd>
      <dt>Ebulição</dt><dd>${x && x.sublima ? fmtT(x.sublima) + ' (sublimação)' : fmtT(e.ebu)}</dd>
      <dt>Densidade</dt><dd>${fmtDens(e.dens)}</dd>
      <dt>Eletronegatividade</dt><dd>${e.en == null ? '—' : nfv(e.en, 2)}</dd>
      <dt>Raio atômico (van der Waals)</dt><dd>${e.raio == null ? '—' : e.raio + ' pm'}</dd>
      <dt>1ª energia de ionização</dt><dd>${e.ei == null ? '—' : nfv(e.ei, 3) + ' eV'}</dd>
      <dt>Estados de oxidação comuns</dt><dd>${e.ox ? esc(e.ox).replace(/-/g, '−') : '—'}</dd>
      <dt>Descoberta</dt><dd>${e.ano || '—'}</dd>
    </dl>
    <h4>Configuração eletrônica</h4><p style="margin:0">${cfgHTML(e.cfg)}</p>
    <div class="camadas-e">${cam.map((n, i) => `<span>${'KLMNOPQ'[i]}: ${n}</span>`).join('')}</div>
    ${x ? `<p class="aviso-escala">${x.nota}</p>` : ''}
    ${isos.length ? `<h4>Isótopos estáveis e abundância natural</h4><table class="tabela">${isos.map(i => `<tr><td>${e.n}-${i[0]} <span class="mini">(${e.z} p, ${i[0] - e.z} n)</span></td><td>${nfv(i[1] * 100, 4)}%</td></tr>`).join('')}</table>` : `<p class="mini" style="margin-top:10px">Não tem isótopos estáveis: todos são radioativos.${e.m.startsWith('[') ? ` ${e.m} é o número de massa do isótopo mais estável.` : ''}</p>`}
    <button class="btn pri bloco" style="margin-top:12px" id="verAtomo">Ver o átomo de ${esc(e.n.toLowerCase())}</button>
    <p class="dado-fonte">Propriedades: PubChem (NIH). Massa: peso atômico padrão IUPAC. Isótopos: NIST.</p></div>`;
}
function ligarCartao() {
  const b = $('#verAtomo'); if (b) b.onclick = () => { M.atomo.modo = 'elemento'; M.atomo.elem = S.elem; modo('atomo'); };
}

function explorarAtomo() {
  const a = M.atomo;
  if (a.modo === 'historico' || a.modo === 'orbital') {
    const id = a.modo === 'orbital' ? 'quantico' : a.modelo, md = C.MODELOS.find(x => x.id === id);
    return `<div class="cartao destaque"><span class="pilula">${md.ano}</span><h2 style="margin-top:8px">Modelo de ${md.nome === 'Modelo quântico' ? 'orbitais (quântico)' : md.nome}</h2><p>${md.t}</p>
      ${id === 'quantico' ? `<p>Na imagem: orbital <b>${a.orbital}</b> do átomo de hidrogênio. Onde os pontos se concentram, é mais provável encontrar o elétron.${a.orbital === '2p' || a.orbital === '3d' ? ' As regiões sem pontos são planos nodais: ali a probabilidade é zero.' : ''}${a.orbital === '2s' ? ' A casca vazia entre as duas regiões é uma superfície nodal esférica.' : ''}</p>` : ''}</div>
      <div class="cartao"><h3>Cada modelo corrigiu o anterior</h3><p class="mini">Os modelos mudam quando novos experimentos mostram algo que o modelo antigo não explica: o elétron (Thomson), o núcleo (Rutherford), as cores emitidas pelos gases (Bohr), o comportamento de onda do elétron (modelo quântico). O modelo de Bohr continua útil na escola para contar elétrons por camada.</p></div>`;
  }
  const d = a.dadosAtuais(), elem = EL[d.p - 1], carga = d.p - d.e;
  const iso = elem.iso.find(i => i[0] === d.p + d.n);
  const cargaTxt = carga === 0 ? '' : (Math.abs(carga) > 1 ? Math.abs(carga) : '') + (carga > 0 ? '+' : '−');
  const tipo = carga === 0 ? 'átomo neutro' : carga > 0 ? `cátion (perdeu ${carga} elétron${carga > 1 ? 's' : ''})` : `ânion (ganhou ${-carga} elétron${carga < -1 ? 's' : ''})`;
  return `<div class="cartao destaque"><h2>${esc(elem.n)}-${d.p + d.n}</h2>
    <div class="notacao"><span class="pre"><span>${d.p + d.n}</span><span>${d.p}</span></span>${elem.s}<sup>${cargaTxt}</sup></div>
    <dl class="kv">
      <dt>Prótons (Z)</dt><dd>${d.p}</dd><dt>Nêutrons</dt><dd>${d.n}</dd><dt>Elétrons</dt><dd>${d.e}</dd>
      <dt>Número de massa (A = Z + N)</dt><dd>${d.p + d.n}</dd>
      <dt>Carga</dt><dd>${carga === 0 ? '0' : cargaTxt} · ${tipo}</dd>
      <dt>Camadas</dt><dd>${d.cam.join(', ')}</dd>
      <dt>Núcleo</dt><dd>${a.modo === 'elemento' ? (iso ? `estável · ${nfv(iso[1] * 100, 4)}% na natureza` : 'radioativo') : iso ? `estável · ${nfv(iso[1] * 100, 4)}% na natureza` : 'não é um isótopo estável'}</dd>
    </dl>
    <p class="dado-fonte">Isótopos estáveis e abundâncias: NIST. O desenho não está em escala: se o núcleo tivesse 1 cm, o átomo teria cerca de 1 km.</p></div>
    ${a.modo === 'construir' ? `<div class="cartao"><h3>Regras do jogo</h3><ul style="margin:0;padding-left:18px;font-size:.9rem">
      <li>O número de <b>prótons</b> define o elemento.</li><li>Mudar os <b>nêutrons</b> muda o isótopo (a massa).</li><li>Mudar os <b>elétrons</b> forma íons: menos elétrons, carga +; mais elétrons, carga −.</li></ul></div>` : ''}`;
}

function explorarMolecula() {
  const m = M.moleculas.mol, d = m.m();
  const f = Object.entries(d.at.reduce((o, a) => (o[a[0]] = (o[a[0]] || 0) + 1, o), {}));
  const formulaCalc = m.id === 'nacl' ? 'NaCl' : m.id === 'diamante' || m.id === 'grafite' ? 'C' : m.f.replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).replace(/\s.*$/, '');
  const mm = massaMolar(formulaCalc === 'C2H5OH' ? 'C2H6O' : formulaCalc);
  return `<div class="cartao destaque"><h2><span class="formula">${m.f}</span> · ${m.nome}</h2><dl class="kv">
    <dt>Geometria</dt><dd>${m.geo}</dd><dt>Ligação</dt><dd>${m.tipo}</dd>
    ${m.polar == null ? '' : `<dt>Polaridade</dt><dd>${m.polar ? 'polar' + (m.dip ? ` (${m.dip})` : '') : 'apolar'}</dd>`}
${m.medidas.map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}
    <dt>${m.polar == null ? 'Massa molar da fórmula' : 'Massa molar'}</dt><dd>${nf(mm, 2)} g/mol</dd></dl>
    ${m.extra ? `<p style="margin-top:10px">${m.extra}</p>` : ''}
    <p class="dado-fonte">${m.fonte === 'exp' ? 'Comprimentos e ângulos experimentais (NIST CCCBDB).' : m.fonte === 'cristal' ? 'Distâncias da estrutura cristalina de referência. No modelo, os íons/átomos aparecem num pedaço do cristal.' : 'Geometria montada com comprimentos e ângulos típicos de ligação (aproximada).'} Cores: padrão CPK. Toque num átomo para ver o elemento.</p></div>
    <div class="cartao"><h3>Bolas e varetas × preenchimento</h3><p class="mini">Bolas e varetas mostra as ligações e os ângulos. O preenchimento espacial mostra o "tamanho" real de cada átomo (raio de van der Waals${m.id === 'nacl' ? '; no sal, raios iônicos de Shannon' : ''}), mais perto de como as moléculas ocupam o espaço.</p></div>`;
}

function explorarReacao(el) {
  const R = M.reacoes, r = R.reacao, c = R.contagem();
  const termo = (lado, f, i) => `<span class="coef"><button data-l="${lado}" data-i="${i}" data-d="-1" aria-label="Diminuir">−</button><b>${R.coef[lado][i]}</b><button data-l="${lado}" data-i="${i}" data-d="1" aria-label="Aumentar">+</button></span><span>${subs(f)}</span>`;
  const eq = r.r.map(([f], i) => termo('r', f, i)).join('<span class="seta">+</span>') + '<span class="seta">→</span>' + r.p.map(([f], i) => termo('p', f, i)).join('<span class="seta">+</span>');
  html(el, `<div class="cartao destaque"><h2>${r.nome}</h2><p class="mini">${r.nota}</p>
    <div class="eq">${eq}</div>
    <table class="contagem"><tr><th>Elemento</th><th>Reagentes</th><th>Produtos</th></tr>
    ${c.els.map(x => `<tr><td><b>${x}</b></td><td>${c.a[x] || 0}</td><td class="${c.a[x] === c.b[x] ? 'ok' : 'er'}">${c.b[x] || 0} ${c.a[x] === c.b[x] ? '✓' : '✗'}</td></tr>`).join('')}</table>
    <div class="status-eq ${c.ok ? 'ok' : 'er'}">${c.ok ? (c.minimo ? 'Equação balanceada com os menores números inteiros!' : 'Balanceada, mas dá para simplificar: divida todos os coeficientes pelo mesmo número.') : 'Ajuste os coeficientes até cada elemento ter o mesmo número de átomos dos dois lados.'}</div></div>
    <div class="cartao"><h3>Conservação da massa (Lavoisier)</h3><dl class="kv">
      <dt>Massa dos reagentes</dt><dd>${nf(c.mA, 2)} g</dd><dt>Massa dos produtos</dt><dd>${nf(c.mB, 2)} g</dd></dl>
      <p class="mini" style="margin-top:8px">Massas para as quantidades em mol indicadas pelos coeficientes, calculadas com as massas atômicas da tabela. ${c.ok ? 'Como os átomos são os mesmos, as massas são iguais.' : 'Enquanto a equação não está balanceada, as massas não batem: átomos estariam "sumindo" ou "aparecendo".'}</p>
      ${c.ok ? `<h4>Proporção entre as massas</h4><table class="tabela">${[...r.r.map(([f], i) => [f, R.coef.r[i]]), ...r.p.map(([f], i) => [f, R.coef.p[i]])].map(([f, k]) => `<tr><td>${k} × ${subs(f)} <span class="mini">(${esc(C.NOMES_ESPECIE[f] || '')})</span></td><td>${nf(k * massaMolar(f), 2)} g</td></tr>`).join('')}</table>` : ''}</div>
    <p class="fonte">No 3D: moléculas com geometria real quando disponível; as demais aparecem como aglomerados que mostram só a quantidade de átomos.</p>`);
  $$('.eq .coef button', el).forEach(b => b.onclick = () => {
    const l = b.dataset.l, i = +b.dataset.i; R.coef[l][i] = Math.max(1, Math.min(9, R.coef[l][i] + +b.dataset.d));
    R.montar(); explorarReacao(el);
  });
}

function explorarEstados() {
  const e = M.estados;
  return `<div class="cartao destaque"><h2>${e.sub.nome} <span class="formula muted">${e.sub.f}</span></h2>
    <div class="estacao" id="estSub"></div>
    <dl class="kv" style="margin-top:10px"><dt>Ponto de fusão (1 atm)</dt><dd>${nfv(e.sub.fus, 2)} °C</dd><dt>Ponto de ebulição (1 atm)</dt><dd>${nfv(e.sub.ebu, 2)} °C</dd></dl>
    <p id="txtEst" style="margin-top:10px"></p><p class="dado-fonte">Fonte das temperaturas: ${e.sub.fonte}.</p></div>
    ${e.sub.id === 'agua' ? `<div class="cartao"><h3>Curva de aquecimento de 1 g de água</h3><canvas class="grafico" id="curva" width="560" height="300"></canvas>
      <p class="dado-fonte">Calor específico: gelo 2,09; água 4,18; vapor 2,01 J/(g·°C). Calor latente: fusão 334 J/g; vaporização 2.257 J/g (CRC Handbook). Durante a mudança de estado, a temperatura fica constante.</p></div>` : ''}
    <div class="cartao"><h3>O que muda entre os estados</h3><table class="tabela">
      <tr><th>Sólido</th><td>Partículas presas em posições fixas, só vibram. Forma e volume definidos.</td></tr>
      <tr><th>Líquido</th><td>Partículas próximas, mas deslizam umas sobre as outras. Volume definido, forma do recipiente.</td></tr>
      <tr><th>Gasoso</th><td>Partículas afastadas e rápidas, ocupam todo o recipiente.</td></tr></table>
      <p class="mini" style="margin-top:8px">As partículas não mudam de tamanho nem viram outra substância: muda a agitação e a distância entre elas. Por isso a mudança de estado é uma transformação física.</p></div>`;
}
function atualizarEstadoPainel() {
  const e = M.estados, st = estadoSub(e.sub, e.T);
  const a = $('#estSub'); if (!a) return;
  a.innerHTML = `<div><small>Temperatura</small><b>${nf(e.T, 0)} °C</b></div><div><small>Estado (1 atm)</small><b>${C.ESTADOS[st][0]}</b></div>`;
  $('#txtEst').innerHTML = st === 's' ? `Abaixo de ${nfv(e.sub.fus, 2)} °C as partículas só vibram em torno de posições fixas.` : st === 'l' ? `Entre ${nfv(e.sub.fus, 2)} °C e ${nfv(e.sub.ebu, 2)} °C as partículas escorregam umas sobre as outras.` : `Acima de ${nfv(e.sub.ebu, 2)} °C as partículas se espalham por todo o recipiente.`;
  const cv = $('#curva'); if (cv) desenharCurva(cv, e.T);
}
function desenharCurva(cv, T) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, css = getComputedStyle(document.documentElement);
  const txt = css.getPropertyValue('--txt').trim(), mut = css.getPropertyValue('--muted').trim(), ac = css.getPropertyValue('--acento').trim(), ac2 = css.getPropertyValue('--acento2').trim();
  g.clearRect(0, 0, W, H);
  const t0 = -40, t1 = 140, qMax = calorAgua(t1), ox = 58, oy = H - 40, w = W - ox - 18, h = oy - 18;
  const X = q => ox + q / qMax * w, Y = t => oy - (t - t0) / (t1 - t0) * h;
  g.strokeStyle = mut; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ox, 14); g.lineTo(ox, oy); g.lineTo(W - 10, oy); g.stroke();
  g.fillStyle = mut; g.font = '500 15px system-ui'; g.textAlign = 'right';
  for (const t of [-40, 0, 50, 100, 140]) { g.fillText(t + ' °C', ox - 6, Y(t) + 5); g.globalAlpha = .2; g.beginPath(); g.moveTo(ox, Y(t)); g.lineTo(W - 10, Y(t)); g.stroke(); g.globalAlpha = 1; }
  g.textAlign = 'center'; g.fillText('calor fornecido (J por grama) →', ox + w / 2, H - 12);
  const pts = [[0, -40], [calorAgua(0, 0), 0], [calorAgua(0), 0], [calorAgua(100, null, 0), 100], [calorAgua(100), 100], [qMax, 140]];
  g.strokeStyle = ac2; g.lineWidth = 3; g.beginPath(); pts.forEach(([q, t], i) => i ? g.lineTo(X(q), Y(t)) : g.moveTo(X(q), Y(t))); g.stroke();
  g.fillStyle = txt; g.font = '600 13px system-ui'; g.fillText('fusão', X((pts[1][0] + pts[2][0]) / 2), Y(0) - 10); g.fillText('ebulição', X((pts[3][0] + pts[4][0]) / 2), Y(100) - 10);
  const tc = Math.max(t0, Math.min(t1, T)), q = tc === 0 ? calorAgua(0, 0.5) : tc === 100 ? calorAgua(100, null, 0.5) : calorAgua(tc);
  g.fillStyle = ac; g.beginPath(); g.arc(X(q), Y(tc), 8, 0, 7); g.fill();
}

/* ---------- Roteiros ---------- */
const ROTEIROS = [
  { t: 'Quais elementos são líquidos?', n: 'Anos finais · EF05CI01', f() { modo('tabela'); M.tabela.cor = 'estado'; M.tabela.T = 298.15; M.tabela.atualizar(); painelLateral(); atualizarRelogio(); dica('A 25 °C, só o mercúrio (Hg) e o bromo (Br) são líquidos. Mova a temperatura para 30 °C: gálio e césio derretem.'); } },
  { t: 'Monte um átomo de carbono', n: 'Anos finais · EF09CI03', f() { M.atomo.modo = 'construir'; M.atomo.p = 1; M.atomo.n = 0; M.atomo.e = 1; modo('atomo'); dica('Adicione prótons até chegar a 6. Depois ajuste nêutrons e elétrons para formar o carbono-12 neutro.'); } },
  { t: 'Isótopos: carbono-12 e carbono-14', n: 'Anos finais · EF09CI03', f() { M.atomo.modo = 'construir'; M.atomo.p = 6; M.atomo.n = 8; M.atomo.e = 6; modo('atomo'); dica('Com 8 nêutrons é o carbono-14: radioativo, usado na datação de fósseis. Tire 2 nêutrons para chegar ao carbono-12.'); } },
  { t: 'A evolução do modelo atômico', n: 'Anos finais · EF09CI03', f() { M.atomo.modo = 'historico'; M.atomo.modelo = 'dalton'; modo('atomo'); dica('Avance pela linha do tempo na lateral: Dalton, Thomson, Rutherford, Bohr e o modelo quântico.'); } },
  { t: 'Por que a água é polar?', n: 'Anos finais e EM · EM13CNT307', f() { M.moleculas.id = 'h2o'; M.moleculas.estilo = 'bv'; modo('moleculas'); dica('Observe o ângulo de 104,5° e compare com o CO₂, que é linear.'); } },
  { t: 'Diamante e grafite: o mesmo carbono', n: 'Anos finais e EM', f() { M.moleculas.id = 'diamante'; modo('moleculas'); dica('Depois, abra o grafite: mesmo elemento, arranjos diferentes.'); } },
  { t: 'Lavoisier: nada se perde', n: 'Anos finais · EF09CI02', f() { M.reacoes.escolher('agua'); modo('reacoes'); dica('Com todos os coeficientes 1, sobra oxigênio de um lado. Balanceie e veja as massas ficarem iguais.'); } },
  { t: 'Vinagre + bicarbonato', n: 'Anos finais · EF06CI02', f() { M.reacoes.escolher('bicarbonato'); M.reacoes.coef = { r: [1, 1], p: [1, 1, 1] }; modo('reacoes'); dica('Essa já está balanceada. O gás carbônico (CO₂) forma as bolhas: é uma substância nova.'); } },
  { t: 'Do gelo ao vapor', n: 'Anos finais · EF09CI01', f() { M.estados.trocarSubstancia('agua'); M.estados.definirT(-20); modo('estados'); dica('Aumente a temperatura devagar e compare as partículas com a curva de aquecimento.'); } },
];
function painelRoteiros() {
  html($('#aba-simular'), `<h2>Roteiros guiados</h2><p class="muted">Cada roteiro prepara o laboratório numa situação para observar e discutir.</p>
    <div class="lista-btn" id="rots">${ROTEIROS.map((r, i) => `<button data-i="${i}"><b>${r.t}</b><small>${r.n}</small></button>`).join('')}</div>`);
  $$('#rots button').forEach(b => b.onclick = () => { ROTEIROS[+b.dataset.i].f(); aba('explorar'); });
}

/* ---------- BNCC ---------- */
function painelBNCC() {
  const nomes = { tabela: 'Tabela periódica', atomo: 'Átomo', moleculas: 'Moléculas', reacoes: 'Reações', estados: 'Estados físicos' };
  html($('#aba-bncc'), `<h2>Habilidades da BNCC</h2><p class="muted">Habilidades que este laboratório ajuda a desenvolver (texto oficial).</p>
    ${C.BNCC.map(b => `<div class="bncc-item"><header><span class="cod">${b[0]}</span><small>${b[1]}</small></header><p>${b[2]}</p><button class="btn" data-m="${b[3]}">Abrir: ${nomes[b[3]]}</button></div>`).join('')}
    <p class="fonte">Fonte: ${C.FONTES.bncc[0]}.</p>`);
  $$('#aba-bncc button[data-m]').forEach(b => b.onclick = () => { modo(b.dataset.m); aba('explorar'); });
}

/* ---------- Quiz ---------- */
function painelQuiz() {
  const el = $('#aba-quiz'), q = S.quiz;
  if (!q) {
    let rec = null; try { rec = JSON.parse(localStorage.getItem('lq3d.quiz') || 'null'); } catch (e) { }
    html(el, `<h2>Quiz</h2><p class="muted">Escolha o nível. São 8 perguntas, com explicação depois de cada resposta.</p>
      <div class="lista-btn"><button data-n="1"><b>Anos iniciais</b><small>1º ao 5º ano</small></button><button data-n="2"><b>Anos finais</b><small>6º ao 9º ano</small></button>
      <button data-n="3"><b>Ensino Médio</b><small>aprofundamento</small></button><button data-n="0"><b>Misturado</b><small>todos os níveis</small></button></div>
      ${rec ? `<p class="mini" style="margin-top:12px">Seu melhor resultado neste aparelho: ${rec.a} de ${rec.t}.</p>` : ''}`);
    $$('button[data-n]', el).forEach(b => b.onclick = () => {
      const n = +b.dataset.n; let banco = C.QUIZ.filter(x => !n || x.n === n);
      if (n && banco.length < 8) banco = banco.concat(embaralhar(C.QUIZ.filter(x => !banco.includes(x) && Math.abs(x.n - n) === 1)).slice(0, 8 - banco.length));
      S.quiz = { lista: embaralhar(banco).slice(0, 8).map(x => ({ ...x, ordem: embaralhar([0, 1, 2, 3]) })), i: 0, acertos: 0 }; painelQuiz();
    });
    return;
  }
  if (q.i >= q.lista.length) {
    try { const r = JSON.parse(localStorage.getItem('lq3d.quiz') || 'null'); if (!r || q.acertos / q.lista.length > r.a / r.t) localStorage.setItem('lq3d.quiz', JSON.stringify({ a: q.acertos, t: q.lista.length })); } catch (e) { }
    html(el, `<h2>Resultado</h2><div class="placar"><div><b>${q.acertos}/${q.lista.length}</b><small>acertos</small></div><div><b>${Math.round(100 * q.acertos / q.lista.length)}%</b><small>aproveitamento</small></div></div>
      <p style="margin-top:14px">${q.acertos >= 7 ? 'Excelente! Você domina o assunto.' : q.acertos >= 5 ? 'Bom resultado! Revise as explicações das que errou.' : 'Continue explorando os módulos e tente de novo.'}</p><button class="btn pri bloco" id="qNovo">Novo quiz</button>`);
    $('#qNovo').onclick = () => { S.quiz = null; painelQuiz(); }; return;
  }
  const it = q.lista[q.i];
  html(el, `<p class="mini">Pergunta ${q.i + 1} de ${q.lista.length}</p><div class="q-prog"><span style="width:${100 * q.i / q.lista.length}%"></span></div>
    <h3 style="font-size:1.08rem">${it.p}</h3><div class="opcoes">${it.ordem.map(k => `<button data-k="${k}">${it.o[k]}</button>`).join('')}</div><div id="qFb"></div>`);
  $$('.opcoes button', el).forEach(b => b.onclick = () => {
    const k = +b.dataset.k, ok = k === it.c; if (ok) q.acertos++;
    $$('.opcoes button', el).forEach(x => { x.disabled = true; if (+x.dataset.k === it.c) x.classList.add('certa'); else if (x === b) x.classList.add('errada'); });
    html($('#qFb'), `<div class="feedback"><b class="${ok ? 'ok' : 'er'}">${ok ? 'Correto!' : 'Não foi dessa vez.'}</b> ${it.e}</div><button class="btn pri bloco" id="qProx">${q.i + 1 < q.lista.length ? 'Próxima' : 'Ver resultado'}</button>`);
    $('#qProx').onclick = () => { q.i++; painelQuiz(); };
  });
}

/* ---------- Desafio ---------- */
const ALVOS_MONTAR = [
  { p: 6, n: 6, e: 6, nome: 'Carbono-12 neutro' }, { p: 6, n: 7, e: 6, nome: 'Carbono-13 neutro' }, { p: 1, n: 1, e: 1, nome: 'Deutério (hidrogênio-2) neutro' },
  { p: 2, n: 2, e: 2, nome: 'Hélio-4 neutro' }, { p: 11, n: 12, e: 10, nome: 'Íon sódio Na⁺ (sódio-23)' }, { p: 17, n: 18, e: 18, nome: 'Íon cloreto Cl⁻ (cloro-35)' },
  { p: 8, n: 8, e: 10, nome: 'Íon óxido O²⁻ (oxigênio-16)' }, { p: 20, n: 20, e: 18, nome: 'Íon cálcio Ca²⁺ (cálcio-40)' }, { p: 19, n: 20, e: 19, nome: 'Potássio-39 neutro' }, { p: 7, n: 7, e: 7, nome: 'Nitrogênio-14 neutro' },
];
const ACHAR = ['H', 'He', 'C', 'N', 'O', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Fe', 'Cu', 'Zn', 'Ag', 'Sn', 'I', 'Au', 'Hg', 'Pb', 'U', 'Ne', 'F', 'Li', 'Ni', 'Pt'];
function painelDesafio() {
  const el = $('#aba-desafio'), d = S.desafio;
  if (!d) {
    html(el, `<h2>Desafios</h2><p class="muted">Quanto mais rápido, mais pontos.</p><div class="lista-btn">
      <button data-t="achar"><b>Encontre o elemento</b><small>10 rodadas · pistas pelo nome, símbolo ou número atômico</small></button>
      <button data-t="montar"><b>Monte o átomo ou o íon</b><small>6 rodadas · prótons, nêutrons e elétrons</small></button></div>`);
    $$('button[data-t]', el).forEach(b => b.onclick = () => iniciarDesafio(b.dataset.t)); return;
  }
  if (d.i >= d.alvos.length) {
    d.ativo = false;
    html(el, `<h2>Fim do desafio</h2><div class="placar"><div><b>${d.acertos}/${d.alvos.length}</b><small>acertos</small></div><div><b>${d.pontos}</b><small>pontos</small></div></div><button class="btn pri bloco" style="margin-top:14px" id="dNovo">Jogar de novo</button>`);
    $('#dNovo').onclick = () => { S.desafio = null; painelDesafio(); }; return;
  }
  const alvo = d.alvos[d.i];
  if (d.tipo === 'achar') {
    html(el, `<p class="mini">Rodada ${d.i + 1} de ${d.alvos.length} · ${d.pontos} pontos</p><div class="q-prog"><span style="width:${100 * d.i / d.alvos.length}%"></span></div>
      <p style="margin:0">Toque na tabela no elemento:</p><div class="alvo">${alvo.pista}</div><div id="dFb">${d.resp ? '' : '<p class="mini">A cor e a altura das peças não mudam a resposta.</p>'}</div>`);
    if (d.resp) mostrarResp();
  } else {
    const a = M.atomo, ok = a.modo === 'construir' && a.p === alvo.p && a.n === alvo.n && a.e === alvo.e;
    html(el, `<p class="mini">Rodada ${d.i + 1} de ${d.alvos.length} · ${d.pontos} pontos</p><div class="q-prog"><span style="width:${100 * d.i / d.alvos.length}%"></span></div>
      <p style="margin:0">Monte com os contadores da lateral:</p><div class="alvo">${alvo.nome}</div>
      <dl class="kv"><dt>Agora</dt><dd>${a.p} p · ${a.n} n · ${a.e} e</dd></dl>
      <button class="btn pri bloco" style="margin-top:10px" id="dConf">Conferir</button><div id="dFb"></div>`);
    $('#dConf').onclick = () => {
      const pts = ok ? 100 + Math.max(0, Math.round(60 - (performance.now() - d.t0) / 1000 * 2)) : 0;
      if (ok) { d.acertos++; d.pontos += pts; }
      html($('#dFb'), `<div class="feedback" style="margin-top:10px"><b class="${ok ? 'ok' : 'er'}">${ok ? `Isso! +${pts} pontos` : 'Ainda não.'}</b> ${ok ? '' : `Resposta: ${alvo.p} prótons, ${alvo.n} nêutrons e ${alvo.e} elétrons. Prótons definem o elemento; A = prótons + nêutrons; carga = prótons − elétrons.`}</div><button class="btn pri bloco" id="dProx">${d.i + 1 < d.alvos.length ? 'Próximo' : 'Ver resultado'}</button>`);
      $('#dConf').disabled = true;
      $('#dProx').onclick = () => { d.i++; d.t0 = performance.now(); painelDesafio(); };
    };
  }
}
function iniciarDesafio(tipo) {
  if (tipo === 'achar') {
    const alvos = embaralhar(ACHAR).slice(0, 10).map((s, k) => { const e = elS(s), t = k % 3; return { e, pista: t === 0 ? esc(e.n) : t === 1 ? `símbolo <b>${e.s}</b>` : `número atômico <b>${e.z}</b>` }; });
    S.desafio = { tipo, alvos, i: 0, acertos: 0, pontos: 0, ativo: true, t0: performance.now() };
    S.elem = null; M.tabela.selecionar(null); modo('tabela');
  } else {
    S.desafio = { tipo, alvos: embaralhar(ALVOS_MONTAR).slice(0, 6), i: 0, acertos: 0, pontos: 0, ativo: true, t0: performance.now() };
    M.atomo.modo = 'construir'; M.atomo.p = 1; M.atomo.n = 0; M.atomo.e = 1; modo('atomo');
  }
  aba('desafio');
}
function responderDesafio(e) {
  const d = S.desafio; if (d.resp) return;
  const alvo = d.alvos[d.i], ok = e === alvo.e, pts = ok ? 100 + Math.max(0, Math.round(50 - (performance.now() - d.t0) / 1000 * 3)) : 0;
  if (ok) { d.acertos++; d.pontos += pts; }
  d.resp = { ok, pts, tocou: e }; M.tabela.selecionar(alvo.e); mostrarResp();
}
function mostrarResp() {
  const d = S.desafio, r = d.resp, alvo = d.alvos[d.i];
  html($('#dFb'), `<div class="feedback"><b class="${r.ok ? 'ok' : 'er'}">${r.ok ? `Acertou! +${r.pts} pontos` : 'Não foi esse.'}</b> ${r.ok ? '' : `Você tocou em ${esc(r.tocou.n)} (${r.tocou.s}, Z = ${r.tocou.z}). O alvo, ${esc(alvo.e.n)} (${alvo.e.s}, Z = ${alvo.e.z}), está destacado: grupo ${alvo.e.g || '—'}, período ${alvo.e.p}.`}</div>
    <button class="btn pri bloco" id="dProx">${d.i + 1 < d.alvos.length ? 'Próximo' : 'Ver resultado'}</button>`);
  $('#dProx').onclick = () => { d.i++; d.resp = null; d.t0 = performance.now(); M.tabela.selecionar(null); painelDesafio(); };
}

/* ---------- Saiba mais ---------- */
function painelSaiba() {
  const link = f => f[1] ? `<a href="${f[1]}" target="_blank" rel="noopener">${esc(f[0])}</a>` : esc(f[0]);
  html($('#aba-saiba'), `<h2>Saiba mais</h2>
    <div class="cartao"><h3>Glossário</h3><dl class="glossario">${C.GLOSSARIO.map(g => `<dt>${g[0]}</dt><dd>${g[1]}</dd>`).join('')}</dl></div>
    <div class="cartao"><h3>Como os dados foram tratados</h3><p class="mini">Massas atômicas: pesos atômicos padrão da IUPAC com 2 casas decimais; para elementos cujo peso varia na natureza (como H, C, O, S e Cl), o valor convencional da IUPAC. Entre colchetes, o número de massa do isótopo mais estável dos elementos sem peso atômico padrão. Estados físicos: comparação da temperatura escolhida com os pontos de fusão e ebulição a 1 atm; hélio, carbono e arsênio têm tratamento especial (veja as notas nos cartões). Densidade de gases a 0 °C e 1 atm. Distribuição em camadas: obtida da configuração eletrônica de cada elemento.</p></div>
    <div class="cartao"><h3>Dados e créditos</h3><ul class="creditos" style="padding-left:18px;margin:0">${C.CREDITOS.map(c => `<li><b>${c[0]}:</b> ${c[2] ? `<a href="${c[2]}" target="_blank" rel="noopener">${esc(c[1])}</a>` : esc(c[1])}</li>`).join('')}</ul></div>
    <div class="cartao"><h3>Fontes</h3><ul class="fontes-lista" style="padding-left:18px;margin:0">${Object.values(C.FONTES).map(f => `<li>${link(f)}</li>`).join('')}</ul></div>`);
}
