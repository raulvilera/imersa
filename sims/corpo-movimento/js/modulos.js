/* =========================================================================
   Corpo em Movimento 3D — Quadras, Coração, Movimento, Corrida e Arremesso
   ========================================================================= */
import { THREE } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, esc } from '../../_base/js/shell.js';
import * as C from './conteudo.js';

const nf = (x, d = 2) => { const v = Math.abs(x) < 1e-9 ? 0 : x; return Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d }); };
const R = Math.PI / 180, G = 9.81;
const suave = t => t * t * (3 - 2 * t);

/* ======================= BONECO ARTICULADO ======================= */
const COXA = 0.44, PERNA = 0.43, BRACO = 0.29, ANTEB = 0.27, QUADRIL_Y = 0.92;
export function boneco({ pele = 0xe9b48f, roupa = 0x2f6fbf, short = 0x1d2a3a, musculos = false } = {}) {
  const mPele = new THREE.MeshStandardMaterial({ color: pele, roughness: 0.65 }), mRoupa = new THREE.MeshStandardMaterial({ color: roupa, roughness: 0.7 }), mShort = new THREE.MeshStandardMaterial({ color: short, roughness: 0.8 });
  const cap = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m);
  const raiz = new THREE.Group(), pelve = new THREE.Group(); raiz.add(pelve); pelve.position.y = QUADRIL_Y + 0.03;
  const quadril = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), mShort); quadril.scale.set(1.15, 0.75, 0.8); pelve.add(quadril);
  const tronco = new THREE.Group(); pelve.add(tronco); tronco.position.y = 0.05;
  // tronco com silhueta humana: quadril, cintura, peito e ombros (perfil girado e achatado na frente/costas)
  const perfil = [[0.11, -0.02], [0.135, 0.02], [0.118, 0.1], [0.104, 0.17], [0.118, 0.27], [0.142, 0.35], [0.138, 0.42], [0.11, 0.47], [0.06, 0.5], [0.001, 0.51]].map(([r, y]) => new THREE.Vector2(r, y));
  const peito = new THREE.Mesh(new THREE.LatheGeometry(perfil, 28), musculos ? mPele : mRoupa); peito.scale.set(1.2, 1, 0.78); tronco.add(peito);
  const pescoco = cap(0.045, 0.06, mPele); pescoco.position.y = 0.53; tronco.add(pescoco);
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 18), mPele); cabeca.scale.set(0.9, 1.08, 0.95); cabeca.position.y = 0.66; tronco.add(cabeca);
  const mCabelo = new THREE.MeshStandardMaterial({ color: 0x2a1d14, roughness: 0.9 }), mOlho = new THREE.MeshStandardMaterial({ color: 0x1b1410, roughness: 0.4 });
  const cabelo = new THREE.Mesh(new THREE.SphereGeometry(0.114, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), mCabelo); cabelo.scale.set(0.92, 1.1, 0.97); cabelo.position.y = 0.672; tronco.add(cabelo);
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), mPele); nariz.scale.set(0.8, 1.1, 1.4); nariz.position.set(0, 0.652, 0.1); tronco.add(nariz);
  for (const x of [-0.037, 0.037]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), mOlho); o.position.set(x, 0.678, 0.088); tronco.add(o); }
  for (const x of [-0.098, 0.098]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), mPele); o.scale.set(0.5, 1, 0.8); o.position.set(x, 0.655, 0); tronco.add(o); }
  const j = { raiz, pelve, tronco };
  for (const [k, s] of [['E', 1], ['D', -1]]) {
    const ombro = new THREE.Group(); ombro.position.set(0.2 * s, 0.45, 0); tronco.add(ombro);
    const ub = cap(0.05, BRACO - 0.07, mPele); ub.position.y = -BRACO / 2; ombro.add(ub);
    const manga = cap(0.058, 0.09, musculos ? mPele : mRoupa); manga.position.y = -0.05; ombro.add(manga);
    const cot = new THREE.Group(); cot.position.y = -BRACO; ombro.add(cot);
    const ab = cap(0.038, ANTEB - 0.06, mPele); ab.position.y = -ANTEB / 2; cot.add(ab);
    const mao = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), mPele); mao.scale.set(0.8, 1.2, 0.6); mao.position.y = -ANTEB - 0.04; cot.add(mao);
    const qd = new THREE.Group(); qd.position.set(0.09 * s, -0.03, 0); pelve.add(qd);
    const cx = cap(0.068, COXA - 0.1, mShort); cx.position.y = -COXA / 2; qd.add(cx);
    const jo = new THREE.Group(); jo.position.y = -COXA; qd.add(jo);
    const pn = cap(0.05, PERNA - 0.08, mPele); pn.position.y = -PERNA / 2; jo.add(pn);
    const pant = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 10), mPele); pant.scale.set(0.95, 1.7, 1); pant.position.set(0, -0.13, -0.012); jo.add(pant);
    const pe = new THREE.Group(); pe.position.y = -PERNA; jo.add(pe);
    const sap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.24), new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.6 })); sap.position.set(0, -0.02, 0.06); pe.add(sap);
    Object.assign(j, { ['ombro' + k]: ombro, ['cotovelo' + k]: cot, ['quadril' + k]: qd, ['joelho' + k]: jo, ['pe' + k]: pe });
  }
  // músculos (elipsoides sobre os segmentos), destacáveis
  const mus = {};
  if (musculos) {
    const add = (nome, pai, pos, esc_) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshStandardMaterial({ color: 0xc98a6d, roughness: 0.55 })); m.position.set(...pos); m.scale.set(...esc_); pai.add(m); (mus[nome] = mus[nome] || []).push(m); };
    for (const [k, s] of [['E', 1], ['D', -1]]) {
      add('quadriceps', j['quadril' + k], [0, -0.2, 0.045], [0.06, 0.17, 0.045]);
      add('isquiotibiais', j['quadril' + k], [0, -0.22, -0.045], [0.055, 0.16, 0.04]);
      add('adutores', j['quadril' + k], [-0.045 * s, -0.14, 0], [0.03, 0.12, 0.045]);
      add('panturrilha', j['joelho' + k], [0, -0.13, -0.035], [0.045, 0.1, 0.04]);
      add('gluteos', j.pelve, [0.07 * s, -0.04, -0.08], [0.08, 0.08, 0.05]);
      add('gluteoMedio', j.pelve, [0.14 * s, 0.04, -0.02], [0.04, 0.06, 0.06]);
      add('peitoral', j.tronco, [0.08 * s, 0.37, 0.085], [0.085, 0.06, 0.03]);
      add('deltoide', j['ombro' + k], [0.01 * s, -0.02, 0], [0.06, 0.07, 0.06]);
      add('triceps', j['ombro' + k], [0, -0.15, -0.03], [0.035, 0.1, 0.03]);
    }
    add('abdome', j.tronco, [0, 0.14, 0.085], [0.08, 0.13, 0.025]);
  }
  return { g: raiz, j, mus };
}
/* pose: ângulos em graus. Flexões positivas para a frente; abduções positivas para fora. */
export function aplicarPose(b, p) {
  const j = b.j;
  for (const k of ['E', 'D']) {
    const s = k === 'E' ? 1 : -1;
    j['quadril' + k].rotation.set(-(p['qf' + k] || 0) * R, 0, s * (p['qa' + k] || 0) * R);
    j['joelho' + k].rotation.set((p['jf' + k] || 0) * R, 0, 0);
    j['pe' + k].rotation.set(((p['qf' + k] || 0) - (p['jf' + k] || 0) + (p['tf' + k] || 0)) * R, 0, -s * (p['qa' + k] || 0) * R);
    j['ombro' + k].rotation.set(-(p['of' + k] || 0) * R, 0, s * (p['oa' + k] || 0) * R);
    j['cotovelo' + k].rotation.set(-(p['cf' + k] || 0) * R, 0, 0);
  }
  j.tronco.rotation.set((p.tronco || 0) * R, 0, 0);
}
/* altura da pelve para que os pés toquem o chão (perna esquerda ou a mais estendida) */
function alturaApoio(p) {
  const h = k => { const qf = (p['qf' + k] || 0) * R, jf = (p['jf' + k] || 0) * R, qa = (p['qa' + k] || 0) * R; return (COXA * Math.cos(qf) + PERNA * Math.cos(jf - qf)) * Math.cos(qa); };
  return Math.max(h('E'), h('D')) + 0.08; // tornozelo a 5 cm do chão e quadril 3 cm abaixo do centro da pelve
}
function avancoApoio(p, k = 'E') { const qf = (p['qf' + k] || 0) * R, jf = (p['jf' + k] || 0) * R; return COXA * Math.sin(qf) - PERNA * Math.sin(jf - qf); }
const misturar = (a, b, t) => { const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) r[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * t; return r; };
export function poseCorrida(f, amp = 1) {
  const s = Math.sin(f), c = Math.cos(f);
  return { qfE: 35 * s * amp + 10, qfD: -35 * s * amp + 10, jfE: 20 + 60 * Math.max(0, -c) * amp, jfD: 20 + 60 * Math.max(0, c) * amp,
    ofE: -40 * s * amp, ofD: 40 * s * amp, cfE: 85, cfD: 85, oaE: 8, oaD: 8, tronco: 8 * amp, tfE: 10, tfD: 10 };
}

