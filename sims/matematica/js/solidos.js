/* =========================================================================
   Matemática 3D — Sólidos geométricos: planificação, elementos e medidas
   Planificação dos poliedros: faces ligadas por "dobradiças" que giram do
   ângulo diedro real até o plano. Corpos redondos: superfície lateral que
   se desenrola (cilindro) ou se abre em setor circular (cone).
   ========================================================================= */
import { THREE } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, lista, ligarLista } from '../../_base/js/shell.js';

const R3 = Math.sqrt(3), PHI = (1 + Math.sqrt(5)) / 2;
const nf = (x, d = 2) => { let v = Number(x); if (Math.abs(v) < 0.5 * 10 ** -d) v = 0; return v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: d }); };

/* catálogo: dimensões, contagens e fórmulas */
export const SOLIDOS = {
  cubo: { nome: 'Cubo', fam: 'Prisma (hexaedro regular)', dims: { a: 3 }, vaf: [8, 12, 6], plan: true,
    V: d => d.a ** 3, A: d => 6 * d.a ** 2, fV: 'V = a³', fA: 'A = 6a²', obj: 'dado, caixa cúbica' },
  bloco: { nome: 'Bloco retangular', fam: 'Prisma reto de base retangular (paralelepípedo)', dims: { a: 4, b: 2.5, c: 2 }, vaf: [8, 12, 6], plan: true,
    V: d => d.a * d.b * d.c, A: d => 2 * (d.a * d.b + d.a * d.c + d.b * d.c), fV: 'V = a · b · c', fA: 'A = 2(ab + ac + bc)', obj: 'caixa de sapato, tijolo' },
  ptri: { nome: 'Prisma triangular', fam: 'Prisma reto de base triangular (equilátera)', dims: { a: 3, h: 4 }, vaf: [6, 9, 5], plan: true,
    V: d => R3 / 4 * d.a ** 2 * d.h, A: d => 2 * R3 / 4 * d.a ** 2 + 3 * d.a * d.h, fV: 'V = Ab · h,  Ab = (√3/4)a²', fA: 'A = 2Ab + 3ah', obj: 'barraca, prisma de vidro' },
  phex: { nome: 'Prisma hexagonal', fam: 'Prisma reto de base hexagonal regular', dims: { a: 1.6, h: 4 }, vaf: [12, 18, 8], plan: true,
    V: d => 3 * R3 / 2 * d.a ** 2 * d.h, A: d => 2 * 3 * R3 / 2 * d.a ** 2 + 6 * d.a * d.h, fV: 'V = Ab · h,  Ab = (3√3/2)a²', fA: 'A = 2Ab + 6ah', obj: 'lápis sextavado, porca' },
  pquad: { nome: 'Pirâmide quadrangular', fam: 'Pirâmide regular de base quadrada', dims: { a: 3.5, h: 3.5 }, vaf: [5, 8, 5], plan: true,
    V: d => d.a ** 2 * d.h / 3, A: d => d.a ** 2 + 2 * d.a * Math.hypot(d.h, d.a / 2), fV: 'V = (a² · h) / 3', fA: 'A = a² + 2a·g,  g = √(h² + (a/2)²)', obj: 'pirâmides do Egito' },
  tetra: { nome: 'Tetraedro regular', fam: 'Pirâmide triangular regular (todas as faces iguais)', dims: { a: 3.5 }, vaf: [4, 6, 4], plan: true,
    V: d => d.a ** 3 / (6 * Math.SQRT2), A: d => R3 * d.a ** 2, fV: 'V = a³ / (6√2)', fA: 'A = √3 · a²', obj: 'dado de 4 faces' },
  octa: { nome: 'Octaedro regular', fam: 'Poliedro de Platão (8 triângulos)', dims: { a: 2.6 }, vaf: [6, 12, 8],
    V: d => Math.SQRT2 / 3 * d.a ** 3, A: d => 2 * R3 * d.a ** 2, fV: 'V = (√2/3)a³', fA: 'A = 2√3 · a²', obj: 'dado de 8 faces, cristais de fluorita' },
  dodeca: { nome: 'Dodecaedro regular', fam: 'Poliedro de Platão (12 pentágonos)', dims: { a: 1.4 }, vaf: [20, 30, 12],
    V: d => (15 + 7 * Math.sqrt(5)) / 4 * d.a ** 3, A: d => 3 * Math.sqrt(25 + 10 * Math.sqrt(5)) * d.a ** 2, fV: 'V = (15 + 7√5)a³ / 4', fA: 'A = 3√(25 + 10√5) · a²', obj: 'dado de 12 faces' },
  icosa: { nome: 'Icosaedro regular', fam: 'Poliedro de Platão (20 triângulos)', dims: { a: 2 }, vaf: [12, 30, 20],
    V: d => 5 * (3 + Math.sqrt(5)) / 12 * d.a ** 3, A: d => 5 * R3 * d.a ** 2, fV: 'V = 5(3 + √5)a³ / 12', fA: 'A = 5√3 · a²', obj: 'dado de 20 faces' },
  cil: { nome: 'Cilindro', fam: 'Corpo redondo', dims: { r: 1.5, h: 3.5 }, plan: true,
    V: d => Math.PI * d.r ** 2 * d.h, A: d => 2 * Math.PI * d.r ** 2 + 2 * Math.PI * d.r * d.h, fV: 'V = π r² h', fA: 'A = 2πr² + 2πrh', obj: 'lata, cano' },
  cone: { nome: 'Cone', fam: 'Corpo redondo', dims: { r: 1.6, h: 3.6 }, plan: true,
    V: d => Math.PI * d.r ** 2 * d.h / 3, A: d => Math.PI * d.r ** 2 + Math.PI * d.r * Math.hypot(d.r, d.h), fV: 'V = (π r² h) / 3', fA: 'A = πr² + πr·g,  g = √(r² + h²)', obj: 'casquinha de sorvete, funil' },
  esfera: { nome: 'Esfera', fam: 'Corpo redondo', dims: { r: 2.2 },
    V: d => 4 / 3 * Math.PI * d.r ** 3, A: d => 4 * Math.PI * d.r ** 2, fV: 'V = (4/3) π r³', fA: 'A = 4π r²', obj: 'bola, bolha de sabão', semPlan: 'A esfera não tem planificação exata: nenhuma parte dela pode ser aberta no plano sem esticar ou rasgar. Por isso todo mapa-múndi distorce alguma coisa.' },
};
const ROT_DIM = { a: 'Aresta a', b: 'Aresta b', c: 'Altura c', h: 'Altura h', r: 'Raio r' };

