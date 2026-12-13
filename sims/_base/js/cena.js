/* =========================================================================
   ESFERVIA — Cena 3D compartilhada pelos simuladores
   ========================================================================= */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export { THREE };

export class Cena {
  constructor(el) {
    this.el = el;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    el.appendChild(r.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 5000);
    this.camera.position.set(0, 0, 30);
    this.controls = new OrbitControls(this.camera, r.domElement);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.08; this.controls.screenSpacePanning = true;
    // iluminação de estúdio
    const hemi = new THREE.HemisphereLight(0xeaf6ff, 0x1a2a26, 0.9); this.scene.add(hemi);
    const k = new THREE.DirectionalLight(0xffffff, 1.6); k.position.set(5, 8, 7); this.scene.add(k);
    const f = new THREE.DirectionalLight(0x9fd8ff, 0.5); f.position.set(-6, -2, 4); this.scene.add(f);
    this.luzes = [hemi, k, f];
    const pm = new THREE.PMREMGenerator(r);
    this.ambiente = pm.fromScene(salaNeutra(), 0.04).texture; this.scene.environment = this.ambiente;
    this._aoLimpar = [];
    this.raiz = new THREE.Group(); this.scene.add(this.raiz);
    this._labels = []; this._anima = null; this._clicaveis = [];
    new ResizeObserver(() => this.redimensionar()).observe(el);
    this.redimensionar();
    // toque × arraste
    let p0 = null;
    r.domElement.addEventListener('pointerdown', e => { p0 = [e.clientX, e.clientY]; });
    r.domElement.addEventListener('pointerup', e => { if (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 6) this._toque(e); p0 = null; });
    r.domElement.addEventListener('pointermove', e => this._passar(e));
    r.setAnimationLoop(t => this._quadro(t));
  }

