/* =========================================================================
   English World 3D — Words, Time, City e Sentences
   ========================================================================= */
import { THREE, placaTexto } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, lista, ligarLista, esc } from '../../_base/js/shell.js';
import * as C from './conteudo.js';

/* ---------- voz (Web Speech API do navegador) ---------- */
export const voz = { sotaque: 'en-US', taxa: 0.9 };
export function falar(txt) {
  try {
    if (!('speechSynthesis' in window)) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt); u.lang = voz.sotaque; u.rate = voz.taxa;
    const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(voz.sotaque.toLowerCase()));
    if (v) u.voice = v;
    speechSynthesis.speak(u); return true;
  } catch (e) { return false; }
}
const btnOuvir = (txt, rot = '🔊 Ouvir') => `<button class="btn ouvir" data-falar="${esc(txt)}">${rot}</button>`;
export function ligarOuvir(el) { el.querySelectorAll('[data-falar]').forEach(b => b.onclick = () => { if (!falar(b.dataset.falar)) b.textContent = 'Voz indisponível neste aparelho'; }); }
const cap1 = s => s[0].toUpperCase() + s.slice(1);

/* ---------- modelos 3D simples ---------- */
const M = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.5, ...o });
function formaPlana(tipo) {
  const s = new THREE.Shape();
  if (tipo === 'circulo') s.absarc(0, 0, 0.45, 0, Math.PI * 2);
  if (tipo === 'quadrado') { s.moveTo(-0.4, -0.4); s.lineTo(0.4, -0.4); s.lineTo(0.4, 0.4); s.lineTo(-0.4, 0.4); }
  if (tipo === 'retangulo') { s.moveTo(-0.55, -0.32); s.lineTo(0.55, -0.32); s.lineTo(0.55, 0.32); s.lineTo(-0.55, 0.32); }
  if (tipo === 'triangulo') { s.moveTo(-0.48, -0.4); s.lineTo(0.48, -0.4); s.lineTo(0, 0.45); }
  if (tipo === 'estrela') for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.2 : 0.5, a = Math.PI / 2 + i * Math.PI / 5; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)); }
  if (tipo === 'coracao') { s.moveTo(0, -0.45); s.bezierCurveTo(-0.15, -0.3, -0.5, -0.1, -0.48, 0.15); s.bezierCurveTo(-0.45, 0.42, -0.15, 0.5, 0, 0.28); s.bezierCurveTo(0.15, 0.5, 0.45, 0.42, 0.48, 0.15); s.bezierCurveTo(0.5, -0.1, 0.15, -0.3, 0, -0.45); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 24 }); g.center(); return g;
}
const MODELOS = {
  cubo: c => new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), M(c)),
  esfera: c => new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 24), M(c)),
  cilindro: c => new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.85, 32), M(c)),
  cone: c => new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.9, 32), M(c)),
  piramide: c => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.85, 4), M(c, { flatShading: true })); m.rotation.y = Math.PI / 4; return m; },
  circulo: c => new THREE.Mesh(formaPlana('circulo'), M(c)), quadrado: c => new THREE.Mesh(formaPlana('quadrado'), M(c)), retangulo: c => new THREE.Mesh(formaPlana('retangulo'), M(c)),
  triangulo: c => new THREE.Mesh(formaPlana('triangulo'), M(c)), estrela: c => new THREE.Mesh(formaPlana('estrela'), M(c)), coracao: c => new THREE.Mesh(formaPlana('coracao'), M(c)),
  maca: () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 24), M(0xd42a2a, { roughness: 0.35 })); m.scale.y = 0.9; g.add(m); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.18), M(0x5a3a1a)); t.position.y = 0.42; g.add(t); const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), M(0x3a9a3a)); f.scale.set(1.4, 0.3, 0.7); f.position.set(0.08, 0.45, 0); g.add(f); return g; },
  banana: () => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 12, 30, Math.PI * 0.75), M(0xf4d03f)); m.rotation.z = Math.PI * 1.12; m.scale.set(1, 1, 0.9); return m; },
  laranja: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), M(0xff8c1a, { roughness: 0.8 }))); const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M(0x3a8a3a)); f.position.y = 0.42; g.add(f); return g; },
  uvas: () => { const g = new THREE.Group(); const m = M(0x6b2f8f, { roughness: 0.3 }); let k = 0; for (let y = 0; y < 4; y++) for (let i = 0; i < 4 - y; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), m); b.position.set((i - (3 - y) / 2) * 0.17, 0.25 - y * 0.16, (k++ % 2) * 0.06); g.add(b); } const t = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.2), M(0x5a3a1a)); t.position.y = 0.42; g.add(t); return g; },
  cenoura: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 20), M(0xf2852a)); c.rotation.z = Math.PI; g.add(c); for (const a of [-0.3, 0, 0.3]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.3, 8), M(0x3a9a3a)); f.position.set(Math.sin(a) * 0.1, 0.55, 0); f.rotation.z = a; g.add(f); } return g; },
  ovo: () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), M(0xf7efe0, { roughness: 0.4 })); m.scale.set(1, 1.3, 1); return m; },
  pao: () => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.5, 8, 20), M(0xc98a4a, { roughness: 0.8 })); m.rotation.z = Math.PI / 2; m.scale.set(1, 1, 0.8); return m; },
  queijo: () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.8, 0); s.lineTo(0.8, 0.5); s.lineTo(0, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }); g.center(); const m = new THREE.Mesh(g, M(0xf5c842)); m.rotation.x = -Math.PI / 2; return m; },
  bolo: () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.35, 32), M(0x8a4a2a)); g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.1, 32), M(0xffd6e8)); b.position.y = 0.2; g.add(b); const v = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2), M(0x4fb3ff)); v.position.y = 0.35; g.add(v); const ch = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 8), new THREE.MeshBasicMaterial({ color: 0xffb020 })); ch.position.y = 0.48; g.add(ch); return g; },
  leite: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.65, 0.4), M(0xffffff)); g.add(c); const t = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.2, 4), M(0x4f8fd6)); t.rotation.y = Math.PI / 4; t.position.y = 0.42; g.add(t); const f = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.15, 0.41), M(0x4f8fd6)); f.position.y = 0.05; g.add(f); return g; },
  agua: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.7, 24), new THREE.MeshPhysicalMaterial({ color: 0x9fd3ff, transparent: true, opacity: 0.55, roughness: 0.05 })); g.add(b); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 16), M(0x2f6fe0)); t.position.y = 0.42; g.add(t); return g; },
  suco: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.55, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, side: THREE.DoubleSide })); g.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.42, 24), M(0xff9a1e)); l.position.y = -0.06; g.add(l); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6), M(0xe05a5a)); p.position.set(0.08, 0.15, 0); p.rotation.z = -0.25; g.add(p); return g; },
  carteira: () => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.55), M(0xc9a066)); t.position.y = 0.3; g.add(t); for (const [x, z] of [[-0.4, -0.22], [0.4, -0.22], [-0.4, 0.22], [0.4, 0.22]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6), M(0x555555)); p.position.set(x, 0, z); g.add(p); } return g; },
  cadeira: () => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.5), M(0x2f6fbf)); g.add(s); const e = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.05), M(0x2f6fbf)); e.position.set(0, 0.25, -0.23); g.add(e); for (const [x, z] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45), M(0x555555)); p.position.set(x, -0.24, z); g.add(p); } return g; },
  livro: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.8), M(0xc4473f)); g.add(c); const p = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.78), M(0xfaf6ea)); p.position.x = 0.03; g.add(p); g.rotation.x = 0.4; return g; },
  caderno: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.8), M(0x3fbf7f)); g.add(c); for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12), M(0xaaaaaa, { metalness: 0.8 })); r.rotation.y = Math.PI / 2; r.position.set(-0.3, 0, -0.33 + i * 0.095); g.add(r); } g.rotation.x = 0.5; return g; },
  lapis: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 6), M(0xf2c14e)); g.add(c); const p = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 6), M(0xe8c9a0)); p.position.y = 0.475; g.add(p); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12), M(0xff9ab0)); b.position.y = -0.44; g.add(b); g.rotation.z = 1.1; return g; },
  borracha: () => new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.28), M(0xff9ab0)),
  regua: () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.18), M(0xf2e6a0)); m.rotation.x = 0.5; return m; },
  mochila: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.3, 8, 16), M(0xe05a5a)); b.scale.z = 0.6; g.add(b); const bo = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.12), M(0xb84444)); bo.position.set(0, -0.15, 0.18); g.add(bo); return g; },
  quadro: () => { const g = new THREE.Group(); const q = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.75, 0.04), M(0x2f5a3a, { roughness: 0.9 })); g.add(q); const mo = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.83, 0.03), M(0x8a5a33)); mo.position.z = -0.02; g.add(mo); return g; },
  relogio: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 40), M(0xffffff)); c.rotation.x = Math.PI / 2; g.add(c); const a = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 40), M(0x2b2f36)); g.add(a); const h = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.02), M(0x111111)); h.position.set(0, 0.1, 0.05); g.add(h); const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.02), M(0x111111)); m.position.set(0.11, 0.0, 0.05); m.rotation.z = -Math.PI / 2 + 0.0; m.position.set(0.15, 0, 0.05); g.add(m); return g; },
  computador: () => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.05), M(0x222831)); t.position.y = 0.2; g.add(t); const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.47), new THREE.MeshBasicMaterial({ color: 0x4fb3ff })); tela.position.set(0, 0.2, 0.026); g.add(tela); const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.08), M(0x444444)); p.position.y = -0.17; g.add(p); const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.25), M(0x444444)); b.position.y = -0.3; g.add(b); return g; },
  globo: () => { const g = new THREE.Group(); const e = new THREE.Mesh(new THREE.SphereGeometry(0.35, 32, 24), M(0x2f6fe0)); e.position.y = 0.1; g.add(e); const t = new THREE.Mesh(new THREE.SphereGeometry(0.352, 12, 8, 0, 2, 0.6, 1.2), M(0x3fbf7f)); t.position.y = 0.1; g.add(t); const a = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.015, 6, 40, Math.PI), M(0xaaaaaa, { metalness: 0.8 })); a.position.y = 0.1; a.rotation.z = -0.4; g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.08, 24), M(0x8a5a33)); b.position.y = -0.35; g.add(b); return g; },
  sol: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd23f }))); for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 8), new THREE.MeshBasicMaterial({ color: 0xffa000 })); const a = i / 10 * Math.PI * 2; r.position.set(Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0); r.rotation.z = a - Math.PI / 2; g.add(r); } return g; },
  nuvem: (c = 0xeef2f7) => { const g = new THREE.Group(); for (const [x, y, r] of [[-0.25, 0, 0.22], [0, 0.1, 0.28], [0.27, 0, 0.2], [0.08, -0.06, 0.22]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), M(c, { roughness: 0.9 })); s.position.set(x, y, 0); g.add(s); } return g; },
  chuva: () => { const g = MODELOS.nuvem(0xb8c2cf); g.position.y = 0.15; const w = new THREE.Group(); w.add(g); for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.08, 4, 8), M(0x4fb3ff)); d.position.set(-0.3 + i * 0.12, -0.25 - (i % 2) * 0.12, 0); w.add(d); } return w; },
  neve: () => { const g = MODELOS.nuvem(0xdfe6ee); g.position.y = 0.15; const w = new THREE.Group(); w.add(g); for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.045), M(0xffffff)); d.position.set(-0.3 + i * 0.12, -0.25 - (i % 2) * 0.12, 0); w.add(d); } return w; },
  vento: () => { const g = new THREE.Group(); for (const [y, l] of [[0.2, 0.8], [0, 1], [-0.2, 0.6]]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 20, Math.PI * 1.4), M(0xcfe6ff)); c.position.set(l / 2 - 0.1, y + 0.12, 0); g.add(c); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, l), M(0xcfe6ff)); t.rotation.z = Math.PI / 2; t.position.y = y; g.add(t); } return g; },
  tempestade: () => { const w = new THREE.Group(); const g = MODELOS.nuvem(0x6b7480); g.position.y = 0.15; w.add(g); const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.12, 0); s.lineTo(0.04, -0.15); s.lineTo(0.14, -0.15); s.lineTo(-0.04, -0.42); s.lineTo(0.02, -0.2); s.lineTo(-0.08, -0.2); s.lineTo(0, 0); const r = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: 0xffe14d })); r.position.set(-0.03, -0.05, 0.1); w.add(r); return w; },
  arcoiris: () => { const g = new THREE.Group(); ['#e0262b', '#ff8a1e', '#ffd21f', '#2fa84f', '#2f6fe0', '#4b2a8f', '#8a3fc8'].forEach((c, i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.55 - i * 0.05, 0.026, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: c })); t.position.y = -0.2; g.add(t); }); return g; },
  peixe: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), M(0xff8a1e)); b.scale.set(1.4, 0.9, 0.5); g.add(b); const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 4), M(0xff6a00)); c.rotation.z = Math.PI / 2; c.position.x = -0.5; c.scale.z = 0.3; g.add(c); const o = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M(0x111111)); o.position.set(0.28, 0.06, 0.13); g.add(o); return g; },
  passaro: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), M(0x4fb3ff)); b.scale.set(1.2, 1, 0.9); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), M(0x4fb3ff)); h.position.set(0.28, 0.2, 0); g.add(h); const bi = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), M(0xffb020)); bi.rotation.z = -Math.PI / 2; bi.position.set(0.47, 0.18, 0); g.add(bi); const a = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), M(0x2f6fe0)); a.scale.set(1, 0.3, 0.6); a.position.set(-0.05, 0.08, 0.2); a.rotation.z = 0.4; g.add(a); const o = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0x111111)); o.position.set(0.37, 0.25, 0.1); g.add(o); return g; },
  cobra: () => { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(new THREE.Vector3(-0.6 + t * 1.2, 0, Math.sin(t * Math.PI * 3) * 0.2)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.06, 10), M(0x3f9a3a)); const g = new THREE.Group(); g.add(m); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), M(0x3f9a3a)); h.scale.set(1.4, 0.8, 1); h.position.set(0.65, 0, 0); g.add(h); return g; },
  tartaruga: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4a7a3a, { flatShading: true })); c.scale.y = 0.7; g.add(c); const h = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), M(0x9acb6a)); h.position.set(0.45, 0.06, 0); g.add(h); for (const [x, z] of [[0.25, 0.28], [-0.25, 0.28], [0.25, -0.28], [-0.25, -0.28]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M(0x9acb6a)); p.position.set(x, 0, z); g.add(p); } return g; },
  borboleta: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.35, 4, 8), M(0x222222)); b.rotation.z = Math.PI / 2; g.add(b); for (const s of [-1, 1]) for (const [y, r, c] of [[0.18, 0.22, 0xff8a1e], [-0.12, 0.15, 0xffb84a]]) { const a = new THREE.Mesh(new THREE.CircleGeometry(r, 24), M(c, { side: THREE.DoubleSide })); a.position.set(y * 0.4, 0, s * (r + 0.02)); a.rotation.x = -Math.PI / 2 + s * 0.35; g.add(a); } g.rotation.x = 0.9; return g; },
  aranha: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), M(0x2b2b2b)); g.add(b); const c = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), M(0x2b2b2b)); c.position.x = 0.25; g.add(c); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5), M(0x2b2b2b)); l.position.set(0.15 - i * 0.1, -0.05, s * 0.25); l.rotation.x = s * 1.1; l.rotation.z = (i - 1.5) * 0.3; g.add(l); } return g; },
  caracol: () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.1, 12, 30), M(0xb07a45)); c.position.y = 0.2; g.add(c); const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), M(0xb07a45)); c2.position.y = 0.2; g.add(c2); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.5, 4, 10), M(0xd9c09a)); b.rotation.z = Math.PI / 2; b.position.y = -0.02; g.add(b); for (const z of [-0.03, 0.03]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.15), M(0xd9c09a)); a.position.set(0.33, 0.08, z); a.rotation.z = -0.4; g.add(a); } return g; },
  joaninha: () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0xd42a2a, { roughness: 0.3 })); g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), M(0x111111)); h.position.set(0.3, 0.03, 0); g.add(h); for (const [x, z] of [[0.08, 0.12], [-0.1, 0.15], [0.08, -0.12], [-0.1, -0.15], [-0.2, 0]]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M(0x111111)); d.position.set(x, 0.24, z); d.scale.y = 0.3; g.add(d); } return g; },
};
function modeloNumero(n) {
  const g = new THREE.Group(), m = M(0xf2c14e), geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(geo, i >= 10 ? M(0x4fb3ff) : m); c.position.set((i % 5) * 0.19 - 0.38, Math.floor(i / 5) * 0.19 - 0.3, 0); g.add(c); }
  return g;
}

