/* =========================================================================
   Robótica e Programação 3D — Programar, Sensores, Binário, Lógica e Algoritmos
   ========================================================================= */
import { THREE } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, esc } from '../../_base/js/shell.js';
import * as C from './conteudo.js';

const nf = (x, d = 2) => { const v = Math.abs(x) < 1e-9 ? 0 : x; return Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d }); };
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]], NOME_DIR = ['norte', 'leste', 'sul', 'oeste'];
const suave = t => t * t * (3 - 2 * t);

/* ---------- robô (modelo próprio) ---------- */
export function fazerRobo(cor = 0x3fa9f5) {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.7), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.35, metalness: 0.2 })); corpo.position.y = 0.3; g.add(corpo);
  const topo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.55), new THREE.MeshStandardMaterial({ color: 0x1e2a38, roughness: 0.4 })); topo.position.y = 0.49; g.add(topo);
  const roda = new THREE.CylinderGeometry(0.17, 0.17, 0.1, 24), mr = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
  for (const [x, z] of [[-0.36, -0.18], [0.36, -0.18], [-0.36, 0.2], [0.36, 0.2]]) { const r = new THREE.Mesh(roda, mr); r.rotation.z = Math.PI / 2; r.position.set(x, 0.17, z); g.add(r); }
  // sensor ultrassônico (dois "olhos") na frente, voltado para −z
  const placa = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.04), new THREE.MeshStandardMaterial({ color: 0x2f6fbf, roughness: 0.5 })); placa.position.set(0, 0.34, -0.37); g.add(placa);
  const olho = new THREE.CylinderGeometry(0.06, 0.06, 0.08, 20), mo = new THREE.MeshStandardMaterial({ color: 0xd9dde3, metalness: 0.6, roughness: 0.3 });
  for (const x of [-0.1, 0.1]) { const o = new THREE.Mesh(olho, mo); o.rotation.x = Math.PI / 2; o.position.set(x, 0.34, -0.41); g.add(o); }
  const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22), new THREE.MeshStandardMaterial({ color: 0x888888 })); antena.position.set(0.18, 0.62, 0.15); g.add(antena);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshStandardMaterial({ color: 0x33ff88, emissive: 0x33ff88, emissiveIntensity: 1.2 })); led.position.set(0.18, 0.74, 0.15); g.add(led);
  g.userData.led = led;
  return g;
}

