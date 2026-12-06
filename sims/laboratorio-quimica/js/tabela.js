/* =========================================================================
   Módulo: Tabela periódica 3D
   ========================================================================= */
import { THREE } from './cena.js';
import * as C from './conteudo.js';

const E = () => window.ELEMENTOS;
export const num = m => +String(m).replace(/[\[\]]/g, '').replace(',', '.');

/* posição na grade (coluna 1–18, linha 1–7; f em linhas 8,5 e 9,5) */
export function posicao(e) {
  if (e.g) return [e.g, e.p];
  if (e.z >= 57 && e.z <= 70) return [e.z - 57 + 3, 8.6];
  if (e.z >= 89 && e.z <= 102) return [e.z - 89 + 3, 9.6];
  return [3, e.p];
}
export function bloco(e) {
  if ((e.z >= 57 && e.z <= 70) || (e.z >= 89 && e.z <= 102)) return 'f';
  if (e.g === 1 || e.g === 2 || e.z === 2) return 's';
  if (e.g >= 13) return 'p';
  return 'd';
}
/* estado físico a 1 atm numa temperatura (K) */
export function estadoEm(e, T) {
  const x = C.EXCECOES[e.s];
  if (x && x.sublima) return T < x.sublima ? 's' : 'g';
  if (x && x.semSolido) return T < e.ebu ? 'l' : 'g';
  if (e.fus == null && e.ebu == null) return 'x';
  if (e.fus != null && T < e.fus) return 's';
  if (e.ebu == null) return e.fus != null ? 'l' : 'x';
  return T < e.ebu ? 'l' : 'g';
}
/* elétrons por camada a partir da configuração eletrônica */
const NUCLEOS = { He: '1s2', Ne: '1s2 2s2 2p6', Ar: '1s2 2s2 2p6 3s2 3p6' };
NUCLEOS.Kr = NUCLEOS.Ar + ' 4s2 3d10 4p6'; NUCLEOS.Xe = NUCLEOS.Kr + ' 5s2 4d10 5p6'; NUCLEOS.Rn = NUCLEOS.Xe + ' 6s2 4f14 5d10 6p6';
export function camadas(cfg) {
  let c = cfg.replace(/\(.*?\)/g, '').trim();
  c = c.replace(/\[(\w+)\]/, (_, g) => NUCLEOS[g] + ' ');
  const n = [0, 0, 0, 0, 0, 0, 0];
  for (const m of c.matchAll(/(\d)([spdf])(\d+)/g)) n[+m[1] - 1] += +m[3];
  while (n.length && !n[n.length - 1]) n.pop();
  return n;
}
export function cfgHTML(cfg) { return cfg.replace(/([spdf])(\d+)/g, '$1<sup>$2</sup>').replace('(predicted)', '(prevista)').replace('(calculated)', '(calculada)'); }

const PASSO = 1.12;
export class Tabela {
  constructor(cena, app) { this.cena = cena; this.app = app; this.prop = 'nenhuma'; this.cor = 'cat'; this.T = 298.15; this.sel = null; }

