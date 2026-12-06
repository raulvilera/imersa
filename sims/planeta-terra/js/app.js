/* =========================================================================
   PLANETA TERRA 3D — Interface
   ========================================================================= */
import { Globo, ll2v, pontoNoPoligono, distKm, CLASSES, CAMADAS, R_KM } from './globo.js';
import * as A from './astro.js';
import * as C from './conteudo.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const html = (el, h) => { el.innerHTML = h; return el; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- formatação ---------- */
const nf = (x, d = 0) => Number(x).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const fLat = l => `${nf(Math.abs(l), 2)}° ${l >= 0 ? 'N' : 'S'}`;
const fLon = l => `${nf(Math.abs(l), 2)}° ${l >= 0 ? 'L' : 'O'}`;
const fHora = h => { h = ((h % 24) + 24) % 24; let H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { H = (H + 1) % 24; M = 0; } return `${String(H).padStart(2, '0')}:${String(M).padStart(2, '0')}`; };
const fDur = h => { let H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { H++; M = 0; } return `${H} h ${String(M).padStart(2, '0')} min`; };
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fData = d => `${d.getUTCDate()} ${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
const fDataHora = d => `${fData(d)} · ${fHora(d.getUTCHours() + d.getUTCMinutes() / 60)} UTC`;
const fUTC = o => o === 0 ? 'UTC±0' : `UTC${o > 0 ? '+' : '−'}${Math.abs(o)}`;

/* ---------- estado ---------- */
const S = {
  modo: 'globo', aba: 'explorar',
  camadas: { nuvens: true, fronteiras: true, grade: false, paralelos: true, luzes: true, fusos: false, nomesPlacas: true, div: true, conv: true, trans: true },
  relevo: 0, crostaExag: false,
  sel: null,          // { lat, lon, pais, placa }
  limite: null,       // segmento de placa escolhido
  camada: null,       // camada interna escolhida
  desafio: null, quiz: null,
};
let G;                          // Globo
const PAISES = window.PAISES;
const NOME_PLACA = c => 'Placa ' + (window.PLACAS_NOMES[c] || c);

/* bounding boxes dos países e das placas para busca rápida */
function bbox(polys) {
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  for (const poly of polys) for (const ring of poly) for (let k = 0; k < ring.length; k += 2) { const x = ring[k], y = ring[k + 1]; if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y; }
  return [a / 10, b / 10, c / 10, d / 10];
}
/* anéis que cruzam o antimeridiano (Rússia, Fiji, Placa do Pacífico…) ficam contínuos em longitude */
function desenrolar(lista) { for (const it of lista) for (const poly of it.p) for (const r of poly) for (let k = 2; k < r.length; k += 2) { while (r[k] - r[k - 2] > 1800) r[k] -= 3600; while (r[k] - r[k - 2] < -1800) r[k] += 3600; } }
desenrolar(PAISES); desenrolar(window.PLACAS_POL);
PAISES.forEach(p => p.bb = bbox(p.p));
window.PLACAS_POL.forEach(p => p.bb = bbox(p.p));
function noPoligonos(lat, lon, item) {
  const [a, b, c, d] = item.bb;
  if (lat < c || lat > d) return false;
  for (const L of [lon, lon + 360, lon - 360]) {
    if (L < a || L > b) continue;
    if (item.p.some(poly => pontoNoPoligono(L, lat, poly))) return true;
  }
  return false;
}
const paisEm = (lat, lon) => PAISES.findIndex(p => noPoligonos(lat, lon, p));
const placaEm = (lat, lon) => window.PLACAS_POL.findIndex(p => noPoligonos(lat, lon, p));
function centro(polys) {
  // centro do maior anel (média 3D dos vértices, projetada na esfera)
  let melhor = null, n = 0;
  for (const poly of polys) if (poly[0].length > n) { n = poly[0].length; melhor = poly[0]; }
  let x = 0, y = 0, z = 0;
  for (let k = 0; k < melhor.length; k += 2) { const v = ll2v(melhor[k + 1] / 10, melhor[k] / 10, 1); x += v.x; y += v.y; z += v.z; }
  const l = Math.hypot(x, y, z) || 1;
  return { lat: Math.asin(y / l) * A.DEG, lon: Math.atan2(x, z) * A.DEG };
}
function limiteMaisProximo(lat, lon) {
  let best = null, dm = 1e9;
  for (const s of G.segs) { const d = distKm(lat, lon, s.la, s.lo); if (d < dm) { dm = d; best = s; } }
  return { seg: best, dist: dm };
}
function estatPar(a, b, classes) {
  const v = G.segs.filter(s => (s.par === `${a}-${b}` || s.par === `${b}-${a}`) && (!classes || classes.includes(CLASSES[s.cl].cod))).map(s => s.vel).sort((x, y) => x - y);
  if (!v.length) return null;
  return { n: v.length, med: v[Math.floor(v.length / 2)], min: v[0], max: v[v.length - 1] };
}
const nomePar = par => par.split('-').map(NOME_PLACA).join(' e a ');

/* ---------- inicialização ---------- */
G = new Globo($('#palco'), {
  progresso: f => { $('#cargaBarra').style.width = Math.round(f * 100) + '%'; },
  pronto: iniciar,
});

function iniciar() {
  window.__pt = { G, S };
  $('#carregando').classList.add('some');
  setTimeout(() => $('#carregando').remove(), 600);
  criarRotulos();
  ligarTopo();
  aplicarCamadas();
  G.aoQuadro = aoQuadro;
  modo('globo');
  aba('explorar');
  dica('Toque em qualquer lugar do globo para ver coordenadas, país e placa tectônica.');
}

/* ---------- rótulos ---------- */
function rotulo(txt, cls, cfg) {
  const el = document.createElement('div'); el.className = 'rot ' + cls;
  el.innerHTML = `<span>${txt}</span>`; $('#rotulos').appendChild(el);
  return Object.assign({ el }, cfg);
}
let rotSol;
function criarRotulos() {
  const L = [];
  for (const c of window.PLACAS_GRANDES) {
    const i = window.PLACAS_POL.findIndex(p => p.c === c); if (i < 0) continue;
    const ce = centro(window.PLACAS_POL[i].p);
    if (c === 'PA') { ce.lat = -5; ce.lon = -150; }
    if (c === 'AN') { ce.lat = -75; ce.lon = 60; }
    L.push(rotulo(esc(window.PLACAS_NOMES[c]), 'placa', { lat: ce.lat, lon: ce.lon, r: 1.01, ativo: () => S.modo === 'placas' && S.camadas.nomesPlacas }));
  }
  for (const p of G.paralelosEsp) for (const lon of [-28, 152]) {
    L.push(rotulo(p.nome, 'paralelo', { lat: p.lat, lon, r: 1.004, ativo: () => (S.modo === 'globo' || S.modo === 'sol') && S.camadas.paralelos }));
  }
  L.push(rotulo('Meridiano de Greenwich', 'paralelo', { lat: 51, lon: 0, r: 1.004, ativo: () => (S.modo === 'globo' || S.modo === 'sol') && S.camadas.paralelos }));
  rotSol = rotulo('☀ Sol a pino', 'sol', { lat: 0, lon: 0, r: 1.06, ativo: () => S.modo === 'sol' });
  L.push(rotSol);
  for (let k = -12; k <= 12; k++) {
    if (k === -12) continue;
    L.push(rotulo(fUTC(k), 'paralelo', { lat: 2, lon: k * 15 - 3, r: 1.004, ativo: () => S.modo === 'sol' && S.camadas.fusos }));
  }
  // interior
  for (const c of CAMADAS) {
    const info = C.CAMADAS_INFO[c.id];
    const el = rotulo(info.nome, 'camada', {
      sempre: true, ativo: () => S.modo === 'interior',
      mundo: () => {
        const lim = G.limitesInterior || CAMADAS.map(x => [x.r0, x.r1]); const i = CAMADAS.indexOf(c);
        const rm = (c.id === 'crosta' ? lim[i][1] : (lim[i][0] + lim[i][1]) / 2) / R_KM;
        const [face, ang] = { 'crosta': ['a', 62], 'manto-superior': ['b', 48], 'manto-inferior': ['a', 18], 'nucleo-externo': ['b', 4], 'nucleo-interno': ['a', -35] }[c.id];
        const t = ang * A.RAD, v = ll2v(0, 0, 1);
        return face === 'a' ? v.set(0.002, rm * Math.sin(t), rm * Math.cos(t)) : v.set(rm * Math.cos(t), rm * Math.sin(t), 0.002);
      },
    });
    el.el.style.setProperty('--c', c.c1);
    L.push(el);
  }
  // órbita
  const ano = new Date().getUTCFullYear();
  const marcos = A.marcosDoAno(ano);
  for (const m of marcos) {
    const s = A.sol(m.data);
    const p = G.posOrbita(s.lambda, s.dist);
    L.push(rotulo(`${m.nome}<br><small>≈ ${fData(m.data)}</small>`, 'marco', { sempre: true, mundo: () => p.clone().setY(0.62), ativo: () => S.modo === 'orbita' }));
    G.marcoOrbita(p);
  }
  L.push(rotulo('Sol', 'marco', { sempre: true, mundo: () => G.scene.position.clone().setY(1.35), ativo: () => S.modo === 'orbita' }));
  L.push(rotulo('Terra', 'marco', { sempre: true, mundo: () => G.terraO.position.clone().setY(-1.05), ativo: () => S.modo === 'orbita' }));
  L.push(rotulo('Tamanhos e distâncias fora de escala', 'escala', { sempre: true, mundo: () => G.scene.position.clone().set(0, -0.2, 7.2), ativo: () => S.modo === 'orbita' && S.vistaOrb !== 'perto' }));
  L.push(rotulo('☀ luz do Sol vem daqui', 'sol', { sempre: true, mundo: () => G.terraO.position.clone().multiplyScalar(0.62), ativo: () => S.modo === 'orbita' && S.vistaOrb === 'perto' }));
  G.rotulos(L);
}

/* ---------- topo, abas e ferramentas ---------- */
function ligarTopo() {
  $$('.aba').forEach(b => b.onclick = () => aba(b.dataset.aba));
  $$('.modulos button').forEach(b => b.onclick = () => { modo(b.dataset.modo); aba('explorar'); });
  $('#btnTema').onclick = () => {
    const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t; try { localStorage.setItem('pt3d.tema', t); } catch (e) { }
  };
  $('#btnFoto').onclick = () => { const a = document.createElement('a'); a.href = G.foto(); a.download = 'planeta-terra-3d.png'; a.click(); };
  $('#btnTela').onclick = () => { document.body.classList.toggle('tela-cheia'); setTimeout(() => G.redimensionar(), 50); };
  $('#btnReset').onclick = () => visaoInicial();
  $('#btnAjustes').onclick = () => document.body.classList.toggle('ajustes-abertos');
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('tela-cheia', 'ajustes-abertos'); G.redimensionar(); } });
  // busca de países
  const inp = $('#busca'), sug = $('#sugestoes');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  inp.oninput = () => {
    const q = norm(inp.value.trim()); if (!q) { sug.hidden = true; return; }
    const res = PAISES.map((p, i) => ({ p, i })).filter(x => norm(x.p.n).includes(q)).sort((a, b) => norm(a.p.n).indexOf(q) - norm(b.p.n).indexOf(q)).slice(0, 8);
    sug.innerHTML = res.map(x => `<button data-i="${x.i}">${esc(x.p.n)}</button>`).join('') || '<div class="mini" style="padding:8px 12px">Nenhum país encontrado</div>';
    sug.hidden = false;
    $$('button', sug).forEach(b => b.onclick = () => { irParaPais(+b.dataset.i); sug.hidden = true; inp.value = ''; });
  };
  inp.onkeydown = e => { if (e.key === 'Enter') { const b = $('button', sug); if (b) b.click(); } };
  document.addEventListener('click', e => { if (!e.target.closest('.busca-wrap')) sug.hidden = true; });
  // toque no globo (distingue toque de arraste)
  const cv = G.renderer.domElement; let p0 = null;
  cv.addEventListener('pointerdown', e => { p0 = [e.clientX, e.clientY]; G.controls.autoRotate = false; });
  cv.addEventListener('pointerup', e => { if (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 6) tocar(e.clientX, e.clientY); p0 = null; });
}
function dica(t, ms = 5200) { const d = $('#dica'); d.textContent = t; d.hidden = false; clearTimeout(dica._t); dica._t = setTimeout(() => d.hidden = true, ms); }

function aba(a) {
  S.aba = a;
  $$('.aba').forEach(b => b.classList.toggle('ativo', b.dataset.aba === a));
  $$('.conteudo-aba').forEach(c => c.hidden = c.id !== 'aba-' + a);
  ({ explorar: painelExplorar, simular: painelRoteiros, bncc: painelBNCC, quiz: painelQuiz, desafio: painelDesafio, saiba: painelSaiba })[a]();
  $('#painel').scrollTop = 0;
}

function visaoInicial() {
  if (S.modo === 'orbita') { S.vistaOrb = 'sistema'; G.vistaOrbita(false); }
  else if (S.modo === 'interior') G.voarPara(ll2v(24, 38, 3.2));
  else if (S.modo === 'placas') G.voarPara(ll2v(-10, -30, 3.4));
  else if (S.modo === 'sol') { const s = G.solAtual || A.sol(G.data); G.voarPara(ll2v(s.dec * 0.6, s.lonSub - 78, 3.4)); }
  else G.voarPara(ll2v(-12, -50, 3.4));
}

/* ---------- módulos ---------- */
function modo(m) {
  if (S.desafio && S.desafio.ativo && m !== (S.desafio.tipo === 'placas' ? 'placas' : 'globo')) S.desafio.ativo = false;
  S.modo = m;
  $$('.modulos button').forEach(b => b.classList.toggle('ativo', b.dataset.modo === m));
  G.modo(m);
  if (m === 'sol' || m === 'orbita') { G.iluminacao = 'real'; }
  if (m === 'interior') { G.iluminacao = 'uniforme'; S.sel = null; G.colocarPino(null); }
  if (m === 'placas') G.iluminacao = S._ilumPlacas || 'uniforme';
  if (m === 'globo') G.iluminacao = S._ilumGlobo || 'real';
  G.selecionar(null);
  if (m === 'globo' && S.sel && S.sel.pais >= 0) G.selecionar('pais', S.sel.pais);
  if (m === 'orbita' && S.vistaOrb === 'perto') S.vistaOrb = 'sistema';
  if (m === 'placas' && S.sel && S.sel.placa >= 0) G.selecionar('placa', S.sel.placa);
  aplicarCamadas();
  painelLateral();
  visaoInicial();
  if (S.aba === 'explorar') painelExplorar();
}

function aplicarCamadas() {
  const c = S.camadas, m = S.modo;
  const sup = m === 'globo' || m === 'sol';
  G.nuvens.visible = c.nuvens && (m === 'globo' || m === 'sol');
  G.camadas.fronteiras.visible = c.fronteiras && (sup || m === 'placas');
  G.camadas.grade.visible = c.grade && sup;
  G.camadas.paralelos.visible = c.paralelos && sup;
  G.camadas.fusos.visible = c.fusos && m === 'sol';
  G.camadas.placas.visible = m === 'placas';
  G.uni.uLuzes.value = c.luzes ? 1 : 0;
  G.uni.uRelevo.value = (m === 'interior' || m === 'orbita') ? 0 : S.relevo * 6500 / 6371000;  // relevo.png: 0–255 = 0–6.500 m
  const lift = 1 + G.uni.uRelevo.value * 0.5;
  for (const k of ['fronteiras', 'grade', 'paralelos', 'fusos', 'placas']) G.camadas[k].scale.setScalar(lift);
  // filtro por tipo de limite de placa: refaz as cores (transparente = escondido)
  const linha = G.camadas.placas.children[0];
  if (linha) {
    const cores = [];
    for (const s of G.segs) {
      const gr = CLASSES[s.cl].grupo; const on = c[gr];
      const k = on ? 1 : 0;
      const col = { div: [0.204, 0.827, 0.773], conv: [1, 0.353, 0.31], trans: [1, 0.824, 0.247] }[gr];
      cores.push(col[0] * k, col[1] * k, col[2] * k, col[0] * k, col[1] * k, col[2] * k);
    }
    linha.geometry.setColors(cores);
  }
  if (S.sel) G.colocarPino(S.sel.lat, S.sel.lon);
}

/* ---------- controles da lateral ---------- */
function chave(id, rotulo, cor) {
  return `<label class="chave"><span>${cor ? `<i class="cor" style="background:${cor}"></i>` : ''}${rotulo}</span><input type="checkbox" data-c="${id}" ${S.camadas[id] ? 'checked' : ''}></label>`;
}
function controlesTempo(orbita) {
  const d = G.data, ano = d.getUTCFullYear();
  const doy = Math.floor((Date.UTC(ano, d.getUTCMonth(), d.getUTCDate()) - Date.UTC(ano, 0, 1)) / 86400000) + 1;
  const ndias = ((ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0) ? 366 : 365;
  const h = d.getUTCHours() + d.getUTCMinutes() / 60;
  const marcos = A.marcosDoAno(ano);
  return `
    <section>
      <h3>Data e hora (UTC)</h3>
      <label class="campo">Dia do ano <span class="val" id="vDia">${fData(d)}</span>
        <input type="range" id="rDia" min="1" max="${ndias}" value="${doy}"></label>
      ${orbita ? '' : `<label class="campo">Hora (UTC) <span class="val" id="vHora">${fHora(h)}</span>
        <input type="range" id="rHora" min="0" max="1439" step="5" value="${Math.round(h * 60)}"></label>`}
      <div class="seg" id="vel">
        <button data-v="0" title="Pausar">❚❚</button>
        ${orbita ? '<button data-v="24">1 dia/s</button><button data-v="240">10 dias/s</button>' : '<button data-v="0.5">30 min/s</button><button data-v="6">6 h/s</button><button data-v="24">1 dia/s</button>'}
      </div>
      <button class="btn bloco" id="btnAgora">Voltar para agora</button>
    </section>
    <section>
      <h3>Datas marcantes de ${ano}</h3>
      <div class="lista-btn" id="marcos">${marcos.map((m, i) => `<button data-i="${i}">${m.nome}<small>≈ ${fData(m.data)}, ${fHora(m.data.getUTCHours() + m.data.getUTCMinutes() / 60)} UTC</small></button>`).join('')}</div>
      <p class="mini" style="margin-top:8px">Calculadas pela posição do Sol (algoritmo do Astronomical Almanac); erro típico de poucos minutos.</p>
    </section>`;
}
function ligarTempo() {
  const rD = $('#rDia'), rH = $('#rHora');
  const aplicar = () => {
    const ano = G.data.getUTCFullYear();
    const min = rH ? +rH.value : (G.data.getUTCHours() * 60 + G.data.getUTCMinutes());
    G.tempoReal = false;
    G.data = new Date(Date.UTC(ano, 0, 1) + (+rD.value - 1) * 86400000 + min * 60000);
    atualizarTempoUI(true);
  };
  rD.oninput = aplicar; if (rH) rH.oninput = aplicar;
  $$('#vel button').forEach(b => b.onclick = () => {
    G.tempoReal = false; G.velocidade = +b.dataset.v;
    $$('#vel button').forEach(x => x.classList.toggle('ativo', x === b));
  });
  $('#btnAgora').onclick = () => { G.tempoReal = true; G.velocidade = 0; $$('#vel button').forEach(x => x.classList.remove('ativo')); };
  const marcos = A.marcosDoAno(G.data.getUTCFullYear());
  $$('#marcos button').forEach(b => b.onclick = () => irParaData(marcos[+b.dataset.i].data));
}
function irParaData(d) {
  G.tempoReal = false; G.velocidade = 0; G.data = new Date(d.getTime());
  $$('#vel button').forEach(x => x.classList.remove('ativo'));
  atualizarTempoUI(true);
  if (S.modo === 'sol') { const s = A.sol(G.data); G.voarPara(ll2v(s.dec * 0.6, s.lonSub - 78, 3.4)); }
}
function atualizarTempoUI(forcar) {
  const d = G.data, ano = d.getUTCFullYear();
  const rD = $('#rDia'), rH = $('#rHora');
  if (rD) {
    const doy = Math.floor((Date.UTC(ano, d.getUTCMonth(), d.getUTCDate()) - Date.UTC(ano, 0, 1)) / 86400000) + 1;
    if (forcar || document.activeElement !== rD) rD.value = doy;
    $('#vDia').textContent = fData(d);
  }
  if (rH) {
    const min = d.getUTCHours() * 60 + d.getUTCMinutes();
    if (forcar || document.activeElement !== rH) rH.value = min;
    $('#vHora').textContent = fHora(min / 60);
  }
}

function painelLateral() {
  const el = $('#lateral'), m = S.modo;
  let h = '';
  if (m === 'globo') {
    h = `<section><h3>Iluminação</h3>
      <div class="seg" id="ilum"><button data-i="real">Sol de agora</button><button data-i="uniforme">Dia em tudo</button></div>
      <p class="mini">"Sol de agora" mostra onde é dia e onde é noite neste instante.</p></section>
      <section><h3>Camadas</h3>
      ${chave('nuvens', 'Nuvens')}${chave('fronteiras', 'Fronteiras e costas')}${chave('paralelos', 'Equador, trópicos e círculos polares')}${chave('grade', 'Grade de 15° (paralelos e meridianos)')}${chave('luzes', 'Luzes das cidades à noite')}
      </section>
      <section><h3>Relevo em 3D</h3>
      <label class="campo">Exagero vertical <span class="val" id="vRel">${S.relevo ? '×' + S.relevo : 'desligado'}</span>
      <input type="range" id="rRel" min="0" max="60" step="5" value="${S.relevo}"></label>
      <p class="aviso-escala">Na escala real (×1), o Everest (8.848,86 m) teria só 0,14% do raio da Terra: o relevo seria quase invisível. Com ×40, as altitudes são desenhadas 40 vezes maiores. O relevo usa a grade ETOPO (NOAA), com células de ≈ 37 km.</p></section>`;
  } else if (m === 'sol') {
    h = controlesTempo(false) + `<section><h3>Camadas</h3>${chave('fusos', 'Fusos horários teóricos (15°)', '#d9b8ff')}${chave('paralelos', 'Equador, trópicos e círculos polares')}${chave('nuvens', 'Nuvens')}${chave('luzes', 'Luzes das cidades à noite')}${chave('fronteiras', 'Fronteiras')}</section>`;
  } else if (m === 'orbita') {
    h = `<section><h3>Visão</h3><div class="seg" id="vistaOrb"><button data-v="sistema">Órbita inteira</button><button data-v="perto">Terra de perto</button></div>
      <p class="mini">"Terra de perto" acompanha o planeta na órbita: observe o eixo inclinado e qual hemisfério recebe mais luz.</p></section>` + controlesTempo(true) + `<section><p class="aviso-escala">Tamanhos e distâncias fora de escala. A forma da órbita é a real: uma elipse quase circular (excentricidade 0,0167).</p></section>`;
  } else if (m === 'placas') {
    h = `<section><h3>Tipos de limite</h3>
      ${chave('div', 'Divergente (afastamento)', 'var(--div)')}${chave('conv', 'Convergente (aproximação)', 'var(--conv)')}${chave('trans', 'Transformante (lateral)', 'var(--trans)')}
      </section><section><h3>Camadas</h3>${chave('nomesPlacas', 'Nomes das placas principais')}${chave('fronteiras', 'Fronteiras dos países')}</section>
      <section><h3>Iluminação</h3><div class="seg" id="ilum"><button data-i="uniforme">Dia em tudo</button><button data-i="real">Sol de agora</button></div></section>
      <section><h3>Ir para</h3><div class="lista-btn" id="irPara">
        <button data-l="-15,-15">Dorsal Mesoatlântica</button><button data-l="-22,-72">Andes (subducção)</button>
        <button data-l="30,84">Himalaia (colisão)</button><button data-l="36,-121">Falha de San Andreas</button>
        <button data-l="0,37">Rifte do Leste Africano</button><button data-l="-20,-175">Fossa de Tonga</button></div></section>`;
  } else if (m === 'interior') {
    h = `<section><h3>Camadas internas</h3><div class="lista-btn" id="listaCam">${CAMADAS.slice().reverse().map(c => `<button data-c="${c.id}"><i class="cor" style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${c.c1};margin-right:6px"></i>${C.CAMADAS_INFO[c.id].nome}<small>${C.CAMADAS_INFO[c.id].prof}</small></button>`).join('')}</div></section>
      <section><h3>Escala</h3><div class="seg" id="escalaCrosta"><button data-e="0">Real</button><button data-e="1">Crosta ×10</button></div>
      <p class="mini">Na escala real, a crosta (≈ 35 km nos continentes) é uma linha finíssima. A opção ×10 engrossa só a crosta, para ela aparecer.</p></section>`;
  }
  html(el, h);
  $$('.chave input', el).forEach(i => i.onchange = () => { S.camadas[i.dataset.c] = i.checked; aplicarCamadas(); });
  const il = $('#ilum', el);
  if (il) { $$('button', il).forEach(b => { b.classList.toggle('ativo', b.dataset.i === G.iluminacao); b.onclick = () => { G.iluminacao = b.dataset.i; if (m === 'placas') S._ilumPlacas = b.dataset.i; else S._ilumGlobo = b.dataset.i; $$('button', il).forEach(x => x.classList.toggle('ativo', x === b)); }; }); }
  const rr = $('#rRel', el);
  if (rr) rr.oninput = () => { S.relevo = +rr.value; $('#vRel').textContent = S.relevo ? '×' + S.relevo : 'desligado'; aplicarCamadas(); };
  if (m === 'sol' || m === 'orbita') ligarTempo();
  const vo = $('#vistaOrb', el);
  if (vo) $$('button', vo).forEach(b => { b.classList.toggle('ativo', b.dataset.v === (S.vistaOrb || 'sistema')); b.onclick = () => { S.vistaOrb = b.dataset.v; G.vistaOrbita(b.dataset.v === 'perto'); $$('button', vo).forEach(x => x.classList.toggle('ativo', x === b)); }; });
  $$('#irPara button', el).forEach(b => b.onclick = () => { const [la, lo] = b.dataset.l.split(',').map(Number); G.olharPara(la, lo, 2.4); selecionarPonto(la, lo); });
  $$('#listaCam button', el).forEach(b => b.onclick = () => escolherCamada(b.dataset.c));
  const ec = $('#escalaCrosta', el);
  if (ec) $$('button', ec).forEach(b => { b.classList.toggle('ativo', (+b.dataset.e === 1) === S.crostaExag); b.onclick = () => { S.crostaExag = b.dataset.e === '1'; G.exagerarCrosta(S.crostaExag ? 10 : 1); $$('button', ec).forEach(x => x.classList.toggle('ativo', x === b)); }; });
}

/* ---------- toque ---------- */
function tocar(x, y) {
  const r = G.tocar(x, y);
  if (!r) return;
  if (r.camada) { escolherCamada(r.camada); return; }
  if (S.modo === 'interior') return;
  if (S.desafio && S.desafio.ativo) { responderDesafio(r.lat, r.lon); return; }
  selecionarPonto(r.lat, r.lon);
  document.body.classList.remove('ajustes-abertos');
}
function selecionarPonto(lat, lon) {
  const pais = paisEm(lat, lon), placa = placaEm(lat, lon);
  S.sel = { lat, lon, pais, placa };
  G.colocarPino(lat, lon);
  if (S.modo === 'placas') { G.selecionar('placa', placa); const lp = limiteMaisProximo(lat, lon); S.limite = lp.dist < 250 ? lp : null; }
  else if (S.modo === 'globo') G.selecionar('pais', pais);
  else G.selecionar(null);
  if (S.aba !== 'explorar') aba('explorar'); else painelExplorar();
}
function irParaPais(i) {
  if (S.modo !== 'globo' && S.modo !== 'sol') modo('globo');
  const c = centro(PAISES[i].p);
  G.olharPara(c.lat, c.lon, 2.6);
  S.sel = { lat: c.lat, lon: c.lon, pais: i, placa: placaEm(c.lat, c.lon) };
  G.colocarPino(null); G.selecionar('pais', i);
  aba('explorar');
}
function escolherCamada(id) {
  S.camada = id; G.destacarCamada(id);
  $$('#listaCam button').forEach(b => b.classList.toggle('ativo', b.dataset.c === id));
  if (S.aba !== 'explorar') aba('explorar'); else painelExplorar();
}

/* ---------- atualização por quadro ---------- */
let ultUI = 0;
function aoQuadro(s) {
  rotSol.lat = s.dec; rotSol.lon = s.lonSub;
  const t = performance.now();
  if (t - ultUI < 250) return; ultUI = t;
  // relógio
  const rel = $('#relogio');
  if (S.modo === 'interior') rel.innerHTML = S.crostaExag ? 'Crosta engrossada 10 vezes (fora de escala) · raio médio 6.371 km' : 'Corte em escala real · raio médio 6.371 km';
  else if (S.modo === 'placas') rel.innerHTML = 'Limites de placas · modelo PB2002 (Bird, 2003)';
  else rel.innerHTML = `${G.tempoReal ? '<b>Agora</b> · ' : ''}<b>${fDataHora(G.data)}</b>${S.modo !== 'globo' || G.iluminacao === 'real' ? ` · Sol a pino em ${fLat(s.dec)}, ${fLon(s.lonSub)}` : ''}`;
  if (S.modo === 'sol' || S.modo === 'orbita') {
    atualizarTempoUI(false);
    if (S.aba === 'explorar') atualizarDadosSol(s);
  }
}

/* ---------- painel Explorar ---------- */
function painelExplorar() {
  const el = $('#aba-explorar'), m = S.modo;
  if (m === 'globo') return html(el, explorarGlobo());
  if (m === 'sol') { html(el, explorarSol()); atualizarDadosSol(G.solAtual || A.sol(G.data)); return; }
  if (m === 'orbita') { html(el, explorarOrbita()); atualizarDadosSol(G.solAtual || A.sol(G.data)); return; }
  if (m === 'placas') return html(el, explorarPlacas());
  if (m === 'interior') return html(el, explorarInterior());
}

function blocoLocal(incluirSol) {
  const p = S.sel; if (!p) return '';
  const nome = p.pais >= 0 ? esc(PAISES[p.pais].n) : G.ehAgua(p.lat, p.lon) ? 'Oceano ou mar' : 'Área costeira ou ilha pequena';
  const hem = `${p.lat >= 0 ? 'Norte' : 'Sul'} · ${p.lon >= 0 ? 'Oriental' : 'Ocidental'}`;
  const placa = p.placa >= 0 ? NOME_PLACA(window.PLACAS_POL[p.placa].c) : '—';
  const lp = limiteMaisProximo(p.lat, p.lon);
  const fus = Math.round(p.lon / 15);
  const alt = G.altitude(p.lat, p.lon);
  return `<div class="cartao destaque">
    <h2>${nome}</h2>
    <dl class="kv">
      <dt>Latitude</dt><dd>${fLat(p.lat)}</dd>
      <dt>Longitude</dt><dd>${fLon(p.lon)}</dd>
      <dt>Hemisférios</dt><dd>${hem}</dd>
      <dt>${alt < 0 ? 'Profundidade média da região' : 'Altitude média da região'}</dt><dd>≈ ${nf(Math.abs(Math.round(alt / 10) * 10))} m</dd>
      <dt>Placa tectônica</dt><dd>${placa}</dd>
      <dt>Limite de placas mais próximo</dt><dd>≈ ${nf(Math.round(lp.dist / 10) * 10)} km</dd>
      <dt>Fuso teórico (regra dos 15°)</dt><dd>${fUTC(fus)}</dd>
    </dl>
    <p class="dado-fonte">Altitude: média da célula de ≈ 37 km da grade ETOPO (NOAA); montanhas isoladas são mais altas que a média. O fuso oficial de cada lugar é definido pelo país e pode ser diferente do fuso teórico.</p>
  </div>`;
}
function explorarGlobo() {
  const s = G.solAtual || A.sol(G.data);
  let h = blocoLocal();
  if (S.sel) {
    const p = S.sel, aa = A.altAz(p.lat, p.lon, s);
    h += `<div class="cartao"><h3>O Sol neste lugar, agora</h3><dl class="kv">
      <dt>Hora solar local</dt><dd>${fHora(A.horaSolar(p.lon, s))}</dd>
      <dt>Altura do Sol</dt><dd>${aa.alt > -0.833 ? nf(aa.alt, 1) + '°' : 'abaixo do horizonte'}</dd>
      <dt>Duração do dia claro hoje</dt><dd>${fDur(A.duracaoDia(p.lat, s.dec))}</dd></dl>
      <p class="dado-fonte">Hora solar: o Sol cruza o meridiano local às 12:00. Pode diferir do relógio em minutos ou até horas.</p></div>`;
  } else {
    h += `<div class="cartao"><h2>A Terra agora</h2>
      <p>O globo mostra o planeta com imagens de satélite da NASA. A parte escura é onde já é noite <b>neste momento</b>; as luzes são as cidades vistas do espaço.</p>
      <p><b>Toque no globo</b> para ver a latitude, a longitude, o país, a placa tectônica e quanto tempo dura o dia ali hoje.</p></div>`;
  }
  h += `<div class="cartao"><h3>Linhas imaginárias</h3><dl class="kv">
    <dt>Equador</dt><dd>0°</dd>
    <dt>Trópicos de Câncer e de Capricórnio</dt><dd>${nf(s.eps, 2)}° N e S</dd>
    <dt>Círculos polares</dt><dd>${nf(90 - s.eps, 2)}° N e S</dd>
    <dt>Meridiano de Greenwich</dt><dd>0°</dd></dl>
    <p class="dado-fonte">A posição dos trópicos e dos círculos polares depende da inclinação do eixo da Terra (hoje ${nf(s.eps, 2)}°), que varia muito lentamente.</p></div>
    <div class="cartao"><h3>A Terra é uma esfera — evidências</h3>
    <ul style="margin:0;padding-left:18px;font-size:.9rem">
      <li>Navios somem no horizonte de baixo para cima.</li>
      <li>A sombra da Terra na Lua, nos eclipses lunares, é sempre redonda.</li>
      <li>Ao viajar para o norte ou para o sul, aparecem estrelas diferentes no céu.</li>
      <li>Ao mesmo tempo, a sombra de varas iguais tem tamanhos diferentes em cidades distantes (medição de Eratóstenes, há cerca de 2.200 anos).</li>
      <li>Fotografias tiradas do espaço.</li></ul></div>`;
  return h;
}

function explorarSol() {
  const geral = `<div class="cartao"><h2>Dia, noite e o Sol</h2>
    <p>A metade da Terra voltada para o Sol tem dia. Como a Terra gira de oeste para leste, a linha entre o dia e a noite (o <b>terminador</b>) percorre o planeta a cada 24 horas.</p>
    <dl class="kv" id="dadosSol"></dl>
    <p class="dado-fonte">Posição do Sol calculada para o instante mostrado (Astronomical Almanac, precisão ≈ 0,01°).</p></div>
    <div class="cartao"><h3>Estações astronômicas agora</h3><div class="estacao" id="estacoes"></div></div>`;
  let h = '';
  if (S.sel) {
    const p = S.sel;
    const nome = p.pais >= 0 ? esc(PAISES[p.pais].n) : G.ehAgua(p.lat, p.lon) ? 'Oceano ou mar' : 'Área costeira ou ilha pequena';
    h += `<div class="cartao destaque"><h2>${nome}</h2><p class="muted" style="margin:0 0 8px">${fLat(p.lat)}, ${fLon(p.lon)}</p>
      <dl class="kv" id="dadosLocal"></dl>
      <h4>Sombra de uma vara de 1 m (gnômon)</h4><canvas class="gnomon" id="gnomon" width="560" height="300"></canvas>
      <p class="dado-fonte">À esquerda, vista de cima (anéis de 1 m): a sombra aponta para o lado oposto ao Sol. À direita, a altura do Sol acima do horizonte. Duração do dia com o critério usual de nascer e pôr do Sol (borda do disco + refração).</p></div>` + geral;
  } else h += geral + `<div class="cartao"><p><b>Toque num lugar do globo</b> para ver a hora solar, a altura do Sol, a duração do dia e a sombra de uma vara nesse lugar.</p></div>`;
  if (S.camadas.fusos) h += cartaoFusos();
  return h;
}
function cartaoFusos() {
  return `<div class="cartao"><h3>Fusos horários</h3>
    <p>A Terra gira 360° em 24 horas, ou seja, <b>15° por hora</b>. Por isso, em teoria, cada fuso tem 15° de largura e o horário muda 1 hora a cada fuso. A referência é o meridiano de Greenwich (UTC).</p>
    <p>Na prática, os limites seguem fronteiras e decisões de cada país. O Brasil tem 4 fusos oficiais:</p>
    <table class="tabela">${C.FUSOS_BRASIL.map(f => `<tr><th>${f[0]}</th><td>${f[1]}</td></tr>`).join('')}</table></div>`;
}
function estacaoAgora(data) {
  const ano = data.getUTCFullYear(), m = A.marcosDoAno(ano), t = data.getTime();
  let i = -1; for (let k = 0; k < 4; k++) if (t >= m[k].data.getTime()) i = k;
  const N = ['Inverno', 'Primavera', 'Verão', 'Outono', 'Inverno'], Sx = ['Verão', 'Outono', 'Inverno', 'Primavera', 'Verão'];
  return { norte: N[i + 1], sul: Sx[i + 1] };
}
function atualizarDadosSol(s) {
  const d = $('#dadosSol');
  if (d) {
    d.innerHTML = `<dt>Instante</dt><dd>${fDataHora(G.data)}</dd>
      <dt>Sol a pino (ponto subsolar)</dt><dd>${fLat(s.dec)}, ${fLon(s.lonSub)}</dd>
      <dt>Declinação do Sol</dt><dd>${s.dec >= 0 ? '+' : '−'}${nf(Math.abs(s.dec), 2)}°</dd>
      <dt>Distância Terra–Sol</dt><dd>${nf(s.dist * A.UA_KM / 1e6, 2)} milhões de km</dd>
      <dt>Equação do tempo</dt><dd>${s.eqt >= 0 ? '+' : '−'}${nf(Math.abs(s.eqt), 1)} min</dd>`;
  }
  const e = $('#estacoes');
  if (e) { const es = estacaoAgora(G.data); e.innerHTML = `<div><small>Hemisfério Norte</small><b>${es.norte}</b></div><div><small>Hemisfério Sul</small><b>${es.sul}</b></div>`; }
  const dl = $('#dadosLocal');
  if (dl && S.sel) {
    const p = S.sel, aa = A.altAz(p.lat, p.lon, s), dur = A.duracaoDia(p.lat, s.dec), mdia = A.alturaMeioDia(p.lat, s.dec);
    const sombra = aa.alt > 0.5 ? 1 / Math.tan(aa.alt * A.RAD) : null;
    dl.innerHTML = `<dt>Hora solar local</dt><dd>${fHora(A.horaSolar(p.lon, s))}</dd>
      <dt>Altura do Sol agora</dt><dd>${aa.alt > -0.833 ? nf(aa.alt, 1) + '°' : 'abaixo do horizonte'}</dd>
      <dt>Direção do Sol (azimute)</dt><dd>${aa.alt > -0.833 ? nf(aa.az, 0) + '° (' + rumo(aa.az) + ')' : '—'}</dd>
      <dt>Sombra da vara de 1 m</dt><dd>${sombra == null ? '—' : sombra > 20 ? 'muito longa' : nf(sombra, 2) + ' m'}</dd>
      <dt>Altura máxima do Sol hoje</dt><dd>${mdia > 0 ? nf(mdia, 1) + '°' : 'não nasce'}</dd>
      <dt>Duração do dia claro</dt><dd>${dur >= 24 ? '24 h (Sol da meia-noite)' : dur <= 0 ? '0 h (noite polar)' : fDur(dur)}</dd>
      <dt>Fuso teórico (15°)</dt><dd>${fUTC(Math.round(p.lon / 15))}</dd>`;
    desenharGnomon($('#gnomon'), aa, p.lat);
  }
  const o = $('#dadosOrb');
  if (o) {
    o.innerHTML = `<dt>Instante</dt><dd>${fDataHora(G.data)}</dd>
      <dt>Distância Terra–Sol</dt><dd>${nf(s.dist * A.UA_KM / 1e6, 2)} milhões de km</dd>
      <dt>Inclinação do eixo</dt><dd>${nf(s.eps, 2)}°</dd>
      <dt>Sol a pino na latitude</dt><dd>${fLat(s.dec)}</dd>
      <dt>Dia claro em 23,5° S / 23,5° N</dt><dd>${fDur(A.duracaoDia(-23.5, s.dec))} / ${fDur(A.duracaoDia(23.5, s.dec))}</dd>`;
  }
}
function rumo(az) { return ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(az / 45) % 8]; }
function desenharGnomon(cv, aa, lat) {
  if (!cv) return;
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const css = getComputedStyle(document.documentElement);
  const txt = css.getPropertyValue('--txt').trim(), mut = css.getPropertyValue('--muted').trim(), ac = css.getPropertyValue('--acento').trim();
  g.clearRect(0, 0, W, H);
  // vista de cima
  const cx = 160, cy = H / 2, R = 118;
  g.fillStyle = '#d8c7a0'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.strokeStyle = '#7a6a4c'; g.globalAlpha = .5; g.lineWidth = 1.5;
  g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  for (let k = 1; k <= 3; k++) { g.beginPath(); g.arc(cx, cy, R * k / 4, 0, 7); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = mut; g.font = '600 20px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('N', cx, cy - R - 14), g.fillText('S', cx, cy + R + 14), g.fillText('L', cx + R + 14, cy), g.fillText('O', cx - R - 14, cy);
  const escala = R / 4; // 1 m = R/4 px (anéis de 1 m)
  if (aa.alt > 0.5) {
    const L = Math.min(1 / Math.tan(aa.alt * A.RAD), 4) * escala;
    const ang = (aa.az + 180) * A.RAD; // sombra oposta ao Sol
    const x2 = cx + Math.sin(ang) * L, y2 = cy - Math.cos(ang) * L;
    g.strokeStyle = '#2b2418'; g.globalAlpha = .85; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(x2, y2); g.stroke(); g.globalAlpha = 1;
    // Sol
    const as = aa.az * A.RAD, rs = R - 6;
    g.fillStyle = ac; g.beginPath(); g.arc(cx + Math.sin(as) * rs, cy - Math.cos(as) * rs, 10, 0, 7); g.fill();
  }
  g.fillStyle = '#5a3d1a'; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill();
  // vista lateral: altura do Sol
  const ox = 330, oy = H - 50, w = 200;
  g.strokeStyle = mut; g.lineWidth = 2; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + w, oy); g.stroke();
  g.fillStyle = mut; g.font = '500 16px system-ui'; g.textAlign = 'left'; g.fillText('horizonte', ox, oy + 22);
  if (aa.alt > -0.833) {
    const a = Math.max(aa.alt, 0) * A.RAD;
    g.strokeStyle = ac; g.lineWidth = 2; g.setLineDash([6, 6]);
    g.beginPath(); g.moveTo(ox + 20, oy); g.lineTo(ox + 20 + Math.cos(a) * 170, oy - Math.sin(a) * 170); g.stroke(); g.setLineDash([]);
    g.fillStyle = ac; g.beginPath(); g.arc(ox + 20 + Math.cos(a) * 178, oy - Math.sin(a) * 178, 11, 0, 7); g.fill();
    g.strokeStyle = ac; g.beginPath(); g.arc(ox + 20, oy, 46, -a, 0); g.stroke();
    g.fillStyle = txt; g.font = '700 20px system-ui'; g.fillText(nf(aa.alt, 1) + '°', ox + 74, oy - 16);
  } else { g.fillStyle = mut; g.font = '600 18px system-ui'; g.fillText('Sol abaixo do horizonte', ox, oy - 40); }
}

function explorarOrbita() {
  const pa = A.periAfelio(G.data.getUTCFullYear());
  return `<div class="cartao"><h2>Translação e estações do ano</h2>
    <p>A Terra leva cerca de <b>365 dias e 6 horas</b> para dar uma volta ao redor do Sol. Durante toda a volta, o eixo fica inclinado <b>sempre para o mesmo lado</b> do espaço (em direção à estrela Polar).</p>
    <p>Por isso, em junho o hemisfério Norte recebe a luz do Sol mais de frente (verão lá, inverno aqui); em dezembro, é o hemisfério Sul (verão aqui).</p>
    <div class="estacao" id="estacoes"></div></div>
    <div class="cartao"><dl class="kv" id="dadosOrb"></dl></div>
    <div class="cartao destaque"><h3>Não é a distância!</h3>
    <p>A Terra fica mais perto do Sol no <b>início de janeiro</b> (periélio, ≈ ${fData(pa.periElio.data)}: ${nf(pa.periElio.dist * A.UA_KM / 1e6, 1)} milhões de km) e mais longe no <b>início de julho</b> (afélio, ≈ ${fData(pa.afelio.data)}: ${nf(pa.afelio.dist * A.UA_KM / 1e6, 1)} milhões de km). A diferença é de só ≈ 3%.</p>
    <p>Se a distância causasse as estações, seria verão nos dois hemisférios em janeiro. Mas em janeiro é verão no Sul e inverno no Norte: a causa é a <b>inclinação do eixo</b>.</p>
    <p class="dado-fonte">Datas do periélio e do afélio calculadas com o modelo simplificado (± 1 dia).</p></div>
    <div class="cartao"><h3>Experimente</h3><p>Use <b>1 dia/s</b> ou <b>10 dias/s</b> e observe a Terra percorrendo a órbita. Toque nos solstícios e equinócios e compare a duração do dia nos dois hemisférios.</p></div>`;
}

function explorarPlacas() {
  let h = '';
  if (S.sel) {
    const p = S.sel;
    const placa = p.placa >= 0 ? window.PLACAS_POL[p.placa].c : null;
    h += `<div class="cartao destaque"><h2>${placa ? NOME_PLACA(placa) : 'Ponto escolhido'}</h2><dl class="kv">
      <dt>Local</dt><dd>${fLat(p.lat)}, ${fLon(p.lon)}</dd>
      ${p.pais >= 0 ? `<dt>País</dt><dd>${esc(PAISES[p.pais].n)}</dd>` : ''}
      <dt>Limite de placas mais próximo</dt><dd>≈ ${nf(Math.round(limiteMaisProximo(p.lat, p.lon).dist / 10) * 10)} km</dd></dl></div>`;
    if (S.limite) {
      const s = S.limite.seg, cl = CLASSES[s.cl], gr = C.GRUPOS_LIMITE[cl.grupo];
      h += `<div class="cartao"><span class="pilula" style="border-color:var(--${cl.grupo});color:var(--${cl.grupo})">${gr.nome}</span>
        <h3 style="margin-top:8px">${cl.nome}</h3>
        <p>Entre a ${nomePar(s.par)}.</p>
        <dl class="kv"><dt>Velocidade relativa no trecho</dt><dd>${nf(s.vel, 1)} mm/ano (≈ ${nf(s.vel / 10, 1)} cm/ano)</dd></dl>
        ${diagrama(cl.grupo)}
        <p>${gr.texto}</p>
        <p class="dado-fonte">Classe e velocidade: modelo PB2002 (Bird, 2003), trecho de limite mais próximo do toque.</p></div>`;
    }
  } else {
    h += `<div class="cartao"><h2>Placas tectônicas</h2>
      <p>A camada rígida externa da Terra (litosfera) é dividida em placas que se movem poucos centímetros por ano sobre a astenosfera. O modelo PB2002 reconhece <b>${window.PLACAS_POL.length >= 52 ? 52 : window.PLACAS_POL.length} placas</b>.</p>
      <p><b>Toque perto de uma linha colorida</b> para ver o tipo de limite e a velocidade das placas ali.</p></div>`;
  }
  h += `<div class="cartao"><h3>Os três tipos de limite</h3><div class="legenda">
    ${['div', 'conv', 'trans'].map(g => `<div><i style="background:var(--${g})"></i><span><b>${C.GRUPOS_LIMITE[g].nome}</b>: ${C.GRUPOS_LIMITE[g].verbo}.</span></div>`).join('')}</div></div>`;
  const as = estatPar('AF', 'SA', ['OSR']), ns = estatPar('NZ', 'SA', ['SUB']), ie = estatPar('IN', 'EU', ['CCB']);
  h += `<div class="cartao"><h3>Velocidades medidas no modelo</h3><table class="tabela">
    ${as ? `<tr><th>África × América do Sul (Dorsal Mesoatlântica, afastamento)</th><td>${nf(as.min, 0)}–${nf(as.max, 0)} mm/ano</td></tr>` : ''}
    ${ns ? `<tr><th>Nazca × Sul-Americana (Andes, subducção)</th><td>${nf(ns.min, 0)}–${nf(ns.max, 0)} mm/ano</td></tr>` : ''}
    ${ie ? `<tr><th>Indiana × Euroasiática (Himalaia, colisão)</th><td>${nf(ie.min, 0)}–${nf(ie.max, 0)} mm/ano</td></tr>` : ''}
    </table><p class="dado-fonte">Faixas calculadas a partir dos ${nf(G.segs.length)} trechos do modelo PB2002.</p></div>
    <div class="cartao"><h3>Brasil: por que poucos terremotos?</h3>
    <p>O Brasil fica no interior da Placa Sul-Americana. Brasília está a ≈ ${nf(Math.round(limiteMaisProximo(-15.79, -47.88).dist / 10) * 10)} km do limite de placas mais próximo (calculado com os dados do modelo). Tremores acontecem aqui, mas costumam ser fracos.</p>
    <p>O encaixe entre a costa do Brasil e a da África é uma evidência de que os continentes já estiveram unidos (Pangeia). O Atlântico Sul continua se abrindo cerca de 3 cm por ano.</p></div>`;
  return h;
}
function diagrama(g) {
  // blocos-diagrama esquemáticos (sem escala)
  if (g === 'div') return `<svg class="diagrama" viewBox="0 0 320 120"><rect x="0" y="70" width="320" height="50" fill="#b8421f"/><path d="M0 70h140l20-14 20 14h140v-22H0z" fill="#5d6b80"/><path d="M150 120c0-30 5-50 10-64 5 14 10 34 10 64" fill="#ffb347"/><path d="M118 40l-30 0m0 0l8-6m-8 6l8 6M202 40h30m0 0l-8-6m8 6l-8 6" stroke="#34d3c5" stroke-width="3" fill="none"/><text x="160" y="22" fill="#9fb3d1" font-size="12" text-anchor="middle">dorsal: crosta nova</text></svg>`;
  if (g === 'conv') return `<svg class="diagrama" viewBox="0 0 320 120"><rect x="0" y="80" width="320" height="40" fill="#b8421f"/><path d="M0 52h150l40 68h-26l-34-50H0z" fill="#4a5a72"/><path d="M175 52h145v26H190z" fill="#7a5a3a"/><path d="M228 52l10-24 10 24" fill="#8a6a4a"/><path d="M238 28l-3-10m3 10l4-10" stroke="#ffb347" stroke-width="2"/><path d="M40 40h40m0 0l-8-6m8 6l-8 6M290 40h-30m0 0l8-6m-8 6l8 6" stroke="#ff5a4f" stroke-width="3" fill="none"/><text x="120" y="112" fill="#e8eef8" font-size="11">subducção</text></svg>`;
  return `<svg class="diagrama" viewBox="0 0 320 120"><path d="M20 30h140v70H20z" fill="#5d6b80"/><path d="M160 30h140v70H160z" fill="#6c7c94"/><path d="M160 26v78" stroke="#ffd23f" stroke-width="3" stroke-dasharray="6 4"/><path d="M90 64v-26m0 0l-6 8m6-8l6 8M230 40v26m0 0l-6-8m6 8l6-8" stroke="#ffd23f" stroke-width="3" fill="none"/><text x="160" y="18" fill="#9fb3d1" font-size="12" text-anchor="middle">vista de cima</text></svg>`;
}

function explorarInterior() {
  let h = '';
  if (S.camada) {
    const c = C.CAMADAS_INFO[S.camada];
    h += `<div class="cartao destaque"><h2 style="color:${c.cor}">${c.nome}</h2><p class="muted">Profundidade: ${c.prof}</p><p>${c.resumo}</p>
      <dl class="kv" style="grid-template-columns:1fr">${c.dados.map(d => `<dt>${d[0]}</dt><dd style="text-align:left;font-weight:500">${d[1]}</dd>`).join('')}</dl>
      <p style="margin-top:12px"><b>Você sabia?</b> ${c.curiosidade}</p>
      <p class="dado-fonte">Fontes: ${c.fontes.map(f => ({ prem: 'PREM (Dziewonski e Anderson, 1981)', usgsInterior: 'USGS', britannica: 'Britannica', lehmann: 'Lehmann (1936)', kola: 'Britannica (poço de Kola)' })[f] || f).join(' · ')} — detalhes em Saiba mais.</p></div>`;
  } else {
    h += `<div class="cartao"><h2>Viagem ao interior da Terra</h2><p>O corte mostra as camadas na proporção real, com os limites do modelo de referência PREM. <b>Toque numa camada</b> do corte ou escolha na lista.</p>
      <p>Ninguém jamais viu essas camadas: elas foram descobertas estudando como as <b>ondas dos terremotos</b> mudam de velocidade e de direção ao atravessar o planeta.</p></div>`;
  }
  h += `<div class="cartao"><h3>Da superfície ao centro</h3><table class="tabela"><tr><th>Camada</th><th>Profundidade</th></tr>
    ${CAMADAS.slice().reverse().map(c => `<tr><td>${C.CAMADAS_INFO[c.id].nome}</td><td>${C.CAMADAS_INFO[c.id].prof}</td></tr>`).join('')}</table>
    <p class="dado-fonte">Limites: crosta média continental ≈ 35 km; 660 km (manto superior/inferior); 2.891 km (manto/núcleo); 5.150 km (núcleo externo/interno) — PREM.</p></div>
    <div class="cartao"><h3>E acima da superfície: a atmosfera</h3><table class="tabela">
    ${C.ATMOSFERA.map(a => `<tr><td><b>${a[0]}</b><br><span class="mini">${a[2]}</span></td><td>${a[1]}</td></tr>`).join('')}</table>
    <h4>Composição do ar seco</h4><table class="tabela">${C.AR_SECO.map(a => `<tr><td>${a[0]}</td><td>${a[1]}</td></tr>`).join('')}</table>
    <p class="dado-fonte">Limites médios; variam com a latitude e a estação.</p></div>`;
  return h;
}

/* ---------- Roteiros ---------- */
const ROTEIROS = [
  { t: 'Por que existem estações do ano?', n: 'Anos finais · EF08CI13', f() { modo('orbita'); irParaData(A.marcosDoAno(G.data.getUTCFullYear())[1].data); aba('explorar'); dica('Solstício de junho: o polo Norte está inclinado para o Sol. Toque nas outras datas na lateral.'); } },
  { t: 'Dia e noite neste instante', n: 'Anos iniciais · EF02CI07', f() { modo('sol'); G.tempoReal = true; G.velocidade = 0; painelLateral(); visaoInicial(); aba('explorar'); dica('A área escura é onde já é noite agora. Use "6 h/s" para ver a Terra girar.'); } },
  { t: 'A sombra de uma vara ao longo do dia', n: 'Anos iniciais e finais · EF04CI09 · EF06CI14', f() { modo('sol'); const d = new Date(); const s = A.sol(d); const noon = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12, 0) - (-47.88 / 15) * 3600000 - s.eqt * 60000; irParaData(new Date(noon - 4 * 3600000)); selecionarPonto(-15.79, -47.88); G.olharPara(-15.79, -47.88, 2.6); G.velocidade = 0.5; painelLateral(); dica('Brasília, de manhã. Observe a sombra encurtar até o meio-dia solar e depois crescer.'); } },
  { t: 'O Sol da meia-noite', n: 'Anos finais · EF08CI13', f() { modo('sol'); const j = A.marcosDoAno(G.data.getUTCFullYear())[1].data; irParaData(new Date(Date.UTC(j.getUTCFullYear(), j.getUTCMonth(), j.getUTCDate(), 22, 43))); selecionarPonto(69.5, 19.5); G.olharPara(55, 19.5, 2.7); dica('Norte da Noruega, perto de Tromsø, quase meia-noite solar no solstício de junho: o Sol continua acima do horizonte.'); } },
  { t: 'Fusos horários', n: 'Anos finais · Geografia', f() { S.camadas.fusos = true; modo('sol'); G.tempoReal = true; G.velocidade = 0; painelLateral(); G.olharPara(5, -40, 3.4); aba('explorar'); dica('Cada faixa tem 15° de longitude: 1 hora de diferença.'); } },
  { t: 'África e América do Sul se afastam', n: 'Anos finais · EF07CI16', f() { modo('placas'); G.olharPara(-15, -15, 2.4); selecionarPonto(-13.6, -14.6); dica('A Dorsal Mesoatlântica: as placas se afastam e o Atlântico Sul se alarga.'); } },
  { t: 'Andes: onde as placas se chocam', n: 'Anos finais · EF07CI15', f() { modo('placas'); G.olharPara(-22, -72, 2.4); selecionarPonto(-23.5, -71.3); dica('A Placa de Nazca mergulha sob a Sul-Americana, formando os Andes.'); } },
  { t: 'Viagem ao centro da Terra', n: 'Anos finais e EM · EF06CI11', f() { modo('interior'); escolherCamada('nucleo-interno'); dica('Toque em cada camada do corte para comparar profundidade, estado e temperatura.'); } },
];
function painelRoteiros() {
  html($('#aba-simular'), `<h2>Roteiros guiados</h2><p class="muted">Cada roteiro prepara o simulador numa situação real para observar e discutir.</p>
    <div class="lista-btn" id="rots">${ROTEIROS.map((r, i) => `<button data-i="${i}"><b>${r.t}</b><small>${r.n}</small></button>`).join('')}</div>`);
  $$('#rots button').forEach(b => b.onclick = () => { ROTEIROS[+b.dataset.i].f(); if (S.aba !== 'explorar') aba('explorar'); });
}

/* ---------- BNCC ---------- */
function painelBNCC() {
  const nomes = { globo: 'Globo', sol: 'Dia e noite', orbita: 'Órbita e estações', placas: 'Placas', interior: 'Interior' };
  html($('#aba-bncc'), `<h2>Habilidades da BNCC</h2><p class="muted">Habilidades que este simulador ajuda a desenvolver (texto oficial).</p>
    ${C.BNCC.map(b => `<div class="bncc-item"><header><span class="cod">${b[0]}</span><small>${b[1]}</small></header><p>${b[2]}</p><button class="btn" data-m="${b[3]}">Abrir: ${nomes[b[3]]}</button></div>`).join('')}
    <p class="fonte">Fonte: ${C.FONTES.bncc[0]}.</p>`);
  $$('#aba-bncc button[data-m]').forEach(b => b.onclick = () => { modo(b.dataset.m); aba('explorar'); });
}

/* ---------- Quiz ---------- */
const embaralhar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function painelQuiz() {
  const el = $('#aba-quiz'), q = S.quiz;
  if (!q) {
    let rec = null; try { rec = JSON.parse(localStorage.getItem('pt3d.quiz') || 'null'); } catch (e) { }
    html(el, `<h2>Quiz</h2><p class="muted">Escolha o nível. São 8 perguntas, com explicação depois de cada resposta.</p>
      <div class="lista-btn">
        <button data-n="1"><b>Anos iniciais</b><small>1º ao 5º ano</small></button>
        <button data-n="2"><b>Anos finais</b><small>6º ao 9º ano</small></button>
        <button data-n="3"><b>Ensino Médio</b><small>aprofundamento</small></button>
        <button data-n="0"><b>Misturado</b><small>todos os níveis</small></button></div>
      ${rec ? `<p class="mini" style="margin-top:12px">Seu melhor resultado neste aparelho: ${rec.a} de ${rec.t}.</p>` : ''}`);
    $$('button[data-n]', el).forEach(b => b.onclick = () => {
      const n = +b.dataset.n;
      let banco = C.QUIZ.filter(x => !n || x.n === n);
      if (n && banco.length < 8) banco = banco.concat(embaralhar(C.QUIZ.filter(x => !banco.includes(x) && Math.abs(x.n - n) === 1)).slice(0, 8 - banco.length));
      S.quiz = { lista: embaralhar(banco).slice(0, 8).map(x => { const ordem = embaralhar([0, 1, 2, 3]); return { ...x, ordem }; }), i: 0, acertos: 0, resp: null };
      painelQuiz();
    });
    return;
  }
  if (q.i >= q.lista.length) {
    try { const r = JSON.parse(localStorage.getItem('pt3d.quiz') || 'null'); if (!r || q.acertos / q.lista.length > r.a / r.t) localStorage.setItem('pt3d.quiz', JSON.stringify({ a: q.acertos, t: q.lista.length })); } catch (e) { }
    html(el, `<h2>Resultado</h2><div class="placar"><div><b>${q.acertos}/${q.lista.length}</b><small>acertos</small></div><div><b>${Math.round(100 * q.acertos / q.lista.length)}%</b><small>aproveitamento</small></div></div>
      <p style="margin-top:14px">${q.acertos >= 7 ? 'Excelente! Você domina o assunto.' : q.acertos >= 5 ? 'Bom resultado! Revise as explicações das que errou.' : 'Continue explorando os módulos e tente de novo.'}</p>
      <button class="btn pri bloco" id="qNovo">Novo quiz</button>`);
    $('#qNovo').onclick = () => { S.quiz = null; painelQuiz(); };
    return;
  }
  const it = q.lista[q.i];
  html(el, `<p class="mini">Pergunta ${q.i + 1} de ${q.lista.length}</p><div class="q-prog"><span style="width:${100 * q.i / q.lista.length}%"></span></div>
    <h3 style="font-size:1.08rem">${it.p}</h3>
    <div class="opcoes">${it.ordem.map(k => `<button data-k="${k}">${it.o[k]}</button>`).join('')}</div><div id="qFb"></div>`);
  $$('.opcoes button', el).forEach(b => b.onclick = () => {
    const k = +b.dataset.k, ok = k === it.c;
    if (ok) q.acertos++;
    $$('.opcoes button', el).forEach(x => { x.disabled = true; if (+x.dataset.k === it.c) x.classList.add('certa'); else if (x === b) x.classList.add('errada'); });
    html($('#qFb'), `<div class="feedback"><b class="${ok ? 'ok' : 'er'}">${ok ? 'Correto!' : 'Não foi dessa vez.'}</b> ${it.e}</div><button class="btn pri bloco" id="qProx">${q.i + 1 < q.lista.length ? 'Próxima' : 'Ver resultado'}</button>`);
    $('#qProx').onclick = () => { q.i++; painelQuiz(); };
  });
}

/* ---------- Desafio ---------- */
function painelDesafio() {
  const el = $('#aba-desafio'), d = S.desafio;
  if (!d) {
    html(el, `<h2>Desafio no globo</h2><p class="muted">Encontre o alvo tocando no globo. Quanto mais rápido, mais pontos.</p>
      <div class="lista-btn"><button data-t="paises"><b>Encontre o país</b><small>10 rodadas · Globo</small></button>
      <button data-t="placas"><b>Encontre a placa tectônica</b><small>8 rodadas · Placas</small></button></div>`);
    $$('button[data-t]', el).forEach(b => b.onclick = () => iniciarDesafio(b.dataset.t));
    return;
  }
  if (d.i >= d.alvos.length) {
    html(el, `<h2>Fim do desafio</h2><div class="placar"><div><b>${d.acertos}/${d.alvos.length}</b><small>acertos</small></div><div><b>${d.pontos}</b><small>pontos</small></div></div>
      <button class="btn pri bloco" style="margin-top:14px" id="dNovo">Jogar de novo</button>`);
    $('#dNovo').onclick = () => { S.desafio = null; painelDesafio(); };
    d.ativo = false; return;
  }
  const alvo = d.alvos[d.i];
  html(el, `<p class="mini">Rodada ${d.i + 1} de ${d.alvos.length} · ${d.pontos} pontos</p><div class="q-prog"><span style="width:${100 * d.i / d.alvos.length}%"></span></div>
    <p style="margin:0">Toque no globo:</p><div class="alvo">${esc(alvo.nome)}</div>
    <div id="dFb">${d.resp ? '' : '<p class="mini">Gire e aproxime o globo à vontade.</p>'}</div>`);
  if (d.resp) mostrarRespDesafio();
}
function iniciarDesafio(tipo) {
  let alvos;
  if (tipo === 'paises') {
    alvos = embaralhar(C.DESAFIO_PAISES).slice(0, 10).map(a => { const i = PAISES.findIndex(p => p.a === a); return { i, nome: PAISES[i].n }; }).filter(x => x.i >= 0);
    modo('globo'); G.iluminacao = 'uniforme'; S._ilumGlobo = 'uniforme'; painelLateral();
  } else {
    alvos = embaralhar(window.PLACAS_GRANDES.filter(c => c !== 'SC')).slice(0, 8).map(c => ({ i: window.PLACAS_POL.findIndex(p => p.c === c), nome: NOME_PLACA(c) }));
    modo('placas'); S.camadas.nomesPlacas = false; painelLateral();
  }
  S.sel = null; G.colocarPino(null); G.selecionar(null);
  S.desafio = { tipo, alvos, i: 0, acertos: 0, pontos: 0, ativo: true, t0: performance.now(), resp: null };
  aba('desafio');
}
function responderDesafio(lat, lon) {
  const d = S.desafio; if (d.resp) return;
  const alvo = d.alvos[d.i];
  const idx = d.tipo === 'paises' ? paisEm(lat, lon) : placaEm(lat, lon);
  const ok = idx === alvo.i;
  const seg = (performance.now() - d.t0) / 1000;
  const pts = ok ? 100 + Math.max(0, Math.round(50 - seg * 3)) : 0;
  d.pontos += pts; if (ok) d.acertos++;
  const c = centro(d.tipo === 'paises' ? PAISES[alvo.i].p : window.PLACAS_POL[alvo.i].p);
  d.resp = { ok, pts, tocou: idx >= 0 ? (d.tipo === 'paises' ? PAISES[idx].n : NOME_PLACA(window.PLACAS_POL[idx].c)) : null, dist: distKm(lat, lon, c.lat, c.lon) };
  G.colocarPino(lat, lon);
  G.selecionar(d.tipo === 'paises' ? 'pais' : 'placa', alvo.i);
  if (!ok) G.olharPara(c.lat, c.lon, 2.8);
  mostrarRespDesafio();
}
function mostrarRespDesafio() {
  const d = S.desafio, r = d.resp, alvo = d.alvos[d.i];
  html($('#dFb'), `<div class="feedback"><b class="${r.ok ? 'ok' : 'er'}">${r.ok ? `Acertou! +${r.pts} pontos` : 'Não foi aí.'}</b>
    ${r.ok ? '' : `Você tocou em ${r.tocou ? esc(r.tocou) : 'um ponto fora do alvo'}. O alvo está destacado no globo (o centro dele fica a ≈ ${nf(Math.round(r.dist / 50) * 50)} km do seu toque).`}</div>
    <button class="btn pri bloco" id="dProx">${d.i + 1 < d.alvos.length ? 'Próximo alvo' : 'Ver resultado'}</button>`);
  $('#dProx').onclick = () => { d.i++; d.resp = null; d.t0 = performance.now(); G.colocarPino(null); G.selecionar(null); painelDesafio(); };
}

/* ---------- Saiba mais ---------- */
function painelSaiba() {
  const s = G.solAtual || A.sol(G.data);
  const fonteLink = k => { const f = C.FONTES[k]; return f[1] ? `<a href="${f[1]}" target="_blank" rel="noopener">${esc(f[0])}</a>` : esc(f[0]); };
  html($('#aba-saiba'), `<h2>Saiba mais</h2>
    <div class="cartao"><h3>Ficha da Terra</h3><table class="tabela">${C.FICHA.map(f => `<tr><td>${f[0]}</td><td>${f[1] === 'IN_EPS' ? nf(s.eps, 2) + '° (hoje)' : f[1]}</td></tr>`).join('')}</table></div>
    <div class="cartao"><h3>Glossário</h3><dl class="glossario">${C.GLOSSARIO.map(g => `<dt>${g[0]}</dt><dd>${g[1]}</dd>`).join('')}</dl></div>
    <div class="cartao"><h3>Como os cálculos são feitos</h3>
      <p class="mini">Posição do Sol: algoritmo de baixa precisão do Astronomical Almanac (U.S. Naval Observatory), precisão de ≈ 0,01°. Duração do dia: nascer e pôr do Sol com o centro do disco 0,833° abaixo do horizonte (refração atmosférica + raio aparente do Sol). Hora solar: o Sol cruza o meridiano local às 12:00. Fuso teórico: longitude ÷ 15°, arredondado. Distâncias: fórmula do semiverseno numa esfera de raio 6.371 km.</p></div>
    <div class="cartao"><h3>Dados e imagens</h3><ul class="creditos" style="padding-left:18px;margin:0">${C.CREDITOS.map(c => `<li><b>${c[0]}:</b> ${c[2] ? `<a href="${c[2]}" target="_blank" rel="noopener">${esc(c[1])}</a>` : esc(c[1])}</li>`).join('')}</ul></div>
    <div class="cartao"><h3>Fontes dos números</h3><ul class="fontes-lista" style="padding-left:18px;margin:0">${Object.keys(C.FONTES).map(k => `<li>${fonteLink(k)}</li>`).join('')}</ul></div>`);
}