/* ======================= QUADRAS ======================= */
const PX = 40; // pixels por metro na textura
function desenharQuadra(tipo) {
  const Q = C.QUADRAS[tipo], margem = 3, W = (Q.comp + 2 * margem) * PX, H = (Q.larg + 2 * margem) * PX;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const cores = { futsal: ['#1a4f78', '#22679a'], volei: ['#9c4522', '#bf6236'], handebol: ['#185a3c', '#217650'], basquete: ['#a8662f', '#c07d43'] }[tipo];
  c.fillStyle = cores[0]; c.fillRect(0, 0, W, H); c.fillStyle = cores[1]; c.fillRect(margem * PX, margem * PX, Q.comp * PX, Q.larg * PX);
  const X = x => (x + Q.comp / 2 + margem) * PX, Y = y => (y + Q.larg / 2 + margem) * PX;
  const lw = { futsal: 0.08, volei: 0.05, handebol: 0.05, basquete: 0.05 }[tipo] * PX;
  c.strokeStyle = '#ffffff'; c.lineWidth = lw; c.lineCap = 'butt';
  const linha = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(X(x1), Y(y1)); c.lineTo(X(x2), Y(y2)); c.stroke(); };
  const arco = (x, y, r, a0, a1, ccw = false) => { c.beginPath(); c.arc(X(x), Y(y), r * PX, a0, a1, ccw); c.stroke(); };
  const ponto = (x, y, r = 0.08) => { c.beginPath(); c.arc(X(x), Y(y), r * PX, 0, 2 * Math.PI); c.fillStyle = '#fff'; c.fill(); };
  c.strokeRect(X(-Q.comp / 2), Y(-Q.larg / 2), Q.comp * PX, Q.larg * PX);
  linha(0, -Q.larg / 2, 0, Q.larg / 2);
  c.save(); c.beginPath(); c.rect(X(-Q.comp / 2), Y(-Q.larg / 2), Q.comp * PX, Q.larg * PX); c.clip();
  for (const s of [-1, 1]) {
    const xg = s * Q.comp / 2;
    if (tipo === 'futsal') {
      const p = 1.58, r = 6; // postes externos (3 m + 2 × 8 cm), arcos de 6 m
      linha(xg - s * r, -p, xg - s * r, p);
      arco(xg, -p, r, s > 0 ? Math.PI : 0, -Math.PI / 2, s > 0 ? false : true);
      arco(xg, p, r, s > 0 ? Math.PI : 0, Math.PI / 2, s > 0 ? true : false);
      ponto(xg - s * 6, 0); ponto(xg - s * 10, 0);
      for (const sy of [-1, 1]) arco(xg, sy * Q.larg / 2, 0.25, 0, 2 * Math.PI);
    }
    if (tipo === 'handebol') {
      const p = 1.5;
      for (const [r, tracejado] of [[6, false], [9, true]]) {
        c.setLineDash(tracejado ? [0.15 * PX, 0.15 * PX] : []);
        linha(xg - s * r, -p, xg - s * r, p);
        arco(xg, -p, r, s > 0 ? Math.PI : 0, -Math.PI / 2, s > 0 ? false : true);
        arco(xg, p, r, s > 0 ? Math.PI : 0, Math.PI / 2, s > 0 ? true : false);
      }
      c.setLineDash([]); linha(xg - s * 7, -0.5, xg - s * 7, 0.5); linha(xg - s * 4, -0.075, xg - s * 4, 0.075);
    }
    if (tipo === 'volei') linha(s * 3, -Q.larg / 2, s * 3, Q.larg / 2);
    if (tipo === 'basquete') {
      const xc = xg - s * 1.575, xl = xg - s * 5.8;
      c.fillStyle = 'rgba(160,40,40,.55)'; c.fillRect(Math.min(X(xg), X(xl)), Y(-2.45), Math.abs(X(xl) - X(xg)), 4.9 * PX);
      c.strokeRect(Math.min(X(xg), X(xl)), Y(-2.45), Math.abs(X(xl) - X(xg)), 4.9 * PX);
      linha(xl, -1.8, xl, 1.8); arco(xl, 0, 1.8, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? 3 * Math.PI / 2 : Math.PI / 2);
      const yl = Q.larg / 2 - 0.9, dx = Math.sqrt(6.75 ** 2 - yl ** 2), a = Math.atan2(yl, dx);
      linha(xg, -yl, xc - s * dx, -yl); linha(xg, yl, xc - s * dx, yl);
      if (s > 0) arco(xc, 0, 6.75, Math.PI - a, Math.PI + a); else arco(xc, 0, 6.75, -a, a);
      if (s > 0) arco(xc, 0, 1.25, Math.PI / 2, 3 * Math.PI / 2); else arco(xc, 0, 1.25, -Math.PI / 2, Math.PI / 2);
    }
  }
  c.restore();
  if (tipo === 'futsal') { arco(0, 0, 3, 0, 2 * Math.PI); ponto(0, 0); }
  if (tipo === 'handebol') arco(0, 0, 2, 0, 2 * Math.PI);
  if (tipo === 'basquete') arco(0, 0, 1.8, 0, 2 * Math.PI);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { tex: t, W: Q.comp + 2 * margem, H: Q.larg + 2 * margem };
}
function gol(g, x, s, larg = 3, alt = 2) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }), t = 0.08;
  for (const z of [-larg / 2 - t / 2, larg / 2 + t / 2]) { const p = new THREE.Mesh(new THREE.BoxGeometry(t, alt, t), m); p.position.set(x, alt / 2, z); g.add(p); }
  const tr = new THREE.Mesh(new THREE.BoxGeometry(t, t, larg + 2 * t), m); tr.position.set(x, alt + t / 2, 0); g.add(tr);
  const rede = new THREE.Mesh(new THREE.BoxGeometry(1, alt, larg), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.25 })); rede.position.set(x + s * 0.5, alt / 2, 0); g.add(rede);
}
function cesta(g, s) {
  const xc = s * (14 - 1.575), xt = s * (14 - 1.2);
  const tabela = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.05, 1.8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1 })); tabela.position.set(xt + s * 0.015, 2.9 + 0.525, 0); g.add(tabela);
  const q = new THREE.Mesh(new THREE.BoxGeometry(0.031, 0.45, 0.59), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true })); q.position.set(xt + s * 0.015, 3.05 + 0.15 - 0.225 + 0.15, 0); g.add(q);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.2295, 0.009, 10, 40), new THREE.MeshStandardMaterial({ color: 0xff5a1f, metalness: 0.4, roughness: 0.4 })); aro.rotation.x = Math.PI / 2; aro.position.set(xc, 3.05, 0); g.add(aro);
  const rede = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.42, 16, 3, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.6 })); rede.position.set(xc, 3.05 - 0.21, 0); g.add(rede);
  const poste = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 0.25), new THREE.MeshStandardMaterial({ color: 0x2b2f36 })); poste.position.set(s * 15.4, 1.8, 0); g.add(poste);
  const braco = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 0.15), new THREE.MeshStandardMaterial({ color: 0x2b2f36 })); braco.position.set(s * 14.1, 3.5, 0); g.add(braco);
  return { xc, xt };
}
export class Quadras {
  constructor(app) { this.app = app; this.tipo = 'basquete'; this.fem = false; this.pontos = []; this.sobrepor = false; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    const Q = C.QUADRAS[this.tipo], d = desenharQuadra(this.tipo);
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(d.W, d.H), new THREE.MeshStandardMaterial({ map: d.tex, roughness: 0.75 })); piso.rotation.x = -Math.PI / 2; g.add(piso);
    cena.clicavel(piso, { piso: true });
    if (this.tipo === 'futsal') for (const s of [-1, 1]) gol(g, s * Q.comp / 2, s);
    if (this.tipo === 'handebol') for (const s of [-1, 1]) gol(g, s * Q.comp / 2, s);
    if (this.tipo === 'basquete') for (const s of [-1, 1]) cesta(g, s);
    if (this.tipo === 'volei') {
      const h = this.fem ? 2.24 : 2.43, mP = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.5, roughness: 0.4 });
      for (const z of [-5.5, 5.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.55), mP); p.position.set(0, 1.275, z); g.add(p); }
      const rede = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 1, 95, 10), new THREE.MeshBasicMaterial({ color: 0x111111, wireframe: true, side: THREE.DoubleSide })); rede.rotation.y = Math.PI / 2; rede.position.set(0, h - 0.5, 0); g.add(rede);
      const faixa_ = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 9.5), new THREE.MeshBasicMaterial({ color: 0xffffff })); faixa_.position.set(0, h - 0.035, 0); g.add(faixa_);
      for (const z of [-4.5, 4.5]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.8), new THREE.MeshBasicMaterial({ color: 0xff3333 })); a.position.set(0, h + 0.3, z); g.add(a); }
      cena.rotulo(`rede: ${nf(h)} m`, 'evento', new THREE.Vector3(0, h + 0.4, 0));
    }
    // pessoa em escala (1,70 m) para dar noção de tamanho
    const b = boneco(); b.g.position.set(-Q.comp / 4, 0, Q.larg / 2 - 1.5); b.g.rotation.y = Math.PI * 0.75; aplicarPose(b, {}); g.add(b.g);
    if (this.sobrepor) {
      const cores = { futsal: 0x4fb3ff, volei: 0xff8a3d, handebol: 0x3fd68f, basquete: 0xffd23f };
      for (const [k, q] of Object.entries(C.QUADRAS)) {
        const pts = [[-q.comp / 2, -q.larg / 2], [q.comp / 2, -q.larg / 2], [q.comp / 2, q.larg / 2], [-q.comp / 2, q.larg / 2], [-q.comp / 2, -q.larg / 2]].map(([x, z]) => new THREE.Vector3(x, 0.03, z));
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: cores[k] })));
        cena.rotulo(`${q.nome} ${q.comp}×${q.larg}`, 'evento', new THREE.Vector3(q.comp / 2 - 1, 0.1, -q.larg / 2 - 0.2));
      }
    }
    // régua: dois toques no piso
    this.regua = new THREE.Group(); g.add(this.regua); this.desenharRegua();
    cena.aoTocar = h => {
      if (!h || !h.dados.piso) return;
      if (this.pontos.length >= 2) this.pontos = [];
      this.pontos.push([h.ponto.x, h.ponto.z]); this.desenharRegua(); this.app.atualizarPainel();
    };
    cena.enquadrar(Math.max(Q.comp, this.sobrepor ? 42 : 0) * 0.5, [0.15, 0.85, 1], [0, 0, 0]);
  }
  desenharRegua() {
    const r = this.regua; while (r.children.length) r.remove(r.children[0]);
    if (this.rotR) { this.rotR.el.remove(); this.app.cena._labels = this.app.cena._labels.filter(l => l !== this.rotR); this.rotR = null; }
    this.pontos.forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 20), new THREE.MeshBasicMaterial({ color: 0xffe066 })); m.position.set(x, 0.04, z); r.add(m); });
    if (this.pontos.length === 2) {
      const [[x1, z1], [x2, z2]] = this.pontos;
      r.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x1, 0.06, z1), new THREE.Vector3(x2, 0.06, z2)]), new THREE.LineBasicMaterial({ color: 0xffe066 })));
      this.rotR = this.app.cena.rotulo(`${nf(Math.hypot(x2 - x1, z2 - z1))} m`, 'evento', new THREE.Vector3((x1 + x2) / 2, 0.3, (z1 + z2) / 2));
    }
  }
  lateral() {
    return `<section><h3>Quadra</h3>${seg('sQ', Object.entries(C.QUADRAS).map(([k, q]) => [k, q.nome]), this.tipo)}</section>
      ${this.tipo === 'volei' ? `<section><h3>Rede</h3>${seg('sRede', [[0, 'Masculina 2,43 m'], [1, 'Feminina 2,24 m']], +this.fem)}</section>` : ''}
      <section><h3>Ferramentas</h3><label class="campo"><input type="checkbox" id="cSob" ${this.sobrepor ? 'checked' : ''}> Comparar o tamanho das quadras</label><p class="mini">Régua: toque em dois pontos do piso para medir a distância entre eles.</p><button class="btn bloco" id="bLimpaR">Limpar régua</button></section>`;
  }
  ligar(el) {
    ligarSeg('sQ', v => { this.tipo = v; this.pontos = []; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    ligarSeg('sRede', v => { this.fem = v === '1'; this.montar(); this.app.atualizarPainel(); }, el);
    el.querySelector('#cSob').onchange = e => { this.sobrepor = e.target.checked; this.montar(); };
    el.querySelector('#bLimpaR').onclick = () => { this.pontos = []; this.desenharRegua(); this.app.atualizarPainel(); };
  }
  painel() {
    const Q = C.QUADRAS[this.tipo], area = Q.comp * Q.larg, per = 2 * (Q.comp + Q.larg);
    const med = this.pontos.length === 2 ? Math.hypot(this.pontos[1][0] - this.pontos[0][0], this.pontos[1][1] - this.pontos[0][1]) : null;
    return `<div class="cartao destaque"><h2>${Q.nome}</h2><p>Esporte de <b>${Q.cat}</b> · ${Q.jogadores}.</p>
      <table class="tabela">${Q.itens.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table><p class="mini">Fonte: ${Q.entidade}.</p></div>
      <div class="cartao"><h3>Matemática da quadra</h3><table class="tabela"><tr><th>Área</th><td>${Q.comp} × ${Q.larg} = <b>${nf(area)} m²</b></td></tr><tr><th>Perímetro</th><td>2 × (${Q.comp} + ${Q.larg}) = <b>${nf(per)} m</b></td></tr><tr><th>Diagonal</th><td>√(${Q.comp}² + ${Q.larg}²) ≈ <b>${nf(Math.hypot(Q.comp, Q.larg))} m</b></td></tr></table>
      ${med != null ? `<p>Régua: <b>${nf(med)} m</b> entre os dois pontos.</p>` : '<p class="mini">Use a régua para medir, por exemplo, a distância da linha de 3 pontos até a cesta.</p>'}</div>
      <div class="cartao"><h3>Por que as medidas são padronizadas?</h3><p class="mini">Regras e medidas iguais no mundo todo permitem comparar resultados e competir em qualquer lugar. Na escola, é comum adaptar quadras e regras ao espaço disponível e à idade dos jogadores.</p></div>`;
  }
  relogio() { const Q = C.QUADRAS[this.tipo]; return `${Q.nome}: ${Q.comp} m × ${Q.larg} m`; }
}

/* ======================= CORAÇÃO ======================= */
const ATIVS = [['repouso', 'Repouso', 0], ['caminhada', 'Caminhada', 0.62], ['jogo', 'Jogo recreativo', 0.74], ['corrida', 'Corrida rápida', 0.86], ['tiro', 'Tiro de 50 m', 0.94]];
export class Coracao {
  constructor(app) { this.app = app; this.idade = 12; this.formula = 'tanaka'; this.ativ = 'repouso'; this.fc = 80; this.contando = null; }
  fcmax() { if (this.idade < 18) return 200; return Math.round(this.formula === 'tanaka' ? 208 - 0.7 * this.idade : 220 - this.idade); }
  zona(fc = this.fc) { const p = fc / this.fcmax() * 100; return C.ZONAS.find(z => p >= z.min && p < z.max) || (p >= 100 ? C.ZONAS[4] : null); }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    // coração estilizado (forma clássica extrudada)
    const s = new THREE.Shape(); s.moveTo(0, -1.1); s.bezierCurveTo(-0.3, -0.75, -1.25, -0.25, -1.2, 0.35); s.bezierCurveTo(-1.15, 0.95, -0.4, 1.15, 0, 0.6); s.bezierCurveTo(0.4, 1.15, 1.15, 0.95, 1.2, 0.35); s.bezierCurveTo(1.25, -0.25, 0.3, -0.75, 0, -1.1);
    const cor = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.3, bevelSegments: 8, curveSegments: 40 }), new THREE.MeshPhysicalMaterial({ color: 0xc8283b, roughness: 0.35, clearcoat: 0.6, emissive: 0x400000 }));
    cor.geometry.center(); cor.position.set(-2.4, 0.4, 0); g.add(cor); this.cor = cor;
    // monitor com traçado de pulso
    const mon = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.6, 0.2), new THREE.MeshStandardMaterial({ color: 0x0d1418, roughness: 0.4 })); mon.position.set(2.2, 0.4, 0); g.add(mon);
    const N = 300; this.ecgPts = new Float32Array(N * 3); this.ecgN = N; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(this.ecgPts, 3));
    this.ecg = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x3fff8f })); this.ecg.position.set(2.2, 0.2, 0.11); g.add(this.ecg);
    this.rotFC = cena.rotulo('', 'evento', new THREE.Vector3(2.2, 1.95, 0));
    this.fase = 0; this.hist = new Array(N).fill(0); this.tAcc = 0;
    cena._anima = dt => this.anima(dt);
    cena.enquadrar(4.6, [0, 0.1, 1], [0, 0.4, 0]);
  }
  anima(dt) {
    const bps = this.fc / 60; this.fase += dt * bps;
    const f = this.fase % 1, pulso = f < 0.12 ? Math.sin(f / 0.12 * Math.PI) : 0;
    this.cor.scale.setScalar(1 + 0.08 * pulso); this.cor.rotation.y = Math.sin(this.fase * 0.3) * 0.25;
    // traçado: desloca 1 amostra a cada 1/120 s
    this.tAcc += dt; while (this.tAcc > 1 / 120) { this.tAcc -= 1 / 120; const ff = this.fase % 1; const v = ff < 0.03 ? ff / 0.03 * 1.0 : ff < 0.06 ? (0.06 - ff) / 0.03 * 1.3 - 0.3 : ff < 0.08 ? -0.3 + (ff - 0.06) / 0.02 * 0.3 : (ff > 0.25 && ff < 0.4) ? Math.sin((ff - 0.25) / 0.15 * Math.PI) * 0.22 : 0; this.hist.push(v); this.hist.shift(); }
    for (let i = 0; i < this.ecgN; i++) { this.ecgPts[i * 3] = -2.4 + 4.8 * i / (this.ecgN - 1); this.ecgPts[i * 3 + 1] = this.hist[i] * 0.8; this.ecgPts[i * 3 + 2] = 0; }
    this.ecg.geometry.attributes.position.needsUpdate = true;
    const z = this.zona(); this.rotFC.el.innerHTML = `<span>♥ ${Math.round(this.fc)} bpm${z ? ' · ' + z.nome : ''}</span>`;
    if (this.contando) { const rest = Math.max(0, 15 - (performance.now() - this.contando) / 1000); const el = document.getElementById('cronoFC'); if (el) el.textContent = rest > 0 ? `${nf(rest, 1)} s` : 'Tempo!'; if (rest <= 0) { this.contando = null; this.app.atualizarPainel(); } }
  }
  lateral() {
    return `<section><h3>Pessoa</h3>${faixa('cId', 'Idade', 6, 80, 1, this.idade, v => v + ' anos')}${this.idade >= 18 ? `<p class="mini" style="margin:6px 0 4px">Estimar a FC máxima por</p>${seg('sForm', [['tanaka', '208 − 0,7 × idade'], ['fox', '220 − idade']], this.formula)}` : ''}</section>
      <section><h3>Atividade</h3><div class="lista-btn" id="lAtiv">${ATIVS.map(([k, n]) => `<button data-v="${k}" class="${k === this.ativ ? 'ativo' : ''}">${n}</button>`).join('')}</div></section>
      <section>${faixa('cFC', 'Frequência cardíaca', 45, 210, 1, Math.round(this.fc), v => v + ' bpm')}</section>`;
  }
  ligar(el) {
    const at = () => { this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarFaixa('cId', v => { const muda = (v >= 18) !== (this.idade >= 18); this.idade = v; this.aplicarAtiv(); if (muda) this.app.atualizarLateral(); else { const r = el.querySelector('#cFC'); if (r) { r.value = Math.round(this.fc); el.querySelector('#v-cFC').textContent = Math.round(this.fc) + ' bpm'; } } at(); }, v => v + ' anos');
    ligarSeg('sForm', v => { this.formula = v; this.aplicarAtiv(); this.app.atualizarLateral(); at(); }, el);
    el.querySelectorAll('#lAtiv button').forEach(b => b.onclick = () => { this.ativ = b.dataset.v; this.aplicarAtiv(); this.app.atualizarLateral(); at(); });
    ligarFaixa('cFC', v => { this.fc = v; at(); }, v => v + ' bpm');
  }
  aplicarAtiv() { const a = ATIVS.find(x => x[0] === this.ativ); this.fc = a[2] ? Math.round(a[2] * this.fcmax()) : (this.idade < 12 ? 90 : this.idade < 18 ? 80 : 72); }
  painel() {
    const fm = this.fcmax(), z = this.zona(), p = this.fc / fm * 100;
    const crono = this.contando ? `<p class="grande" id="cronoFC">15 s</p><p class="mini">Conte as batidas do coração na tela (ou o seu pulso no pescoço ou no punho).</p>`
      : this.esperaResp ? `<label class="campo">Quantas batidas você contou?<input type="number" id="cResp" class="campo-num" min="0" max="80" style="width:100%"></label><button class="btn pri bloco" id="cOk" style="margin-top:6px">Calcular</button>`
      : `${this.respFC != null ? `<p>Você contou ${this.respFC} batidas em 15 s → <b>${this.respFC} × 4 = ${this.respFC * 4} bpm</b>. A FC na tela era ${Math.round(this.fcConta)} bpm.</p>` : ''}<button class="btn bloco" id="cConta">Contar por 15 segundos</button>`;
    return `<div class="cartao destaque"><h2>${Math.round(this.fc)} batimentos por minuto</h2>
      <p>${z ? `Zona <b style="color:${z.cor}">${z.nome}</b> (${z.min}–${z.max}% da FC máxima) · ${nf(p, 0)}% · exemplos: ${z.ex}.` : 'Abaixo de 50% da FC máxima: repouso ou esforço muito leve.'}</p>
      <div class="zonas">${C.ZONAS.map(zz => `<div style="background:${zz.cor};flex:1;${z === zz ? 'outline:3px solid #fff;' : 'opacity:.55'}" title="${zz.nome}"><small>${zz.min}%</small></div>`).join('')}</div>
      <table class="tabela"><tr><th>FC máxima ${this.idade < 18 ? 'de referência' : 'estimada'}</th><td>${fm} bpm</td></tr>${C.ZONAS.map(zz => `<tr><td>${zz.nome}</td><td>${Math.round(zz.min / 100 * fm)}–${Math.round(zz.max / 100 * fm)} bpm</td></tr>`).join('')}</table>
      <p class="mini">${this.idade < 18 ? 'Em crianças e adolescentes, a FC máxima medida costuma ficar perto de 200 bpm e quase não depende da idade; as fórmulas criadas para adultos não são precisas nessa faixa.' : `Fórmula ${this.formula === 'tanaka' ? 'de Tanaka (2001): 208 − 0,7 × idade' : '220 − idade (Fox)'}. Toda fórmula é uma estimativa: a FC máxima real pode variar cerca de 10 bpm para mais ou para menos.`}</p></div>
      <div class="cartao"><h3>Medir o pulso</h3>${crono}</div>
      <div class="cartao"><h3>Por que o coração acelera?</h3><p class="mini">No exercício, os músculos usam mais oxigênio e nutrientes e produzem mais gás carbônico. O coração bate mais rápido para levar mais sangue até eles e retirar os resíduos. A OMS recomenda, para quem tem de 5 a 17 anos, em média 60 minutos por dia de atividade moderada a vigorosa.</p><p class="mini">Estes valores servem para aprender. Para planejar treinos ou em caso de tontura, dor no peito ou falta de ar, procure um profissional de saúde.</p></div>`;
  }
  ligarPainel(el) {
    const b = el.querySelector('#cConta'); if (b) b.onclick = () => { this.contando = performance.now(); this.fcConta = this.fc; this.respFC = null; this.esperaResp = true; this.app.atualizarPainel(); };
    const ok = el.querySelector('#cOk'); if (ok) ok.onclick = () => { const v = +el.querySelector('#cResp').value; if (!v && v !== 0) return; this.respFC = v; this.esperaResp = false; this.app.atualizarPainel(); };
    if (this.contando) { /* aguardando o fim da contagem */ }
  }
  relogio() { const z = this.zona(); return `${Math.round(this.fc)} bpm · ${z ? z.nome : 'repouso'} · FC máx. ${this.fcmax()} bpm`; }
}