  montar() {
    const cena = this.cena; cena.limpar();
    this.atlas = this._atlas();
    this.tiles = [];
    const grp = new THREE.Group(); cena.raiz.add(grp); this.grp = grp;
    for (const e of E()) {
      const [col, lin] = posicao(e);
      const geo = new THREE.BoxGeometry(1, 1, 1);
      // UV do topo (+z, grupo 4) apontando para a célula do atlas
      const i = e.z - 1, cx = i % 12, cy = Math.floor(i / 12), uv = geo.attributes.uv;
      const g4 = geo.groups[4];
      const feitos = new Set();
      for (let k = g4.start; k < g4.start + g4.count; k++) {
        const vi = geo.index.array[k]; if (feitos.has(vi)) continue; feitos.add(vi);
        const u = uv.getX(vi), v = uv.getY(vi);
        uv.setXY(vi, (cx + u) / 12, 1 - (cy + 1 - v) / 10);
      }
      const lado = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.55, metalness: 0.05, transparent: true });
      const topo = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this.atlas, roughness: 0.6, transparent: true });
      const m = new THREE.Mesh(geo, [lado, lado, lado, lado, topo, lado]);
      m.position.set((col - 9.5) * PASSO, -(lin - 4.6) * PASSO, 0);
      m.userData.e = e; m.userData.h = 0.2; m.userData.alvoH = 0.2;
      cena.clicavel(m, { e });
      grp.add(m); this.tiles.push(m);
    }
    // rótulos de grupos e períodos
    for (let g = 1; g <= 18; g++) { const y = g === 1 ? 1 : g === 2 || g >= 13 ? 2 : g === 18 ? 1 : 4; cena.rotulo(String(g), 'eixo', new THREE.Vector3((g - 9.5) * PASSO, -(y - 4.6) * PASSO + 0.85, 0)); }
    for (let p = 1; p <= 7; p++) cena.rotulo(String(p), 'eixo', new THREE.Vector3(-10.25 * PASSO, -(p - 4.6) * PASSO, 0));
    cena.rotulo('Lantanídeos', 'eixo esq', new THREE.Vector3(1.6 * PASSO - 9.5 * PASSO, -(8.6 - 4.6) * PASSO, 0));
    cena.rotulo('Actinídeos', 'eixo esq', new THREE.Vector3(1.6 * PASSO - 9.5 * PASSO, -(9.6 - 4.6) * PASSO, 0));
    cena.enquadrarCaixa(22.2, 12.4, [0, -0.28, 1], [-0.3, -0.75, 0]);
    cena.controls.minPolarAngle = 0.35; cena.controls.maxPolarAngle = Math.PI - 0.35;
    cena.aoTocar = h => { if (h && h.dados.e) this.app.escolherElemento(h.dados.e); };
    cena.aoPassar = h => { this.hover = h ? h.dados.e : null; };
    cena._anima = dt => this._animar(dt);
    this.atualizar();
  }

  _atlas() {
    const W = 12 * 170, H = 10 * 170, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    const tinta = '#0b1716';
    for (const e of E()) {
      const i = e.z - 1, x = (i % 12) * 170, y = Math.floor(i / 12) * 170;
      g.fillStyle = tinta; g.textBaseline = 'alphabetic';
      g.font = '700 30px system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(e.z, x + 14, y + 38);
      g.font = '800 72px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(e.s, x + 85, y + 112);
      let fs = 22; g.font = `600 ${fs}px system-ui, sans-serif`;
      while (g.measureText(e.n).width > 150 && fs > 13) { fs--; g.font = `600 ${fs}px system-ui, sans-serif`; }
      g.fillText(e.n, x + 85, y + 140);
      g.font = '500 19px system-ui, sans-serif'; g.fillText(e.m, x + 85, y + 162);
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, 168, 168);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.cache = true;
    return t;
  }

  valorProp(e) {
    const p = this.prop;
    if (p === 'massa') return e.m.startsWith('[') ? null : num(e.m);
    return e[p] == null || e[p] === '' ? null : +e[p];
  }
  corDe(e) {
    if (this.cor === 'cat') return C.CATEGORIAS[e.cat] ? C.CATEGORIAS[e.cat][1] : '#888';
    if (this.cor === 'estado') return C.ESTADOS[estadoEm(e, this.T)][1];
    return { s: '#ff9f7a', p: '#ffd36e', d: '#7fd0ff', f: '#c3a6ff' }[bloco(e)];
  }
  atualizar() {
    const vals = E().map(e => this.valorProp(e)).filter(v => v != null);
    const max = Math.max(...vals, 1e-9), usaLog = this.prop === 'dens';
    for (const m of this.tiles) {
      const e = m.userData.e;
      let h = 0.2;
      if (this.prop !== 'nenhuma') { const v = this.valorProp(e); h = v == null ? 0.08 : 0.2 + 4.2 * (usaLog ? Math.log10(1 + v * 10) / Math.log10(1 + max * 10) : v / max); }
      m.userData.alvoH = h;
      const cor = new THREE.Color(this.corDe(e));
      const [lado, , , , topo] = m.material;
      topo.color.copy(cor); lado.color.copy(cor).multiplyScalar(0.62);
      const gas = this.cor === 'estado' && estadoEm(e, this.T) === 'g';
      const semDado = this.prop !== 'nenhuma' && this.valorProp(e) == null;
      topo.opacity = lado.opacity = gas ? 0.55 : semDado ? 0.45 : 1;
    }
  }
  _animar(dt) {
    for (const m of this.tiles) {
      const sel = this.sel && m.userData.e === this.sel, hov = this.hover && m.userData.e === this.hover;
      const alvo = m.userData.alvoH + (sel ? 0.6 : hov ? 0.25 : 0);
      m.userData.h += (alvo - m.userData.h) * Math.min(1, dt * 8);
      m.scale.z = m.userData.h; m.position.z = m.userData.h / 2;
      const em = sel ? 0.22 : hov ? 0.1 : 0;
      m.material[4].emissive.setScalar(em); m.material[0].emissive.setScalar(em * 0.5);
    }
  }
  selecionar(e) { this.sel = e; }
  /* posição 3D do topo de um elemento (para rótulos do desafio) */
  pos(e) { const m = this.tiles.find(t => t.userData.e === e); return m.position.clone().setZ(m.userData.h + 0.1); }
}
