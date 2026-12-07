/* =========================================================================
   Linha do Tempo 3D — módulos: Linha do tempo, Navegações, Monumentos, Séculos
   ========================================================================= */
import { THREE, placaTexto } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, lista, ligarLista, esc } from '../../_base/js/shell.js';
import * as C from './conteudo.js';

export const ANO_ATUAL = new Date().getFullYear();
const fNum = n => n >= 10000 ? n.toLocaleString('pt-BR') : String(n);
export function fAno(a, aprox) { const s = a < 0 ? `${fNum(Math.abs(a))} a.C.` : `${a}`; return (aprox ? 'c. ' : '') + s; }
export function romano(n) { const v = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [k, r] of v) while (n >= k) { s += r; n -= k; } return s; }
/* século de um ano (sem ano zero): 1–100 → I; 101–200 → II; 100 a.C.–1 a.C. → I a.C. */
export function seculo(a) { return Math.ceil(Math.abs(a) / 100); }
export function milenio(a) { return Math.ceil(Math.abs(a) / 1000); }
/* anos decorridos entre dois anos (sem ano zero) */
export function entre(a, b) { let d = b - a; if (a < 0 && b > 0) d -= 1; return d; }

const CORES_CAT = { mundo: '#58b8ff', brasil: '#8ee36a', ciencia: '#ffb347' };
const NOMES_CAT = { mundo: 'Mundo', brasil: 'Brasil', ciencia: 'Ciência e técnica' };
/* escala por trechos (cada faixa com sua própria escala) */
const TRECHOS = [[-300000, -10000, 7], [-10000, -3500, 5], [-3500, 500, 16], [500, 1450, 9], [1450, 1800, 13], [1800, 2030, 20]];
export function xDe(ano) {
  let x = 0;
  for (const [a, b, w] of TRECHOS) { if (ano <= b) return x + (Math.max(ano, a) - a) / (b - a) * w; x += w; }
  return x;
}
const XMAX = xDe(2030);