/* boneco simples para as partes do corpo (alturas em unidades da cena) */
function bonecoCorpo() {
  const g = new THREE.Group(), pele = M(0xe9b48f, { roughness: 0.65 }), roupa = M(0x2f6fbf), cal = M(0x1d2a3a);
  const cap = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), pele); cab.scale.set(0.9, 1.05, 0.95); cab.position.y = 3.15; g.add(cab);
  const cabelo = new THREE.Mesh(new THREE.SphereGeometry(0.44, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), M(0x3a2a1a)); cabelo.scale.set(0.9, 1.05, 0.95); cabelo.position.y = 3.17; g.add(cabelo);
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), M(0x2b2b2b)); o.position.set(0.14 * s, 3.2, 0.37); g.add(o); const ore = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), pele); ore.scale.set(0.5, 1, 0.8); ore.position.set(0.39 * s, 3.13, 0); g.add(ore); }
  const nar = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 10), pele); nar.rotation.x = Math.PI / 2; nar.position.set(0, 3.08, 0.42); g.add(nar);
  const boca = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 16, Math.PI), M(0xb03a3a)); boca.rotation.z = Math.PI; boca.position.set(0, 2.97, 0.37); g.add(boca);
  const pes = cap(0.13, 0.12, pele); pes.position.y = 2.68; g.add(pes);
  const tronco = cap(0.42, 0.8, roupa); tronco.scale.z = 0.6; tronco.position.y = 1.95; g.add(tronco);
  for (const s of [-1, 1]) {
    const b1 = cap(0.12, 0.55, roupa); b1.position.set(0.58 * s, 2.05, 0); b1.rotation.z = 0.18 * s; g.add(b1);
    const b2 = cap(0.1, 0.5, pele); b2.position.set(0.7 * s, 1.35, 0.05); b2.rotation.z = 0.08 * s; g.add(b2);
    const mao = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), pele); mao.scale.set(0.8, 1.1, 0.6); mao.position.set(0.74 * s, 0.95, 0.06); g.add(mao);
    const c1 = cap(0.17, 0.55, cal); c1.position.set(0.2 * s, 0.95, 0); g.add(c1);
    const c2 = cap(0.13, 0.5, pele); c2.position.set(0.21 * s, 0.32, 0); g.add(c2);
    const pe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.42), M(0xf4f4f4)); pe.position.set(0.21 * s, -0.04, 0.1); g.add(pe);
  }
  g.position.y = -1.5;
  const P = { cabeca: [0, 3.55, 0], olho: [0.14, 3.2, 0.42], orelha: [0.42, 3.13, 0], nariz: [0, 3.08, 0.5], boca: [0, 2.95, 0.4], pescoco: [0, 2.68, 0.14], ombro: [0.5, 2.42, 0],
    braco: [0.62, 1.95, 0.12], cotovelo: [0.66, 1.62, -0.1], mao: [0.74, 0.95, 0.15], peito: [0.0, 2.15, 0.27], barriga: [0, 1.65, 0.27], perna: [0.21, 0.9, 0.2], joelho: [0.21, 0.62, 0.2], pe: [0.21, -0.04, 0.3] };
  return { g, P };
}