/* ---------- planificação por dobradiças ---------- */
// nó: { poly:[[x,z]...] (coordenadas da planificação), dob:[p0,p1] (dobradiça), alfa (graus), filhos:[...] }
function netPrisma(n, a, h) {
  // faixa de n retângulos; tampas (n-ágonos) presas ao retângulo do meio
  const ext = 180 - (180 - 360 / n);   // giro entre faces laterais = 180 − ângulo interno do diedro (= 360/n)
  const k = Math.floor(n / 2);
  const rect = i => [[i * a, 0], [(i + 1) * a, 0], [(i + 1) * a, h], [i * a, h]];
  const nodes = []; for (let i = 0; i < n; i++) nodes.push({ poly: rect(i), filhos: [] });
  for (let i = k + 1; i < n; i++) { nodes[i].dob = [[i * a, h], [i * a, 0]]; nodes[i].alfa = ext; nodes[i - 1].filhos.push(nodes[i]); }
  for (let i = k - 1; i >= 0; i--) { nodes[i].dob = [[(i + 1) * a, 0], [(i + 1) * a, h]]; nodes[i].alfa = ext; nodes[i + 1].filhos.push(nodes[i]); }
  // tampas: polígono regular de lado a apoiado na aresta (x0..x0+a) em z=h (para fora) e z=0
  const tampa = (x0, z0, sinal) => { const p = [[x0, z0], [x0 + a, z0]]; let ang = 0; for (let j = 2; j < n; j++) { ang += 360 / n; const [x, z] = p[p.length - 1]; p.push([x + a * Math.cos(ang * Math.PI / 180), z + sinal * a * Math.sin(ang * Math.PI / 180)]); } return p; };
  const top = { poly: tampa(k * a, h, 1), dob: [[(k + 1) * a, h], [k * a, h]], alfa: 90, filhos: [] };
  const bot = { poly: tampa(k * a, 0, -1), dob: [[k * a, 0], [(k + 1) * a, 0]], alfa: 90, filhos: [] };
  nodes[k].filhos.push(top, bot);
  return nodes[k];
}
function netBloco(a, b, c) {
  // base a×b; laterais; tampa presa à lateral de trás
  const base = { poly: [[0, 0], [a, 0], [a, b], [0, b]], filhos: [] };
  const fr = { poly: [[0, 0], [a, 0], [a, -c], [0, -c]], dob: [[a, 0], [0, 0]], alfa: 90, filhos: [] };
  const tr = { poly: [[0, b], [a, b], [a, b + c], [0, b + c]], dob: [[0, b], [a, b]], alfa: 90, filhos: [] };
  const es = { poly: [[0, 0], [0, b], [-c, b], [-c, 0]], dob: [[0, 0], [0, b]], alfa: 90, filhos: [] };
  const di = { poly: [[a, 0], [a, b], [a + c, b], [a + c, 0]], dob: [[a, b], [a, 0]], alfa: 90, filhos: [] };
  const tp = { poly: [[0, b + c], [a, b + c], [a, 2 * b + c], [0, 2 * b + c]], dob: [[0, b + c], [a, b + c]], alfa: 90, filhos: [] };
  tr.filhos.push(tp); base.filhos.push(fr, tr, es, di);
  return base;
}
function netPiramide(a, h) {
  const g = Math.hypot(h, a / 2), beta = Math.atan2(h, a / 2) * 180 / Math.PI;
  const base = { poly: [[0, 0], [a, 0], [a, a], [0, a]], filhos: [] };
  base.filhos.push({ poly: [[0, 0], [a, 0], [a / 2, -g]], dob: [[a, 0], [0, 0]], alfa: 180 - beta, filhos: [] });
  base.filhos.push({ poly: [[a, 0], [a, a], [a + g, a / 2]], dob: [[a, a], [a, 0]], alfa: 180 - beta, filhos: [] });
  base.filhos.push({ poly: [[a, a], [0, a], [a / 2, a + g]], dob: [[0, a], [a, a]], alfa: 180 - beta, filhos: [] });
  base.filhos.push({ poly: [[0, a], [0, 0], [-g, a / 2]], dob: [[0, 0], [0, a]], alfa: 180 - beta, filhos: [] });
  return base;
}
function netTetra(a) {
  const hgt = a * R3 / 2, diedro = Math.acos(1 / 3) * 180 / Math.PI;
  const base = { poly: [[0, 0], [a, 0], [a / 2, hgt]], filhos: [] };
  base.filhos.push({ poly: [[0, 0], [a, 0], [a / 2, -hgt]], dob: [[a, 0], [0, 0]], alfa: 180 - diedro, filhos: [] });
  const ref = (p, q, r) => { // reflete r na reta pq
    const dx = q[0] - p[0], dz = q[1] - p[1], t = ((r[0] - p[0]) * dx + (r[1] - p[1]) * dz) / (dx * dx + dz * dz);
    const fx = p[0] + t * dx, fz = p[1] + t * dz; return [2 * fx - r[0], 2 * fz - r[1]];
  };
  base.filhos.push({ poly: [[a, 0], [a / 2, hgt], ref([a, 0], [a / 2, hgt], [0, 0])], dob: [[a / 2, hgt], [a, 0]], alfa: 180 - diedro, filhos: [] });
  base.filhos.push({ poly: [[a / 2, hgt], [0, 0], ref([a / 2, hgt], [0, 0], [a, 0])], dob: [[0, 0], [a / 2, hgt]], alfa: 180 - diedro, filhos: [] });
  return base;
}