/* ======================= LINHA DO TEMPO ======================= */
export class Linha {
  constructor(app) { this.app = app; this.cats = { mundo: true, brasil: true, ciencia: true }; this.sel = null; this.pos = xDe(1500); }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); g.position.x = -XMAX / 2; this.g = g;
    // faixas dos períodos
    for (const p of C.PERIODOS) {
      const x0 = xDe(p.de), x1 = xDe(p.ate), w = x1 - x0;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, 7.4), new THREE.MeshStandardMaterial({ color: p.cor, roughness: 0.7 }));
      m.position.set(x0 + w / 2, -0.09, 0); g.add(m);
      const l = placaTexto(p.nome, { cor: '#ffffff', px: 64, larg: 0.55 }); l.rotation.x = -Math.PI / 2; l.position.set(x0 + w / 2, 0.02, 3.2); g.add(l);
    }
    // trilhas por categoria
    const zs = { ciencia: -2.2, mundo: 0, brasil: 2.2 };
    for (const [c, z] of Object.entries(zs)) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(XMAX, 0.04, 0.08), new THREE.MeshBasicMaterial({ color: CORES_CAT[c], transparent: true, opacity: 0.5 }));
      t.position.set(XMAX / 2, 0.02, z); g.add(t);
    }
    // marcas de ano
    for (const a of [-300000, -100000, -10000, -5000, -3000, -2000, -1000, 1, 500, 1000, 1500, 1600, 1700, 1800, 1850, 1900, 1950, 2000]) {
      const x = xDe(a), m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 7.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
      m.position.set(x, 0.03, 0); g.add(m);
      const l = placaTexto(a === 1 ? '1 d.C.' : fAno(a), { cor: '#dfe9f5', px: 52, larg: 0.38 }); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.03, -3.4); g.add(l);
    }
    // quebras de escala
    let xq = 0; for (const [, , w] of TRECHOS.slice(0, -1)) { xq += w; const q = placaTexto('≈', { cor: '#ffd166', px: 80, larg: 0.6 }); q.position.set(xq, 0.5, -3.9); g.add(q); }
    // eventos
    this.marcas = [];
    for (const ev of C.EVENTOS) {
      if (!this.cats[ev.cat]) continue;
      const x = xDe(ev.ano), z = zs[ev.cat], cor = CORES_CAT[ev.cat];
      const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 8), new THREE.MeshStandardMaterial({ color: cor }));
      haste.position.set(x, 0.65, z); g.add(haste);
      const bola = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshStandardMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: 0.35 }));
      bola.position.set(x, 1.35, z); g.add(bola); cena.clicavel(bola, { ev });
      this.marcas.push({ ev, bola });
      const p = new THREE.Vector3(x - XMAX / 2, 1.65, z);
      cena.rotulo(`<b>${fAno(ev.ano, ev.aprox)}</b> · ${esc(ev.t)}`, 'evento', p, () => this.sel === ev || Math.abs(cena.controls.target.x - p.x) < 2.2 && cena.camera.position.distanceTo(p) < 16);
    }
    cena.aoTocar = h => { if (h && h.dados.ev) this.escolher(h.dados.ev); };
    cena.controls.minDistance = 2; cena.controls.maxDistance = 60;
    cena._anima = (dt, t) => { for (const m of this.marcas) m.bola.scale.setScalar(m.ev === this.sel ? 1.5 + Math.sin(t * 4) * 0.15 : 1); };
    this.irPara(this.pos, true);
  }
  irPara(x, instant) {
    this.pos = x; const cena = this.app.cena, alvo = new THREE.Vector3(x - XMAX / 2, 0.8, 0);
    const cam = alvo.clone().add(new THREE.Vector3(1.2, 7.5, 10.5));
    if (instant) { cena.controls.target.copy(alvo); cena.camera.position.copy(cam); return; }
    const t0 = performance.now(), a0 = cena.controls.target.clone(), c0 = cena.camera.position.clone();
    const f = () => { const k = Math.min(1, (performance.now() - t0) / 900), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; cena.controls.target.lerpVectors(a0, alvo, e); cena.camera.position.lerpVectors(c0, cam, e); if (k < 1) requestAnimationFrame(f); }; f();
  }
  escolher(ev) { this.sel = ev; this.irPara(xDe(ev.ano)); this.app.atualizarPainel(); this.app.atualizarRelogio(); const r = document.getElementById('rT'); if (r) { r.value = this.pos; document.getElementById('v-rT').textContent = this.rotuloPos(this.pos); } }
  rotuloPos(x) { let acc = 0; for (const [a, b, w] of TRECHOS) { if (x <= acc + w) return fAno(Math.round(a + (x - acc) / w * (b - a))); acc += w; } return String(ANO_ATUAL); }
  lateral() {
    return `<section><h3>Viajar no tempo</h3>${faixa('rT', 'Posição', 0, XMAX, 0.05, this.pos, x => this.rotuloPos(x))}
      <p class="aviso-escala">A escala muda entre as faixas (marcas ≈): a Pré-história, com centenas de milhares de anos, foi comprimida para caber.</p></section>
      <section><h3>Trilhas</h3>${Object.keys(this.cats).map(c => `<label class="chave"><span><i class="cor" style="background:${CORES_CAT[c]}"></i>${NOMES_CAT[c]}</span><input type="checkbox" data-c="${c}" ${this.cats[c] ? 'checked' : ''}></label>`).join('')}</section>
      <section><h3>Ir para</h3>${lista('lPer', C.PERIODOS.map((p, i) => [i, p.nome, `${fAno(p.de)} a ${p.ate > ANO_ATUAL ? 'hoje' : fAno(p.ate)}`]))}</section>`;
  }
  ligar(el) {
    ligarFaixa('rT', x => this.irPara(x, true), x => this.rotuloPos(x));
    el.querySelectorAll('[data-c]').forEach(i => i.onchange = () => { this.cats[i.dataset.c] = i.checked; this.montar(); });
    ligarLista('lPer', i => { const p = C.PERIODOS[+i]; this.irPara((xDe(p.de) + xDe(Math.min(p.ate, ANO_ATUAL))) / 2); }, el);
  }
  painel() {
    if (!this.sel) return `<div class="cartao"><h2>Linha do tempo 3D</h2><p>Os acontecimentos estão em três trilhas: <b style="color:${CORES_CAT.mundo}">Mundo</b>, <b style="color:${CORES_CAT.brasil}">Brasil</b> e <b style="color:${CORES_CAT.ciencia}">Ciência e técnica</b>. As faixas coloridas no chão são os períodos da divisão tradicional.</p><p><b>Toque numa esfera</b> para ler sobre o acontecimento, ou escolha um abaixo.</p></div>
      <div class="cartao"><h3>Todos os acontecimentos</h3>${lista('lEv', C.EVENTOS.map((e, i) => [i, `<b>${fAno(e.ano, e.aprox)}</b> · ${esc(e.t)}`, NOMES_CAT[e.cat]]))}</div>`;
    const e = this.sel, i = C.EVENTOS.indexOf(e), per = C.PERIODOS.find(p => e.ano >= p.de && e.ano < p.ate);
    return `<div class="cartao destaque"><span class="pilula" style="border-color:${CORES_CAT[e.cat]};color:${CORES_CAT[e.cat]}">${NOMES_CAT[e.cat]}</span>
      <h2 style="margin-top:8px">${esc(e.t)}</h2><p class="grande" style="margin:0">${fAno(e.ano, e.aprox)}</p>
      <p class="muted" style="margin:4px 0 10px">Século ${romano(seculo(e.ano))}${e.ano < 0 ? ' a.C.' : ''} · ${per ? per.nome : ''} · há ${entre(e.ano, ANO_ATUAL).toLocaleString('pt-BR')} anos${e.aprox ? ' (aproximadamente)' : ''}</p>
      <p>${esc(e.d)}</p>
      <div class="grade2"><button class="btn" id="evAnt" ${i ? '' : 'disabled'}>← Anterior</button><button class="btn" id="evProx" ${i < C.EVENTOS.length - 1 ? '' : 'disabled'}>Próximo →</button></div>
      <button class="btn bloco" style="margin-top:6px" id="evLista">Ver lista</button></div>`;
  }
  ligarPainel(el) {
    ligarLista('lEv', i => this.escolher(C.EVENTOS[+i]), el);
    const i = C.EVENTOS.indexOf(this.sel);
    const b = (id, f) => { const x = el.querySelector('#' + id); if (x) x.onclick = f; };
    b('evAnt', () => this.escolher(C.EVENTOS[i - 1])); b('evProx', () => this.escolher(C.EVENTOS[i + 1])); b('evLista', () => { this.sel = null; this.app.atualizarPainel(); });
  }
  relogio() { return this.sel ? `<b>${fAno(this.sel.ano, this.sel.aprox)}</b> · ${esc(this.sel.t)}` : 'Linha do tempo · escala por trechos'; }
}