/* ======================= MOVIMENTO ======================= */
function poseExercicio(ex, t, tempo) {
  // t: 0 → 1 (posição inicial → final); retorna {pose, raiz:{y, z, rx}}
  if (ex === 'agachamento') {
    const p = misturar({ ofE: 0, ofD: 0 }, { qfE: 95, qfD: 95, jfE: 110, jfD: 110, tronco: 30, ofE: 90, ofD: 90, tfE: 0, tfD: 0 }, t);
    return { p, y: alturaApoio(p), z: -avancoApoio(p) };
  }
  if (ex === 'polichinelo') {
    const p = misturar({ qaE: 0, qaD: 0, oaE: 10, oaD: 10 }, { qaE: 20, qaD: 20, oaE: 170, oaD: 170 }, t);
    return { p, y: alturaApoio(p) + Math.sin(t * Math.PI) * 0.06, z: 0 };
  }
  if (ex === 'flexao' || ex === 'prancha') {
    const corpo = COXA + PERNA + 0.06 + 0.05 + 0.45; // dos pés aos ombros
    let a, cf, H;
    if (ex === 'flexao') { a = 5 + 65 * t; cf = a; H = BRACO * Math.cos(a * R) + ANTEB + 0.05; }
    else { a = 0; cf = 90; H = BRACO + 0.06; }
    const th = Math.asin(Math.min(1, H / corpo)) / R, phi = 90 - th;
    const p = { ofE: phi - a, ofD: phi - a, cfE: cf, cfD: cf, oaE: 6, oaD: 6, tfE: -40, tfD: -40 };
    if (ex === 'prancha') { p.ofE = phi; p.ofD = phi; p.cfE = 90; p.cfD = 90; }
    return { p, rx: phi, deitado: true };
  }
  const f = tempo * 2 * Math.PI * 1.4, p = poseCorrida(f);
  return { p, y: alturaApoio(p) + Math.abs(Math.sin(f)) * 0.05, z: 0 };
}
export class Movimento {
  constructor(app) { this.app = app; this.ex = 'agachamento'; this.vel = 1; this.mostrar = true; this.t = 0; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const piso = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.05, 48), new THREE.MeshStandardMaterial({ color: 0x3a4a5a, roughness: 0.9 })); piso.position.y = -0.025; g.add(piso);
    const tapete = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 1.9), new THREE.MeshStandardMaterial({ color: 0x2f9e6e, roughness: 0.9 })); tapete.position.y = 0.01; g.add(tapete);
    this.b = boneco({ musculos: true }); g.add(this.b.g);
    this.destacar();
    this.tempo = 0;
    cena._anima = dt => {
      this.tempo += dt * this.vel;
      const per = { agachamento: 3, polichinelo: 1.2, flexao: 2.4, prancha: 4, corrida: 1 }[this.ex];
      const t = this.ex === 'prancha' ? 0.5 + 0.5 * Math.sin(this.tempo * 2 * Math.PI / per) : (1 - Math.cos(this.tempo * 2 * Math.PI / per)) / 2;
      const r = poseExercicio(this.ex, t, this.tempo); aplicarPose(this.b, r.p);
      const raiz = this.b.g;
      if (r.deitado) {
        // gira o corpo inteiro em torno dos pés (pontas dos pés como apoio)
        raiz.rotation.set(r.rx * R, 0, 0); this.b.j.pelve.position.set(0, QUADRIL_Y + 0.03, 0); raiz.position.set(0, 0.04, -0.75);
      } else { raiz.rotation.set(0, 0, 0); this.b.j.pelve.position.set(0, r.y, r.z || 0); raiz.position.set(0, 0, 0); }
      const fase = this.ex === 'prancha' ? 'sustentando a posição' : t > 0.5 ? (this.ex === 'flexao' || this.ex === 'agachamento' ? 'descendo / embaixo' : 'abrindo') : 'posição inicial';
      const el = document.getElementById('faseMov'); if (el) el.textContent = fase;
    };
    cena.enquadrar(1.25, [0.9, 0.35, 1], [0, 0.8, 0]);
  }
  destacar() {
    const ativos = new Set(C.EXERCICIOS[this.ex].musculos);
    for (const [k, ms] of Object.entries(this.b.mus)) ms.forEach(m => { const on = this.mostrar && ativos.has(k); m.material.color.set(on ? 0xe0413f : 0xc98a6d); m.material.emissive.set(on ? 0x5a0000 : 0x000000); });
  }
  lateral() {
    return `<section><h3>Exercício</h3><div class="lista-btn" id="lEx">${Object.entries(C.EXERCICIOS).map(([k, e]) => `<button data-v="${k}" class="${k === this.ex ? 'ativo' : ''}">${e.nome}<small>${e.capacidade}</small></button>`).join('')}</div></section>
      <section>${faixa('mVel', 'Velocidade', 0.25, 2, 0.25, this.vel, v => nf(v) + '×')}<label class="campo" style="margin-top:8px"><input type="checkbox" id="mMus" ${this.mostrar ? 'checked' : ''}> Destacar músculos principais</label></section>`;
  }
  ligar(el) {
    el.querySelectorAll('#lEx button').forEach(b => b.onclick = () => { this.ex = b.dataset.v; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); });
    ligarFaixa('mVel', v => { this.vel = v; }, v => nf(v) + '×');
    el.querySelector('#mMus').onchange = e => { this.mostrar = e.target.checked; this.destacar(); };
  }
  painel() {
    const E = C.EXERCICIOS[this.ex];
    return `<div class="cartao destaque"><h2>${E.nome}</h2><p>${E.texto}</p><p class="mini">Agora: <b id="faseMov">—</b></p>
      <table class="tabela"><tr><th>Plano de movimento</th><td>${E.plano}</td></tr><tr><th>Capacidade física</th><td>${E.capacidade}</td></tr></table></div>
      <div class="cartao"><h3>Músculos que mais trabalham</h3><table class="tabela">${E.musculos.map(k => `<tr><th><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#e0413f"></i> ${C.MUSCULOS[k][0]}</th><td>${C.MUSCULOS[k][1]}</td></tr>`).join('')}</table>
      <p class="mini">Os músculos trabalham em equipe: enquanto uns geram o movimento, outros estabilizam as articulações.</p></div>
      <div class="cartao"><h3>Cuidados</h3><p class="mini">Aqueça antes, respeite seus limites e aumente a dificuldade aos poucos. Dor articular é sinal para parar e conversar com o professor.</p></div>`;
  }
  relogio() { return `${C.EXERCICIOS[this.ex].nome} · plano ${C.EXERCICIOS[this.ex].plano}`; }
}

/* ======================= CORRIDA DE 100 m ======================= */
function posicao(cor, t) {
  if (cor.id === 'caminhada') return Math.min(100, t * 100 / cor.t);
  const k = cor.t / 9.58, tr = 0.146 * k;
  if (t <= tr) return 0;
  const T = C.BOLT.map(x => x * k);
  if (t <= T[1]) { const u = (t - tr) / (T[1] - tr); return 10 * u * u * (1.6 - 0.6 * u); } // largada: aceleração a partir do repouso
  for (let i = 1; i < 10; i++) if (t <= T[i + 1]) return 10 * i + 10 * (t - T[i]) / (T[i + 1] - T[i]);
  return 100;
}
export class Corrida {
  constructor(app) { this.app = app; this.tempoVoce = 16; this.t = 0; this.rodando = false; this.seguir = true; this.vel = 1; }
  corredores() { return C.CORREDORES.map(c => c.id === 'voce' ? { ...c, t: this.tempoVoce } : c); }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const L = 1.22, n = 4, comp = 120;
    const pista = new THREE.Mesh(new THREE.BoxGeometry(comp, 0.05, n * L + 2), new THREE.MeshStandardMaterial({ color: 0xb5473a, roughness: 0.9 })); pista.position.set(50, -0.025, 0); g.add(pista);
    const grama = new THREE.Mesh(new THREE.PlaneGeometry(comp + 40, 40), new THREE.MeshStandardMaterial({ color: 0x3f7a3a, roughness: 1 })); grama.rotation.x = -Math.PI / 2; grama.position.set(50, -0.06, 0); g.add(grama);
    const mL = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i <= n; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(comp, 0.01, 0.05), mL); l.position.set(50, 0.005, (i - n / 2) * L); g.add(l); }
    for (const x of [0, 100]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, n * L), mL); l.position.set(x, 0.006, 0); g.add(l); }
    for (let x = 10; x < 100; x += 10) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.3), mL); l.position.set(x, 0.006, -n * L / 2 - 0.3); g.add(l); cena.rotulo(`${x} m`, 'evento', new THREE.Vector3(x, 0.05, -n * L / 2 - 0.8)); }
    cena.rotulo('CHEGADA', 'evento', new THREE.Vector3(100, 2.4, -n * L / 2));
    this.runners = this.corredores().map((c, i) => {
      const b = boneco({ roupa: new THREE.Color(c.cor).getHex(), short: 0x1d2a3a }); b.g.rotation.y = Math.PI / 2; g.add(b.g);
      const z = (i - n / 2 + 0.5) * L; b.g.position.set(0, 0, z);
      const rot = cena.rotulo(c.nome.split(' (')[0], 'evento', () => b.g.position.clone().add(new THREE.Vector3(0, 2.05, 0)));
      return { c, b, z, x: 0, f: Math.random() * 6 };
    });
    this.atualizarCorredores(0);
    cena._anima = dt => {
      if (this.rodando) { this.t += dt * this.vel; if (this.runners.every(r => r.x >= 100)) this.rodando = false; }
      this.atualizarCorredores(dt * this.vel);
      const lider = Math.max(...this.runners.map(r => r.x));
      if (this.seguir) { const alvo = new THREE.Vector3(Math.min(100, lider) - 2, 0.9, 0); const d = alvo.clone().sub(cena.controls.target); cena.controls.target.add(d.multiplyScalar(0.12)); cena.camera.position.add(d); }
      const el = document.getElementById('cronoCorrida'); if (el) el.textContent = nf(this.t, 2) + ' s';
      const t = performance.now(); if (!this._tp || t - this._tp > 250) { this._tp = t; this.app.atualizarRelogio(); }
    };
    cena.controls.target.set(2, 0.9, 0); cena.camera.position.set(-4, 3.2, 9); cena.camera.near = 0.1; cena.camera.far = 600; cena.camera.updateProjectionMatrix();
  }
  atualizarCorredores(dt) {
    for (const r of this.runners) {
      const x = posicao(r.c, this.t), v = dt > 0 ? (x - r.x) / dt : 0; r.x = x;
      const andando = r.c.id === 'caminhada';
      if (x > 0 && x < 100) r.f += dt * (andando ? 2 * Math.PI * 0.9 : 2 * Math.PI * Math.min(2.4, 0.9 + v * 0.13));
      const p = x <= 0 || x >= 100 ? {} : andando ? poseCorrida(r.f, 0.45) : poseCorrida(r.f, 1);
      if (andando && x > 0 && x < 100) { p.cfE = 15; p.cfD = 15; p.jfE = 10 + 25 * Math.max(0, -Math.cos(r.f)); p.jfD = 10 + 25 * Math.max(0, Math.cos(r.f)); p.tronco = 2; }
      aplicarPose(r.b, p); r.b.j.pelve.position.y = alturaApoio(p);
      r.b.g.position.set(x, 0, r.z);
    }
  }
  lateral() {
    return `<section><h3>Corrida de 100 m</h3><div class="acoes-prog"><button class="btn pri" id="cIr">${this.rodando ? 'Pausar' : '▶ Largar'}</button><button class="btn" id="cRe">⟲ Voltar</button></div>
      ${faixa('cVoce', 'Seu tempo nos 100 m', 10.5, 40, 0.1, this.tempoVoce, v => nf(v, 1) + ' s')}${faixa('cVel', 'Câmera lenta', 0.1, 1, 0.1, this.vel, v => nf(v, 1) + '×')}
      <label class="campo"><input type="checkbox" id="cSeg" ${this.seguir ? 'checked' : ''}> Câmera acompanha o líder</label><p class="mini">Cronômetro: <b id="cronoCorrida">0 s</b></p></section>`;
  }
  ligar(el) {
    el.querySelector('#cIr').onclick = () => { if (this.runners.every(r => r.x >= 100)) { this.t = 0; } this.rodando = !this.rodando; this.app.atualizarLateral(); };
    el.querySelector('#cRe').onclick = () => { this.t = 0; this.rodando = false; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); };
    ligarFaixa('cVoce', v => { this.tempoVoce = v; const r = this.runners.find(r => r.c.id === 'voce'); if (r) r.c = { ...r.c, t: v }; this.app.atualizarPainel(); }, v => nf(v, 1) + ' s');
    ligarFaixa('cVel', v => { this.vel = v; }, v => nf(v, 1) + '×');
    el.querySelector('#cSeg').onchange = e => { this.seguir = e.target.checked; };
  }
  painel() {
    const cs = this.corredores(), quando = posicao({ ...cs[2] }, 9.58);
    const seg_ = C.BOLT.slice(1).map((t, i) => [i * 10, (i + 1) * 10, t - C.BOLT[i]]);
    return `<div class="cartao destaque"><h2>Velocidade média</h2><div class="formula-mat">v = distância ÷ tempo</div>
      <table class="tabela"><tr><th>Corredor</th><th>Tempo</th><th>m/s</th><th>km/h</th></tr>${cs.map(c => `<tr><td><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${c.cor}"></i> ${c.nome}</td><td>${nf(c.t)} s</td><td>${nf(100 / c.t)}</td><td>${nf(360 / c.t, 1)}</td></tr>`).join('')}</table>
      <p class="mini">Quando Bolt cruza a chegada (9,58 s), você estaria a cerca de ${nf(quando, 0)} m.</p></div>
      <div class="cartao"><h3>O recorde de Bolt, trecho a trecho</h3><table class="tabela"><tr><th>Trecho</th><th>Tempo</th><th>Velocidade média</th></tr>${seg_.map(([a, b, t]) => `<tr><td>${a}–${b} m</td><td>${nf(t)} s</td><td>${nf(10 / t)} m/s</td></tr>`).join('')}</table>
      <p class="mini">O primeiro trecho inclui o tempo de reação (0,146 s). O trecho de 60 a 80 m foi o mais rápido: 1,61 s, ou cerca de ${nf(20 / 1.61)} m/s (${nf(72 / 1.61, 1)} km/h). Para os demais corredores, aplicamos o mesmo perfil de aceleração proporcional ao tempo final (estimativa).</p></div>
      <div class="cartao"><h3>Esporte de marca</h3><p class="mini">No atletismo, o resultado é uma marca medida (tempo, distância ou altura). Por isso o cronômetro, a raia de 1,22 m e o vento a favor (no máximo 2 m/s para valer recorde) são controlados.</p></div>`;
  }
  relogio() { return `Corrida de 100 m · ${nf(this.t, 2)} s`; }
}

/* ======================= ARREMESSO ======================= */
const ARO_Y = 3.05, ARO_R = 0.225, TUBO = 0.009, BOLA_R = 0.122, TABELA_DX = 0.375;
export function velocidadeIdeal(d, dh, th) { const c = Math.cos(th), den = 2 * c * c * (d * Math.tan(th) - dh); return den > 0 ? Math.sqrt(G * d * d / den) : NaN; }
export class Arremesso {
  constructor(app) { this.app = app; this.ang = 52; this.v = 7.3; this.h = 2.1; this.d = 4.0; this.prever = true; this.res = null; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshStandardMaterial({ color: 0xa8662f, roughness: 0.75 })); piso.rotation.x = -Math.PI / 2; piso.position.x = 3; g.add(piso);
    const xa = this.d; // centro do aro, a partir do ponto de soltura (x = 0)
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.05, 1.8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })); tab.position.set(xa + TABELA_DX + 0.015, 2.9 + 0.525, 0); g.add(tab);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(ARO_R + TUBO, TUBO, 10, 40), new THREE.MeshStandardMaterial({ color: 0xff5a1f })); aro.rotation.x = Math.PI / 2; aro.position.set(xa, ARO_Y - TUBO, 0); g.add(aro);
    const rede = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.42, 16, 3, true), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.6 })); rede.position.set(xa, ARO_Y - 0.21, 0); g.add(rede);
    const poste = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 0.25), new THREE.MeshStandardMaterial({ color: 0x2b2f36 })); poste.position.set(xa + 1.9, 1.8, 0); g.add(poste);
    const braco = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.15, 0.15), new THREE.MeshStandardMaterial({ color: 0x2b2f36 })); braco.position.set(xa + 1.15, 3.5, 0); g.add(braco);
    // linha do lance livre (a 4,225 m do centro do aro, na regra da FIBA)
    const ll = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 3.6), new THREE.MeshBasicMaterial({ color: 0xffffff })); ll.position.set(xa - 4.225, 0.005, 0); g.add(ll);
    cena.rotulo('lance livre', 'evento', new THREE.Vector3(xa - 4.225, 0.05, 1.9));
    const tres = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 3.6), new THREE.MeshBasicMaterial({ color: 0xffffff })); tres.position.set(xa - 6.75, 0.005, 0); g.add(tres);
    cena.rotulo('3 pontos (6,75 m)', 'evento', new THREE.Vector3(xa - 6.75, 0.05, 1.9));
    // arremessador
    const b = boneco({ roupa: 0xf25f5c }); const p = { ofE: 160, ofD: 160, cfE: 70, cfD: 70, oaE: 10, oaD: 10, qfE: 8, qfD: 8, jfE: 15, jfD: 15 };
    aplicarPose(b, p); b.j.pelve.position.y = alturaApoio(p); b.g.rotation.y = Math.PI / 2; b.g.position.set(-0.35, 0, 0); b.g.scale.setScalar(this.h / 2.1); g.add(b.g);
    this.bola = new THREE.Mesh(new THREE.SphereGeometry(BOLA_R, 32, 24), new THREE.MeshStandardMaterial({ color: 0xe0661f, roughness: 0.7 })); g.add(this.bola);
    const costura = new THREE.Mesh(new THREE.TorusGeometry(BOLA_R * 1.001, 0.004, 6, 40), new THREE.MeshBasicMaterial({ color: 0x222222 })); this.bola.add(costura);
    this.bola.position.set(0, this.h, 0);
    this.trilha = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.7 })); g.add(this.trilha);
    this.rastro = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd23f })); g.add(this.rastro);
    this.desenharPrevisao();
    this.voo = null;
    cena._anima = dt => this.passo(Math.min(dt, 0.04));
    cena.enquadrar(Math.max(3.4, (this.d + 1.5) * 0.58), [0, 0.15, 1], [this.d / 2 + 0.2, 2.2, 0]);
  }
  desenharPrevisao() {
    const pts = []; if (this.prever) { const th = this.ang * R, vx = this.v * Math.cos(th), vy = this.v * Math.sin(th); for (let t = 0; t < 3; t += 0.02) { const x = vx * t, y = this.h + vy * t - G * t * t / 2; if (y < 0 || x > this.d + 0.3) break; pts.push(new THREE.Vector3(x, y, 0)); } }
    this.trilha.geometry.dispose(); this.trilha.geometry = new THREE.BufferGeometry().setFromPoints(pts.length ? pts : [new THREE.Vector3(), new THREE.Vector3()]); this.trilha.computeLineDistances(); this.trilha.visible = pts.length > 1;
  }
  arremessar() { const th = this.ang * R; this.voo = { x: 0, y: this.h, vx: this.v * Math.cos(th), vy: this.v * Math.sin(th), t: 0, aro: false, tabela: false, acima: false, pts: [] }; this.res = null; this.app.atualizarPainel(); }
  passo(dt) {
    const s = this.voo; if (!s) return;
    const sub = 12, h = dt / sub, xa = this.d, rims = [xa - ARO_R - TUBO, xa + ARO_R + TUBO], xt = xa + TABELA_DX;
    for (let k = 0; k < sub && this.voo; k++) {
      s.vy -= G * h; s.x += s.vx * h; s.y += s.vy * h; s.t += h;
      // tabela (plano vertical)
      if (s.x + BOLA_R > xt && s.vx > 0 && s.y > 2.9 && s.y < 3.95) { s.x = xt - BOLA_R; s.vx = -0.6 * s.vx; s.tabela = true; }
      // aro: dois pontos no plano do arremesso
      for (const rx of rims) { const dx = s.x - rx, dy = s.y - (ARO_Y - TUBO), dd = Math.hypot(dx, dy), lim = BOLA_R + TUBO; if (dd < lim && dd > 0) { const nx = dx / dd, ny = dy / dd, vn = s.vx * nx + s.vy * ny; if (vn < 0) { s.vx -= 1.6 * vn * nx; s.vy -= 1.6 * vn * ny; s.aro = true; } s.x = rx + nx * lim; s.y = ARO_Y - TUBO + ny * lim; } }
      if (s.y > ARO_Y) s.acima = true;
      if (s.acima && s.vy < 0 && s.y < ARO_Y - 0.15 && s.x > rims[0] && s.x < rims[1]) { this.fim(s.aro || s.tabela ? (s.tabela ? 'cesta (com tabela)' : 'cesta (tocou no aro)') : 'cesta limpa!', true); return; }
      if (s.y < BOLA_R || s.t > 4) { this.fim(s.aro ? 'bateu no aro e não entrou' : s.tabela ? 'bateu na tabela e não entrou' : s.x < xa ? 'curto: faltou força ou altura' : 'longo: passou do aro', false); return; }
    }
    this.bola.position.set(s.x, s.y, 0); this.bola.rotation.z -= dt * 8;
    s.pts.push(new THREE.Vector3(s.x, s.y, 0)); this.rastro.geometry.dispose(); this.rastro.geometry = new THREE.BufferGeometry().setFromPoints(s.pts);
  }
  fim(msg, ok) { this.res = { msg, ok }; this.voo = null; this.app.atualizarPainel(); setTimeout(() => { if (!this.voo) this.bola.position.set(0, this.h, 0); }, 900); }
  lateral() {
    return `<section><h3>Lançamento</h3>${faixa('aAng', 'Ângulo', 20, 75, 1, this.ang, v => v + '°')}${faixa('aV', 'Velocidade de saída', 4, 11, 0.05, this.v, v => nf(v) + ' m/s')}${faixa('aH', 'Altura da soltura', 1.6, 2.6, 0.05, this.h, v => nf(v) + ' m')}
      <p class="mini" style="margin:8px 0 4px">Distância até o centro do aro</p>${seg('aD', [[4, 'Lance livre ≈ 4 m'], [6.6, '3 pontos ≈ 6,6 m']], this.d)}
      <label class="campo" style="margin-top:8px"><input type="checkbox" id="aPrev" ${this.prever ? 'checked' : ''}> Mostrar trajetória prevista</label>
      <button class="btn pri bloco" id="aIr" style="margin-top:8px">Arremessar</button><button class="btn bloco" id="aIdeal" style="margin-top:6px">Usar velocidade ideal</button></section>`;
  }
  ligar(el) {
    const re = () => { this.desenharPrevisao(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarFaixa('aAng', v => { this.ang = v; re(); }, v => v + '°'); ligarFaixa('aV', v => { this.v = v; re(); }, v => nf(v) + ' m/s');
    ligarFaixa('aH', v => { this.h = v; this.montar(); re(); }, v => nf(v) + ' m');
    ligarSeg('aD', v => { this.d = +v; this.montar(); re(); }, el);
    el.querySelector('#aPrev').onchange = e => { this.prever = e.target.checked; this.desenharPrevisao(); };
    el.querySelector('#aIr').onclick = () => this.arremessar();
    el.querySelector('#aIdeal').onclick = () => { const v = velocidadeIdeal(this.d, ARO_Y - this.h, this.ang * R); if (isFinite(v) && v <= 11) { this.v = Math.round(v * 100) / 100; this.app.atualizarLateral(); re(); } };
  }
  painel() {
    const dh = ARO_Y - this.h, vi = velocidadeIdeal(this.d, dh, this.ang * R), thOpt = 45 + 0.5 * Math.atan2(dh, this.d) / R, vOpt = velocidadeIdeal(this.d, dh, thOpt * R);
    return `<div class="cartao destaque"><h2>${this.res ? (this.res.ok ? '🏀 ' : '') + this.res.msg[0].toUpperCase() + this.res.msg.slice(1) : 'Arremesso'}</h2>
      <p>A bola segue uma <b>parábola</b>: avança com velocidade horizontal constante e a gravidade (9,81 m/s²) a puxa para baixo.</p>
      <div class="formula-mat">y = h + x·tg θ − g·x² / (2·v²·cos² θ)</div>
      <table class="tabela"><tr><th>Velocidade para acertar o centro do aro com ${this.ang}°</th><td>${isFinite(vi) ? nf(vi) + ' m/s' : 'impossível com este ângulo'}</td></tr>
      <tr><th>Ângulo que exige a menor velocidade</th><td>${nf(thOpt, 1)}° (${nf(vOpt)} m/s)</td></tr><tr><th>Desnível até o aro</th><td>${nf(dh)} m</td></tr></table>
      <p class="mini">O ângulo de menor esforço é 45° + ½·arctg(desnível/distância). Arremessos mais altos chegam ao aro mais "de cima", o que deixa uma janela de entrada maior: o aro (45 cm) é quase duas vezes a bola (cerca de 24 cm).</p></div>
      <div class="cartao"><h3>Simplificações</h3><p class="mini">Não consideramos a resistência do ar nem o efeito (rotação) da bola, e o choque com o aro e a tabela é calculado no plano do arremesso. Medidas: aro a 3,05 m, diâmetro interno de 45 cm, tabela 37,5 cm atrás do centro do aro (FIBA).</p></div>`;
  }
  relogio() { return `${this.ang}° · ${nf(this.v)} m/s · soltura a ${nf(this.h)} m`; }
}
