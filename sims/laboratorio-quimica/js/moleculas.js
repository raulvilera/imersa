/* =========================================================================
   Módulos: Moléculas 3D e Reações (balanceamento e conservação da massa)
   Escala da cena: 1 unidade = 100 pm.
   ========================================================================= */
import { THREE, matAtomo, corCPK } from './cena.js';
import * as C from './conteudo.js';
import { num } from './tabela.js';

const raioVdW = s => { const e = window.ELEMENTOS.find(x => x.s === s); return (e && e.raio ? e.raio : 170) / 100; };
const RAIO_IONICO = { Na: 1.02, Cl: 1.81 };   // Shannon (1976), coordenação 6, em 100 pm

export function lerFormula(f) {
  const cont = {};
  for (const m of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) cont[m[1]] = (cont[m[1]] || 0) + (m[2] ? +m[2] : 1);
  return cont;
}
export function massaMolar(f) {
  let s = 0; for (const [el, n] of Object.entries(lerFormula(f))) { const e = window.ELEMENTOS.find(x => x.s === el); s += num(e.m) * n; }
  return s;
}
export const subs = f => f.replace(/(\d+)/g, '<sub>$1</sub>');

/* modelo 3D: bolas e varetas ('bv') ou preenchimento espacial ('ep') */
export function modelo(d, estilo = 'bv', escalaBola = 0.3) {
  const g = new THREE.Group();
  const P = d.at.map(a => new THREE.Vector3(a[1] / 100, a[2] / 100, a[3] / 100));
  const geoCache = {};
  d.at.forEach((a, i) => {
    let r = estilo === 'ep' ? (d.ions ? RAIO_IONICO[a[0]] : raioVdW(a[0])) : (d.ions ? RAIO_IONICO[a[0]] * 0.4 : Math.max(0.2, raioVdW(a[0]) * escalaBola));
    const k = a[0] + r.toFixed(3);
    geoCache[k] = geoCache[k] || new THREE.SphereGeometry(r, 40, 28);
    const m = new THREE.Mesh(geoCache[k], matAtomo(corCPK(a[0])));
    m.position.copy(P[i]); m.userData.clique = { atomo: a[0], i }; g.add(m);
  });
  if (estilo === 'bv') {
    const matL = new THREE.MeshStandardMaterial({ color: 0xc9d4d2, roughness: 0.4, metalness: 0.1 });
    const geoL = new THREE.CylinderGeometry(1, 1, 1, 16);
    for (const [i, j, o] of d.lig) {
      const a = P[i], b = P[j], dir = b.clone().sub(a), L = dir.length();
      const ordem = o === 0 ? 1 : Math.round(o) === o ? o : 1;
      const perp = new THREE.Vector3(0, 0, 1).cross(dir).normalize(); if (perp.lengthSq() < 1e-6) perp.set(0, 1, 0);
      const offs = ordem === 1 ? [0] : ordem === 2 ? [-0.09, 0.09] : [-0.14, 0, 0.14];
      const raio = o === 0 ? 0.035 : ordem === 1 ? 0.075 : 0.05;
      for (const of of offs) {
        const c = new THREE.Mesh(geoL, o === 0 ? new THREE.MeshBasicMaterial({ color: 0x8aa0a0, transparent: true, opacity: 0.5 }) : matL);
        c.scale.set(raio, L, raio);
        c.position.copy(a).add(b).multiplyScalar(0.5).addScaledVector(perp, of);
        c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        g.add(c);
      }
      if (o === 1.5 || o === 1.33) { // ligação deslocalizada: traço fino extra
        const c = new THREE.Mesh(geoL, new THREE.MeshBasicMaterial({ color: 0x8ee36a, transparent: true, opacity: 0.6 }));
        c.scale.set(0.025, L * 0.8, 0.025); c.position.copy(a).add(b).multiplyScalar(0.5).multiplyScalar(0.9);
        c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); g.add(c);
      }
    }
  }
  const caixa = new THREE.Box3().setFromObject(g); g.userData.raio = caixa.getBoundingSphere(new THREE.Sphere()).radius;
  return g;
}
/* aglomerado "de blocos": mostra a quantidade de átomos, não a forma real */
export function blocos(formula) {
  const cont = lerFormula(formula), lista = [];
  for (const [el, n] of Object.entries(cont)) for (let i = 0; i < n; i++) lista.push(el);
  const g = new THREE.Group(), ga = Math.PI * (3 - Math.sqrt(5)), N = lista.length;
  lista.forEach((el, i) => {
    const r = Math.max(0.28, raioVdW(el) * 0.3);
    const t = N === 1 ? 0 : 0.75 * Math.cbrt(N) * Math.sqrt((i + 0.5) / N);
    const y = N === 1 ? 0 : 1 - 2 * (i + 0.5) / N;
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), matAtomo(corCPK(el)));
    m.position.set(Math.cos(ga * i) * t, y * 0.55 * Math.cbrt(N), Math.sin(ga * i) * t); g.add(m);
  });
  g.userData.raio = 0.6 * Math.cbrt(N) + 0.4; g.userData.blocos = true;
  return g;
}
function modeloEspecie(f) {
  const id = C.ESPECIE_MOLECULA[f];
  if (id) return modelo(C.MOLECULAS.find(m => m.id === id).m(), 'bv', 0.33);
  return blocos(f);
}