/* ======================= NAVEGAÇÕES ======================= */
const MW = 36, MH = 18; // mapa equirretangular: 360° → 36 unidades
const mp = (lat, lon) => new THREE.Vector3(lon / 10, 0, -lat / 10);
function texturaMapa() {
  const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1b4a72'); gr.addColorStop(0.5, '#2465a0'); gr.addColorStop(1, '#1b4a72'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1;
  for (let lo = -180; lo <= 180; lo += 30) { const x = (lo + 180) / 360 * W; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let la = -90; la <= 90; la += 30) { const y = (90 - la) / 180 * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = '#d9c99a'; g.strokeStyle = '#8c7a4f'; g.lineWidth = 1.5; g.beginPath();
  for (const off of [-3600, 0, 3600]) for (const r of window.TERRA) { for (let k = 0; k < r.length; k += 2) { const x = ((r[k] + off) / 10 + 180) / 360 * W, y = (90 - r[k + 1] / 10) / 180 * H; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); }
  g.fill('evenodd'); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export class Navegacoes {
  constructor(app) { this.app = app; this.ativas = new Set(['gama', 'cabral']); this.t = 1; this.foco = 'cabral'; this.vista = 'globo'; }
  montar() { if (this.vista === 'globo') return this.montarGlobo(); this.montarPlano(); }
  /* ----- globo: rotas por arcos de círculo máximo entre as paradas ----- */
  montarGlobo() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    this.tex = this.tex || texturaMapa();
    const R = 5;
    // mesma convenção da SphereGeometry, para que pontos e textura coincidam
    const sp = (la, lo, r = R) => { const ph = (lo + 180) / 180 * Math.PI, th = (90 - la) / 180 * Math.PI; return new THREE.Vector3(-r * Math.cos(ph) * Math.sin(th), r * Math.cos(th), r * Math.sin(ph) * Math.sin(th)); };
    this.R = R;
    g.add(new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.85 })));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 64, 48), new THREE.MeshBasicMaterial({ color: 0x6fb6ff, transparent: true, opacity: 0.12, side: THREE.BackSide })));
    this.rotas = []; const centro = new THREE.Vector3();
    for (const v of C.VIAGENS) {
      if (!this.ativas.has(v.id)) continue;
      const pts = [];
      for (let i = 0; i < v.pontos.length - 1; i++) {
        const a = sp(v.pontos[i][0], v.pontos[i][1], 1), b = sp(v.pontos[i + 1][0], v.pontos[i + 1][1], 1), ang = a.angleTo(b), n = Math.max(2, Math.ceil(ang / 0.02));
        for (let k = 0; k < n; k++) { const u = k / n, s0 = Math.sin((1 - u) * ang) / Math.sin(ang), s1 = Math.sin(u * ang) / Math.sin(ang); pts.push(a.clone().multiplyScalar(ang > 1e-6 ? s0 : 1 - u).add(b.clone().multiplyScalar(ang > 1e-6 ? s1 : u)).normalize().multiplyScalar(R * 1.012)); }
      }
      const ult = v.pontos[v.pontos.length - 1]; pts.push(sp(ult[0], ult[1], R * 1.012));
      const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.2), cor = new THREE.Color(v.cor);
      const geo = new THREE.TubeGeometry(curva, Math.min(1200, pts.length * 3), 0.035, 6, false);
      g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.45 })));
      const navio = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: cor, emissiveIntensity: 0.5 })); g.add(navio);
      this.rotas.push({ v, curva, geo, navio, idx: geo.index.count });
      for (const [la, lo, nome] of v.pontos) if (nome) {
        const pos = sp(la, lo, R * 1.015), m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: cor })); m.position.copy(pos); g.add(m);
        cena.rotulo(esc(nome), 'lugar', sp(la, lo, R * 1.07), () => this.foco === v.id && pos.clone().normalize().dot(cena.camera.position.clone().normalize()) > 0.25);
      }
      if (v.id === this.foco) for (const [la, lo] of v.pontos) centro.add(sp(la, lo, 1));
    }
    this.globo = true; this.aplicarT();
    const dir = centro.lengthSq() > 1e-6 ? centro.normalize() : new THREE.Vector3(0.3, 0.4, 1).normalize();
    cena.enquadrar(R * 1.15, [dir.x, dir.y + 0.15, dir.z], [0, 0, 0]);
    cena.controls.minDistance = R * 1.3; cena.controls.maxDistance = R * 6;
  }
  montarPlano() {
    this.globo = false;
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    this.tex = this.tex || texturaMapa();
    const mapa = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.9 }));
    mapa.rotation.x = -Math.PI / 2; g.add(mapa);
    this.rotas = [];
    cena.renderer.localClippingEnabled = true;
    this.planos = [new THREE.Plane(new THREE.Vector3(1, 0, 0), MW / 2), new THREE.Plane(new THREE.Vector3(-1, 0, 0), MW / 2)];
    for (const v of C.VIAGENS) {
      if (!this.ativas.has(v.id)) continue;
      // longitudes contínuas (a rota pode cruzar o antimeridiano); cópias deslocadas de 360° + recorte nas bordas do mapa
      let ant = v.pontos[0][1]; const lons = v.pontos.map(([, lo]) => { while (lo - ant > 180) lo -= 360; while (lo - ant < -180) lo += 360; ant = lo; return lo; });
      const pts = v.pontos.map(([la], i) => mp(la, lons[i]).setY(0.12));
      const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.3);
      const total = 400, cor = new THREE.Color(v.cor);
      const geo = new THREE.TubeGeometry(curva, total, 0.09, 8, false);
      const mat = new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.35, clippingPlanes: this.planos });
      for (const off of [-72, -36, 0, 36]) { const tubo = new THREE.Mesh(geo, mat); tubo.position.x = off; g.add(tubo); }
      const navio = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: cor, emissiveIntensity: 0.5 }));
      g.add(navio);
      this.rotas.push({ v, curva, geo, navio, idx: geo.index.count });
      for (const [la, lo, nome] of v.pontos) if (nome) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: cor })); s.position.copy(mp(la, lo).setY(0.14)); g.add(s);
        cena.rotulo(esc(nome), 'lugar', s.position.clone().setY(0.4), () => this.foco === v.id);
      }
    }
    this.aplicarT();
    cena.enquadrarCaixa(MW * 0.62, MH * 0.5, [0, 1.25, 0.7], [3, 0, 1.2]);
    cena.controls.maxDistance = 50;
  }
  aplicarT() {
    for (const r of this.rotas) {
      r.geo.setDrawRange(0, Math.max(0, Math.floor(r.idx * this.t / 6) * 6));
      const p = r.curva.getPointAt(Math.min(0.999, Math.max(0.001, this.t))), q = r.curva.getPointAt(Math.min(1, this.t + 0.002));
      if (this.globo) { r.navio.position.copy(p).setLength(this.R * 1.03); }
      else { r.navio.position.copy(p).setY(0.3); r.navio.position.x = ((r.navio.position.x + MW / 2) % MW + MW) % MW - MW / 2; }
      const dir = q.clone().sub(p); if (dir.lengthSq() > 1e-8) r.navio.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    }
  }
  lateral() {
    return `<section><h3>Visualização</h3>${seg('sVista', [['globo', 'Globo'], ['plano', 'Mapa plano']], this.vista)}</section><section><h3>Viagens</h3>${C.VIAGENS.map(v => `<label class="chave"><span><i class="cor" style="background:${v.cor}"></i>${v.nome}</span><input type="checkbox" data-v="${v.id}" ${this.ativas.has(v.id) ? 'checked' : ''}></label>`).join('')}</section>
      <section><h3>Andamento da viagem</h3>${faixa('rV', 'Percurso', 0, 1, 0.005, this.t, v => Math.round(v * 100) + '%')}<button class="btn pri bloco" id="bAnim">Navegar</button>
      <p class="aviso-escala">Trajetos aproximados, reconstruídos a partir dos principais pontos de parada registrados.</p></section>`;
  }
  ligar(el) {
    el.querySelectorAll('[data-v]').forEach(i => i.onchange = () => { i.checked ? this.ativas.add(i.dataset.v) : this.ativas.delete(i.dataset.v); if (i.checked) this.foco = i.dataset.v; this.montar(); this.app.atualizarPainel(); });
    ligarSeg('sVista', v => { this.vista = v; this.montar(); this.app.atualizarPainel(); }, el);
    ligarFaixa('rV', v => { this.t = v; this.aplicarT(); }, v => Math.round(v * 100) + '%');
    document.getElementById('bAnim').onclick = () => { const t0 = performance.now(); const f = () => { this.t = Math.min(1, (performance.now() - t0) / 9000); this.aplicarT(); const r = document.getElementById('rV'); if (r) { r.value = this.t; document.getElementById('v-rV').textContent = Math.round(this.t * 100) + '%'; } if (this.t < 1) requestAnimationFrame(f); }; f(); };
  }
  painel() {
    const at = C.VIAGENS.filter(v => this.ativas.has(v.id));
    return `${at.map(v => `<div class="cartao ${v.id === this.foco ? 'destaque' : ''}"><h3 style="color:${v.cor}">${v.nome}</h3><p>${v.d}</p><p class="mini">Paradas: ${v.pontos.filter(p => p[2]).map(p => p[2]).join(' → ')}</p><button class="btn" data-f="${v.id}">${this.vista === 'globo' ? 'Mostrar no globo' : 'Mostrar nomes no mapa'}</button></div>`).join('') || '<div class="cartao"><p>Ative uma viagem na lateral.</p></div>'}
      <div class="cartao"><h3>Por que navegar?</h3><p class="mini">Nos séculos XV e XVI, portugueses e espanhóis buscavam rotas marítimas para o comércio de especiarias, ouro e outros produtos do Oriente, sem depender das rotas terrestres controladas por outros povos. As viagens conectaram Europa, África, Ásia e América — com trocas, mas também com conquista, colonização e escravização.</p></div>`;
  }
  ligarPainel(el) { el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { this.foco = b.dataset.f; if (this.vista === 'globo') this.montar(); this.app.atualizarPainel(); }); }
  relogio() { return 'Grandes navegações · séculos XV e XVI'; }
}