/* ---------- labirinto aleatório perfeito (busca em profundidade) ---------- */
function gerarLabirinto(nc = 5) {
  const N = 2 * nc + 1, m = Array.from({ length: N }, () => Array(N).fill('#'));
  const vis = new Set(), pilha = [[0, 0]]; vis.add('0,0'); m[1][1] = '.';
  while (pilha.length) {
    const [cx, cy] = pilha[pilha.length - 1];
    const viz = DIRS.map(([dx, dy]) => [cx + dx, cy + dy, dx, dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < nc && y < nc && !vis.has(x + ',' + y));
    if (!viz.length) { pilha.pop(); continue; }
    const [x, y, dx, dy] = viz[Math.floor(Math.random() * viz.length)];
    m[2 * cy + 1 + dy][2 * cx + 1 + dx] = '.'; m[2 * y + 1][2 * x + 1] = '.'; vis.add(x + ',' + y); pilha.push([x, y]);
  }
  m[1][1] = 'S'; m[N - 2][N - 2] = '*';
  // remove a moldura externa (fora da grade já é parede)
  return m.slice(1, N - 1).map(r => r.slice(1, N - 1).join(''));
}

/* ---------- programa: árvore de blocos ---------- */
let proxId = 1;
const novo = t => ({ id: proxId++, t, ...(t === 'repetir' ? { n: 3, corpo: [] } : t === 'enquanto' ? { cond: 'naoChegou', corpo: [] } : t === 'se' ? { cond: 'paredeFrente', corpo: [], senao: [] } : {}) });
const BLOCOS = { avancar: ['Avançar', 'mov'], esq: ['Virar à esquerda', 'mov'], dir: ['Virar à direita', 'mov'], repetir: ['Repetir', 'laco'], enquanto: ['Enquanto', 'laco'], se: ['Se / senão', 'cond'] };
const CONDS = { naoChegou: 'não chegou à estrela', livreFrente: 'caminho livre à frente', paredeFrente: 'parede à frente', livreDir: 'caminho livre à direita', paredeDir: 'parede à direita', livreEsq: 'caminho livre à esquerda', paredeEsq: 'parede à esquerda' };
function contar(lista) { return lista.reduce((s, b) => s + 1 + (b.corpo ? contar(b.corpo) : 0) + (b.senao ? contar(b.senao) : 0), 0); }
function texto(lista, nv = 0) {
  const pad = '  '.repeat(nv);
  return lista.map(b => {
    if (b.t === 'repetir') return `${pad}repita ${b.n} vezes:\n${texto(b.corpo, nv + 1) || pad + '  (vazio)'}`;
    if (b.t === 'enquanto') return `${pad}enquanto ${CONDS[b.cond]}:\n${texto(b.corpo, nv + 1) || pad + '  (vazio)'}`;
    if (b.t === 'se') return `${pad}se ${CONDS[b.cond]}:\n${texto(b.corpo, nv + 1) || pad + '  (nada)'}\n${pad}senão:\n${texto(b.senao, nv + 1) || pad + '  (nada)'}`;
    return pad + { avancar: 'avance 1 casa', esq: 'vire à esquerda', dir: 'vire à direita' }[b.t];
  }).join('\n');
}
function acharLista(lista, alvo) {
  if (alvo === 'raiz') return lista;
  for (const b of lista) {
    if (b.corpo) { if (alvo === b.id + ':c') return b.corpo; const r = acharLista(b.corpo, alvo); if (r) return r; }
    if (b.senao) { if (alvo === b.id + ':s') return b.senao; const r = acharLista(b.senao, alvo); if (r) return r; }
  }
  return null;
}
function remover(lista, id) { const i = lista.findIndex(b => b.id === id); if (i >= 0) { lista.splice(i, 1); return true; } return lista.some(b => (b.corpo && remover(b.corpo, id)) || (b.senao && remover(b.senao, id))); }
function acharBloco(lista, id) { for (const b of lista) { if (b.id === id) return b; const r = (b.corpo && acharBloco(b.corpo, id)) || (b.senao && acharBloco(b.senao, id)); if (r) return r; } return null; }

/* ======================= PROGRAMAR ======================= */
export class Programar {
  constructor(app) { this.app = app; this.fase = 0; this.progs = {}; this.alvo = 'raiz'; this.vel = 1; this.carregarFase(0); }
  carregarFase(i) {
    this.fase = i; const F = C.FASES[i];
    this.grade = F.labirinto ? gerarLabirinto(5) : F.grade.slice();
    this.prog = this.progs[i] || (this.progs[i] = []); this.alvo = 'raiz'; this.reiniciar();
  }
  reiniciar() {
    const F = C.FASES[this.fase]; this.estado = 'pronto'; this.msg = ''; this.passos = 0; this.ativo = null; this.ger = null; this.tw = null;
    this.estrelas = new Set(); this.semAcao = 0; this.semProgresso = 0;
    this.grade.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'S') this.rb = { x, y, d: F.dir }; if (ch === '*') this.estrelas.add(x + ',' + y); }));
    this.visitadas = new Set();
  }
  livre(x, y) { return y >= 0 && y < this.grade.length && x >= 0 && x < this.grade[y].length && this.grade[y][x] !== '#'; }
  sensor(c) {
    const { x, y, d } = this.rb, f = k => { const [dx, dy] = DIRS[(d + k + 4) % 4]; return this.livre(x + dx, y + dy); };
    return { naoChegou: !this.venceu(), livreFrente: f(0), paredeFrente: !f(0), livreDir: f(1), paredeDir: !f(1), livreEsq: f(-1), paredeEsq: !f(-1) }[c];
  }
  venceu() { return [...this.estrelas].every(k => this.visitadas.has(k)); }
  *executar(lista) {
    for (const b of lista) {
      if (b.t === 'repetir') { for (let k = 0; k < b.n; k++) { yield { id: b.id }; yield* this.executar(b.corpo); } }
      else if (b.t === 'enquanto') { while (true) { yield { id: b.id }; if (!this.sensor(b.cond)) break; yield* this.executar(b.corpo); } }
      else if (b.t === 'se') { yield { id: b.id }; yield* this.executar(this.sensor(b.cond) ? b.corpo : b.senao); }
      else yield { id: b.id, acao: b.t };
    }
  }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    const H = this.grade.length, W = Math.max(...this.grade.map(r => r.length)); this.W = W; this.H = H;
    const base = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.3, H + 0.6), new THREE.MeshStandardMaterial({ color: 0x1d2633, roughness: 0.9 })); base.position.set(0, -0.15, 0); g.add(base);
    const ladrilho = new THREE.BoxGeometry(0.94, 0.06, 0.94), parede = new THREE.BoxGeometry(1, 0.42, 1);
    const mChao = new THREE.MeshStandardMaterial({ color: 0xdfe7ef, roughness: 0.8 }), mPar = new THREE.MeshStandardMaterial({ color: 0x46546a, roughness: 0.7 });
    this.marcas = {};
    this.grade.forEach((r, y) => [...r].forEach((ch, x) => {
      const p = this.pos(x, y);
      if (ch === '#') { const m = new THREE.Mesh(parede, mPar); m.position.set(p.x, 0.21, p.z); g.add(m); return; }
      const t = new THREE.Mesh(ladrilho, mChao); t.position.set(p.x, 0.03, p.z); g.add(t);
      if (ch === '*') { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffaa00, emissiveIntensity: 0.5, metalness: 0.3, roughness: 0.3 })); s.position.set(p.x, 0.55, p.z); g.add(s); this.marcas[x + ',' + y] = s; }
    }));
    // grade de fora: borda baixa
    this.robo = fazerRobo(); g.add(this.robo); this.colocarRobo();
    this.rastro = new THREE.Group(); g.add(this.rastro);
    cena._anima = (dt, t) => { this.tick(dt); for (const s of Object.values(this.marcas)) { s.rotation.y = t * 1.5; s.position.y = 0.55 + Math.sin(t * 3) * 0.05; } };
    cena.enquadrar(Math.max(W, H) * 0.62 + 0.8, [0, 1.35, 0.9], [0, 0, 0.3]);
  }
  pos(x, y) { return { x: x - (this.W - 1) / 2, z: y - (this.H - 1) / 2 }; }
  colocarRobo() { const p = this.pos(this.rb.x, this.rb.y); this.robo.position.set(p.x, 0.06, p.z); this.robo.rotation.y = -this.rb.d * Math.PI / 2; }
  /* ----- execução ----- */
  rodar(passoUnico = false) {
    if (this.estado === 'fim' || this.estado === 'erro') { this.reiniciar(); this.montar(); }
    if (!this.ger) { this.ger = this.executar(this.prog); this.visitadas.add(this.rb.x + ',' + this.rb.y); }
    this.estado = passoUnico ? 'passo' : 'rodando'; this.esperaPasso = passoUnico; if (!this.tw) this.proximo();
    this.app.atualizarPainel();
  }
  proximo() {
    if (this.estado === 'pausa' || this.estado === 'pronto') return;
    if (this.venceu() && this.estrelas.size) return this.terminar('ok');
    const livres = this.grade.join('').replace(/#/g, '').length;
    if (this.semProgresso > 8 * livres + 20 || ++this.passos > 3000 || this.semAcao > 200) return this.terminar('erro', 'O programa não termina: parece estar numa repetição infinita. Confira as condições dos laços.');
    const r = this.ger.next();
    if (r.done) return this.terminar(this.venceu() ? 'ok' : 'erro', 'O programa terminou, mas o robô não visitou todas as estrelas.');
    this.ativo = r.value.id; this.destacar();
    const a = r.value.acao, rb = this.rb, dur = (a ? 0.45 : 0.06) / this.vel; this.semAcao = a ? 0 : (this.semAcao || 0) + 1; if (a) this.semProgresso++;
    if (a === 'avancar') {
      const [dx, dy] = DIRS[rb.d], nx = rb.x + dx, ny = rb.y + dy, p0 = this.pos(rb.x, rb.y);
      if (!this.livre(nx, ny)) { this.tw = { t: 0, dur: 0.4 / this.vel, f: k => { const s = Math.sin(k * Math.PI) * 0.18; this.robo.position.set(p0.x + dx * s, 0.06, p0.z + dy * s); }, fim: () => this.terminar('erro', 'O robô bateu na parede no bloco destacado. Depure o programa!') }; return; }
      const p1 = this.pos(nx, ny); rb.x = nx; rb.y = ny;
      const marca = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), new THREE.MeshBasicMaterial({ color: 0x3fa9f5 })); marca.rotation.x = -Math.PI / 2; marca.position.set(p1.x, 0.065, p1.z); this.rastro.add(marca);
      this.tw = { t: 0, dur, f: k => { const s = suave(k); this.robo.position.set(p0.x + (p1.x - p0.x) * s, 0.06, p0.z + (p1.z - p0.z) * s); },
        fim: () => { const k = nx + ',' + ny; if (!this.visitadas.has(k)) this.semProgresso = 0; this.visitadas.add(k); if (this.marcas[k]) this.marcas[k].visible = false; } };
    } else if (a === 'esq' || a === 'dir') {
      const r0 = -rb.d * Math.PI / 2, nd = (rb.d + (a === 'dir' ? 1 : 3)) % 4, r1 = r0 + (a === 'dir' ? -1 : 1) * Math.PI / 2; rb.d = nd;
      this.tw = { t: 0, dur, f: k => { this.robo.rotation.y = r0 + (r1 - r0) * suave(k); } };
    } else this.tw = { t: 0, dur, f: () => {} };
  }
  tick(dt) {
    if (!this.tw) return;
    this.tw.t += dt; const k = Math.min(1, this.tw.t / this.tw.dur); this.tw.f(k);
    if (k >= 1) { const tw = this.tw; this.tw = null; if (tw.fim) tw.fim(); if (this.estado === 'rodando') this.proximo(); else if (this.estado === 'passo') { this.estado = 'pausa'; this.app.atualizarPainel(); } }
  }
  passo() { if (this.tw) return; if (this.estado === 'pausa') { this.estado = 'passo'; this.proximo(); this.app.atualizarPainel(); } else this.rodar(true); }
  terminar(tipo, msg = '') {
    this.estado = tipo === 'ok' ? 'fim' : 'erro'; this.tw = null;
    const n = contar(this.prog), ideal = C.FASES[this.fase].ideal;
    this.msg = tipo === 'ok' ? `Fase concluída com ${n} ${n === 1 ? 'bloco' : 'blocos'}! ${n <= ideal ? 'Programa enxuto: igual ou melhor que a nossa solução.' : `Dá para fazer com ${ideal}. Tente usar repetições.`}` : msg;
    if (tipo === 'ok') this.robo.userData.led.material.color.set(0xffd23f); else { this.robo.userData.led.material.color.set(0xff4444); this.robo.userData.led.material.emissive.set(0xff2222); }
    this.app.atualizarPainel(); this.destacar();
  }
  destacar() { document.querySelectorAll('.prog .bloco').forEach(el => el.classList.toggle('exec', +el.dataset.id === this.ativo)); }
  /* ----- editor de blocos ----- */
  htmlLista(lista, alvo, rot) {
    return `<div class="slot ${this.alvo === alvo ? 'alvo' : ''}" data-alvo="${alvo}">${rot ? `<small class="slot-rot">${rot}</small>` : ''}${lista.map(b => this.htmlBloco(b)).join('') || '<span class="vazio">toque aqui e depois num bloco</span>'}</div>`;
  }
  htmlBloco(b) {
    const [nome, tipo] = BLOCOS[b.t], x = `<button class="x" data-del="${b.id}" title="Remover">✕</button>`;
    let cab = `<b>${nome}</b>`;
    if (b.t === 'repetir') cab += ` <button class="mini-b" data-n="${b.id}:-1">−</button><span class="num">${b.n}</span><button class="mini-b" data-n="${b.id}:1">+</button> vezes`;
    if (b.t === 'enquanto' || b.t === 'se') cab += ` <select data-cond="${b.id}">${Object.entries(CONDS).filter(([k]) => b.t === 'enquanto' || k !== 'naoChegou').map(([k, v]) => `<option value="${k}" ${k === b.cond ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
    let corpo = '';
    if (b.corpo) corpo = this.htmlLista(b.corpo, b.id + ':c', b.t === 'se' ? 'então' : 'faça');
    if (b.senao) corpo += this.htmlLista(b.senao, b.id + ':s', 'senão');
    return `<div class="bloco b-${tipo} ${this.ativo === b.id ? 'exec' : ''}" data-id="${b.id}"><div class="cab">${cab}${x}</div>${corpo}</div>`;
  }
  lateral() {
    const F = C.FASES[this.fase];
    return `<section><h3>Fase</h3><div class="fases">${C.FASES.map((f, i) => `<button data-f="${i}" class="${i === this.fase ? 'ativo' : ''}" title="${f.nome}">${i + 1}</button>`).join('')}</div><p class="mini" style="margin-top:6px"><b>${F.nome}</b> · ${F.conceito}</p></section>
      <section><h3>Blocos</h3><div class="paleta">${F.blocos.map(k => `<button class="pal b-${BLOCOS[k][1]}" data-b="${k}">${BLOCOS[k][0]}</button>`).join('')}</div></section>
      <section><h3>Programa <small class="muted">(${contar(this.prog)} blocos)</small></h3><div class="prog">${this.htmlLista(this.prog, 'raiz')}</div>
      <div class="acoes-prog"><button class="btn pri" id="pRodar">▶ Executar</button><button class="btn" id="pPasso">Passo</button><button class="btn" id="pReini">⟲</button><button class="btn" id="pLimpar">Limpar</button></div>
      ${faixa('pVel', 'Velocidade', 0.5, 4, 0.5, this.vel, v => nf(v, 1) + '×')}${F.labirinto ? '<button class="btn bloco" id="pNovoLab" style="margin-top:8px">Sortear outro labirinto</button>' : ''}</section>`;
  }
  ligar(el) {
    const re = () => { this.app.atualizarLateral(); this.app.atualizarPainel(); };
    const parar = () => { if (this.estado !== 'pronto') { this.reiniciar(); this.colocarRobo(); this.montar(); } };
    el.querySelectorAll('.fases button').forEach(b => b.onclick = () => { this.carregarFase(+b.dataset.f); this.montar(); re(); this.app.atualizarRelogio(); });
    el.querySelectorAll('.paleta button').forEach(b => b.onclick = () => { parar(); const l = acharLista(this.prog, this.alvo) || this.prog; const nb = novo(b.dataset.b); l.push(nb); if (nb.corpo) this.alvo = nb.id + ':c'; re(); });
    el.querySelectorAll('.slot').forEach(s => s.onclick = e => { if (e.target.closest('button,select')) return; e.stopPropagation(); this.alvo = s.dataset.alvo; re(); });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = e => { e.stopPropagation(); parar(); remover(this.prog, +b.dataset.del); if (!acharLista(this.prog, this.alvo)) this.alvo = 'raiz'; re(); });
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = e => { e.stopPropagation(); parar(); const [id, d] = b.dataset.n.split(':'); const bl = acharBloco(this.prog, +id); bl.n = Math.max(1, Math.min(20, bl.n + +d)); re(); });
    el.querySelectorAll('[data-cond]').forEach(s => { s.onclick = e => e.stopPropagation(); s.onchange = () => { parar(); acharBloco(this.prog, +s.dataset.cond).cond = s.value; re(); }; });
    const $ = id => el.querySelector('#' + id);
    $('pRodar').onclick = () => { if (this.estado === 'rodando') return; if (this.estado === 'pausa') { this.estado = 'rodando'; this.proximo(); this.app.atualizarPainel(); } else this.rodar(); };
    $('pPasso').onclick = () => this.passo();
    $('pReini').onclick = () => { this.reiniciar(); this.montar(); this.app.atualizarPainel(); this.destacar(); };
    $('pLimpar').onclick = () => { this.prog.length = 0; this.alvo = 'raiz'; this.reiniciar(); this.montar(); re(); };
    ligarFaixa('pVel', v => { this.vel = v; }, v => nf(v, 1) + '×');
    if ($('pNovoLab')) $('pNovoLab').onclick = () => { this.carregarFase(this.fase); this.montar(); re(); };
  }
  painel() {
    const F = C.FASES[this.fase], st = { pronto: '', rodando: 'Executando…', passo: 'Executando um passo…', pausa: 'Pausado: use "Passo" para continuar ou "Executar" para ir até o fim.', fim: this.msg, erro: this.msg }[this.estado];
    return `<div class="cartao destaque"><h2>Fase ${this.fase + 1}: ${F.nome}</h2><p>${F.texto}</p>${st ? `<div class="feedback"><b class="${this.estado === 'erro' ? 'er' : 'ok'}">${this.estado === 'fim' ? 'Muito bem!' : this.estado === 'erro' ? 'Opa!' : ''}</b> ${st}</div>` : ''}
      <p class="mini">Robô em (${this.rb.x}, ${this.rb.y}), olhando para o <b>${NOME_DIR[this.rb.d]}</b>. Estrelas: ${[...this.estrelas].filter(k => this.visitadas.has(k)).length}/${this.estrelas.size}.</p></div>
      <div class="cartao"><h3>O programa em linguagem natural</h3><pre class="pseudo">${esc(texto(this.prog)) || '(vazio)'}</pre></div>
      <div class="cartao"><h3>Como usar</h3><p class="mini">Toque numa área tracejada do programa para escolher <b>onde</b> o próximo bloco vai entrar e depois toque no bloco da paleta. Use <b>Passo</b> para executar um comando de cada vez e encontrar erros (depuração).</p></div>`;
  }
  relogio() { return `Fase ${this.fase + 1} · ${C.FASES[this.fase].conceito}`; }
}

