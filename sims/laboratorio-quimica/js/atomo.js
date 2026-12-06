/* =========================================================================
   Módulo: Átomo (construção, modelo de Bohr, modelos históricos, orbitais)
   ========================================================================= */
import { THREE, matAtomo } from './cena.js';
import { camadas, num } from './tabela.js';

const COR_P = '#ff5a5f', COR_N = '#b9c3c9', COR_E = '#5ec8ff';

/* empacota n esferas num aglomerado compacto (núcleo) */
function aglomerado(n, r) {
  if (n === 1) return [[0, 0, 0]];
  // pontos aleatórios (semente fixa) numa esfera + relaxação por repulsão: núcleo compacto e arredondado
  let sem = 12345; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const R = r * Math.cbrt(n / 0.64), P = [];
  while (P.length < n) { const x = rnd() * 2 - 1, y = rnd() * 2 - 1, z = rnd() * 2 - 1; if (x * x + y * y + z * z <= 1) P.push([x * R * 0.9, y * R * 0.9, z * R * 0.9]); }
  const d2 = (2 * r * 0.98) ** 2;
  for (let it = 0; it < 40; it++) {
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = P[i], b = P[j], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = dx * dx + dy * dy + dz * dz;
      if (q < d2) { const d = Math.sqrt(q) || 1e-3, k = (Math.sqrt(d2) - d) / d * 0.5; a[0] -= dx * k; a[1] -= dy * k; a[2] -= dz * k; b[0] += dx * k; b[1] += dy * k; b[2] += dz * k; }
    }
    // leve compressão em direção ao centro
    for (const p of P) { p[0] *= 0.985; p[1] *= 0.985; p[2] *= 0.985; }
  }
  return P;
}
/* distribuição por camadas para Z ≤ 20 (regra válida até o cálcio): 2, 8, 8, 2 */
export function camadasSimples(e) { const cap = [2, 8, 8, 2], out = []; let r = e; for (const c of cap) { if (r <= 0) break; out.push(Math.min(c, r)); r -= c; } if (r > 0) out[out.length - 1] += r; return out; }

/* amostragem por rejeição da densidade |ψ|² do hidrogênio (unidades de a₀) */
const ORBITAIS = {
  '1s': { f: (r) => Math.exp(-2 * r), L: 4.5 },
  '2s': { f: (r) => (2 - r) ** 2 * Math.exp(-r), L: 13 },
  '2p': { f: (r, ct) => r * r * ct * ct * Math.exp(-r), L: 12 },
  '3d': { f: (r, ct) => r ** 4 * (3 * ct * ct - 1) ** 2 * Math.exp(-2 * r / 3), L: 22 },
};
function nuvem(tipo, n) {
  const o = ORBITAIS[tipo], pts = [];
  let max = 0; for (let k = 0; k < 4000; k++) { const r = Math.random() * o.L, ct = Math.random() * 2 - 1; max = Math.max(max, o.f(r, ct)); }
  while (pts.length < n * 3) {
    const x = (Math.random() * 2 - 1) * o.L, y = (Math.random() * 2 - 1) * o.L, z = (Math.random() * 2 - 1) * o.L;
    const r = Math.hypot(x, y, z); if (r > o.L) continue;
    const ct = r ? y / r : 0;
    if (Math.random() * max * 1.05 < o.f(r, ct)) { pts.push(x / o.L, y / o.L, z / o.L); }
  }
  return pts;
}

export class Atomo {
  constructor(cena, app) { this.cena = cena; this.app = app; this.modo = 'construir'; this.p = 6; this.n = 6; this.e = 6; this.elem = null; this.modelo = 'bohr'; this.orbital = '1s'; }

  montar() {
    const cena = this.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.grp = g;
    this.eletrons = [];
    if (this.modo === 'historico') this._historico(g);
    else if (this.modo === 'orbital') this._orbital(g);
    else this._bohr(g);
    cena.aoTocar = null;
    cena._anima = (dt, t) => this._animar(dt, t);
  }

  dadosAtuais() {
    if (this.modo === 'elemento' && this.elem) {
      const e = this.elem, iso = e.iso.slice().sort((a, b) => b[1] - a[1])[0];
      const A = iso ? iso[0] : Math.round(num(e.m));
      return { p: e.z, n: A - e.z, e: e.z, cam: camadas(e.cfg), A };
    }
    return { p: this.p, n: this.n, e: this.e, cam: camadasSimples(this.e), A: this.p + this.n };
  }