/* ======================= WORDS ======================= */
export class Palavras {
  constructor(app) { this.app = app; this.tema = 'comida'; this.sel = 0; this.rotulos = true; this.oculto = false; }
  get itens() { return C.TEMAS[this.tema].itens; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.objs = [];
    if (this.tema === 'corpo') return this._corpo(g);
    const n = this.itens.length, cols = n > 12 ? 5 : 4, linhas = Math.ceil(n / cols), dx = 1.6, dy = 1.6;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(cols * 0.9 + 0.6, cols * 0.9 + 0.6, 0.08, 64), M(0x22303f, { roughness: 0.9 })); base.position.y = -linhas * dy / 2 - 0.2; base.scale.z = 0.35; g.add(base);
    this.itens.forEach((it, i) => {
      const [en, , , mod, cor] = it, col = i % cols, lin = Math.floor(i / cols);
      const o = mod.startsWith('n') && /^n\d+$/.test(mod) ? modeloNumero(+mod.slice(1)) : MODELOS[mod](cor && cor[0] === '#' ? new THREE.Color(cor).getHex() : undefined);
      const piv = new THREE.Group(); piv.add(o); piv.position.set((col - (cols - 1) / 2) * dx, ((linhas - 1) / 2 - lin) * dy, 0); g.add(piv);
      cena.clicavel(piv, { i }); this.objs.push(piv);
      const r = cena.rotulo(en, 'evento palavra', new THREE.Vector3(piv.position.x, piv.position.y - 0.62, 0), () => this.rotulos && !(this.oculto && i === this.sel));
      r.el.dataset.i = i;
    });
    cena.aoTocar = h => { if (h && h.dados.i != null) { this.sel = h.dados.i; this.oculto = false; falar(this.frase()); this.app.atualizarPainel(); this.app.atualizarRelogio(); } };
    cena._anima = (dt, t) => this.objs.forEach((p, i) => { const s = i === this.sel ? 1.25 : 1; p.scale.lerp(new THREE.Vector3(s, s, s), 0.15); p.rotation.y = i === this.sel ? t * 0.9 : Math.sin(t * 0.6 + i) * 0.35; });
    cena.enquadrar(Math.max(cols * dx, linhas * dy) * 0.62, [0, 0.12, 1], [0, 0, 0]);
  }
  _corpo(g) {
    const cena = this.app.cena, { g: b, P } = bonecoCorpo(); g.add(b);
    this.itens.forEach((it, i) => {
      const k = it[3].slice(2), p = P[k], pos = new THREE.Vector3(p[0], p[1] - 1.5, p[2]);
      const alvo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.85 })); alvo.position.copy(pos); g.add(alvo); this.objs.push(alvo); cena.clicavel(alvo, { i });
      const lado = p[0] >= 0.1 ? 1 : -1, lp = pos.clone().add(new THREE.Vector3(lado * (1.55 - Math.abs(p[0])), 0, 0));
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([pos, lp]), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })));
      cena.rotulo(it[0], 'palavra-lado', lp, () => this.rotulos && !(this.oculto && i === this.sel));
    });
    cena.aoTocar = h => { if (h && h.dados.i != null) { this.sel = h.dados.i; this.oculto = false; falar(this.frase()); this.app.atualizarPainel(); this.app.atualizarRelogio(); } };
    cena._anima = (dt, t) => this.objs.forEach((m, i) => { m.scale.setScalar(i === this.sel ? 1.4 + Math.sin(t * 5) * 0.15 : 1); m.material.color.set(i === this.sel ? 0xff5a5a : 0xffd23f); });
    cena.enquadrar(2.6, [0, 0.05, 1], [0, 0.4, 0]);
  }
  frase() {
    const [en, art, , , extra] = this.itens[this.sel];
    if (this.tema === 'cores') return `It's ${en}.`;
    if (this.tema === 'numeros') return en;
    if (this.tema === 'tempo') return extra;
    if (this.tema === 'corpo') return en === 'foot' ? 'This is my foot. Two feet.' : `This is my ${en}.`;
    if (!art) return en === 'grapes' ? 'These are grapes.' : `This is ${en}.`;
    return `This is ${art} ${en}.`;
  }
  lateral() {
    return `<section><h3>Theme · Tema</h3>${lista('lTema', Object.entries(C.TEMAS).map(([k, t]) => [k, t.nome, t.pt]), this.tema)}</section>
      <section><h3>Pronúncia</h3>${seg('sSot', [['en-US', 'American'], ['en-GB', 'British']], voz.sotaque)}<label class="campo" style="margin-top:8px"><input type="checkbox" id="cRot" ${this.rotulos ? 'checked' : ''}> Mostrar as palavras</label><p class="mini">Esconda as palavras para treinar: toque num objeto e tente dizer o nome antes de ouvir.</p></section>`;
  }
  ligar(el) {
    ligarLista('lTema', v => { this.tema = v; this.sel = 0; this.oculto = false; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    ligarSeg('sSot', v => { voz.sotaque = v; }, el);
    el.querySelector('#cRot').onchange = e => { this.rotulos = e.target.checked; };
  }
  painel() {
    const [en, art, pt] = this.itens[this.sel], T = C.TEMAS[this.tema];
    if (this.oculto) return `<div class="cartao destaque"><h2>What is this?</h2><p>Observe o objeto em destaque.</p></div>`;
    const plural = { foot: 'feet', tooth: 'teeth' }[en];
    return `<div class="cartao destaque"><p class="mini">${T.nome} · ${T.pt}</p><h2 class="palavra-g">${art ? `<span class="art">${art}</span> ` : ''}${en}</h2><p>${pt}</p>
      <p><i>${esc(this.frase())}</i></p><div class="acoes-prog">${btnOuvir(en)}${btnOuvir(this.frase(), '🔊 Frase')}${btnOuvir(en, '🐢 Devagar')}</div>${plural ? `<p class="mini">Plural irregular: one ${en}, two <b>${plural}</b>.</p>` : ''}</div>
      <div class="cartao"><h3>All words · Todas as palavras</h3><div class="chips">${this.itens.map((it, i) => `<button class="chip ${i === this.sel ? 'ativo' : ''}" data-i="${i}">${it[0]}</button>`).join('')}</div></div>
      ${this.tema === 'comida' || this.tema === 'escola' ? `<div class="cartao"><h3>a ou an?</h3><p class="mini">Use <b>an</b> antes de som de vogal (an apple, an egg, an eraser) e <b>a</b> antes de som de consoante (a book, a banana). Palavras como milk, water, bread e cheese são incontáveis: não usam a/an (some milk, some bread).</p></div>` : ''}`;
  }
  ligarPainel(el) {
    ligarOuvir(el);
    const dev = [...el.querySelectorAll('[data-falar]')].find(b => b.textContent.includes('Devagar')); if (dev) dev.onclick = () => { const t = voz.taxa; voz.taxa = 0.55; falar(dev.dataset.falar); voz.taxa = t; };
    el.querySelectorAll('.chip[data-i]').forEach(b => b.onclick = () => { this.sel = +b.dataset.i; this.oculto = false; falar(this.frase()); this.app.atualizarPainel(); this.app.atualizarRelogio(); });
  }
  relogio() { return this.oculto ? 'What is this?' : `${C.TEMAS[this.tema].nome}: ${this.itens[this.sel][0]}`; }
}

/* ======================= TIME ======================= */
export function horaPorExtenso(h, m) {
  const h12 = h % 12 || 12, prox = (h + 1) % 12 || 12, H = C.numeroEn(h12), P = C.numeroEn(prox);
  let britanico;
  if (m === 0) britanico = `It's ${H} o'clock.`;
  else if (m === 15) britanico = `It's quarter past ${H}.`;
  else if (m === 30) britanico = `It's half past ${H}.`;
  else if (m === 45) britanico = `It's quarter to ${P}.`;
  else if (m < 30) britanico = `It's ${C.numeroEn(m)}${m % 5 ? (m === 1 ? ' minute' : ' minutes') : ''} past ${H}.`;
  else { const r = 60 - m; britanico = `It's ${C.numeroEn(r)}${r % 5 ? (r === 1 ? ' minute' : ' minutes') : ''} to ${P}.`; }
  const digital = m === 0 ? `It's ${H} o'clock.` : `It's ${H} ${m < 10 ? 'oh ' + C.numeroEn(m) : C.numeroEn(m)}.`;
  const periodo = h === 12 && m === 0 ? 'noon' : h === 0 && m === 0 ? 'midnight' : h < 12 ? 'a.m.' : 'p.m.';
  const parte = h === 12 && m === 0 ? 'at noon' : h === 0 && m === 0 ? 'at midnight' : h >= 5 && h < 12 ? 'in the morning' : h >= 12 && h < 18 ? 'in the afternoon' : h >= 18 && h < 21 ? 'in the evening' : 'at night';
  return { britanico, digital, periodo, parte, h12 };
}
export class Horas {
  constructor(app) { this.app = app; this.h = 7; this.m = 30; this.oculto = false; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    // céu: sol/lua girando atrás do relógio conforme a hora
    this.ceu = new THREE.Group(); g.add(this.ceu);
    this.sol = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd23f })); this.ceu.add(this.sol);
    this.lua = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 16), new THREE.MeshBasicMaterial({ color: 0xe8eef8 })); this.ceu.add(this.lua);
    const chao = new THREE.Mesh(new THREE.BoxGeometry(12, 0.2, 3), M(0x2f6a3a)); chao.position.set(0, -3.2, -1.5); g.add(chao);
    // relógio
    const caixa = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.3, 64), M(0xf4f1ea, { roughness: 0.4 })); caixa.rotation.x = Math.PI / 2; g.add(caixa);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.12, 12, 64), M(0x2b3f7a, { metalness: 0.4, roughness: 0.35 })); g.add(aro);
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0; const t = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.07 : 0.03, big ? 0.28 : 0.12, 0.02), M(0x222222)); t.position.set(Math.sin(a) * (big ? 1.95 : 2.02), Math.cos(a) * (big ? 1.95 : 2.02), 0.17); t.rotation.z = -a; g.add(t); }
    for (let k = 1; k <= 12; k++) { const a = k / 12 * Math.PI * 2, p = placaTexto(String(k), { cor: '#1d2a3a', px: 64, larg: 0.4 }); p.position.set(Math.sin(a) * 1.55, Math.cos(a) * 1.55, 0.18); g.add(p); }
    const ponteiro = (L, w, cor) => { const pv = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, L, 0.04), M(cor)); m.position.y = L / 2 - 0.15; pv.add(m); pv.position.z = 0.2; g.add(pv); return pv; };
    this.ph = ponteiro(1.2, 0.12, 0x1d2a3a); this.pm = ponteiro(1.8, 0.07, 0x1d2a3a); this.pm.position.z = 0.24;
    const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 20), M(0xe0413f)); centro.rotation.x = Math.PI / 2; centro.position.z = 0.27; g.add(centro);
    this.dig = cena.rotulo('', 'evento digital', new THREE.Vector3(0, -2.75, 0.3));
    this.alvoH = this.h * 60 + this.m; this.atual = this.alvoH;
    cena._anima = () => { let d = this.alvoH - this.atual; if (d > 720) d -= 1440; if (d < -720) d += 1440; this.atual += d * 0.15; this.posicionar(((this.atual % 1440) + 1440) % 1440); };
    cena.enquadrar(3.1, [0, 0, 1], [0, -0.2, 0]);
  }
  posicionar(min) {
    const h = min / 60, m = min % 60;
    this.pm.rotation.z = -m / 60 * Math.PI * 2; this.ph.rotation.z = -(h % 12) / 12 * Math.PI * 2;
    const a = (h - 6) / 24 * Math.PI * 2; // sol no alto ao meio-dia
    this.sol.position.set(-Math.cos(a) * 4.2, Math.sin(a) * 3.2 - 0.6, -2.5); this.lua.position.set(Math.cos(a) * 4.2, -Math.sin(a) * 3.2 - 0.6, -2.5);
    this.dig.el.innerHTML = `<span>${this.oculto ? '--:--' : String(this.h).padStart(2, '0') + ':' + String(this.m).padStart(2, '0')}</span>`;
  }
  definir(h, m) { this.h = h; this.m = m; this.alvoH = h * 60 + m; }
  lateral() {
    return `<section><h3>Set the time</h3>${faixa('tH', 'Hora', 0, 23, 1, this.h, v => String(v).padStart(2, '0') + ' h')}${faixa('tM', 'Minutos', 0, 59, 1, this.m, v => String(v).padStart(2, '0') + ' min')}
      <div class="chips" style="margin-top:8px">${[[3, 0], [3, 15], [3, 30], [3, 45], [8, 5], [10, 50], [12, 0], [0, 0]].map(([h, m]) => `<button class="chip" data-hm="${h}:${m}">${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}</button>`).join('')}</div></section>
      <section><h3>Daily routine</h3>${lista('lRot', C.ROTINA.map((r, i) => [i, r[2], `${String(r[0]).padStart(2, '0')}:${String(r[1]).padStart(2, '0')} · ${r[3]}`]))}</section>
      <section>${seg('sSot2', [['en-US', 'American'], ['en-GB', 'British']], voz.sotaque)}</section>`;
  }
  ligar(el) {
    const at = () => { this.oculto = false; this.alvoH = this.h * 60 + this.m; this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarFaixa('tH', v => { this.h = v; at(); }, v => String(v).padStart(2, '0') + ' h'); ligarFaixa('tM', v => { this.m = v; at(); }, v => String(v).padStart(2, '0') + ' min');
    el.querySelectorAll('[data-hm]').forEach(b => b.onclick = () => { const [h, m] = b.dataset.hm.split(':').map(Number); this.definir(h, m); this.oculto = false; this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); });
    ligarLista('lRot', v => { const r = C.ROTINA[+v]; this.definir(r[0], r[1]); this.oculto = false; this.rot = +v; this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); falar(`At ${horaPorExtenso(r[0], r[1]).digital.replace("It's ", '').replace('.', '')}, ${r[2].toLowerCase().replace(/^i /, 'I ')}`); }, el);
    ligarSeg('sSot2', v => { voz.sotaque = v; }, el);
  }
  painel() {
    if (this.oculto) return `<div class="cartao destaque"><h2>What time is it?</h2><p>Leia os ponteiros do relógio.</p></div>`;
    const x = horaPorExtenso(this.h, this.m), rot = C.ROTINA.find(r => r[0] === this.h && r[1] === this.m);
    const hora12 = `${x.h12}:${String(this.m).padStart(2, '0')} ${x.periodo === 'noon' || x.periodo === 'midnight' ? '' : x.periodo}`;
    return `<div class="cartao destaque"><p class="mini">What time is it?</p><h2>${x.britanico}</h2>${btnOuvir(x.britanico)}
      <p style="margin-top:10px">Também se diz: <b>${x.digital}</b> ${btnOuvir(x.digital, '🔊')}</p>
      <table class="tabela"><tr><th>Relógio de 12 h</th><td>${hora12}${x.periodo === 'noon' ? ' (noon, meio-dia)' : x.periodo === 'midnight' ? ' (midnight, meia-noite)' : ''}</td></tr><tr><th>Parte do dia</th><td>${x.parte}</td></tr></table>
      ${rot ? `<p><b>At ${x.digital.replace("It's ", '').replace('.', '')} ${x.parte}</b>, ${rot[2].replace('I ', 'I ').replace(/^I/, 'I')} <span class="mini">(${rot[3]})</span></p>` : ''}</div>
      <div class="cartao"><h3>Como dizer as horas</h3><table class="tabela"><tr><td>3:00</td><td>three o'clock</td></tr><tr><td>3:15</td><td>quarter past three · three fifteen</td></tr><tr><td>3:30</td><td>half past three · three thirty</td></tr><tr><td>3:45</td><td>quarter to four · three forty-five</td></tr><tr><td>3:05</td><td>five past three · three oh five</td></tr></table>
      <p class="mini">"Past" = depois de; "to" = faltando para. Nos minutos que não são múltiplos de 5, acrescenta-se "minutes": seven minutes past three. Em inglês, é comum usar o relógio de 12 horas com a.m. (antes do meio-dia) e p.m. (depois do meio-dia).</p></div>
      <div class="cartao"><h3>Preposições de tempo</h3><p class="mini"><b>at</b> + horário (at seven o'clock) · <b>in</b> the morning / afternoon / evening · <b>at</b> night · <b>on</b> + dia (on Monday).</p></div>`;
  }
  ligarPainel(el) { ligarOuvir(el); }
  relogio() { return this.oculto ? 'What time is it?' : horaPorExtenso(this.h, this.m).britanico; }
}