/* ======================= SENSORES ======================= */
const SOM = 343; // m/s, ar seco a 20 °C
export class Sensores {
  constructor(app) { this.app = app; this.modo = 'distancia'; this.limiar = 30; this.vel = 25; this.lado = 'dir'; this.velL = 1; this.ganho = 1; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    if (this.modo === 'distancia') this._distancia(g); else this._linha(g);
  }
  /* ----- desvio de obstáculos: 1 unidade = 10 cm; arena de 4 m × 3 m ----- */
  _distancia(g) {
    const cena = this.app.cena, W = 40, D = 30;
    const chao = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, D), new THREE.MeshStandardMaterial({ color: 0xcfd6de, roughness: 0.9 })); chao.position.y = -0.1; g.add(chao);
    this.caixas = [[-W / 2 - 0.5, -D / 2, -W / 2, D / 2], [W / 2, -D / 2, W / 2 + 0.5, D / 2], [-W / 2, -D / 2 - 0.5, W / 2, -D / 2], [-W / 2, D / 2, W / 2, D / 2 + 0.5],
      [-10, -6, -6, -2], [6, 4, 11, 8], [2, -11, 5, -8], [-14, 6, -11, 11], [12, -9, 15, -4]];
    const mP = new THREE.MeshStandardMaterial({ color: 0x8a6d4b, roughness: 0.8 }), mB = new THREE.MeshStandardMaterial({ color: 0xe07b39, roughness: 0.6 });
    this.caixas.forEach(([x0, z0, x1, z1], i) => { const h = i < 4 ? 2 : 3; const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), i < 4 ? mP : mB); m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); g.add(m); });
    this.robo = fazerRobo(); this.robo.scale.setScalar(2.6); g.add(this.robo);
    this.st = { x: -15, z: -12, a: Math.PI * 0.75, girando: 0 };
    // cone de 15° e raio de medida
    const cone = new THREE.Mesh(new THREE.ConeGeometry(Math.tan(7.5 * Math.PI / 180) * 10, 10, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x5ab8ff, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
    cone.rotation.x = Math.PI / 2; cone.position.z = -5; this.conePiv = new THREE.Group(); this.conePiv.add(cone); g.add(this.conePiv);
    this.raio = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xff3355 })); g.add(this.raio);
    this.leitura = cena.rotulo('', 'evento', () => this.robo.position.clone().add(new THREE.Vector3(0, 2.6, 0)));
    cena._anima = dt => this.passoDist(Math.min(dt, 0.05));
    cena.enquadrar(25, [0, 1.25, 0.9], [0, 0, 1]);
  }
  medir() {
    // menor distância entre 5 raios dentro do cone de 15°, até 400 cm
    const { x, z, a } = this.st; let min = 40, hit = null;
    for (const da of [-7.5, -3.75, 0, 3.75, 7.5]) {
      const ang = a + da * Math.PI / 180, dx = Math.sin(ang), dz = -Math.cos(ang), ox = x + Math.sin(a) * 1.07, oz = z - Math.cos(a) * 1.07;
      for (const [x0, z0, x1, z1] of this.caixas) {
        const tx0 = dx ? (x0 - ox) / dx : -Infinity, tx1 = dx ? (x1 - ox) / dx : Infinity, tz0 = dz ? (z0 - oz) / dz : -Infinity, tz1 = dz ? (z1 - oz) / dz : Infinity;
        const tmin = Math.max(Math.min(tx0, tx1), Math.min(tz0, tz1)), tmax = Math.min(Math.max(tx0, tx1), Math.max(tz0, tz1));
        if (tmax >= Math.max(0, tmin) && tmin >= 0 && tmin < min) { min = tmin; if (da === 0 || !hit) hit = [ox + dx * tmin, oz + dz * tmin]; }
      }
    }
    return Math.max(0.2, min); // unidades de 10 cm (mínimo de 2 cm do sensor)
  }
  passoDist(dt) {
    const s = this.st, d = this.medir(), cm = d * 10;
    if (s.girando > 0) { const w = 1.6 * (this.lado === 'dir' ? 1 : -1); s.a += w * dt; s.girando -= dt; if (cm > this.limiar * 1.6) s.girando = 0; }
    else if (cm < this.limiar) s.girando = 0.6;
    else {
      const nx = s.x + Math.sin(s.a) * this.vel / 10 * dt, nz = s.z - Math.cos(s.a) * this.vel / 10 * dt, R = 1.0;
      // o corpo do robô também não atravessa obstáculos (encosta e gira)
      if (this.caixas.some(([x0, z0, x1, z1]) => nx > x0 - R && nx < x1 + R && nz > z0 - R && nz < z1 + R)) s.girando = 0.6; else { s.x = nx; s.z = nz; }
    }
    this.robo.position.set(s.x, 0, s.z); this.robo.rotation.y = -s.a;
    const fx = s.x + Math.sin(s.a) * 1.07, fz = s.z - Math.cos(s.a) * 1.07, alt = 0.9;
    this.conePiv.position.set(fx, alt, fz); this.conePiv.rotation.y = -s.a;
    this.raio.geometry.setFromPoints([new THREE.Vector3(fx, alt, fz), new THREE.Vector3(fx + Math.sin(s.a) * d, alt, fz - Math.cos(s.a) * d)]);
    const ms = 2 * (cm / 100) / SOM * 1000; this.dist = cm; this.eco = ms;
    this.leitura.el.innerHTML = `<span>${cm >= 399 ? 'fora do alcance' : nf(cm, 0) + ' cm'} · eco ${nf(Math.min(ms, 23.3), 2)} ms</span>`;
    const t = performance.now(); if (!this._tp || t - this._tp > 400) { this._tp = t; const el = document.getElementById('leituraDist'); if (el) el.textContent = `${nf(cm, 0)} cm · eco de ${nf(ms, 2)} ms · ${s.girando > 0 ? 'girando' : 'avançando'}`; }
  }
  /* ----- seguidor de linha ----- */
  _linha(g) {
    const cena = this.app.cena, N = 400; this.pista = [];
    for (let k = 0; k < N; k++) { const t = k / N * 2 * Math.PI; this.pista.push([13 * Math.cos(t) + 2.2 * Math.cos(2 * t), 7.5 * Math.sin(t) + 1.6 * Math.sin(3 * t)]); }
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const c = cv.getContext('2d'), Wm = 36, Dm = 22.5;
    c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, 1024, 640); c.strokeStyle = '#151515'; c.lineWidth = 0.9 / Wm * 1024; c.lineJoin = 'round'; c.beginPath();
    this.pista.forEach(([x, z], i) => { const px = (x / Wm + 0.5) * 1024, pz = (z / Dm + 0.5) * 640; i ? c.lineTo(px, pz) : c.moveTo(px, pz); }); c.closePath(); c.stroke();
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const chao = new THREE.Mesh(new THREE.BoxGeometry(Wm, 0.2, Dm), [0, 0, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), 0, 0, 0].map(m => m || new THREE.MeshStandardMaterial({ color: 0xbbbbbb })));
    chao.position.y = -0.1; g.add(chao);
    this.robo = fazerRobo(0xf25f5c); this.robo.scale.setScalar(1.6); g.add(this.robo);
    this.leds = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0x333333 })); g.add(m); return m; });
    this.recolocar();
    cena._anima = dt => this.passoLinha(Math.min(dt, 0.05));
    cena.enquadrar(13.5, [0, 1.3, 0.85], [0, 0, 0.6]);
  }
  recolocar() { const [x, z] = this.pista[0], [x2, z2] = this.pista[3]; this.st = { x, z, a: Math.atan2(x2 - x, -(z2 - z)), perdido: 0 }; }
  naLinha(px, pz) { let m = Infinity; for (let i = 0; i < this.pista.length; i++) { const [ax, az] = this.pista[i], [bx, bz] = this.pista[(i + 1) % this.pista.length]; const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz))); m = Math.min(m, Math.hypot(px - ax - t * vx, pz - az - t * vz)); } return m < 0.45; }
  passoLinha(dt) {
    const s = this.st, fx = Math.sin(s.a), fz = -Math.cos(s.a), lx = -fz, lz = fx; // lx,lz aponta para a direita do robô
    const sens = [-1, 1].map(k => [s.x + fx * 0.75 + lx * 0.55 * k, s.z + fz * 0.75 + lz * 0.55 * k]);
    const E = this.naLinha(...sens[0]), D = this.naLinha(...sens[1]);
    this.sE = E; this.sD = D;
    const v = 2.2 * this.velL, w = 3.2 * this.ganho;
    let acao = 'reto';
    if (E && !D) { s.a -= w * dt; acao = 'esquerda'; } else if (D && !E) { s.a += w * dt; acao = 'direita'; }
    s.x += fx * v * dt; s.z += fz * v * dt;
    if (Math.abs(s.x) > 17.5 || Math.abs(s.z) > 10.8) this.recolocar();
    this.acao = acao;
    this.robo.position.set(s.x, 0, s.z); this.robo.rotation.y = -s.a;
    sens.forEach(([x, z], i) => { this.leds[i].position.set(x, 0.12, z); this.leds[i].material.color.set((i ? D : E) ? 0xff3333 : 0x333333); });
    const t = performance.now(); if (!this._tp || t - this._tp > 200) { this._tp = t; document.querySelectorAll('.tab-linha tr[data-r]').forEach(tr => tr.classList.toggle('atual', tr.dataset.r === `${+E}${+D}`)); }
  }
  lateral() {
    let h = `<section><h3>Robô</h3>${seg('sSen', [['distancia', 'Desviar de obstáculos'], ['linha', 'Seguir linha']], this.modo)}</section>`;
    if (this.modo === 'distancia') h += `<section><h3>Regra do programa</h3>${faixa('sLim', 'Virar se a distância for menor que', 10, 100, 5, this.limiar, v => v + ' cm')}${faixa('sVel', 'Velocidade', 5, 60, 5, this.vel, v => v + ' cm/s')}
      <p class="mini" style="margin:8px 0 4px">Virar para</p>${seg('sLado', [['dir', 'Direita'], ['esq', 'Esquerda']], this.lado === 'esq' ? 'esq' : 'dir')}</section>`;
    else h += `<section><h3>Ajustes</h3>${faixa('sVL', 'Velocidade', 0.5, 3, 0.25, this.velL, v => nf(v) + '×')}${faixa('sGa', 'Força da curva', 0.3, 2, 0.1, this.ganho, v => nf(v, 1) + '×')}<button class="btn bloco" id="sRecol" style="margin-top:8px">Recolocar na linha</button></section>`;
    return h;
  }
  ligar(el) {
    ligarSeg('sSen', v => { this.modo = v; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    ligarSeg('sLado', v => { this.lado = v; }, el);
    ligarFaixa('sLim', v => { this.limiar = v; }, v => v + ' cm'); ligarFaixa('sVel', v => { this.vel = v; }, v => v + ' cm/s');
    ligarFaixa('sVL', v => { this.velL = v; }, v => nf(v) + '×'); ligarFaixa('sGa', v => { this.ganho = v; }, v => nf(v, 1) + '×');
    const r = el.querySelector('#sRecol'); if (r) r.onclick = () => this.recolocar();
  }
  painel() {
    if (this.modo === 'distancia') return `<div class="cartao destaque"><h2>Sensor ultrassônico</h2><p>O sensor emite um pulso de ultrassom (40 kHz, acima do que ouvimos) e mede o tempo até o eco voltar.</p>
      <div class="formula-mat">distância = velocidade do som × tempo ÷ 2</div><p class="mini">Divide-se por 2 porque o som vai até o obstáculo e volta. Usamos 343 m/s (ar a 20 °C).</p><p>Leitura agora: <b id="leituraDist">—</b></p></div>
      <div class="cartao"><h3>O programa do robô</h3><pre class="pseudo">repita para sempre:
  d ← ler sensor de distância
  se d < ${this.limiar} cm:
    girar para a ${this.lado === 'esq' ? 'esquerda' : 'direita'}
  senão:
    avançar a ${this.vel} cm/s</pre><p class="mini">Entrada (sensor) → processamento (a regra) → saída (motores). É assim que robôs aspiradores e carrinhos autônomos simples evitam batidas.</p></div>
      <div class="cartao"><h3>Ficha do sensor (tipo HC-SR04)</h3><table class="tabela"><tr><th>Alcance</th><td>2 cm a 400 cm</td></tr><tr><th>Ângulo de medida</th><td>15°</td></tr><tr><th>Frequência</th><td>40 kHz</td></tr><tr><th>Disparo</th><td>pulso de 10 µs; envia 8 ciclos de ultrassom</td></tr></table><p class="mini">Objetos muito inclinados, macios (que absorvem o som) ou finos podem não devolver eco.</p></div>`;
    return `<div class="cartao destaque"><h2>Seguidor de linha</h2><p>Dois sensores infravermelhos olham para o chão: o preto reflete pouca luz, o claro reflete muita. A linha fica <b>entre</b> os sensores.</p>
      <table class="tabela tab-linha"><tr><th>Esquerdo</th><th>Direito</th><th>Ação</th></tr><tr data-r="00"><td>claro</td><td>claro</td><td>seguir reto</td></tr><tr data-r="10"><td>linha</td><td>claro</td><td>virar à esquerda</td></tr><tr data-r="01"><td>claro</td><td>linha</td><td>virar à direita</td></tr><tr data-r="11"><td>linha</td><td>linha</td><td>seguir reto (cruzamento)</td></tr></table>
      <p class="mini">A linha destacada é a regra que o robô está usando agora. Os pontos vermelhos no chão mostram o sensor que está vendo a linha.</p></div>
      <div class="cartao"><h3>Experimente</h3><p class="mini">Aumente a velocidade sem aumentar a força da curva: em algum momento o robô não consegue corrigir a tempo e perde a linha. Engenheiros ajustam esses valores (ou usam controles mais sofisticados, como o PID) para equilibrar rapidez e precisão.</p></div>`;
  }
  relogio() { return this.modo === 'distancia' ? `Desviar quando a distância for menor que ${this.limiar} cm` : 'Seguidor de linha com dois sensores'; }
}

/* ======================= BINÁRIO ======================= */
export class Binario {
  constructor(app) { this.app = app; this.modo = 'numero'; this.valor = 77; this.txt = 'Oi!'; this.rgb = [255, 140, 0]; this.oculto = false; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.lamp = [];
    const linhas = this.modo === 'numero' ? [this.valor] : this.modo === 'cor' ? this.rgb : [...new TextEncoder().encode(this.txt || ' ')].slice(0, 12);
    const nomes = this.modo === 'cor' ? ['R', 'G', 'B'] : this.modo === 'texto' ? this.rotulosTexto() : [''];
    const bulbo = new THREE.SphereGeometry(0.36, 24, 16), base = new THREE.CylinderGeometry(0.22, 0.26, 0.3, 20), mBase = new THREE.MeshStandardMaterial({ color: 0x8a8f99, metalness: 0.7, roughness: 0.35 });
    const dy = this.modo === 'numero' ? 0 : 1.15, y0 = (linhas.length - 1) * dy / 2;
    linhas.forEach((v, r) => {
      const y = y0 - r * dy, cor = this.modo === 'cor' ? [0xff3b3b, 0x3bff6a, 0x3b8bff][r] : 0xffd34d;
      for (let b = 0; b < 8; b++) {
        const on = (v >> (7 - b)) & 1, x = (b - 3.5) * 1.05;
        const m = new THREE.Mesh(bulbo, new THREE.MeshStandardMaterial({ color: on ? cor : 0x3a3f48, emissive: on ? cor : 0x000000, emissiveIntensity: on ? 1.1 : 0, roughness: 0.3, transparent: true, opacity: on ? 1 : 0.75 }));
        m.position.set(x, y + 0.35, 0); g.add(m); const bs = new THREE.Mesh(base, mBase); bs.position.set(x, y - 0.12, 0); g.add(bs);
        cena.clicavel(m, { r, b }); this.lamp.push(m);
        if (r === 0) cena.rotulo(String(2 ** (7 - b)), 'evento', new THREE.Vector3(x, y0 + 1.05, 0));
        cena.rotulo(String(on), 'evento bitrot', new THREE.Vector3(x, y - 0.42, 0.3));
      }
      if (nomes[r]) cena.rotulo(nomes[r], 'evento', new THREE.Vector3(-4.75, y + 0.2, 0));
      if (!this.oculto) cena.rotulo(`= ${v}`, 'evento', new THREE.Vector3(4.85, y + 0.2, 0));
    });
    if (this.modo === 'cor') {
      const [R, G, B] = this.rgb, tela = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 0.2), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(R / 255, G / 255, B / 255, THREE.SRGBColorSpace) }));
      tela.position.set(0, -3.4, 0); g.add(tela); const mold = new THREE.Mesh(new THREE.BoxGeometry(3.3, 3.3, 0.18), new THREE.MeshStandardMaterial({ color: 0x222831 })); mold.position.set(0, -3.4, -0.05); g.add(mold);
    }
    cena.aoTocar = h => {
      if (!h || h.dados.b == null || this.modo === 'texto') return;
      const bit = 1 << (7 - h.dados.b);
      if (this.modo === 'numero') this.valor ^= bit; else this.rgb[h.dados.r] ^= bit;
      this.oculto = false; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio();
    };
    const alt = this.modo === 'cor' ? 9 : linhas.length * dy + 2;
    cena.enquadrar(Math.max(4.7, alt * 0.62), [0, 0.12, 1], [0, this.modo === 'cor' ? -1.2 : 0.2, 0]);
  }
  rotulosTexto() {
    const r = []; for (const ch of this.txt || ' ') { const n = new TextEncoder().encode(ch).length; r.push(`“${ch === ' ' ? '␠' : ch}”`); for (let k = 1; k < n; k++) r.push('…'); }
    return r.slice(0, 12);
  }
  lateral() {
    let h = `<section><h3>Representar</h3>${seg('sBin', [['numero', 'Número'], ['texto', 'Texto'], ['cor', 'Cor']], this.modo)}</section>`;
    if (this.modo === 'numero') h += `<section>${faixa('bVal', 'Valor', 0, 255, 1, this.valor, v => this.oculto ? '?' : v)}<p class="mini">Toque nas lâmpadas para ligar e desligar cada bit.</p></section>`;
    if (this.modo === 'texto') h += `<section><label class="campo">Texto (até 12 bytes)<input type="text" id="bTxt" maxlength="12" value="${esc(this.txt)}" class="campo-num" style="width:100%"></label><p class="mini">Experimente letras com acento, como "ç" ou "ã".</p></section>`;
    if (this.modo === 'cor') h += `<section>${['R', 'G', 'B'].map((k, i) => faixa('bC' + i, ['Vermelho (R)', 'Verde (G)', 'Azul (B)'][i], 0, 255, 1, this.rgb[i])).join('')}</section>`;
    return h;
  }
  ligar(el) {
    const at = () => { this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarSeg('sBin', v => { this.modo = v; this.oculto = false; at(); this.app.atualizarLateral(); }, el);
    ligarFaixa('bVal', v => { this.valor = v; this.oculto = false; at(); });
    [0, 1, 2].forEach(i => ligarFaixa('bC' + i, v => { this.rgb[i] = v; at(); }));
    const t = el.querySelector('#bTxt'); if (t) t.oninput = () => { let s = t.value; while (new TextEncoder().encode(s).length > 12) s = s.slice(0, -1); this.txt = s; at(); };
  }
  painel() {
    const bin = v => v.toString(2).padStart(8, '0'), hex = v => v.toString(16).toUpperCase().padStart(2, '0');
    if (this.modo === 'numero') {
      if (this.oculto) return `<div class="cartao destaque"><h2>Qual é o número?</h2><p>Some os valores das lâmpadas acesas.</p></div>`;
      const v = this.valor, partes = [...bin(v)].map((b, i) => b === '1' ? 2 ** (7 - i) : 0).filter(x => x);
      return `<div class="cartao destaque"><h2>${bin(v)}<sub>2</sub> = ${v}<sub>10</sub></h2><div class="formula-mat">${partes.join(' + ') || '0'} = ${v}</div>
        <p>Cada lâmpada é um <b>bit</b>; oito bits formam um <b>byte</b>. Da direita para a esquerda, os valores dobram: 1, 2, 4, 8, 16, 32, 64, 128.</p>
        <table class="tabela"><tr><th>Decimal</th><td>${v}</td></tr><tr><th>Binário</th><td>${bin(v)}</td></tr><tr><th>Hexadecimal</th><td>${hex(v)}</td></tr></table></div>
        <div class="cartao"><h3>Por que binário?</h3><p class="mini">Circuitos eletrônicos distinguem com segurança dois estados (com ou sem tensão). Com 8 bits há 2⁸ = 256 combinações: de 0 a 255.</p></div>`;
    }
    if (this.modo === 'texto') {
      const linhas = []; for (const ch of this.txt) { const bytes = [...new TextEncoder().encode(ch)]; linhas.push(`<tr><td>${ch === ' ' ? '(espaço)' : esc(ch)}</td><td>${ch.codePointAt(0)}</td><td>${bytes.map(hex).join(' ')}</td><td style="font-family:monospace">${bytes.map(bin).join('<br>')}</td></tr>`); }
      const nb = new TextEncoder().encode(this.txt).length;
      return `<div class="cartao destaque"><h2>Texto em bits</h2><p>Cada caractere recebe um número (código); o número é guardado em bytes. Em UTF-8, os caracteres do ASCII (de 0 a 127) usam 1 byte; letras acentuadas usam 2.</p>
        <table class="tabela"><tr><th>Caractere</th><th>Código</th><th>Bytes (hex)</th><th>Bits</th></tr>${linhas.join('')}</table><p class="mini">Total: ${nb} ${nb === 1 ? 'byte' : 'bytes'} = ${nb * 8} bits.</p></div>
        <div class="cartao"><h3>Curiosidade</h3><p class="mini">No ASCII, "A" é 65 e "a" é 97: maiúsculas e minúsculas diferem em 32, ou seja, em um único bit (o de valor 32).</p></div>`;
    }
    const [R, G, B] = this.rgb, hx = '#' + [R, G, B].map(hex).join('');
    return `<div class="cartao destaque"><h2>Cor de um pixel</h2><p><span style="display:inline-block;width:22px;height:22px;border-radius:5px;vertical-align:-5px;background:${hx};border:1px solid #888"></span> <b>RGB(${R}, ${G}, ${B})</b> = <b>${hx}</b></p>
      <p>Cada pixel de uma tela mistura luz vermelha, verde e azul. Com 8 bits por canal, são 24 bits por pixel: 256 × 256 × 256 = <b>16.777.216</b> cores possíveis.</p>
      <table class="tabela"><tr><td>Vermelho</td><td>${R}</td><td style="font-family:monospace">${bin(R)}</td></tr><tr><td>Verde</td><td>${G}</td><td style="font-family:monospace">${bin(G)}</td></tr><tr><td>Azul</td><td>${B}</td><td style="font-family:monospace">${bin(B)}</td></tr></table></div>
      <div class="cartao"><h3>Quanto ocupa uma foto?</h3><p class="mini">Uma imagem de 1920 × 1080 pixels sem compressão ocupa 1920 × 1080 × 3 bytes ≈ 6,2 milhões de bytes (cerca de 5,9 MiB). Formatos como JPEG e PNG comprimem esses dados.</p></div>`;
  }
  relogio() { return { numero: this.oculto ? 'Qual número está aceso?' : `${this.valor.toString(2).padStart(8, '0')} = ${this.valor}`, texto: 'Texto codificado em UTF-8', cor: `RGB(${this.rgb.join(', ')})` }[this.modo]; }
}