  _bohr(g) {
    const d = this.dadosAtuais();
    // núcleo
    const rN = 0.34, posN = aglomerado(d.p + d.n, rN);
    const tipos = []; for (let i = 0; i < d.p + d.n; i++) tipos.push(i < d.p ? 'p' : 'n');
    // mistura prótons e nêutrons de forma determinística
    for (let i = tipos.length - 1; i > 0; i--) { const j = (i * 7919) % (i + 1);[tipos[i], tipos[j]] = [tipos[j], tipos[i]]; }
    const geoN = new THREE.SphereGeometry(rN, 24, 16);
    const nuc = new THREE.Group();
    for (const tp of ['p', 'n']) {
      const idx = tipos.map((t, i) => t === tp ? i : -1).filter(i => i >= 0); if (!idx.length) continue;
      const im = new THREE.InstancedMesh(geoN, matAtomo(tp === 'p' ? COR_P : COR_N), idx.length);
      const M = new THREE.Matrix4(); idx.forEach((i, k) => { M.makeTranslation(...posN[i]); im.setMatrixAt(k, M); });
      nuc.add(im);
    }
    g.add(nuc); this.nucleo = nuc;
    const rNuc = Math.max(...posN.map(p => Math.hypot(...p))) + rN;
    // camadas
    const geoE = new THREE.SphereGeometry(0.2, 20, 14), matE = matAtomo(COR_E, { emissive: new THREE.Color(COR_E), emissiveIntensity: 0.55 });
    const nomes = 'KLMNOPQ';
    d.cam.forEach((qtd, k) => {
      const raio = rNuc + 1.4 + k * 1.35;
      const anel = new THREE.Mesh(new THREE.TorusGeometry(raio, 0.025, 8, 160), new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: 0.35 }));
      g.add(anel);
      const piv = new THREE.Group(); g.add(piv);
      for (let i = 0; i < qtd; i++) { const a = i / qtd * Math.PI * 2; const s = new THREE.Mesh(geoE, matE); s.position.set(Math.cos(a) * raio, Math.sin(a) * raio, 0); piv.add(s); }
      this.eletrons.push({ piv, vel: 0.9 / (k + 1) });
      this.cena.rotulo(`${nomes[k]} · ${qtd}`, 'camada-e', new THREE.Vector3(raio * 0.71, -raio * 0.71, 0));
    });
    const R = rNuc + 1.4 + Math.max(0, d.cam.length - 1) * 1.35 + 0.8;
    this.cena.enquadrar(Math.max(R, 3.2), [0.0, 0.25, 1]);
    g.rotation.x = -0.25;
  }

  _historico(g) {
    const m = this.modelo;
    if (m === 'dalton') {
      g.add(new THREE.Mesh(new THREE.SphereGeometry(3, 64, 32), matAtomo('#8a9aa6', { roughness: 0.6, clearcoat: 0.2 })));
      this.cena.rotulo('Esfera maciça e indivisível', 'nota', new THREE.Vector3(0, -3.8, 0));
    } else if (m === 'thomson') {
      g.add(new THREE.Mesh(new THREE.SphereGeometry(3, 64, 32), new THREE.MeshPhysicalMaterial({ color: 0xff9aa8, transparent: true, opacity: 0.35, roughness: 0.4, transmission: 0.3, depthWrite: false })));
      const geoE = new THREE.SphereGeometry(0.25, 16, 12), mat = matAtomo(COR_E, { emissive: new THREE.Color(COR_E), emissiveIntensity: 0.5 });
      for (const p of aglomerado(14, 1.55)) { const s = new THREE.Mesh(geoE, mat); s.position.set(...p); g.add(s); }
      this.cena.rotulo('Massa positiva com elétrons (−) incrustados', 'nota', new THREE.Vector3(0, -3.8, 0));
    } else if (m === 'rutherford') {
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), matAtomo(COR_P, { emissive: new THREE.Color(COR_P), emissiveIntensity: 0.4 })));
      const geoE = new THREE.SphereGeometry(0.18, 16, 12), mat = matAtomo(COR_E, { emissive: new THREE.Color(COR_E), emissiveIntensity: 0.5 });
      for (let k = 0; k < 3; k++) {
        const piv = new THREE.Group(); piv.rotation.set(k * 1.05, k * 0.7, 0); g.add(piv);
        const curva = new THREE.EllipseCurve(0, 0, 3.4, 2.1, 0, Math.PI * 2);
        piv.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curva.getPoints(120)), new THREE.LineBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: 0.4 })));
        const s = new THREE.Mesh(geoE, mat); piv.add(s); this.eletrons.push({ piv, el: s, elipse: [3.4, 2.1], vel: 1.2 + k * 0.3, fase: k * 2 });
      }
      this.cena.rotulo('Núcleo pequeno e denso (fora de escala: seria cerca de 100.000 vezes menor que o átomo)', 'nota', new THREE.Vector3(0, -3.8, 0));
    } else if (m === 'bohr') { this.modo = 'construir'; this._bohr(g); this.modo = 'historico'; return; }
    else if (m === 'quantico') { this._orbital(g); return; }
    this.cena.enquadrar(4.2, [0, 0.2, 1]);
  }

  _orbital(g) {
    const pts = nuvem(this.orbital, 9000);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.map(v => v * 4), 3));
    const tex = pontoTex();
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.09, map: tex, color: 0x6fd0ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), matAtomo(COR_P)));
    const eixos = new THREE.AxesHelper(4.6); eixos.material.transparent = true; eixos.material.opacity = 0.25; g.add(eixos);
    this.cena.enquadrar(4.6, [0.6, 0.35, 1]);
  }

  _animar(dt, t) {
    for (const e of this.eletrons) {
      if (e.elipse) { const a = t * e.vel + e.fase; e.el.position.set(Math.cos(a) * e.elipse[0], Math.sin(a) * e.elipse[1], 0); }
      else e.piv.rotation.z += dt * e.vel;
    }
    if (this.nucleo) this.nucleo.rotation.y += dt * 0.25;
  }
}

let _pt;
function pontoTex() {
  if (_pt) return _pt;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  _pt = new THREE.CanvasTexture(c); _pt.userData.cache = true; return _pt;
}