function montarDobravel(raiz, cor) {
  const grupo = new THREE.Group(), pivos = [];
  const matF = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.45, metalness: 0.05, side: THREE.DoubleSide, transparent: true, opacity: 0.92, polygonOffset: true, polygonOffsetFactor: 1 });
  const matL = new THREE.LineBasicMaterial({ color: 0x10221f });
  const face = (poly, origem) => {
    const pts = poly.map(([x, z]) => new THREE.Vector3(x - origem[0], 0, z - origem[1]));
    const pos = []; for (let i = 1; i < pts.length - 1; i++) pos.push(...pts[0].toArray(), ...pts[i].toArray(), ...pts[i + 1].toArray());
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, matF);
    const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), matL);
    const o = new THREE.Group(); o.add(m, l); return o;
  };
  const rec = (no, pai, origemPai) => {
    const origem = no.dob ? no.dob[0] : [0, 0];
    const piv = new THREE.Group();
    piv.position.set(origem[0] - origemPai[0], 0, origem[1] - origemPai[1]);
    pai.add(piv); piv.add(face(no.poly, origem));
    if (no.dob) {
      const u = new THREE.Vector3(no.dob[1][0] - no.dob[0][0], 0, no.dob[1][1] - no.dob[0][1]).normalize();
      const cx = no.poly.reduce((s, p) => s + p[0], 0) / no.poly.length - origem[0], cz = no.poly.reduce((s, p) => s + p[1], 0) / no.poly.length - origem[1];
      const sinal = Math.sign(u.z * cx - u.x * cz) || 1;
      pivos.push({ piv, u, alfa: no.alfa * Math.PI / 180 * sinal });
    }
    for (const f of no.filhos) rec(f, piv, origem);
  };
  rec(raiz, grupo, [0, 0]);
  return { grupo, aplicar: p => { for (const x of pivos) x.piv.quaternion.setFromAxisAngle(x.u, x.alfa * (1 - p)); } };
}