/* ======================= LÓGICA ======================= */
const PORTAS = { nao: ['NÃO', (a) => !a, 1], e: ['E', (a, b) => a && b, 2], ou: ['OU', (a, b) => a || b, 2] };
const FRASES = {
  nao: ['Está chovendo', null, 'Dá para secar roupa no varal'],
  e: ['Fiz a lição', 'Arrumei o quarto', 'Posso jogar videogame'],
  ou: ['Tem ônibus', 'Tenho carona', 'Consigo chegar à escola'],
};
const VF = v => v ? 'V' : 'F', VFn = v => v ? 'verdadeiro' : 'falso';
export class Logica {
  constructor(app) { this.app = app; this.porta = 'e'; this.A = true; this.B = false; this.oculto = false; }
  get saida() { const [, f] = PORTAS[this.porta]; return f(this.A, this.B); }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const [nome, , ent] = PORTAS[this.porta];
    const placa = new THREE.Mesh(new THREE.BoxGeometry(11, 0.3, 6), new THREE.MeshStandardMaterial({ color: 0x1f6f4a, roughness: 0.6 })); placa.position.y = -0.15; g.add(placa);
    // chaves (alavancas) clicáveis
    const chave = (x, z, v, k) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.6), new THREE.MeshStandardMaterial({ color: 0x2b2f36 })); b.position.set(x, 0.15, z); g.add(b);
      const al = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, 0.3), new THREE.MeshStandardMaterial({ color: v ? 0x3fd68f : 0xe05a5a })); al.position.set(x, 0.6, z + (v ? -0.3 : 0.3)); al.rotation.x = v ? -0.5 : 0.5; g.add(al);
      cena.clicavel(b, { k }); cena.clicavel(al, { k });
      cena.rotulo(`<b>${k}</b> = ${VF(v)}`, 'evento', new THREE.Vector3(x, 1.5, z));
    };
    chave(-4, ent === 1 ? 0 : -1.4, this.A, 'A'); if (ent === 2) chave(-4, 1.4, this.B, 'B');
    // porta lógica
    const porta = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 2.2), new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.4 })); porta.position.set(0.3, 0.45, 0); g.add(porta);
    cena.rotulo(`<b>${nome}</b>`, 'evento', new THREE.Vector3(0.3, 1.3, 0));
    // fios
    const fio = (pts, on) => g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0), 40, 0.06, 8), new THREE.MeshStandardMaterial({ color: on ? 0xffc94d : 0x55585e, emissive: on ? 0xffa000 : 0x000000, emissiveIntensity: on ? 0.6 : 0 })));
    fio([[-3.4, 0.2, ent === 1 ? 0 : -1.4], [-2, 0.2, ent === 1 ? 0 : -1.4], [-0.9, 0.2, ent === 1 ? 0 : -0.5]], this.A);
    if (ent === 2) fio([[-3.4, 0.2, 1.4], [-2, 0.2, 1.4], [-0.9, 0.2, 0.5]], this.B);
    const s = this.saida; fio([[1.5, 0.2, 0], [3, 0.2, 0], [3.7, 0.2, 0]], s);
    // lâmpada
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 16), new THREE.MeshStandardMaterial({ color: s && !this.oculto ? 0xfff1a8 : 0x50545c, emissive: s && !this.oculto ? 0xffd34d : 0, emissiveIntensity: s ? 1.6 : 0, transparent: true, opacity: 0.95 }));
    lamp.position.set(4.2, 0.9, 0); g.add(lamp);
    const soq = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.4, 20), new THREE.MeshStandardMaterial({ color: 0x8a8f99, metalness: 0.7, roughness: 0.3 })); soq.position.set(4.2, 0.2, 0); g.add(soq);
    if (!this.oculto) cena.rotulo(`saída = ${VF(s)}`, 'evento', new THREE.Vector3(4.2, 2, 0));
    cena.aoTocar = h => { if (!h || !h.dados.k) return; this[h.dados.k] = !this[h.dados.k]; this.oculto = false; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    cena.enquadrar(6.2, [0, 1.1, 1], [0.2, 0, 0.3]);
  }
  lateral() {
    return `<section><h3>Operação</h3>${seg('sPor', Object.entries(PORTAS).map(([k, p]) => [k, p[0]]), this.porta)}</section>
      <section><h3>Entradas</h3>${seg('sA', [[1, 'A = V'], [0, 'A = F']], +this.A)}${PORTAS[this.porta][2] === 2 ? `<div style="height:8px"></div>${seg('sB', [[1, 'B = V'], [0, 'B = F']], +this.B)}` : ''}<p class="mini">Também dá para tocar nas alavancas.</p></section>`;
  }
  ligar(el) {
    const at = () => { this.oculto = false; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarSeg('sPor', v => { this.porta = v; at(); this.app.atualizarLateral(); }, el);
    ligarSeg('sA', v => { this.A = v === '1'; at(); }, el); ligarSeg('sB', v => { this.B = v === '1'; at(); }, el);
  }
  painel() {
    const [nome, f, ent] = PORTAS[this.porta], [fa, fb, fs] = FRASES[this.porta];
    const linhas = ent === 1 ? [[true], [false]] : [[true, true], [true, false], [false, true], [false, false]];
    const tab = `<table class="tabela"><tr><th>A</th>${ent === 2 ? '<th>B</th>' : ''}<th>${ent === 1 ? 'NÃO A' : 'A ' + nome + ' B'}</th></tr>${linhas.map(([a, b]) => `<tr class="${a === this.A && (ent === 1 || b === this.B) ? 'atual' : ''}"><td>${VF(a)}</td>${ent === 2 ? `<td>${VF(b)}</td>` : ''}<td><b>${this.oculto && a === this.A && (ent === 1 || b === this.B) ? '?' : VF(f(a, b))}</b></td></tr>`).join('')}</table>`;
    const frase = ent === 1 ? `<p><b>A</b>: "${fa}" (${VFn(this.A)}).</p><p>"${fs}" depende de <b>NÃO A</b> → ${this.oculto ? '?' : VFn(f(this.A))}.</p>`
      : `<p><b>A</b>: "${fa}" (${VFn(this.A)}). <b>B</b>: "${fb}" (${VFn(this.B)}).</p><p>"${fs}" se <b>A ${nome} B</b> → ${this.oculto ? '?' : VFn(f(this.A, this.B))}.</p>`;
    const expl = { nao: 'A negação inverte o valor: o que é verdadeiro fica falso, e vice-versa.', e: 'A conjunção (E) só é verdadeira quando A e B são verdadeiros ao mesmo tempo.', ou: 'A disjunção (OU) é verdadeira quando pelo menos uma das entradas é verdadeira (inclusive as duas).' }[this.porta];
    return `<div class="cartao destaque"><h2>Operação ${nome}</h2><p>${expl}</p>${tab}</div><div class="cartao"><h3>No dia a dia</h3>${frase}</div>
      <div class="cartao"><h3>Nos computadores</h3><p class="mini">Os processadores são feitos de bilhões de transistores organizados em portas lógicas como estas. Verdadeiro e falso viram 1 e 0: a mesma ideia dos bits.</p></div>`;
  }
  relogio() { const [nome] = PORTAS[this.porta]; return this.porta === 'nao' ? `NÃO ${VF(this.A)} = ${this.oculto ? '?' : VF(this.saida)}` : `${VF(this.A)} ${nome} ${VF(this.B)} = ${this.oculto ? '?' : VF(this.saida)}`; }
}