/* ======================= MONUMENTOS ======================= */
const ESC = 0.05; // 1 m = 0,05 unidade
function piramideMat(cor) { return new THREE.MeshStandardMaterial({ color: cor, roughness: 0.85, flatShading: true }); }
function modeloMonumento(id) {
  const g = new THREE.Group();
  if (id === 'queops') {
    const b = 230.3 * ESC, h = 146.6 * ESC;
    const m = new THREE.Mesh(new THREE.ConeGeometry(b / Math.SQRT2, h, 4, 1), piramideMat(0xd8c08a)); m.rotation.y = Math.PI / 4; m.position.y = h / 2; g.add(m);
  } else if (id === 'partenon') {
    const L = 69.5 * ESC, W = 30.9 * ESC, mat = new THREE.MeshStandardMaterial({ color: 0xece6d6, roughness: 0.7 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(L, 1.5 * ESC, W), mat); base.position.y = 0.75 * ESC; g.add(base);
    const hc = 10.4 * ESC, r = 0.95 * ESC, geo = new THREE.CylinderGeometry(r * 0.8, r, hc, 16);
    const col = (x, z) => { const c = new THREE.Mesh(geo, mat); c.position.set(x, 1.5 * ESC + hc / 2, z); g.add(c); };
    for (let i = 0; i < 8; i++) { const x = -L / 2 + r * 1.6 + i * (L - 3.2 * r) / 7; } // (fachadas no eixo z)
    for (let i = 0; i < 17; i++) { const x = -L / 2 + 1.6 * r + i * (L - 3.2 * r) / 16; col(x, -W / 2 + 1.6 * r); col(x, W / 2 - 1.6 * r); }
    for (let i = 1; i < 7; i++) { const z = -W / 2 + 1.6 * r + i * (W - 3.2 * r) / 7; col(-L / 2 + 1.6 * r, z); col(L / 2 - 1.6 * r, z); }
    const ent = new THREE.Mesh(new THREE.BoxGeometry(L, 1.8 * ESC, W), mat); ent.position.y = 1.5 * ESC + hc + 0.9 * ESC; g.add(ent);
    const fr = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(0, 13.7 * ESC - (1.5 + 10.4 + 1.8) * ESC)]);
    const tel = new THREE.Mesh(new THREE.ExtrudeGeometry(fr, { depth: L, bevelEnabled: false }), mat); tel.rotation.y = Math.PI / 2; tel.position.set(-L / 2, (1.5 + 10.4 + 1.8) * ESC, 0); g.add(tel);
  } else if (id === 'coliseu') {
    const a = 189 / 2 * ESC, b = 156 / 2 * ESC, ai = 87 / 2 * ESC, bi = 55 / 2 * ESC, h = 48 * ESC;
    const s = new THREE.Shape(); s.absellipse(0, 0, a, b, 0, Math.PI * 2);
    const furo = new THREE.Path(); furo.absellipse(0, 0, ai, bi, 0, Math.PI * 2, true); s.holes.push(furo);
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#c9a77a'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#5a4630';
    for (let lv = 0; lv < 3; lv++) for (let i = 0; i < 16; i++) { x.beginPath(); x.roundRect(i * 32 + 8, 128 - (lv + 1) * 32 + 6, 16, 22, [8, 8, 0, 0]); x.fill(); }
    for (let i = 0; i < 32; i++) x.fillRect(i * 16 + 6, 6, 4, 18);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(5, 1); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 96 }), [new THREE.MeshStandardMaterial({ color: 0xc9a77a, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })]);
    m.rotation.x = -Math.PI / 2; g.add(m);
    // assentos inclinados (simplificado)
    const deg = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.62, 1, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0xb08e64, side: THREE.DoubleSide, roughness: 0.95 }));
    deg.scale.set(a * 0.93, h * 0.7, b * 0.93); deg.position.y = h * 0.42; g.add(deg);
  } else if (id === 'kukulcan') {
    const b = 55.3 * ESC, H = 24 * ESC, mat = new THREE.MeshStandardMaterial({ color: 0xbfb6a0, roughness: 0.9 });
    for (let i = 0; i < 9; i++) { const lado = b * (1 - i * 0.065), hh = H / 9; const m = new THREE.Mesh(new THREE.BoxGeometry(lado, hh, lado), mat); m.position.y = hh * (i + 0.5); g.add(m); }
    const esc = new THREE.Mesh(new THREE.BoxGeometry(b * 0.16, H * 1.02, b * 0.6), new THREE.MeshStandardMaterial({ color: 0xa89e86, roughness: 0.9 }));
    for (let k = 0; k < 4; k++) { const e = esc.clone(); e.rotation.y = k * Math.PI / 2; const d = b * 0.3; e.position.set(Math.sin(k * Math.PI / 2) * d, H / 2, Math.cos(k * Math.PI / 2) * d); e.rotateX(-0.55); g.add(e); }
    const tem = new THREE.Mesh(new THREE.BoxGeometry(b * 0.3, 6 * ESC, b * 0.3), mat); tem.position.y = H + 3 * ESC; g.add(tem);
  }
  return g;
}
export class Monumentos {
  constructor(app) { this.app = app; this.sel = 'queops'; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const chao = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: 0x2c3a2e, roughness: 1 })); chao.rotation.x = -Math.PI / 2; g.add(chao);
    const grade = new THREE.GridHelper(80, 16, 0x5a6a55, 0x3a4a38); grade.position.y = 0.01; g.add(grade); // 1 quadrado = 5 unidades = 100 m
    const xs = { queops: -8, coliseu: 4.5, kukulcan: 12.5, partenon: 17.8 };
    for (const m of C.MONUMENTOS) {
      const o = modeloMonumento(m.id); o.position.x = xs[m.id]; g.add(o);
      o.traverse(x => { if (x.isMesh) cena.clicavel(x, { m }); });
      const h = new THREE.Box3().setFromObject(o).max.y;
      cena.rotulo(esc(m.nome), 'evento', new THREE.Vector3(xs[m.id], h + 0.6, 0));
    }
    // pessoa de 1,70 m para escala
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * ESC, 1.3 * ESC, 4, 8), new THREE.MeshStandardMaterial({ color: 0xff5a5f })); p.position.set(9, 0.85 * ESC, 4); g.add(p);
    cena.rotulo('pessoa de 1,70 m (ponto vermelho)', 'lugar', new THREE.Vector3(9, 0.4, 4));
    cena.aoTocar = h => { if (h && h.dados.m) { this.sel = h.dados.m.id; this.app.atualizarPainel(); this.app.atualizarRelogio(); } };
    cena.enquadrarCaixa(34, 12, [0.1, 0.38, 1], [5, 3, 0]);
  }
  lateral() { return `<section><h3>Monumentos</h3>${lista('lMon', C.MONUMENTOS.map(m => [m.id, m.nome, `${m.lugar} · ${m.epoca}`]), this.sel)}<p class="mini" style="margin-top:8px">Todos na mesma escala. Cada quadrado do chão mede 100 m × 100 m.</p></section>`; }
  ligar(el) { ligarLista('lMon', v => { this.sel = v; this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el); }
  painel() {
    const m = C.MONUMENTOS.find(x => x.id === this.sel);
    return `<div class="cartao destaque"><h2>${m.nome}</h2><p class="muted" style="margin:0 0 8px">${m.lugar} · ${m.epoca}</p><dl class="kv">${m.medidas.map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl><p style="margin-top:10px">${m.d}</p>
      <p class="dado-fonte">Modelo simplificado com as medidas principais reais. Patrimônio Mundial da UNESCO.</p></div>
      <div class="cartao"><h3>Construções como fontes</h3><p class="mini">Monumentos são fontes históricas: revelam técnicas, crenças, formas de trabalho e de poder das sociedades que os construíram. Compare tamanhos, materiais e funções: túmulo, templo, arena.</p></div>`;
  }
  relogio() { return 'Monumentos na mesma escala'; }
}

