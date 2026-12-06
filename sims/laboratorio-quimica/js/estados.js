/* =========================================================================
   Módulo: Estados físicos da matéria (modelo de partículas)
   As temperaturas de fusão e ebulição são reais (1 atm). O movimento das
   partículas é um modelo ilustrativo, não uma simulação molecular.
   ========================================================================= */
import { THREE, matAtomo } from './cena.js';
import * as C from './conteudo.js';

const N = 125, L = 6;      // partículas e aresta da caixa
export function estadoSub(sub, T) { return T < sub.fus ? 's' : T < sub.ebu ? 'l' : 'g'; }

/* curva de aquecimento da água: calor (J/g) acumulado a partir de −40 °C até T */
export function calorAgua(T, fracFus = null, fracVap = null) {
  const k = C.AGUA_TERMO; let q = 0;
  const t0 = -40;
  q += k.cGelo * (Math.min(T, 0) - t0); if (T < 0) return q;
  q += k.lFus * (fracFus == null ? 1 : fracFus); if (fracFus != null && fracFus < 1) return q;
  q += k.cAgua * (Math.min(T, 100) - 0); if (T < 100) return q;
  q += k.lVap * (fracVap == null ? 1 : fracVap); if (fracVap != null && fracVap < 1) return q;
  return q + k.cVapor * (T - 100);
}

export class Estados {
  constructor(cena, app) { this.cena = cena; this.app = app; this.sub = C.SUBSTANCIAS[0]; this.T = 25; }

  montar() {
    const cena = this.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const caixa = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L, L, L)), new THREE.LineBasicMaterial({ color: 0x9fd8c8, transparent: true, opacity: 0.55 }));
    g.add(caixa);
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(L, L), new THREE.MeshStandardMaterial({ color: 0x1d3a35, transparent: true, opacity: 0.35 }));
    fundo.rotation.x = -Math.PI / 2; fundo.position.y = -L / 2; g.add(fundo);
    this.r = 0.23;
    this.im = new THREE.InstancedMesh(new THREE.SphereGeometry(this.r, 20, 14), matAtomo(this.sub.cor, { roughness: 0.25 }), N);
    g.add(this.im);
    // rede cristalina de referência (5×5×5)
    this.sitio = []; const a = 0.62;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) for (let k = 0; k < 5; k++) this.sitio.push(new THREE.Vector3((i - 2) * a, -L / 2 + 0.35 + j * a, (k - 2) * a));
    this.p = this.sitio.map(s => s.clone()); this.v = this.p.map(() => new THREE.Vector3());
    this.estado = estadoSub(this.sub, this.T);
    cena.enquadrar(L * 0.9, [0.55, 0.42, 1]);
    cena._anima = dt => this._passo(dt);
    this.M = new THREE.Matrix4();
  }
  trocarSubstancia(id) {
    this.sub = C.SUBSTANCIAS.find(s => s.id === id);
    this.im.material = matAtomo(this.sub.cor, { roughness: 0.25 });
    // começa na temperatura ambiente, salvo se o app definir outra
  }
  definirT(T) {
    const antes = this.estado; this.T = T; this.estado = estadoSub(this.sub, T);
    if (antes !== this.estado && this.estado === 's') this.p.forEach((p, i) => p.lerp(this.sitio[i], 0.0));
  }
  /* agitação térmica relativa (0 a ~1,5), crescente com a temperatura absoluta */
  agitacao() { return Math.sqrt((this.T + 273.15) / (this.sub.ebu + 273.15)); }

  _passo(dt) {
    if (!dt) return;
    const st = this.estado, ag = this.agitacao(), h = L / 2 - this.r;
    const sub = Math.min(4, Math.ceil(dt / 0.008)), d = dt / sub;
    for (let s = 0; s < sub; s++) {
      for (let i = 0; i < N; i++) {
        const p = this.p[i], v = this.v[i];
        if (st === 's') {
          // vibração em torno do sítio da rede: mola + agitação proporcional à temperatura
          const amp = 0.05 + 0.18 * Math.min(1, (this.T + 273.15) / (this.sub.fus + 273.15));
          v.addScaledVector(p.clone().sub(this.sitio[i]), -60 * d);
          v.x += (Math.random() - .5) * amp * 40 * d; v.y += (Math.random() - .5) * amp * 40 * d; v.z += (Math.random() - .5) * amp * 40 * d;
          v.multiplyScalar(1 - 6 * d);
        } else {
          // líquido: gravidade + coesão entre vizinhos; gás: livre
          if (st === 'l') v.y -= 6 * d;
          const alvo = (st === 'l' ? 1.6 : 4.5) * ag;
          v.x += (Math.random() - .5) * alvo * 6 * d; v.y += (Math.random() - .5) * alvo * 6 * d; v.z += (Math.random() - .5) * alvo * 6 * d;
          const vel = v.length(); if (vel > 0) v.multiplyScalar(1 + (alvo - vel) * 0.8 * d);
        }
        p.addScaledVector(v, d);
        for (const eixo of ['x', 'y', 'z']) if (Math.abs(p[eixo]) > h) { p[eixo] = Math.sign(p[eixo]) * h; v[eixo] *= -0.9; }
      }
      // repulsão de curto alcance (e atração no líquido)
      if (st !== 's') {
        const dmin = this.r * 2.05, datr = this.r * 3.4;
        for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
          const a = this.p[i], b = this.p[j]; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const q = dx * dx + dy * dy + dz * dz;
          if (q > datr * datr) continue; const dist = Math.sqrt(q) || 1e-4;
          let f = 0;
          if (dist < dmin) f = (dist - dmin) * 40; else if (st === 'l') f = (dist - dmin) * 3;
          const fx = dx / dist * f * d, fy = dy / dist * f * d, fz = dz / dist * f * d;
          this.v[i].x += fx; this.v[i].y += fy; this.v[i].z += fz; this.v[j].x -= fx; this.v[j].y -= fy; this.v[j].z -= fz;
        }
      }
    }
    for (let i = 0; i < N; i++) { this.M.makeTranslation(this.p[i].x, this.p[i].y, this.p[i].z); this.im.setMatrixAt(i, this.M); }
    this.im.instanceMatrix.needsUpdate = true;
  }
}