/* corpos redondos com abertura contínua */
function cilindroAberto(r, h, cor) {
  const grupo = new THREE.Group(), N = 72, M = 8;
  const mat = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.45, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const geo = new THREE.PlaneGeometry(1, 1, N, M); const lat = new THREE.Mesh(geo, mat); grupo.add(lat);
  const disco = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), mat); const piv = new THREE.Group(); piv.add(m); return { piv, m }; };
  const topo = disco(), base = disco(); grupo.add(topo.piv, base.piv);
  const L = 2 * Math.PI * r;
  return {
    grupo, aplicar: p => {
      const k = (1 - p) / r, pos = geo.attributes.position;  // curvatura vai a zero: a superfície "desenrola"
      for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
        const s = (i / N - 0.5) * L, y = (j / M) * h, idx = j * (N + 1) + i;
        const x = k > 1e-6 ? Math.sin(k * s) / k : s, z = k > 1e-6 ? (1 - Math.cos(k * s)) / k : 0;
        pos.setXYZ(idx, x, y, -z);
      }
      pos.needsUpdate = true; geo.computeVertexNormals();
      // tampas presas no ponto s = 0 (frente); giram até ficar no plano da lateral aberta
      topo.piv.position.set(0, h, 0); topo.m.position.set(0, 0, -r); topo.m.rotation.x = -Math.PI / 2; topo.piv.rotation.x = (Math.PI / 2) * p;
      base.piv.position.set(0, 0, 0); base.m.position.set(0, 0, -r); base.m.rotation.x = Math.PI / 2; base.piv.rotation.x = -(Math.PI / 2) * p;
    },
  };
}
function coneAberto(r, h, cor) {
  const grupo = new THREE.Group(), g = Math.hypot(r, h), phi = 2 * Math.PI * r / g, N = 72, M = 10;
  const mat = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.45, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const geo = new THREE.PlaneGeometry(1, 1, N, M); grupo.add(new THREE.Mesh(geo, mat));
  const base = new THREE.Mesh(new THREE.CircleGeometry(r, 64), mat); const piv = new THREE.Group(); piv.add(base); grupo.add(piv);
  return {
    grupo, aplicar: p => {
      const pos = geo.attributes.position;
      for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
        const t = j / M, u = i / N - 0.5, idx = j * (N + 1) + i;
        // dobrado: ponto na geratriz (fração t a partir do vértice) no ângulo θ = 2πu
        const th = 2 * Math.PI * u;
        const A = new THREE.Vector3(t * r * Math.sin(th), h - t * h, t * r * Math.cos(th));
        // aberto: setor circular de raio g e ângulo φ, deitado no plano y = 0
        const a = phi * u, B = new THREE.Vector3(t * g * Math.sin(a), 0, t * g * Math.cos(a) - g + r);
        pos.setXYZ(idx, ...A.lerp(B, p).toArray());
      }
      pos.needsUpdate = true; geo.computeVertexNormals();
      // base gira em torno da reta tangente no ponto (0, 0, r) até ficar do outro lado
      piv.position.set(0, 0, r); base.position.set(0, 0, -r); base.rotation.x = -Math.PI / 2; piv.rotation.x = Math.PI * p;
    },
  };
}
function platonico(tipo, a) {
  let geo;
  if (tipo === 'octa') geo = new THREE.OctahedronGeometry(a / Math.SQRT2);
  else if (tipo === 'dodeca') geo = new THREE.DodecahedronGeometry(a * R3 * PHI / 2);
  else geo = new THREE.IcosahedronGeometry(a * Math.sqrt(PHI * Math.sqrt(5)) / 2);
  return geo;
}