/* ---------------- Moléculas ---------------- */
export class Moleculas {
  constructor(cena, app) { this.cena = cena; this.app = app; this.id = 'h2o'; this.estilo = 'bv'; this.medidas = true; }
  get mol() { return C.MOLECULAS.find(m => m.id === this.id); }
  montar() {
    const cena = this.cena; cena.limpar();
    const d = this.mol.m();
    const esc = this.mol.fonte === 'cristal' ? 0.16 : d.at.length > 4 ? 0.22 : 0.25;
    const g = modelo(d, this.estilo, esc); cena.raiz.add(g); this.grp = g;
    g.children.forEach(o => { if (o.userData.clique) cena.clicavel(o, o.userData.clique); });
    // rótulos de comprimento das ligações (moléculas pequenas)
    if (this.medidas && d.at.length <= 12 && this.estilo === 'bv') {
      const vistos = new Set();
      for (const [i, j, o] of d.lig) {
        const a = d.at[i], b = d.at[j];
        const L = Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]);
        const chave = [a[0], b[0]].sort().join('') + o + L.toFixed(0); if (vistos.has(chave)) continue; vistos.add(chave);
        const pos = new THREE.Vector3((a[1] + b[1]) / 200, (a[2] + b[2]) / 200 + 0.25, (a[3] + b[3]) / 200);
        cena.rotulo(`${(L).toFixed(1).replace('.', ',')} pm`, 'medida', () => pos.clone().applyMatrix4(g.matrixWorld));
      }
    }
    cena.enquadrar(Math.max(g.userData.raio, 1.6), [0.45, 0.3, 1]);
    cena.controls.autoRotate = true; cena.controls.autoRotateSpeed = 0.8;
    cena.aoTocar = h => { if (h && h.dados.atomo) this.app.escolherElemento(window.ELEMENTOS.find(e => e.s === h.dados.atomo), true); };
    cena._anima = null;
  }
}

/* ---------------- Reações ---------------- */
export class Reacoes {
  constructor(cena, app) { this.cena = cena; this.app = app; this.escolher('agua'); }
  escolher(id) {
    this.id = id; const r = this.reacao;
    this.coef = { r: r.r.map(() => 1), p: r.p.map(() => 1) };
  }
  get reacao() { return C.REACOES.find(x => x.id === this.id); }
  contagem() {
    const r = this.reacao, lado = (L, cs) => { const t = {}; L.forEach(([f], i) => { for (const [el, n] of Object.entries(lerFormula(f))) t[el] = (t[el] || 0) + n * cs[i]; }); return t; };
    const a = lado(r.r, this.coef.r), b = lado(r.p, this.coef.p);
    const els = [...new Set([...Object.keys(a), ...Object.keys(b)])];
    const mA = r.r.reduce((s, [f], i) => s + massaMolar(f) * this.coef.r[i], 0), mB = r.p.reduce((s, [f], i) => s + massaMolar(f) * this.coef.p[i], 0);
    const ok = els.every(e => a[e] === b[e]);
    const todos = [...this.coef.r, ...this.coef.p], mdc = todos.reduce((x, y) => { while (y) [x, y] = [y, x % y]; return x; });
    return { a, b, els, ok, mA, mB, minimo: ok && mdc === 1 };
  }
  montar() {
    const cena = this.cena; cena.limpar();
    const r = this.reacao, g = new THREE.Group(); cena.raiz.add(g);
    let x = 0; const espac = 0.9, itens = [];
    const lado = (L, cs) => L.forEach(([f], i) => {
      const n = cs[i], prot = modeloEspecie(f), rr = prot.userData.raio, col = Math.min(n, 3), lin = Math.ceil(n / 3);
      const w = col * rr * 2 + (col - 1) * 0.3;
      const grp = new THREE.Group();
      for (let k = 0; k < n; k++) { const c = k === 0 ? prot : prot.clone(); c.position.set((k % 3) * (rr * 2 + 0.3) + rr, -Math.floor(k / 3) * (rr * 2 + 0.3), 0); grp.add(c); }
      grp.position.x = x; grp.position.y = (lin - 1) * (rr + 0.15); g.add(grp);
      itens.push({ grp, f, n, x: x + w / 2, top: (lin - 1) * (rr + 0.15) + rr + 0.5 });
      x += w + espac;
    });
    lado(r.r, this.coef.r); const xSeta = x; x += 1.6; lado(r.p, this.coef.p);
    // seta
    const seta = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 20), new THREE.MeshStandardMaterial({ color: 0x8ee36a }));
    seta.rotation.z = -Math.PI / 2; seta.position.set(xSeta + 1.0, 0, 0); g.add(seta);
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 12), seta.material); haste.rotation.z = Math.PI / 2; haste.position.set(xSeta + 0.45, 0, 0); g.add(haste);
    g.position.x = -x / 2 + espac / 2;
    for (const it of itens) cena.rotulo(`${it.n > 1 ? it.n + ' ' : ''}${subs(it.f)}`, 'especie', () => new THREE.Vector3(it.x + g.position.x, it.top, 0));
    const c = this.contagem();
    cena.rotulo(c.ok ? '✓ Balanceada: mesmos átomos dos dois lados' : 'Ainda não balanceada', c.ok ? 'status ok' : 'status', new THREE.Vector3(0, -3.2, 0));
    cena.enquadrar(Math.max(x / 2 + 0.5, 3), [0, 0.15, 1]);
    cena._anima = (dt, t) => { itens.forEach((it, i) => it.grp.children.forEach((c, k) => { c.rotation.y = t * 0.5 + i + k * 0.7; })); };
  }
}