/* ======================= CITY ======================= */
const NX = 4, NZ = 3, QUAD = 5; // cruzamentos: x 0..3 (avenidas), z 0..2 (ruas); quarteirões de 5 unidades
export class Cidade {
  constructor(app) { this.app = app; this.destino = 2; this.vel = 1; this.gerarMapa(); }
  gerarMapa() {
    // cada lugar ocupa um lado de um quarteirão: {bx, bz, lado}. Lados: 'n','s','l','o' (norte, sul, leste, oeste)
    const lotes = [];
    for (let bx = 0; bx < NX - 1; bx++) for (let bz = 0; bz < NZ - 1; bz++) for (const lado of ['n', 's', 'l', 'o']) lotes.push({ bx, bz, lado });
    // sorteio estável: uma distribuição fixa, para que as frases de referência façam sentido
    const ordem = [0, 5, 10, 15, 3, 8, 13, 18, 22, 1, 6, 11, 20, 23];
    this.lugares = C.LUGARES.map((l, i) => ({ en: l[0], pt: l[1], cor: l[2], ...lotes[ordem[i] % lotes.length] }));
    this.inicio = [0, 0];
  }
  porta(L) {
    // ponto na rua em frente ao lugar e o segmento (dois cruzamentos) em que ele fica
    const x0 = L.bx, z0 = L.bz;
    if (L.lado === 'n') return { seg: [[x0, z0], [x0 + 1, z0]], p: [x0 + 0.5, z0] };
    if (L.lado === 's') return { seg: [[x0, z0 + 1], [x0 + 1, z0 + 1]], p: [x0 + 0.5, z0 + 1] };
    if (L.lado === 'o') return { seg: [[x0, z0], [x0, z0 + 1]], p: [x0, z0 + 0.5] };
    return { seg: [[x0 + 1, z0], [x0 + 1, z0 + 1]], p: [x0 + 1, z0 + 0.5] };
  }
  rota() {
    const L = this.lugares[this.destino], { seg: s, p } = this.porta(L);
    const key = (x, z) => x + ',' + z, prev = new Map([[key(...this.inicio), null]]), fila = [this.inicio];
    while (fila.length) { const [x, z] = fila.shift(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= NX || nz >= NZ || prev.has(key(nx, nz))) continue; prev.set(key(nx, nz), [x, z]); fila.push([nx, nz]); } }
    const caminho = c => { const r = []; let k = c; while (k) { r.unshift(k); k = prev.get(key(...k)); } return r; };
    const ca = caminho(s[0]), cb = caminho(s[1]); let c = ca.length <= cb.length ? ca : cb;
    // se o caminho passar pelo outro extremo do segmento, termina antes
    const outro = c === ca ? s[1] : s[0]; const io = c.findIndex(q => q[0] === outro[0] && q[1] === outro[1]); if (io >= 0) c = c.slice(0, io + 1);
    return [...c, p];
  }
  direcoes() {
    const pts = this.rota(), L = this.lugares[this.destino], frases = [];
    const dir = (a, b) => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
    let atual = null, cont = 0; const passos = [];
    for (let i = 1; i < pts.length; i++) { const d = dir(pts[i - 1], pts[i]); const meio = i === pts.length - 1; if (atual && d[0] === atual[0] && d[1] === atual[1]) cont += meio ? 0.5 : 1; else { if (atual) passos.push([atual, cont]); atual = d; cont = meio ? 0.5 : 1; } }
    if (atual) passos.push([atual, cont]);
    const nomes = ['', 'one', 'two', 'three', 'four'];
    const virar = (a, b) => { const cr = a[0] * b[1] - a[1] * b[0]; return cr > 0 ? 'right' : 'left'; }; // z cresce para o sul
    passos.forEach(([d, n], i) => {
      if (i > 0) frases.push(`Turn ${virar(passos[i - 1][0], d)}.`);
      const blocos = Math.floor(n), meio = n % 1 > 0;
      if (blocos === 0) frases.push('Go straight for half a block.');
      else frases.push(`Go straight for ${nomes[blocos]} block${blocos > 1 ? 's' : ''}${meio ? ' and a half' : ''}.`);
    });
    // lado em que o lugar fica, em relação à direção final
    const d = passos[passos.length - 1][0], p = pts[pts.length - 1], centroQ = [L.bx + 0.5, L.bz + 0.5];
    const v = [centroQ[0] - p[0], centroQ[1] - p[1]], cr = d[0] * v[1] - d[1] * v[0];
    const ruaNome = L.lado === 'n' || L.lado === 's' ? C.RUAS.h[L.lado === 'n' ? L.bz : L.bz + 1] : C.RUAS.v[L.lado === 'o' ? L.bx : L.bx + 1];
    frases.push(`The ${L.en} is on your ${cr > 0 ? 'right' : 'left'}, on ${ruaNome}.`);
    // referência: o que fica em frente (do outro lado da rua)
    const opostoLado = { n: 's', s: 'n', l: 'o', o: 'l' }[L.lado], ob = { n: [L.bx, L.bz - 1], s: [L.bx, L.bz + 1], l: [L.bx + 1, L.bz], o: [L.bx - 1, L.bz] }[L.lado];
    const op = this.lugares.find(q => q.bx === ob[0] && q.bz === ob[1] && q.lado === opostoLado);
    if (op) frases.push(`It's opposite the ${op.en}.`);
    return { frases, pts };
  }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const W = (NX - 1) * QUAD, D = (NZ - 1) * QUAD, X = x => (x - (NX - 1) / 2) * QUAD, Z = z => (z - (NZ - 1) / 2) * QUAD;
    this.X = X; this.Z = Z;
    const asfalto = new THREE.Mesh(new THREE.BoxGeometry(W + 4, 0.1, D + 4), M(0x30343b, { roughness: 0.95 })); asfalto.position.y = -0.05; g.add(asfalto);
    for (let bx = 0; bx < NX - 1; bx++) for (let bz = 0; bz < NZ - 1; bz++) { const q = new THREE.Mesh(new THREE.BoxGeometry(QUAD - 1.2, 0.18, QUAD - 1.2), M(0xb9bec6, { roughness: 0.9 })); q.position.set(X(bx + 0.5), 0.05, Z(bz + 0.5)); g.add(q); }
    // nomes das ruas
    C.RUAS.h.forEach((n, z) => cena.rotulo(n, 'evento rua', new THREE.Vector3(X(-0.32), 0.1, Z(z))));
    C.RUAS.v.forEach((n, x) => cena.rotulo(n, 'evento rua', new THREE.Vector3(X(x), 0.1, Z(-0.3))));
    // prédios
    this.lugares.forEach((L, i) => {
      const off = { n: [0, -1], s: [0, 1], l: [1, 0], o: [-1, 0] }[L.lado], cx = X(L.bx + 0.5) + off[0] * 1.3, cz = Z(L.bz + 0.5) + off[1] * 1.3;
      const parque = L.en === 'park';
      const h = parque ? 0.2 : 0.9 + (i * 37 % 5) * 0.35, w = L.lado === 'n' || L.lado === 's' ? 1.6 : 1.0, d = L.lado === 'n' || L.lado === 's' ? 1.0 : 1.6;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(new THREE.Color(L.cor).getHex(), { roughness: 0.6 })); m.position.set(cx, 0.14 + h / 2, cz); g.add(m); cena.clicavel(m, { i });
      if (parque) for (const [a, b] of [[-0.6, 0], [0.5, 0.2], [0, -0.3]]) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 10), M(0x1f6a33)); t.position.set(cx + a * (w > d ? 1 : 0.4), 0.7, cz + b * (w > d ? 0.4 : 1)); g.add(t); }
      cena.rotulo(L.en, 'evento lugar', new THREE.Vector3(cx, 0.3 + h + 0.25, cz), () => true);
    });
    // pessoa
    const p = new THREE.Group(); const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.4, 6, 12), M(0xff5a5a)); corpo.position.y = 0.45; p.add(corpo);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), M(0xe9b48f)); cab.position.y = 0.95; p.add(cab);
    const seta = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 12), M(0xffd23f)); seta.rotation.x = Math.PI / 2; seta.position.set(0, 0.5, 0.25); p.add(seta);
    g.add(p); this.pessoa = p;
    const { pts } = this.direcoes();
    const caminho = pts.map(([x, z]) => new THREE.Vector3(X(x), 0.08, Z(z)));
    this.linha = new THREE.Line(new THREE.BufferGeometry().setFromPoints(caminho), new THREE.LineDashedMaterial({ color: 0xffd23f, dashSize: 0.4, gapSize: 0.25 })); this.linha.computeLineDistances(); g.add(this.linha);
    const marco = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 24), M(0x3fd68f)); marco.position.set(X(this.inicio[0]), 0.05, Z(this.inicio[1])); g.add(marco); cena.rotulo('You are here', 'evento', new THREE.Vector3(X(this.inicio[0]), 0.2, Z(this.inicio[1]) - 0.6));
    this.caminho = caminho; this.t = 0; this.andando = false; this.colocar(0);
    cena.aoTocar = h => { if (h && h.dados.i != null) { this.destino = h.dados.i; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); } };
    cena._anima = dt => { if (this.andando) { this.t += dt * 2.2 * this.vel; if (this.t >= this.compr()) { this.t = this.compr(); this.andando = false; } this.colocar(this.t); } };
    cena.enquadrar(W * 0.62, [0, 1.6, 1], [0, 0, 0.5]);
  }
  compr() { let s = 0; for (let i = 1; i < this.caminho.length; i++) s += this.caminho[i].distanceTo(this.caminho[i - 1]); return s; }
  colocar(t) {
    let s = 0; for (let i = 1; i < this.caminho.length; i++) { const a = this.caminho[i - 1], b = this.caminho[i], l = a.distanceTo(b); if (t <= s + l || i === this.caminho.length - 1) { const u = l ? Math.min(1, (t - s) / l) : 1; this.pessoa.position.lerpVectors(a, b, u); this.pessoa.position.y = 0.1; this.pessoa.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); return; } s += l; }
  }
  lateral() {
    return `<section><h3>Where do you want to go?</h3>${lista('lLug', this.lugares.map((L, i) => [i, L.en, L.pt]), this.destino)}</section>
      <section><div class="acoes-prog"><button class="btn pri" id="cAndar">▶ Walk</button><button class="btn" id="cOuv">🔊 Directions</button></div>${seg('sSot3', [['en-US', 'American'], ['en-GB', 'British']], voz.sotaque)}</section>`;
  }
  ligar(el) {
    ligarLista('lLug', v => { this.destino = +v; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    el.querySelector('#cAndar').onclick = () => { this.t = 0; this.andando = true; };
    el.querySelector('#cOuv').onclick = () => falar(this.direcoes().frases.join(' '));
    ligarSeg('sSot3', v => { voz.sotaque = v; }, el);
  }
  painel() {
    const L = this.lugares[this.destino], { frases } = this.direcoes(), q = `Excuse me, how can I get to the ${L.en}?`;
    return `<div class="cartao destaque"><p class="mini">Asking for directions</p><h2>${q}</h2>${btnOuvir(q)}
      <ol class="direcoes">${frases.map(f => `<li>${f}</li>`).join('')}</ol>${btnOuvir(frases.join(' '), '🔊 Ouvir as direções')}<p class="mini" style="margin-top:6px">${L.en} = ${L.pt}</p></div>
      <div class="cartao"><h3>Imperativo nas direções</h3><table class="tabela"><tr><td>Go straight (ahead).</td><td>Siga em frente.</td></tr><tr><td>Turn left / Turn right.</td><td>Vire à esquerda / à direita.</td></tr><tr><td>Go straight for two blocks.</td><td>Siga por dois quarteirões.</td></tr><tr><td>Cross the street.</td><td>Atravesse a rua.</td></tr><tr><td>It's on your left / right.</td><td>Fica à sua esquerda / direita.</td></tr></table></div>
      <div class="cartao"><h3>Prepositions of place</h3><table class="tabela"><tr><td>next to</td><td>ao lado de</td></tr><tr><td>between</td><td>entre</td></tr><tr><td>opposite / across from</td><td>em frente a (do outro lado)</td></tr><tr><td>on the corner of</td><td>na esquina de</td></tr><tr><td>behind / in front of</td><td>atrás de / na frente de</td></tr></table></div>`;
  }
  ligarPainel(el) { ligarOuvir(el); }
  relogio() { return `How can I get to the ${this.lugares[this.destino].en}?`; }
}

/* ======================= SENTENCES ======================= */
const BE = { 1: ['am', 'was'], 2: ['are', 'were'], 3: ['is', 'was'], 4: ['are', 'were'] };
const NEG = { am: "'m not", is: "isn't", are: "aren't", was: "wasn't", were: "weren't" };
export function montarFrase(suj, p, verbo, tempo, forma) {
  const [base, s3, ing, past] = verbo, comp = verbo[6], quando = C.TEMPOS[tempo][2];
  const sj = suj, sjl = suj === 'I' ? 'I' : suj.toLowerCase(), t = [];
  const add = (txt, tipo) => t.push([txt, tipo]);
  const fim = () => { add(comp, 'comp'); if (quando) add(quando, 'tempo'); };
  if (tempo === 'ps') {
    if (forma === 'aff') { add(sj, 'suj'); add(p === 3 ? s3 : base, 'verbo'); }
    if (forma === 'neg') { add(sj, 'suj'); add(p === 3 ? "doesn't" : "don't", 'aux'); add(base, 'verbo'); }
    if (forma === 'int') { add(p === 3 ? 'Does' : 'Do', 'aux'); add(sjl, 'suj'); add(base, 'verbo'); }
  } else if (tempo === 'past') {
    if (forma === 'aff') { add(sj, 'suj'); add(past, 'verbo'); }
    if (forma === 'neg') { add(sj, 'suj'); add("didn't", 'aux'); add(base, 'verbo'); }
    if (forma === 'int') { add('Did', 'aux'); add(sjl, 'suj'); add(base, 'verbo'); }
  } else if (tempo === 'pc' || tempo === 'pastc' || tempo === 'goingto') {
    const be = BE[p][tempo === 'pastc' ? 1 : 0];
    const v = tempo === 'goingto' ? ['going to', base] : [ing];
    if (forma === 'aff') { add(sj, 'suj'); add(be, 'aux'); }
    if (forma === 'neg') { if (be === 'am') { add('I', 'suj'); add("'m not", 'aux'); } else { add(sj, 'suj'); add(NEG[be], 'aux'); } }
    if (forma === 'int') { add(be[0].toUpperCase() + be.slice(1), 'aux'); add(sjl, 'suj'); }
    if (tempo === 'goingto') { add('going to', 'aux2'); add(base, 'verbo'); } else add(ing, 'verbo');
  } else if (tempo === 'will' || tempo === 'can') {
    const aux = tempo, neg = tempo === 'will' ? "won't" : "can't";
    if (forma === 'aff') { add(sj, 'suj'); add(aux, 'aux'); }
    if (forma === 'neg') { add(sj, 'suj'); add(neg, 'aux'); }
    if (forma === 'int') { add(cap1(aux), 'aux'); add(sjl, 'suj'); }
    add(base, 'verbo');
  }
  fim();
  let texto = t.map(x => x[0]).join(' ').replace(" 'm", "'m");
  texto = texto[0].toUpperCase() + texto.slice(1) + (forma === 'int' ? '?' : '.');
  return { partes: t, texto };
}
const COR_TIPO = { suj: '#4fb3ff', aux: '#e05ad8', aux2: '#e05ad8', verbo: '#ff8a3d', comp: '#3fd68f', tempo: '#f2c14e' };
const NOME_TIPO = { suj: 'sujeito', aux: 'auxiliar', aux2: 'auxiliar', verbo: 'verbo', comp: 'complemento', tempo: 'expressão de tempo' };
export class Frases {
  constructor(app) { this.app = app; this.suj = 2; this.verbo = 0; this.tempo = 'ps'; this.forma = 'aff'; }
  frase() { const [s, p] = C.SUJEITOS[this.suj]; return montarFrase(s, p, C.VERBOS[this.verbo], this.tempo, this.forma); }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    const f = this.frase(); this.blocos = [];
    let x = 0; const larg = f.partes.map(([txt]) => Math.max(1.1, txt.length * 0.26 + 0.5));
    const total = larg.reduce((a, b) => a + b, 0) + (larg.length - 1) * 0.15; x = -total / 2;
    f.partes.forEach(([txt, tipo], i) => {
      const w = larg[i], cor = COR_TIPO[tipo];
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, 0.4), M(new THREE.Color(cor).getHex(), { roughness: 0.4 }));
      const p = placaTexto(txt, { cor: '#10151c', px: 72, larg: 0.48 }); p.position.z = 0.21; b.add(p);
      b.position.set(x + w / 2, 3, 0); b.userData.alvo = new THREE.Vector3(x + w / 2, 0, 0); b.userData.atraso = i * 0.08; g.add(b); this.blocos.push(b);
      cena.rotulo(NOME_TIPO[tipo], 'evento tipo', new THREE.Vector3(x + w / 2, -0.75, 0));
      x += w + 0.15;
    });
    this.tAnim = 0;
    cena._anima = dt => { this.tAnim += dt; this.blocos.forEach(b => { const k = Math.min(1, Math.max(0, (this.tAnim - b.userData.atraso) / 0.5)); const s = 1 - Math.pow(1 - k, 3); b.position.lerpVectors(new THREE.Vector3(b.userData.alvo.x, 3, 0), b.userData.alvo, s); b.rotation.x = (1 - s) * -1.2; }); };
    cena.enquadrar(Math.max(3.5, total * 0.6), [0, 0.15, 1], [0, -0.1, 0]);
  }
  lateral() {
    return `<section><h3>Tense · Tempo verbal</h3>${lista('lTem', Object.entries(C.TEMPOS).map(([k, t]) => [k, t[0], t[1]]), this.tempo)}</section>
      <section><h3>Form</h3>${seg('sFor', [['aff', 'Affirmative'], ['neg', 'Negative'], ['int', 'Question']], this.forma)}</section>
      <section><h3>Subject</h3><div class="chips">${C.SUJEITOS.map((s, i) => `<button class="chip ${i === this.suj ? 'ativo' : ''}" data-s="${i}">${s[0]}</button>`).join('')}</div></section>
      <section><h3>Verb</h3><select id="sVerbo" class="campo-num" style="width:100%">${C.VERBOS.map((v, i) => `<option value="${i}" ${i === this.verbo ? 'selected' : ''}>${v[0]} ${v[6]} — ${v[7]}</option>`).join('')}</select></section>`;
  }
  ligar(el) {
    const at = () => { this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarLista('lTem', v => { this.tempo = v; at(); }, el); ligarSeg('sFor', v => { this.forma = v; at(); }, el);
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { this.suj = +b.dataset.s; el.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('ativo', x === b)); at(); });
    el.querySelector('#sVerbo').onchange = e => { this.verbo = +e.target.value; at(); };
  }
  painel() {
    const f = this.frase(), v = C.VERBOS[this.verbo], T = C.TEMPOS[this.tempo];
    const regra = {
      ps: 'Sujeito + verbo (com -s/-es na 3ª pessoa: he, she, it). Negativa e pergunta usam do/does, e o verbo volta à forma base.',
      pc: 'Sujeito + am/is/are + verbo com -ing.', past: 'Sujeito + verbo no passado. Negativa e pergunta usam did, e o verbo volta à forma base.',
      pastc: 'Sujeito + was/were + verbo com -ing.', will: 'Sujeito + will + verbo na forma base. Negativa: won\'t.',
      goingto: 'Sujeito + am/is/are + going to + verbo na forma base.', can: 'Sujeito + can + verbo na forma base. Negativa: can\'t. Can não muda com o sujeito.',
    }[this.tempo];
    return `<div class="cartao destaque"><p class="mini">${T[0]} · ${T[1]} · ${T[3]}</p><h2>${esc(f.texto)}</h2>${btnOuvir(f.texto)}
      <p class="mini" style="margin-top:8px">${regra}</p><div class="legenda-tipos">${[...new Set(f.partes.map(p => p[1].replace('aux2', 'aux')))].map(t => `<span><i style="background:${COR_TIPO[t]}"></i>${NOME_TIPO[t]}</span>`).join('')}</div></div>
      <div class="cartao"><h3>Verb forms · ${v[0]}</h3><table class="tabela"><tr><th>Base</th><td>${v[0]}</td></tr><tr><th>3ª pessoa</th><td>${v[1]}</td></tr><tr><th>-ing</th><td>${v[2]}</td></tr><tr><th>Passado</th><td>${v[3]} <small>(${v[4] === 'regular' ? 'regular' : 'irregular'})</small></td></tr>
      ${v[4] === 'regular' ? `<tr><th>Pronúncia do -ed</th><td>${v[5]} ${btnOuvir(v[3], '🔊')}</td></tr>` : ''}</table>
      ${v[4] === 'regular' ? '<p class="mini">O -ed soa /ɪd/ depois de t ou d; /t/ depois de sons surdos (p, k, f, s, sh, ch); /d/ nos demais casos.</p>' : '<p class="mini">Verbos irregulares não seguem a regra do -ed: é preciso aprender a forma do passado.</p>'}</div>`;
  }
  ligarPainel(el) { ligarOuvir(el); }
  relogio() { return this.frase().texto; }
}