  /* troca o conteúdo da cena */
  limpar() {
    this.raiz.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.userData.cache) return; if (m.map && !m.map.userData.cache) m.map.dispose(); m.dispose(); }); } });
    this.scene.remove(this.raiz); this.raiz = new THREE.Group(); this.scene.add(this.raiz);
    for (const L of this._labels) L.el.remove();
    this._labels = []; this._anima = null; this._clicaveis = []; this.aoTocar = null; this.aoPassar = null;
    this.controls.enableRotate = true; this.controls.autoRotate = false;
    // restaura o estúdio padrão (módulos podem apagar as luzes ou trocar o tom)
    this.luzes.forEach(l => l.visible = true); this.scene.environment = this.ambiente;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.shadowMap.enabled = false; this.renderer.localClippingEnabled = false;
    this.controls.minPolarAngle = 0; this.controls.maxPolarAngle = Math.PI; this.controls.enablePan = true;
    for (const fn of this._aoLimpar.splice(0)) fn();
  }
  aoLimpar(fn) { this._aoLimpar.push(fn); }
  enquadrar(raio, dir = [0.35, 0.3, 1], alvo = [0, 0, 0]) {
    const d = new THREE.Vector3(...dir).normalize();
    const fov = this.camera.fov * Math.PI / 180, asp = Math.min(1, this.camera.aspect);
    const dist = raio / Math.sin(Math.atan(Math.tan(fov / 2) * asp)) * 1.05;
    this.controls.target.set(...alvo);
    this.camera.position.copy(d.multiplyScalar(dist).add(this.controls.target));
    this.controls.minDistance = raio * 0.4; this.controls.maxDistance = dist * 3;
    this.camera.near = Math.max(0.01, dist / 200); this.camera.far = dist * 20; this.camera.updateProjectionMatrix();
  }
  enquadrarCaixa(w, h, dir = [0, 0, 1], alvo = [0, 0, 0], folga = 1.08) {
    const v = this.camera.fov * Math.PI / 180 / 2, hz = Math.atan(Math.tan(v) * this.camera.aspect);
    const dist = Math.max(w / 2 / Math.tan(hz), h / 2 / Math.tan(v)) * folga;
    const d = new THREE.Vector3(...dir).normalize();
    this.controls.target.set(...alvo); this.camera.position.copy(d.multiplyScalar(dist).add(this.controls.target));
    this.controls.minDistance = dist * 0.15; this.controls.maxDistance = dist * 2.5;
    this.camera.near = dist / 100; this.camera.far = dist * 20; this.camera.updateProjectionMatrix();
  }
  clicavel(obj, dados) { obj.userData.clique = dados; this._clicaveis.push(obj); }
  _raio(e) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(v, this.camera);
    const h = rc.intersectObjects(this._clicaveis, true)[0];
    if (!h) return null;
    let o = h.object; while (o && !o.userData.clique) o = o.parent;
    return o ? { dados: o.userData.clique, obj: o, ponto: h.point } : null;
  }
  _toque(e) { if (!this.aoTocar) return; this.aoTocar(this._raio(e), e); }
  _passar(e) {
    if (!this.aoPassar || e.buttons) return;
    const t = performance.now(); if (t - (this._tp || 0) < 50) return; this._tp = t;
    const h = this._raio(e); this.renderer.domElement.style.cursor = h ? 'pointer' : ''; this.aoPassar(h);
  }

  rotulo(html, cls, pos, ativo) {
    const el = document.createElement('div'); el.className = 'rot ' + (cls || '');
    el.innerHTML = `<span>${html}</span>`; document.getElementById('rotulos').appendChild(el);
    const L = { el, pos, ativo }; this._labels.push(L); return L;
  }
  _rotulos() {
    const c = this.renderer.domElement, w = c.clientWidth, h = c.clientHeight, v = new THREE.Vector3();
    for (const L of this._labels) {
      if (L.ativo && !L.ativo()) { L.el.style.display = 'none'; continue; }
      if (typeof L.pos === 'function') v.copy(L.pos()); else v.copy(L.pos);
      v.project(this.camera);
      if (v.z > 1) { L.el.style.display = 'none'; continue; }
      L.el.style.display = '';
      L.el.style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h}px)`;
    }
  }
  redimensionar() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  _quadro(t) {
    const dt = this._t ? Math.min(0.05, (t - this._t) / 1000) : 0; this._t = t;
    this.controls.update();
    if (this._anima) this._anima(dt, t / 1000);
    this.renderer.render(this.scene, this.camera);
    this._rotulos();
  }
  foto() { this.renderer.render(this.scene, this.camera); return this.renderer.domElement.toDataURL('image/png'); }
}

function salaNeutra() {
  const s = new THREE.Scene();
  const g = new THREE.BoxGeometry(1, 1, 1);
  const sala = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: 0x3b4a48, side: THREE.BackSide }));
  s.add(sala);
  for (const [x, y, z, c, e] of [[0, 2.9, 0, 0xffffff, 5], [-4.9, 1, 0, 0xcfe8ff, 2], [4.9, 0.5, 1, 0xfff0dc, 1.5]]) {
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(e) }));
    m.position.set(x, y, z); m.scale.set(x ? 0.1 : 4, x ? 2 : 0.1, x ? 3 : 4); s.add(m);
  }
  return s;
}

/* materiais reaproveitados */
const _mats = new Map();
export function matAtomo(cor, opts = {}) {
  const k = cor + JSON.stringify(opts);
  if (!_mats.has(k)) { const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(cor), roughness: 0.32, metalness: 0.0, clearcoat: 0.6, clearcoatRoughness: 0.25, ...opts }); m.userData.cache = true; _mats.set(k, m); }
  return _mats.get(k);
}
/* placa de texto 3D (canvas → textura) */
export function placaTexto(txt, { cor = '#ffffff', fundo = 'rgba(0,0,0,0)', px = 64, peso = 700, larg = 1, fonte = 'system-ui, sans-serif' } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = `${peso} ${px}px ${fonte}`;
  const linhas = String(txt).split('\n'), w = Math.max(...linhas.map(l => g.measureText(l).width)) + px * 0.6, h = px * 1.25 * linhas.length + px * 0.3;
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  g.fillStyle = fundo; g.fillRect(0, 0, c.width, c.height);
  g.font = `${peso} ${px}px ${fonte}`; g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle';
  linhas.forEach((l, i) => g.fillText(l, c.width / 2, px * 0.15 + px * 1.25 * (i + 0.5)));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg * c.width / c.height, larg), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  return m;
}
export function matPadrao(cor, opts = {}) { return new THREE.MeshStandardMaterial({ color: new THREE.Color(cor), roughness: 0.5, metalness: 0.05, ...opts }); }