/* ======================= ALGORITMOS (ordenação e busca) ======================= */
const ALG = { bolha: 'Bolha (bubble sort)', selecao: 'Seleção', insercao: 'Inserção', linear: 'Busca linear', binaria: 'Busca binária' };
function* bolha(a) { const n = a.length; for (let i = 0; i < n - 1; i++) { let troc = false; for (let j = 0; j < n - 1 - i; j++) { yield { cmp: [j, j + 1] }; if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; troc = true; yield { troca: [j, j + 1] }; } } yield { fixo: n - 1 - i }; if (!troc) break; } }
function* selecao(a) { const n = a.length; for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) { yield { cmp: [m, j] }; if (a[j] < a[m]) m = j; } if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; yield { troca: [i, m] }; } yield { fixo: i }; } }
function* insercao(a) { for (let i = 1; i < a.length; i++) { let j = i; while (j > 0) { yield { cmp: [j - 1, j] }; if (a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; yield { troca: [j - 1, j] }; j--; } else break; } } }
function* linear(a, x) { for (let i = 0; i < a.length; i++) { yield { cmp: [i], faixa: [i, a.length - 1] }; if (a[i] === x) { yield { achou: i }; return; } } yield { nao: true }; }
function* binaria(a, x) { let lo = 0, hi = a.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; yield { cmp: [m], faixa: [lo, hi] }; if (a[m] === x) { yield { achou: m }; return; } if (a[m] < x) lo = m + 1; else hi = m - 1; } yield { nao: true, faixa: [lo, hi] }; }
export class Algoritmos {
  constructor(app) { this.app = app; this.alg = 'bolha'; this.n = 12; this.vel = 1; this.novaLista(); }
  ehBusca() { return this.alg === 'linear' || this.alg === 'binaria'; }
  novaLista() {
    const n = this.n;
    if (this.ehBusca()) { const s = new Set(); while (s.size < n) s.add(1 + Math.floor(Math.random() * 40)); this.lista = [...s].sort((a, b) => a - b); if (this.alg === 'linear') this.lista.sort(() => Math.random() - 0.5); this.alvoBusca = this.lista[Math.floor(Math.random() * n)]; }
    else { this.lista = Array.from({ length: n }, (_, i) => i + 1).sort(() => Math.random() - 0.5); }
    this.reset();
  }
  reset() { this.ger = null; this.cmp = 0; this.trocas = 0; this.estado = 'pronto'; this.atual = null; this.fixos = new Set(); this.res = null; this.acc = 0; this.faixaB = null; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.barras = [];
    const n = this.lista.length, max = Math.max(...this.lista), esc = 7 / max, geo = new THREE.BoxGeometry(0.8, 1, 0.8);
    this.lista.forEach((v, i) => {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x5b8def, roughness: 0.45 }));
      m.scale.y = v * esc; m.position.set((i - (n - 1) / 2) * 1.05, v * esc / 2, 0); g.add(m); this.barras.push(m);
      m.userData.rot = cena.rotulo(String(v), 'evento', () => new THREE.Vector3(m.position.x, m.scale.y + 0.45, 0));
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(n * 1.05 + 1, 0.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x2c3340 })); base.position.y = -0.1; g.add(base);
    this.esc = esc; this.pintar();
    cena._anima = dt => this.tick(dt);
    cena.enquadrar(Math.max(5.5, n * 0.58), [0, 0.35, 1], [0, 3.2, 0]);
  }
  pintar() {
    const c = this.atual || {}, cmp = c.cmp || [], tr = c.troca || [];
    this.barras.forEach((m, i) => {
      let cor = 0x5b8def;
      if (this.faixaB && (i < this.faixaB[0] || i > this.faixaB[1])) cor = 0x3a3f48;
      if (this.fixos.has(i)) cor = 0x3fbf7f;
      if (cmp.includes(i)) cor = 0xffc94d; if (tr.includes(i)) cor = 0xf2545b;
      if (this.res && this.res.achou === i) cor = 0x3fd68f;
      m.material.color.set(cor);
      const v = this.lista[i]; m.scale.y = v * this.esc; m.position.y = v * this.esc / 2; m.userData.rot.el.innerHTML = `<span>${v}</span>`;
    });
  }
  passo() {
    if (!this.ger) this.ger = this.alg === 'bolha' ? bolha(this.lista) : this.alg === 'selecao' ? selecao(this.lista) : this.alg === 'insercao' ? insercao(this.lista) : this.alg === 'linear' ? linear(this.lista, this.alvoBusca) : binaria(this.lista, this.alvoBusca);
    const r = this.ger.next();
    if (r.done) { this.estado = 'fim'; this.atual = null; if (!this.ehBusca()) this.lista.forEach((_, i) => this.fixos.add(i)); this.pintar(); this.app.atualizarPainel(); return false; }
    const v = r.value; this.atual = v;
    if (v.cmp) this.cmp++; if (v.troca) this.trocas++; if (v.fixo != null) this.fixos.add(v.fixo);
    if (v.faixa) this.faixaB = v.faixa; if (v.achou != null || v.nao) this.res = v;
    this.pintar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); return true;
  }
  tick(dt) { if (this.estado !== 'rodando') return; this.acc += dt * this.vel; if (this.acc >= 0.35) { this.acc = 0; if (!this.passo()) this.estado = 'fim'; } }
  lateral() {
    return `<section><h3>Algoritmo</h3>${seg('sAlgT', [['ord', 'Ordenar'], ['bus', 'Buscar']], this.ehBusca() ? 'bus' : 'ord')}<div style="height:8px"></div>
      ${this.ehBusca() ? seg('sAlg', [['linear', 'Linear'], ['binaria', 'Binária']], this.alg) : seg('sAlg', [['bolha', 'Bolha'], ['selecao', 'Seleção'], ['insercao', 'Inserção']], this.alg)}</section>
      <section>${faixa('aN', 'Tamanho da lista', 5, 20, 1, this.n)}${faixa('aV', 'Velocidade', 0.5, 6, 0.5, this.vel, v => nf(v, 1) + '×')}
      <div class="acoes-prog"><button class="btn pri" id="aRodar">▶ Executar</button><button class="btn" id="aPasso">Passo</button><button class="btn" id="aNova">Nova lista</button></div></section>`;
  }
  ligar(el) {
    const tudo = () => { this.novaLista(); this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarSeg('sAlgT', v => { this.alg = v === 'bus' ? 'binaria' : 'bolha'; tudo(); }, el);
    ligarSeg('sAlg', v => { this.alg = v; tudo(); }, el);
    ligarFaixa('aN', v => { this.n = v; this.novaLista(); this.montar(); this.app.atualizarPainel(); }); ligarFaixa('aV', v => { this.vel = v; }, v => nf(v, 1) + '×');
    el.querySelector('#aRodar').onclick = () => { if (this.estado === 'fim') { this.novaLista(); this.montar(); } this.estado = this.estado === 'rodando' ? 'pausa' : 'rodando'; this.app.atualizarPainel(); };
    el.querySelector('#aPasso').onclick = () => { if (this.estado === 'fim') return; this.estado = 'pausa'; this.passo(); };
    el.querySelector('#aNova').onclick = () => { this.novaLista(); this.montar(); this.app.atualizarPainel(); };
  }
  painel() {
    const n = this.lista.length, st = { pronto: 'Pronto para começar.', rodando: 'Executando…', pausa: 'Pausado.', fim: 'Concluído!' }[this.estado];
    if (this.ehBusca()) {
      const max = this.alg === 'binaria' ? Math.floor(Math.log2(n)) + 1 : n;
      const r = this.res ? (this.res.achou != null ? `Encontrado na posição ${this.res.achou + 1}.` : 'Não está na lista.') : '';
      return `<div class="cartao destaque"><h2>${ALG[this.alg]}</h2><p>Procurando o número <b>${this.alvoBusca}</b>. ${st} ${r}</p>
        <table class="tabela"><tr><th>Comparações feitas</th><td>${this.cmp}</td></tr><tr><th>Máximo possível com ${n} itens</th><td>${max}</td></tr></table>
        <p class="mini">${this.alg === 'binaria' ? 'A lista está ordenada. Olhamos o elemento do meio: se for menor que o procurado, descartamos a metade da esquerda; se for maior, a da direita. As barras escurecidas já foram descartadas. No pior caso: ⌊log₂ n⌋ + 1 comparações.' : 'Olhamos um elemento de cada vez, do começo ao fim. Funciona até em listas desordenadas, mas no pior caso faz n comparações.'}</p></div>
        <div class="cartao"><h3>Comparando</h3><table class="tabela"><tr><th>Itens</th><th>Linear (pior caso)</th><th>Binária (pior caso)</th></tr>${[10, 100, 1000, 1000000].map(k => `<tr><td>${k.toLocaleString('pt-BR')}</td><td>${k.toLocaleString('pt-BR')}</td><td>${Math.floor(Math.log2(k)) + 1}</td></tr>`).join('')}</table></div>`;
    }
    const expl = { bolha: 'Compara vizinhos e troca se estiverem fora de ordem. A cada passada, o maior "sobe" para o fim, como uma bolha. Se uma passada não fizer trocas, a lista já está ordenada.', selecao: 'Procura o menor elemento da parte não ordenada e o coloca na próxima posição. Faz sempre n(n − 1)/2 comparações, mas poucas trocas.', insercao: 'Pega cada elemento e o desliza para a esquerda até o lugar certo, como quem organiza cartas na mão. É rápido em listas quase ordenadas.' }[this.alg];
    return `<div class="cartao destaque"><h2>${ALG[this.alg]}</h2><p>${expl}</p><p>${st}</p>
      <table class="tabela"><tr><th>Comparações</th><td>${this.cmp}</td></tr><tr><th>Trocas</th><td>${this.trocas}</td></tr><tr><th>Pior caso (comparações)</th><td>${n * (n - 1) / 2}</td></tr></table>
      <p class="mini"><span style="color:#ffc94d">■</span> comparando · <span style="color:#f2545b">■</span> trocando · <span style="color:#3fbf7f">■</span> já no lugar</p></div>
      <div class="cartao"><h3>Mesmo problema, algoritmos diferentes</h3><p class="mini">Os três ordenam a lista, mas com quantidades diferentes de comparações e trocas. Execute cada um com listas do mesmo tamanho e compare os contadores.</p></div>`;
  }
  relogio() { return this.ehBusca() ? `${ALG[this.alg]} do número ${this.alvoBusca}` : `${ALG[this.alg]} · ${this.cmp} comparações, ${this.trocas} trocas`; }
}