export class Solidos {
  constructor(app) { this.app = app; this.tipo = 'cubo'; this.dims = {}; for (const k in SOLIDOS) this.dims[k] = { ...SOLIDOS[k].dims }; this.p = 0; this.giro = true; }
  get s() { return SOLIDOS[this.tipo]; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const d = this.dims[this.tipo], cor = 0x3d9be9;
    const g = new THREE.Group(); cena.raiz.add(g); this.grp = g;
    // chão quadriculado (1 unidade)
    const grade = new THREE.GridHelper(16, 16, 0x5a7a90, 0x2a3e4c); grade.material.transparent = true; grade.material.opacity = 0.5; g.add(grade);
    this.dob = null;
    const t = this.tipo;
    if (t === 'cubo') this.dob = montarDobravel(netBloco(d.a, d.a, d.a), cor);
    else if (t === 'bloco') this.dob = montarDobravel(netBloco(d.a, d.b, d.c), cor);
    else if (t === 'ptri') this.dob = montarDobravel(netPrisma(3, d.a, d.h), cor);
    else if (t === 'phex') this.dob = montarDobravel(netPrisma(6, d.a, d.h), cor);
    else if (t === 'pquad') this.dob = montarDobravel(netPiramide(d.a, d.h), cor);
    else if (t === 'tetra') this.dob = montarDobravel(netTetra(d.a), cor);
    else if (t === 'cil') this.dob = cilindroAberto(d.r, d.h, cor);
    else if (t === 'cone') this.dob = coneAberto(d.r, d.h, cor);
    if (this.dob) {
      const holder = new THREE.Group(); holder.add(this.dob.grupo); g.add(holder); this.holder = holder;
      // enquadramento: o maior entre o sólido montado e totalmente planificado
      this.dob.aplicar(1); this._centralizar(); const b1 = new THREE.Box3().setFromObject(holder);
      this.dob.aplicar(0); this._centralizar(); const b0 = new THREE.Box3().setFromObject(holder);
      this.raioVista = Math.max(b0.getBoundingSphere(new THREE.Sphere()).radius, b1.getBoundingSphere(new THREE.Sphere()).radius * 1.0, 2.5);
      this.dob.aplicar(this.p); this._centralizar();
    } else {
      const geo = t === 'esfera' ? new THREE.SphereGeometry(d.r, 64, 40) : platonico(t, d.a);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.4, metalness: 0.05, flatShading: t !== 'esfera', transparent: true, opacity: 0.93 }));
      const bb = new THREE.Box3().setFromObject(m); m.position.y = -bb.min.y;
      g.add(m);
      if (t !== 'esfera') { const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x10221f })); e.position.copy(m.position); g.add(e); this._vertices(geo, m.position, g); }
    }
    const rv = this.dob ? this.raioVista : 3.6; this.raioVista = rv;
    cena.enquadrar(rv * 1.05, [0.9, 0.85, 1.1], [0, Math.min(1.6, rv * 0.25), 0]);
    cena._anima = dt => { if (this.giro && this.p < 0.02) g.rotation.y += dt * 0.25; };
  }
  _vertices(geo, ofs, g) {
    const pos = geo.attributes.position, vist = [], m = new THREE.MeshBasicMaterial({ color: 0xffd166 }), s = new THREE.SphereGeometry(0.07, 12, 8);
    for (let i = 0; i < pos.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pos, i); if (vist.some(w => w.distanceTo(v) < 1e-3)) continue; vist.push(v); const b = new THREE.Mesh(s, m); b.position.copy(v).add(ofs); g.add(b); }
  }
  _centralizar() {
    // mantém a peça centrada e apoiada no chão em qualquer fase da abertura
    const h = this.holder; h.position.set(0, 0, 0); h.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(this.dob.grupo), c = bb.getCenter(new THREE.Vector3());
    h.position.set(-c.x, -bb.min.y + 0.01, -c.z);
  }
  definirP(p) { this.p = p; if (this.dob) { this.dob.aplicar(p); this._centralizar(); } }

  lateral() {
    const s = this.s, d = this.dims[this.tipo];
    return `<section><h3>Sólido</h3>${lista('lSol', Object.entries(SOLIDOS).map(([k, x]) => [k, x.nome, x.fam]), this.tipo)}</section>
      <section><h3>Medidas (unidades)</h3>${Object.keys(d).map(k => faixa('d-' + k, ROT_DIM[k], 0.5, 6, 0.1, d[k], v => nf(v, 1))).join('')}</section>
      <section><h3>Planificação</h3>${s.plan ? faixa('rP', 'Montado ↔ planificado', 0, 1, 0.01, this.p, v => Math.round(v * 100) + '%') + '<div class="grade2"><button class="btn" id="bMont">Montar</button><button class="btn" id="bPlan">Planificar</button></div>' : `<p class="mini">${s.semPlan || 'Os poliedros de Platão aparecem aqui só montados.'}</p>`}</section>`;
  }
  ligar(el) {
    ligarLista('lSol', v => { this.tipo = v; this.p = 0; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    for (const k of Object.keys(this.dims[this.tipo])) ligarFaixa('d-' + k, v => { this.dims[this.tipo][k] = v; this.montar(); this.app.atualizarPainel(); }, v => nf(v, 1));
    ligarFaixa('rP', v => this.definirP(v), v => Math.round(v * 100) + '%');
    const anim = alvo => { const ini = this.p, t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / 1600); const e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; this.definirP(ini + (alvo - ini) * e); const r = document.getElementById('rP'); if (r) { r.value = this.p; document.getElementById('v-rP').textContent = Math.round(this.p * 100) + '%'; } if (k < 1) requestAnimationFrame(f); }; f(); };
    const bm = document.getElementById('bMont'), bp = document.getElementById('bPlan');
    if (bm) bm.onclick = () => anim(0); if (bp) bp.onclick = () => anim(1);
  }
  painel() {
    const s = this.s, d = this.dims[this.tipo], V = s.V(d), A = s.A(d);
    const vaf = s.vaf ? `<h4>Elementos</h4><div class="estacao" style="grid-template-columns:repeat(3,1fr)"><div><small>Vértices (V)</small><b>${s.vaf[0]}</b></div><div><small>Arestas (A)</small><b>${s.vaf[1]}</b></div><div><small>Faces (F)</small><b>${s.vaf[2]}</b></div></div>
      <p class="formula-mat">V − A + F = ${s.vaf[0]} − ${s.vaf[1]} + ${s.vaf[2]} = ${s.vaf[0] - s.vaf[1] + s.vaf[2]}</p><p class="mini">Relação de Euler: vale 2 para todo poliedro convexo.</p>` : '';
    return `<div class="cartao destaque"><h2>${s.nome}</h2><p class="muted" style="margin:0 0 6px">${s.fam}</p>
      <p class="mini">No dia a dia: ${s.obj}.</p>${vaf}
      <h4>Medidas com os valores escolhidos</h4>
      <dl class="kv"><dt>Volume</dt><dd>${nf(V, 2)} u³</dd><dt>Área total da superfície</dt><dd>${nf(A, 2)} u²</dd></dl>
      <p class="formula-mat">${s.fV}</p><p class="formula-mat">${s.fA}</p>
      ${this.tipo === 'cone' ? `<p class="mini">Planificado, a lateral do cone vira um setor circular de raio g = ${nf(Math.hypot(d.r, d.h), 2)} e ângulo ${nf(360 * d.r / Math.hypot(d.r, d.h), 1)}° (= 360° · r / g).</p>` : ''}
      ${this.tipo === 'cil' ? `<p class="mini">Planificada, a lateral do cilindro vira um retângulo de ${nf(2 * Math.PI * d.r, 2)} × ${nf(d.h, 2)} (comprimento da circunferência × altura).</p>` : ''}
      ${this.tipo === 'pquad' ? `<p class="mini">Apótema da pirâmide (altura de cada triângulo lateral): g = ${nf(Math.hypot(d.h, d.a / 2), 2)}.</p>` : ''}
      </div>
      <div class="cartao"><h3>Volume e área: qual a diferença?</h3><p class="mini">Volume é o espaço ocupado (quantos cubinhos de 1 u³ cabem dentro). Área total é a soma das áreas de todas as faces, ou seja, quanto material seria preciso para cobrir o sólido. A planificação mostra exatamente essas faces lado a lado.</p></div>`;
  }
  relogio() { return `<b>${this.s.nome}</b> · ${this.s.plan ? 'use a planificação na lateral' : 'gire para ver todas as faces'}`; }
}