/* ======================= SÉCULOS ======================= */
export class Seculos {
  constructor(app) { this.app = app; this.ano = 1500; this.era = 'dc'; }
  get anoSinal() { return this.era === 'ac' ? -this.ano : this.ano; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const a = this.anoSinal, sec = seculo(a), mil = milenio(a);
    // régua do milênio: 10 séculos
    const ini = (mil - 1) * 10 + 1;
    for (let k = 0; k < 10; k++) {
      const s = ini + k, ativo = s === sec;
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.9, ativo ? 0.9 : 0.4, 1.4), new THREE.MeshStandardMaterial({ color: ativo ? 0xffb347 : (k % 2 ? 0x3c5a7a : 0x4a6c90), roughness: 0.5, emissive: ativo ? 0x553300 : 0 }));
      const x = (a < 0 ? (9 - k) : k) * 2 - 9;
      m.position.set(x, ativo ? 0.45 : 0.2, 0); g.add(m);
      const l = placaTexto(romano(s) + (a < 0 ? ' a.C.' : ''), { cor: ativo ? '#1b1000' : '#ffffff', px: 60, larg: 0.45 }); l.position.set(x, ativo ? 0.91 : 0.41, 0); l.rotation.x = -Math.PI / 2; g.add(l);
      const di = a < 0 ? `${s * 100}–${s * 100 - 99} a.C.` : `${s * 100 - 99}–${s * 100}`;
      const l2 = placaTexto(di, { cor: '#cfe0f0', px: 44, larg: 0.3 }); l2.position.set(x, 0.02, 1.05); l2.rotation.x = -Math.PI / 2; g.add(l2);
    }
    // marcador do ano
    const k = sec - ini, frac = a < 0 ? 1 - ((Math.abs(a) - 1) % 100 + 1) / 100 : ((a - 1) % 100 + 1) / 100;
    const xm = (a < 0 ? (9 - k) : k) * 2 - 9 - 0.95 + frac * 1.9;
    const pino = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 16), new THREE.MeshStandardMaterial({ color: 0xff5a5f })); pino.rotation.x = Math.PI; pino.position.set(xm, 1.6, 0); g.add(pino);
    cena.rotulo(`<b>${fAno(a)}</b>`, 'evento', new THREE.Vector3(xm, 2.2, 0));
    cena.rotulo(`${mil}º milênio${a < 0 ? ' a.C.' : ''}`, 'lugar', new THREE.Vector3(0, 0, -1.6));
    cena.enquadrarCaixa(20.5, 3.5, [0, 1.1, 1], [0, 0.5, 0]);
  }
  lateral() {
    return `<section><h3>Ano</h3><input type="number" id="nAno" min="1" max="300000" value="${this.ano}">
      <div style="margin-top:8px">${seg('sEra', [['dc', 'd.C.'], ['ac', 'a.C.']], this.era)}</div>
      <div class="grade2" id="atal">${[[1500, 'dc'], [1822, 'dc'], [2000, 'dc'], [2001, 'dc'], [476, 'dc'], [753, 'ac'], [ANO_ATUAL, 'dc'], [100, 'dc']].map(([n, e]) => `<button class="btn" data-a="${n}" data-e="${e}">${fAno(e === 'ac' ? -n : n)}</button>`).join('')}</div></section>`;
  }
  ligar(el) {
    const upd = () => { this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    document.getElementById('nAno').oninput = e => { const v = Math.max(1, Math.min(300000, Math.floor(+e.target.value || 1))); this.ano = v; upd(); };
    ligarSeg('sEra', v => { this.era = v; upd(); }, el);
    el.querySelectorAll('#atal button').forEach(b => b.onclick = () => { this.ano = +b.dataset.a; this.era = b.dataset.e; upd(); this.app.atualizarLateral(); });
  }
  painel() {
    const a = this.anoSinal, s = seculo(a), ac = a < 0 ? ' a.C.' : '';
    const ini = a < 0 ? s * 100 : s * 100 - 99, fim = a < 0 ? s * 100 - 99 : s * 100;
    const d = entre(a, ANO_ATUAL);
    return `<div class="cartao destaque"><h2 class="grande">${fAno(a)}</h2><dl class="kv">
      <dt>Século</dt><dd>${romano(s)}${ac} (${s}º século)</dd><dt>O século ${romano(s)}${ac} vai de</dt><dd>${ini}${ac} a ${fim}${ac}</dd>
      <dt>Milênio</dt><dd>${milenio(a)}º${ac}</dd>${a > 0 && a < 4000 ? `<dt>Em algarismos romanos</dt><dd>${romano(a)}</dd>` : ''}
      <dt>Tempo até ${ANO_ATUAL}</dt><dd>${d >= 0 ? d.toLocaleString('pt-BR') + ' anos' : 'no futuro'}</dd></dl></div>
      <div class="cartao"><h3>Como descobrir o século</h3><p class="mini">Para anos terminados em 00, o século é o número antes dos zeros (1500 → XV). Nos demais, some 1 aos algarismos antes das dezenas (1501 → 15 + 1 = XVI). Isso acontece porque não existe ano zero: o século I começou no ano 1.</p>
      <p class="mini">Antes de Cristo, a contagem é ao contrário: os anos diminuem até 1 a.C. e, logo depois, vem 1 d.C.</p></div>`;
  }
  relogio() { const a = this.anoSinal; return `<b>${fAno(a)}</b> · século ${romano(seculo(a))}${a < 0 ? ' a.C.' : ''}`; }
}
