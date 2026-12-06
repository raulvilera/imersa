/* =========================================================================
   Cidade Financeira 3D — Moedas e troco, Orçamento, Juros, Inflação e Metas
   Todos os valores monetários internos das moedas/cédulas estão em centavos.
   ========================================================================= */
import { THREE } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, lista, ligarLista } from '../../_base/js/shell.js';
import * as C from './conteudo.js';

export const brl = (v, d = 2) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: d, maximumFractionDigits: d });
export const centavos = c => brl(c / 100);
const nf = (x, d = 2) => { const v = Math.abs(x) < 1e-9 ? 0 : x; return Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d }); };
const pct = (x, d = 1) => nf(x * 100, d) + '%';
const MM = 0.1; // 1 unidade da cena = 10 mm

/* ---------- peças didáticas (geometria compartilhada por valor) ---------- */
function rotuloPeca(v) { return v >= 100 ? `R$ ${v / 100}` : `${v}¢`; }
function texMoeda(m) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const anel = m.anel || m.cor;
  g.fillStyle = anel; g.fillRect(0, 0, 256, 256);
  if (m.anel) { g.fillStyle = m.cor; g.beginPath(); g.arc(128, 128, 86, 0, 2 * Math.PI); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 118, 0, 2 * Math.PI); g.stroke();
  g.fillStyle = 'rgba(20,20,20,.82)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (m.v >= 100) { g.font = '800 92px system-ui'; g.fillText('1', 128, 112); g.font = '700 34px system-ui'; g.fillText('REAL', 128, 176); }
  else { g.font = '800 96px system-ui'; g.fillText(String(m.v), 128, 112); g.font = '700 28px system-ui'; g.fillText(m.v === 1 ? 'CENTAVO' : 'CENTAVOS', 128, 176); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function texCedula(n) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * n.h / n.w); const g = c.getContext('2d'), W = c.width, H = c.height;
  g.fillStyle = n.cor; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; g.strokeRect(12, 12, W - 24, H - 24);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(W * 0.27, H * 0.5, H * 0.3, 0, 2 * Math.PI); g.fill();
  const claro = n.v === 2000 || n.v === 5000;
  g.fillStyle = claro ? 'rgba(40,30,10,.9)' : 'rgba(255,255,255,.95)'; g.textAlign = 'right'; g.textBaseline = 'middle';
  g.font = '800 92px system-ui'; g.fillText(String(n.v / 100), W - 34, H * 0.42);
  g.font = '700 30px system-ui'; g.fillText('REAIS', W - 36, H * 0.72);
  g.textAlign = 'left'; g.font = '600 17px system-ui'; g.fillText('MODELO DIDÁTICO', 30, H - 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const cachePecas = new Map();
function peca(v) {
  if (!cachePecas.has(v)) {
    const m = C.MOEDAS.find(x => x.v === v);
    if (m) {
      const tex = texMoeda(m), lado = new THREE.MeshStandardMaterial({ color: m.anel || m.cor, metalness: 0.75, roughness: 0.35 });
      const face = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.55, roughness: 0.4 });
      [lado, face].forEach(x => { x.userData.cache = true; }); tex.userData.cache = true;
      const geo = new THREE.CylinderGeometry(m.d / 2 * MM, m.d / 2 * MM, Math.max(m.e * MM, 0.16), 48); geo.userData.cache = true;
      cachePecas.set(v, { tipo: 'moeda', geo, mats: [lado, face, face], alt: Math.max(m.e * MM, 0.16), info: m });
    } else {
      const n = C.CEDULAS.find(x => x.v === v), tex = texCedula(n);
      const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), borda = new THREE.MeshStandardMaterial({ color: n.cor, roughness: 0.9 });
      [face, borda].forEach(x => { x.userData.cache = true; }); tex.userData.cache = true;
      const geo = new THREE.BoxGeometry(n.w * MM, 0.04, n.h * MM); geo.userData.cache = true;
      cachePecas.set(v, { tipo: 'cedula', geo, mats: [borda, borda, face, face, borda, borda], alt: 0.04, info: n });
    }
  }
  const p = cachePecas.get(v), mesh = new THREE.Mesh(p.geo, p.mats);
  mesh.userData.peca = p; return mesh;
}
// evita que a limpeza da cena descarte geometrias em cache
function semDescartar(o) { o.traverse(x => { if (x.geometry && x.geometry.userData.cache) { const g = x.geometry; g.dispose = () => {}; } }); }

/* troco/composição pelo algoritmo guloso — ótimo para o sistema do real (verificado de 0 a R$ 400,00) */
export const VALORES = [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 25, 10, 5, 1];
export function compor(c, semUmCentavo = true) {
  const r = []; let resto = Math.round(c);
  for (const v of VALORES) { if (semUmCentavo && v === 1) continue; const q = Math.floor(resto / v); if (q) { r.push([v, q]); resto -= q * v; } }
  return { pecas: r, resto };
}

/* dispõe grupos de peças [valor, quantidade] numa mesa: cédulas em leque, moedas empilhadas */
function dispor(g, grupos, x0, z0, larg = 30) {
  let x = x0, z = z0, linhaH = 0; const ced = grupos.filter(([v]) => v >= 200), moe = grupos.filter(([v]) => v < 200);
  for (const [v, q] of ced) {
    const p = peca(v).userData.peca, w = p.info.w * MM, h = p.info.h * MM;
    if (x + w > x0 + larg) { x = x0; z += linhaH + 1.2; linhaH = 0; }
    for (let k = 0; k < q; k++) { const m = peca(v); m.position.set(x + w / 2 + k * 0.6, 0.02 + k * 0.045, z + h / 2 + k * 0.35); m.rotation.y = -k * 0.03; g.add(m); }
    x += w + 0.6 * (q - 1) + 1; linhaH = Math.max(linhaH, h + 0.35 * (q - 1));
  }
  if (ced.length) { x = x0; z += linhaH + 1.2; linhaH = 0; }
  for (const [v, q] of moe) {
    const p = peca(v).userData.peca, d = p.info.d * MM;
    if (x + d > x0 + larg) { x = x0; z += linhaH + 1; linhaH = 0; }
    for (let k = 0; k < q; k++) { const m = peca(v); m.position.set(x + d / 2, p.alt / 2 + k * p.alt, z + d / 2); m.rotation.y = k * 0.7; g.add(m); }
    x += d + 0.8; linhaH = Math.max(linhaH, d);
  }
  return z + linhaH;
}
function mesa(g, w = 40, d = 30, cor = 0x2f5a48) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.95 }));
  m.position.y = -0.3; g.add(m); return m;
}

/* ======================= MOEDAS E TROCO ======================= */
export class Moedas {
  constructor(app) { this.app = app; this.modo = 'conhecer'; this.sel = 2000; this.preco = 1385; this.pago = 2000; this.valor = 875; this.oculto = false; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    if (this.modo === 'conhecer') this._conhecer(g); else if (this.modo === 'troco') this._troco(g); else this._compor(g);
    semDescartar(g);
  }
  _conhecer(g) {
    const cena = this.app.cena; mesa(g, 60, 34);
    // cédulas em duas fileiras, em tamanho proporcional real
    const fileiras = [C.CEDULAS.slice(0, 4), C.CEDULAS.slice(4)];
    fileiras.forEach((fl, r) => {
      let x = -27; for (const n of fl) {
        const m = peca(n.v); m.position.set(x + n.w * MM / 2, 0.03, -14 + r * 8.6 + n.h * MM / 2); g.add(m); cena.clicavel(m, { v: n.v });
        if (n.v === this.sel) this._marca(g, m.position, n.w * MM, n.h * MM);
        x += n.w * MM + 1.2;
      }
    });
    let x = -27; for (const mo of C.MOEDAS) {
      const m = peca(mo.v), d = mo.d * MM; m.position.set(x + d / 2, m.userData.peca.alt / 2, 6.5); g.add(m); cena.clicavel(m, { v: mo.v });
      if (mo.v === this.sel) this._marca(g, m.position, d, d, true);
      x += d + 1.6;
    }
    cena.rotulo('Cédulas', 'evento', new THREE.Vector3(-27, 0.2, -15.2)); cena.rotulo('Moedas', 'evento', new THREE.Vector3(-27, 0.2, 5.6));
    cena.rotulo('Todas as peças na mesma escala, proporcionais às reais', 'evento', new THREE.Vector3(0, 0.2, 13.5));
    cena.aoTocar = h => { if (h && h.dados.v) { this.sel = h.dados.v; this.montar(); this.app.atualizarPainel(); } };
    cena.enquadrar(27, [0, 1.25, 1], [0, 0, -1]);
  }
  _marca(g, pos, w, h, circ) {
    const geo = circ ? new THREE.RingGeometry(w / 2 + 0.15, w / 2 + 0.35, 48) : new THREE.PlaneGeometry(w + 0.6, h + 0.6);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: circ ? 0.95 : 0.5 }));
    m.rotation.x = -Math.PI / 2; m.position.set(pos.x, 0.005, pos.z); g.add(m);
  }
  _troco(g) {
    const cena = this.app.cena; mesa(g, 44, 34);
    // etiqueta de preço e pagamento
    cena.rotulo(`Preço: <b>${centavos(this.preco)}</b>`, 'evento', new THREE.Vector3(-12, 3.4, -8));
    const caixa = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), new THREE.MeshStandardMaterial({ color: 0xd98c4a, roughness: 0.8 })); caixa.position.set(-12, 1.5, -8); g.add(caixa);
    cena.rotulo(`Pagamento: <b>${centavos(this.pago)}</b>`, 'evento', new THREE.Vector3(7, 0.3, -14));
    dispor(g, compor(this.pago).pecas, 0, -13.5, 20);
    const t = this.pago - this.preco;
    cena.rotulo(this.oculto ? 'Troco: <b>?</b>' : `Troco: <b>${centavos(t)}</b>`, 'evento', new THREE.Vector3(-17, 0.3, 0.6));
    if (!this.oculto && t > 0) dispor(g, compor(t).pecas, -19, 1, 38);
    cena.enquadrar(21, [0, 1.3, 1], [0, 0, -2]);
  }
  _compor(g) {
    const cena = this.app.cena; mesa(g, 44, 30);
    cena.rotulo(`<b>${centavos(this.valor)}</b> com o menor número de peças`, 'evento', new THREE.Vector3(-19, 0.3, -10.5));
    const pecas = new THREE.Group(); g.add(pecas); dispor(pecas, compor(this.valor).pecas, -19, -9, 38);
    const bx = new THREE.Box3().setFromObject(pecas), c = bx.getCenter(new THREE.Vector3()), sz = bx.getSize(new THREE.Vector3());
    cena.enquadrar(Math.max(9, Math.max(sz.x, sz.z * 1.4) * 0.62), [0, 1.3, 1], [c.x, 0, c.z]);
  }
  lateral() {
    let h = `<section><h3>Atividade</h3>${seg('sMo', [['conhecer', 'Conhecer'], ['troco', 'Troco'], ['compor', 'Compor valor']], this.modo)}</section>`;
    if (this.modo === 'conhecer') h += `<section><p class="mini">Toque numa moeda ou cédula para ver suas medidas oficiais. As peças são <b>modelos didáticos</b>: só o tamanho e a cor seguem o dinheiro real.</p></section>`;
    if (this.modo === 'troco') h += `<section><h3>Compra</h3>${faixa('fPreco', 'Preço', 5, 20000, 5, this.preco, v => centavos(v))}
      <p class="mini" style="margin:8px 0 4px">Pagar com</p>${seg('sPago', [[500, 'R$ 5'], [1000, 'R$ 10'], [2000, 'R$ 20'], [5000, 'R$ 50'], [10000, 'R$ 100'], [20000, 'R$ 200']], this.pago)}
      ${this.pago < this.preco ? '<p class="mini" style="color:var(--acento)">O dinheiro não é suficiente: escolha uma nota maior.</p>' : ''}</section>`;
    if (this.modo === 'compor') h += `<section><h3>Valor</h3>${faixa('fValor', 'Quantia', 5, 40000, 5, this.valor, v => centavos(v))}</section>`;
    return h;
  }
  ligar(el) {
    const re = () => { this.oculto = false; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarSeg('sMo', v => { this.modo = v; re(); }, el);
    ligarSeg('sPago', v => { this.pago = +v; re(); }, el);
    ligarFaixa('fPreco', v => { this.preco = v; if (this.pago >= this.preco) { this.oculto = false; this.montar(); this.app.atualizarPainel(); } else re(); }, v => centavos(v));
    ligarFaixa('fValor', v => { this.valor = v; this.montar(); this.app.atualizarPainel(); }, v => centavos(v));
  }
  painel() {
    if (this.modo === 'conhecer') {
      const m = C.MOEDAS.find(x => x.v === this.sel), n = C.CEDULAS.find(x => x.v === this.sel);
      const ficha = m ? `<h2>Moeda de ${m.v >= 100 ? '1 real' : m.v + (m.v === 1 ? ' centavo' : ' centavos')}</h2>
        <table class="tabela"><tr><th>Diâmetro</th><td>${nf(m.d)} mm</td></tr><tr><th>Massa</th><td>${nf(m.m)} g</td></tr><tr><th>Espessura</th><td>${nf(m.e)} mm</td></tr><tr><th>Borda</th><td>${m.borda}</td></tr><tr><th>Material</th><td>${m.mat}</td></tr></table>
        ${m.obs ? `<p class="mini">${m.obs}</p>` : ''}<p class="mini">${m.v < 100 ? `${100 / m.v} moedas destas formam R$ 1,00.` : 'Equivale a 2 moedas de 50, 4 de 25, 10 de 10 ou 20 de 5 centavos.'}</p>`
        : `<h2>Nota de ${centavos(n.v)}</h2><table class="tabela"><tr><th>Dimensões</th><td>${n.w} × ${n.h} mm</td></tr><tr><th>Cor predominante</th><td>${n.nome}</td></tr><tr><th>Tema do verso</th><td>${n.tema}</td></tr></table>${n.obs ? `<p class="mini">${n.obs}</p>` : ''}`;
      return `<div class="cartao destaque">${ficha}</div>
        <div class="cartao"><h3>Por que tamanhos diferentes?</h3><p class="mini">Na Segunda Família do Real, as notas de maior valor são mais compridas (exceto a de R$ 200, com o tamanho da de R$ 20) e cada uma tem uma marca tátil. Isso ajuda pessoas com deficiência visual a identificar o valor.</p></div>
        <div class="cartao"><h3>Sistema monetário brasileiro</h3><p class="mini">Moedas de 1, 5, 10, 25 e 50 centavos e de 1 real; cédulas de 2, 5, 10, 20, 50, 100 e 200 reais. R$ 1,00 = 100 centavos.</p></div>`;
    }
    if (this.modo === 'troco') {
      if (this.pago < this.preco) return `<div class="cartao destaque"><h2>Falta dinheiro</h2><p>Faltam <b>${centavos(this.preco - this.pago)}</b>. Escolha uma nota maior.</p></div>`;
      const t = this.pago - this.preco, c = compor(t), n = c.pecas.reduce((s, [, q]) => s + q, 0);
      return `<div class="cartao destaque"><h2>Troco</h2><p class="grande">${this.oculto ? '?' : centavos(t)}</p>
        <p>${centavos(this.pago)} − ${centavos(this.preco)} = ${this.oculto ? '?' : centavos(t)}</p></div>
        ${this.oculto ? '' : `<div class="cartao"><h3>Menor número de peças: ${n}</h3><table class="tabela">${c.pecas.map(([v, q]) => `<tr><td>${q} × ${centavos(v)}</td><td>${centavos(v * q)}</td></tr>`).join('') || '<tr><td>Sem troco</td><td></td></tr>'}</table>
        <p class="mini">Estratégia: começar pela maior peça que cabe no troco e repetir com o que falta. No real, ela sempre usa o menor número de peças.</p></div>
        <div class="cartao"><h3>Completar para contar</h3><p class="mini">Outro jeito de conferir o troco é "contar para cima": a partir do preço, some peças até chegar ao valor pago.</p></div>`}`;
    }
    const c = compor(this.valor), n = c.pecas.reduce((s, [, q]) => s + q, 0);
    return `<div class="cartao destaque"><h2>${centavos(this.valor)}</h2><p>Com o menor número de peças: <b>${n}</b>.</p><table class="tabela">${c.pecas.map(([v, q]) => `<tr><td>${q} × ${centavos(v)}</td><td>${centavos(v * q)}</td></tr>`).join('')}</table></div>
      <div class="cartao"><h3>Equivalências</h3><table class="tabela"><tr><td>R$ 1,00</td><td>2 × 50¢ · 4 × 25¢ · 10 × 10¢ · 20 × 5¢</td></tr><tr><td>R$ 10,00</td><td>2 × R$ 5 · 5 × R$ 2 · 10 × R$ 1</td></tr><tr><td>R$ 100,00</td><td>2 × R$ 50 · 5 × R$ 20 · 10 × R$ 10</td></tr><tr><td>R$ 200,00</td><td>2 × R$ 100 · 4 × R$ 50 · 10 × R$ 20</td></tr></table></div>`;
  }
  relogio() { return { conhecer: 'Moedas e cédulas do real em tamanho proporcional', troco: this.oculto ? 'Quanto é o troco?' : `Troco de ${centavos(Math.max(0, this.pago - this.preco))}`, compor: `Compondo ${centavos(this.valor)}` }[this.modo]; }
}

/* ======================= ORÇAMENTO ======================= */
const COR_TIPO = { nec: '#4f8fd6', des: '#f2994a', pou: '#3fbf7f' }, NOME_TIPO = { nec: 'Necessidades', des: 'Desejos', pou: 'Poupança' };
export class Orcamento {
  constructor(app) { this.app = app; this.carregar('familia'); }
  carregar(k) { const o = C.ORCAMENTOS[k]; this.preset = k; this.renda = o.renda; this.itens = o.itens.map(([nome, tipo, v]) => ({ nome, tipo, v })); }
  get total() { return this.itens.reduce((s, i) => s + i.v, 0); }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    const N = this.itens.length, colunas = Math.ceil(N / 2), passo = 5.4;
    const chao = new THREE.Mesh(new THREE.BoxGeometry(colunas * passo + 6, 0.4, 2 * passo + 8), new THREE.MeshStandardMaterial({ color: 0x3b4450, roughness: 1 })); chao.position.y = -0.2; g.add(chao);
    const rua = new THREE.Mesh(new THREE.PlaneGeometry(colunas * passo + 6, 1.6), new THREE.MeshStandardMaterial({ color: 0x23272e })); rua.rotation.x = -Math.PI / 2; rua.position.set(0, 0.01, 0); g.add(rua);
    for (let x = -colunas * passo / 2; x < colunas * passo / 2; x += 1.4) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.12), new THREE.MeshBasicMaterial({ color: 0xe8d27a })); f.rotation.x = -Math.PI / 2; f.position.set(x, 0.02, 0); g.add(f); }
    this.predios = [];
    const H = Math.min(40, 9 / Math.max(0.05, ...this.itens.map(i => i.v / this.renda))); // alturas proporcionais à fração da renda
    this.itens.forEach((it, i) => {
      const col = i % colunas, lin = Math.floor(i / colunas), h = Math.max(0.05, it.v / this.renda * H);
      const m = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 3), new THREE.MeshStandardMaterial({ color: COR_TIPO[it.tipo], roughness: 0.55, metalness: 0.1 }));
      m.scale.y = h; m.position.set((col - (colunas - 1) / 2) * passo, h / 2, lin ? passo / 2 + 1.2 : -passo / 2 - 1.2); g.add(m); this.predios.push(m);
      // janelas
      const jan = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 })); jan.scale.y = Math.max(0.01, h - 0.6); jan.position.set(m.position.x, h / 2, m.position.z + (lin ? -1.51 : 1.51)); if (lin) jan.rotation.y = Math.PI; g.add(jan);
      this.app.cena.rotulo(`<b>${it.nome.replace(/ \(.*\)/, '')}</b><br>${pct(it.v / this.renda)}`, 'evento', new THREE.Vector3(m.position.x, h + 0.6, m.position.z));
    });
    // linha da renda: altura de referência = 100% da renda distribuída
    const saldo = this.renda - this.total;
    const cofre = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, Math.max(0.05, Math.abs(saldo) / this.renda * H), 32), new THREE.MeshStandardMaterial({ color: saldo >= 0 ? 0x9be7c0 : 0xe05a5a, transparent: true, opacity: 0.85 }));
    const hc = Math.max(0.05, Math.abs(saldo) / this.renda * H); cofre.position.set(colunas * passo / 2 + 1.5, hc / 2, 0); g.add(cofre);
    this.app.cena.rotulo(saldo >= 0 ? `Sobra: ${brl(saldo, 0)}` : `<b>Déficit: ${brl(-saldo, 0)}</b>`, 'evento', new THREE.Vector3(cofre.position.x, hc + 0.6, 0));
    this.app.cena.enquadrar(Math.max(12, colunas * passo * 0.75), [0.15, 0.75, 1], [0, 3, 0]);
  }
  lateral() {
    let h = `<section><h3>Exemplo</h3>${seg('sOrc', Object.entries(C.ORCAMENTOS).map(([k, o]) => [k, o.nome]), this.preset)}</section>
      <section><h3>Renda do mês</h3>${faixa('fRenda', 'Renda', Math.max(20, Math.round(C.ORCAMENTOS[this.preset].renda / 4)), C.ORCAMENTOS[this.preset].renda * 3, this.preset === 'mesada' ? 5 : 50, this.renda, v => brl(v, 0))}</section><section><h3>Despesas</h3>`;
    const max = C.ORCAMENTOS[this.preset].renda * 1.2, passo = this.preset === 'mesada' ? 1 : 10;
    this.itens.forEach((it, i) => { h += faixa('fIt' + i, `<i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${COR_TIPO[it.tipo]}"></i> ${it.nome}`, 0, max, passo, it.v, v => brl(v, 0)); });
    return h + '</section>';
  }
  ligar(el) {
    ligarSeg('sOrc', v => { this.carregar(v); this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    ligarFaixa('fRenda', v => { this.renda = v; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, v => brl(v, 0));
    this.itens.forEach((it, i) => ligarFaixa('fIt' + i, v => { it.v = v; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, v => brl(v, 0)));
  }
  painel() {
    const tot = this.total, saldo = this.renda - tot, por = t => this.itens.filter(i => i.tipo === t).reduce((s, i) => s + i.v, 0);
    const ref = { nec: 0.5, des: 0.3, pou: 0.2 };
    return `<div class="cartao destaque"><h2>${saldo >= 0 ? 'Orçamento equilibrado' : 'Orçamento no vermelho'}</h2>
      <table class="tabela"><tr><th>Renda</th><td>${brl(this.renda)}</td></tr><tr><th>Despesas</th><td>${brl(tot)} (${pct(tot / this.renda)})</td></tr><tr><th>${saldo >= 0 ? 'Sobra' : 'Déficit'}</th><td><b>${brl(Math.abs(saldo))}</b></td></tr></table>
      ${saldo < 0 ? '<p class="mini">Gastar mais do que se ganha leva a dívidas. Reduza primeiro os desejos ou procure aumentar a renda.</p>' : ''}</div>
      <div class="cartao"><h3>Cada despesa em % da renda</h3><table class="tabela"><tr><th>Item</th><th>Valor</th><th>%</th></tr>${this.itens.map(i => `<tr><td><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${COR_TIPO[i.tipo]}"></i> ${i.nome}</td><td>${brl(i.v, 0)}</td><td>${pct(i.v / this.renda)}</td></tr>`).join('')}</table>
      <p class="mini">Porcentagem = parte ÷ total × 100. Exemplo: ${brl(this.itens[0].v, 0)} ÷ ${brl(this.renda, 0)} = ${nf(this.itens[0].v / this.renda, 4)} = ${pct(this.itens[0].v / this.renda)}.</p></div>
      <div class="cartao"><h3>Necessidades, desejos e poupança</h3><table class="tabela"><tr><th></th><th>Agora</th><th>Referência 50/30/20</th></tr>${['nec', 'des', 'pou'].map(t => `<tr><td>${NOME_TIPO[t]}</td><td>${pct(por(t) / this.renda)}</td><td>${pct(ref[t], 0)}</td></tr>`).join('')}</table>
      <p class="mini">A divisão 50/30/20 é uma sugestão popular de organização, não uma regra: cada família ajusta conforme sua realidade. O importante é que as despesas caibam na renda e que se guarde alguma parte.</p></div>`;
  }
  relogio() { const s = this.renda - this.total; return `${C.ORCAMENTOS[this.preset].nome}: ${s >= 0 ? 'sobra' : 'déficit de'} ${brl(Math.abs(s), 0)}`; }
}

/* ======================= JUROS ======================= */
export function montanteSimples(C0, i, n) { return C0 * (1 + i * n); }
export function montanteComposto(C0, i, n) { return C0 * Math.pow(1 + i, n); }
export class Juros {
  constructor(app) { this.app = app; this.modo = 'comparar'; this.C = 1000; this.i = 0.03; this.n = 24; this.P = 100; this.p1 = 0.1; this.p2 = -0.1; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    if (this.modo === 'comparar') this._comparar(g); else this._sucessivos(g);
  }
  _comparar(g) {
    const n = this.n, maxM = montanteComposto(this.C, this.i, n), H = 12, esc = H / maxM, dx = Math.min(1, 30 / (n + 1)), w = dx * 0.4;
    const base = new THREE.Mesh(new THREE.BoxGeometry((n + 1) * dx + 2, 0.3, 4), new THREE.MeshStandardMaterial({ color: 0x2c3340, roughness: 1 })); base.position.set((n * dx) / 2, -0.15, 0); g.add(base);
    const matS = new THREE.MeshStandardMaterial({ color: 0x4f8fd6, roughness: 0.5 }), matC = new THREE.MeshStandardMaterial({ color: 0xf2994a, roughness: 0.5 }), matCap = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.6 });
    const geo = new THREE.BoxGeometry(1, 1, 1);
    for (let t = 0; t <= n; t++) {
      const ms = montanteSimples(this.C, this.i, t), mc = montanteComposto(this.C, this.i, t), x = t * dx;
      for (const [M, z, mat] of [[ms, -0.7, matS], [mc, 0.7, matC]]) {
        const cap = new THREE.Mesh(geo, matCap); cap.scale.set(w, this.C * esc, 1); cap.position.set(x, this.C * esc / 2, z); g.add(cap);
        const hj = (M - this.C) * esc; if (hj > 1e-4) { const j = new THREE.Mesh(geo, mat); j.scale.set(w, hj, 1); j.position.set(x, this.C * esc + hj / 2, z); g.add(j); }
      }
    }
    const ms = montanteSimples(this.C, this.i, n), mc = montanteComposto(this.C, this.i, n);
    this.app.cena.rotulo(`Simples: <b>${brl(ms)}</b>`, 'evento', new THREE.Vector3(n * dx, ms * esc + 0.5, -0.7));
    this.app.cena.rotulo(`Compostos: <b>${brl(mc)}</b>`, 'evento', new THREE.Vector3(n * dx, mc * esc + 1.4, 0.7));
    // linha da reta dos juros simples para evidenciar o crescimento linear
    const pts = []; for (let t = 0; t <= n; t++) pts.push(new THREE.Vector3(t * dx, montanteSimples(this.C, this.i, t) * esc, -1.3));
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x9cc8ff })));
    const pc = []; for (let t = 0; t <= n * 4; t++) pc.push(new THREE.Vector3(t / 4 * dx, montanteComposto(this.C, this.i, t / 4) * esc, 1.3));
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pc), new THREE.LineBasicMaterial({ color: 0xffc48a })));
    this.app.cena.enquadrar(Math.max(8, n * dx * 0.62), [0.25, 0.3, 1], [n * dx / 2, H / 2.4, 0]);
  }
  _sucessivos(g) {
    const v = [this.P, this.P * (1 + this.p1), this.P * (1 + this.p1) * (1 + this.p2)], max = Math.max(...v), esc = 10 / max;
    const nomes = ['Valor inicial', `${this.p1 >= 0 ? '+' : '−'}${nf(Math.abs(this.p1) * 100, 1)}%`, `${this.p2 >= 0 ? '+' : '−'}${nf(Math.abs(this.p2) * 100, 1)}%`];
    v.forEach((val, k) => {
      const h = Math.max(0.02, val * esc), m = new THREE.Mesh(new THREE.BoxGeometry(2.4, h, 2.4), new THREE.MeshStandardMaterial({ color: [0x9aa3ad, 0x4f8fd6, 0xf2994a][k], roughness: 0.5 }));
      m.position.set((k - 1) * 4, h / 2, 0); g.add(m);
      this.app.cena.rotulo(`${nomes[k]}<br><b>${brl(val)}</b>`, 'evento', new THREE.Vector3(m.position.x, h + 0.6, 0));
    });
    const ref = new THREE.Mesh(new THREE.BoxGeometry(12, 0.03, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })); ref.position.set(0, this.P * esc, 0); g.add(ref);
    const base = new THREE.Mesh(new THREE.BoxGeometry(13, 0.3, 4), new THREE.MeshStandardMaterial({ color: 0x2c3340 })); base.position.y = -0.15; g.add(base);
    this.app.cena.enquadrar(9, [0.3, 0.3, 1], [0, 5, 0]);
  }
  lateral() {
    let h = `<section><h3>Situação</h3>${seg('sJu', [['comparar', 'Simples × compostos'], ['sucessivos', 'Porcentagens sucessivas']], this.modo)}</section>`;
    if (this.modo === 'comparar') h += `<section><h3>Aplicação ou dívida</h3>${faixa('fC', 'Capital', 100, 10000, 100, this.C, v => brl(v, 0))}${faixa('fI', 'Taxa ao mês', 0.005, 0.15, 0.005, this.i, v => pct(v))}${faixa('fN', 'Prazo (meses)', 1, 36, 1, this.n)}<p class="mini">As taxas aqui são hipotéticas, para estudo. Barras cinza: capital; coloridas: juros.</p></section>`;
    else h += `<section><h3>Acréscimos e descontos</h3>${faixa('fP', 'Valor inicial', 10, 1000, 10, this.P, v => brl(v, 0))}${faixa('fP1', '1ª variação', -0.5, 1, 0.05, this.p1, v => (v > 0 ? '+' : '') + pct(v, 0))}${faixa('fP2', '2ª variação', -0.5, 1, 0.05, this.p2, v => (v > 0 ? '+' : '') + pct(v, 0))}</section>`;
    return h;
  }
  ligar(el) {
    const at = () => { this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarSeg('sJu', v => { this.modo = v; at(); this.app.atualizarLateral(); }, el);
    ligarFaixa('fC', v => { this.C = v; at(); }, v => brl(v, 0)); ligarFaixa('fI', v => { this.i = v; at(); }, v => pct(v)); ligarFaixa('fN', v => { this.n = v; at(); });
    ligarFaixa('fP', v => { this.P = v; at(); }, v => brl(v, 0));
    ligarFaixa('fP1', v => { this.p1 = v; at(); }, v => (v > 0 ? '+' : '') + pct(v, 0)); ligarFaixa('fP2', v => { this.p2 = v; at(); }, v => (v > 0 ? '+' : '') + pct(v, 0));
  }
  painel() {
    if (this.modo === 'sucessivos') {
      const f = (1 + this.p1) * (1 + this.p2), eq = f - 1;
      return `<div class="cartao destaque"><h2>Porcentagens sucessivas</h2><p>Cada variação incide sobre o valor <b>já alterado</b>, por isso multiplicamos os fatores:</p>
        <div class="formula-mat">${brl(this.P)} × ${nf(1 + this.p1, 4)} × ${nf(1 + this.p2, 4)} = ${brl(this.P * f)}</div>
        <p>Variação total: <b>${eq >= 0 ? '+' : '−'}${nf(Math.abs(eq) * 100, 2)}%</b> (e não ${nf((this.p1 + this.p2) * 100, 2)}%, a soma das taxas).</p></div>
        <div class="cartao"><h3>Fator multiplicativo</h3><p class="mini">Aumento de p% → multiplicar por (1 + p/100). Desconto de p% → multiplicar por (1 − p/100). Exemplo clássico: +10% e depois −10% dá 1,10 × 0,90 = 0,99, ou seja, 1% a menos.</p></div>`;
    }
    const n = this.n, ms = montanteSimples(this.C, this.i, n), mc = montanteComposto(this.C, this.i, n);
    const passo = n > 12 ? Math.ceil(n / 12) : 1, linhas = []; for (let t = 0; t <= n; t += passo) linhas.push(t); if (linhas[linhas.length - 1] !== n) linhas.push(n);
    return `<div class="cartao destaque"><h2>Juros simples × compostos</h2>
      <div class="formula-mat">Simples: M = C·(1 + i·n)<br>Compostos: M = C·(1 + i)ⁿ</div>
      <table class="tabela"><tr><th></th><th>Montante</th><th>Juros</th></tr><tr><td>Simples</td><td>${brl(ms)}</td><td>${brl(ms - this.C)}</td></tr><tr><td>Compostos</td><td>${brl(mc)}</td><td>${brl(mc - this.C)}</td></tr></table>
      <p class="mini">Diferença após ${n} ${n === 1 ? 'mês' : 'meses'}: <b>${brl(mc - ms)}</b>. Nos simples, o crescimento é linear (soma-se sempre ${brl(this.C * this.i)} por mês); nos compostos, é exponencial.</p></div>
      <div class="cartao"><h3>Tabela mês a mês</h3><table class="tabela"><tr><th>Mês</th><th>Simples</th><th>Compostos</th></tr>${linhas.map(t => `<tr><td>${t}</td><td>${brl(montanteSimples(this.C, this.i, t))}</td><td>${brl(montanteComposto(this.C, this.i, t))}</td></tr>`).join('')}</table></div>
      <div class="cartao"><h3>No crédito do dia a dia</h3><p class="mini">Financiamentos, cartão de crédito e cheque especial usam juros compostos. Por isso uma dívida não paga cresce cada vez mais rápido. Antes de contratar, compare o <b>CET</b> (Custo Efetivo Total) e consulte as taxas médias praticadas no <a href="https://www.bcb.gov.br/estatisticas/txjuros" target="_blank" rel="noopener">site do Banco Central</a>.</p></div>`;
  }
  relogio() { return this.modo === 'comparar' ? `${brl(this.C, 0)} a ${pct(this.i)} ao mês por ${this.n} ${this.n === 1 ? 'mês' : 'meses'}` : 'Porcentagens sucessivas'; }
}

/* ======================= INFLAÇÃO ======================= */
export class Inflacao {
  constructor(app) { this.app = app; this.taxa = 0.045; this.anos = 10; this.cesta = 100; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const n = this.anos, fator = Math.pow(1 + this.taxa, n), H = 10, esc = H / (this.cesta * fator), dx = Math.min(1.1, 22 / (n + 1));
    // à esquerda: preço da mesma cesta, ano a ano
    const base = new THREE.Mesh(new THREE.BoxGeometry((n + 1) * dx + 1.5, 0.3, 3), new THREE.MeshStandardMaterial({ color: 0x2c3340, roughness: 1 })); base.position.set(-(n + 1) * dx - 1 + ((n + 1) * dx) / 2, -0.15, 0); g.add(base);
    for (let t = 0; t <= n; t++) {
      const p = this.cesta * Math.pow(1 + this.taxa, t), h = p * esc;
      const m = new THREE.Mesh(new THREE.BoxGeometry(dx * 0.7, h, 1.6), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.08 - 0.08 * t / Math.max(1, n), 0.75, 0.55), roughness: 0.5 }));
      m.position.set(-(n + 1) * dx - 0.25 + t * dx + dx / 2, h / 2, 0); g.add(m);
    }
    cena.rotulo(`Mesma cesta daqui a ${n} ${n === 1 ? 'ano' : 'anos'}: <b>${brl(this.cesta * fator)}</b>`, 'evento', new THREE.Vector3(-0.25 - dx / 2, H + 0.6, 0));
    cena.rotulo(`Hoje: <b>${brl(this.cesta)}</b>`, 'evento', new THREE.Vector3(-(n + 1) * dx - 0.25 + dx / 2, this.cesta * esc + 0.6, 0));
    // à direita: o que a mesma quantia compra no futuro (10 caixas = cesta inteira)
    const poder = 1 / fator, caixas = 10, cheio = poder * caixas;
    for (let k = 0; k < caixas; k++) {
      const frac = Math.max(0, Math.min(1, cheio - k)), col = k % 5, lin = Math.floor(k / 5);
      const fant = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.MeshStandardMaterial({ color: 0x8892a0, transparent: true, opacity: 0.16, depthWrite: false })); fant.position.set(3 + col * 1.7, 0.7 + lin * 1.7, 0); g.add(fant);
      if (frac > 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4 * frac, 1.4), new THREE.MeshStandardMaterial({ color: 0x3fbf7f, roughness: 0.5 })); m.position.set(3 + col * 1.7, 1.4 * frac / 2 + lin * 1.7, 0); g.add(m); }
    }
    cena.rotulo(`${brl(this.cesta, 0)} compram <b>${pct(poder)}</b> da cesta`, 'evento', new THREE.Vector3(6.4, 4.2, 0));
    cena.enquadrar(Math.max(10, ((n + 1) * dx + 11) * 0.62), [0.15, 0.25, 1], [(-(n + 1) * dx + 11) / 2 - 1, H / 2.6, 0]);
  }
  lateral() {
    return `<section><h3>Cenário</h3>${faixa('fTx', 'Inflação ao ano', 0, 0.2, 0.005, this.taxa, v => pct(v))}${faixa('fAn', 'Anos', 1, 30, 1, this.anos)}${faixa('fCe', 'Cesta hoje', 50, 1000, 50, this.cesta, v => brl(v, 0))}
      <p class="mini">Taxa constante e hipotética, escolhida por você. Na realidade, a inflação muda a cada mês.</p></section>`;
  }
  ligar() {
    const at = () => { this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarFaixa('fTx', v => { this.taxa = v; at(); }, v => pct(v)); ligarFaixa('fAn', v => { this.anos = v; at(); }); ligarFaixa('fCe', v => { this.cesta = v; at(); }, v => brl(v, 0));
  }
  painel() {
    const f = Math.pow(1 + this.taxa, this.anos), mensal = Math.pow(1 + this.taxa, 1 / 12) - 1, M = C.META_INFLACAO;
    const dobra = this.taxa > 0 ? Math.log(2) / Math.log(1 + this.taxa) : Infinity;
    const faixaMeta = this.taxa * 100 < M.min ? 'abaixo do intervalo de tolerância da meta' : this.taxa * 100 > M.max ? 'acima do intervalo de tolerância da meta' : 'dentro do intervalo de tolerância da meta';
    return `<div class="cartao destaque"><h2>Inflação e poder de compra</h2>
      <div class="formula-mat">Preço futuro = P·(1 + i)ⁿ<br>Poder de compra = 1 / (1 + i)ⁿ</div>
      <table class="tabela"><tr><th>Inflação acumulada em ${this.anos} ${this.anos === 1 ? 'ano' : 'anos'}</th><td>${pct(f - 1)}</td></tr><tr><th>Preço da cesta</th><td>${brl(this.cesta)} → ${brl(this.cesta * f)}</td></tr><tr><th>Poder de compra restante</th><td>${pct(1 / f)}</td></tr><tr><th>Taxa mensal equivalente</th><td>${pct(mensal, 2)}</td></tr>
      <tr><th>Tempo para os preços dobrarem</th><td>${isFinite(dobra) ? nf(dobra, 1) + ' anos' : 'nunca (sem inflação)'}</td></tr></table>
      <p class="mini">O tempo para dobrar vem de (1 + i)ⁿ = 2 ⇒ n = log 2 / log(1 + i). A "regra do 70" (70 ÷ taxa em %) é uma aproximação: aqui daria ${this.taxa > 0 ? nf(70 / (this.taxa * 100), 1) + ' anos' : '—'}.</p></div>
      <div class="cartao"><h3>A meta no Brasil</h3><p class="mini">O Conselho Monetário Nacional (CMN) fixa a meta e o Banco Central atua para cumpri-la. Desde 2025 o sistema é de <b>meta contínua</b>: ${nf(M.centro)}% ao ano, com tolerância de 1,5 ponto (de ${nf(M.min)}% a ${nf(M.max)}%), medida pelo IPCA acumulado em 12 meses, calculado pelo IBGE. A taxa escolhida (${pct(this.taxa)}) está ${faixaMeta}.</p></div>
      <div class="cartao"><h3>Por que isso importa</h3><p class="mini">Dinheiro parado perde poder de compra quando há inflação. Para que uma aplicação faça o dinheiro "crescer de verdade", o rendimento precisa ser maior que a inflação: o ganho real é (1 + rendimento) ÷ (1 + inflação) − 1.</p></div>`;
  }
  relogio() { return `Inflação de ${pct(this.taxa)} ao ano por ${this.anos} ${this.anos === 1 ? 'ano' : 'anos'}`; }
}

/* ======================= METAS (poupar para um objetivo) ======================= */
// depósitos iguais no fim de cada mês: FV = PMT·((1+i)ⁿ − 1)/i
export function valorFuturo(pmt, i, n) { return i === 0 ? pmt * n : pmt * (Math.pow(1 + i, n) - 1) / i; }
export function depositoPara(fv, i, n) { return i === 0 ? fv / n : fv * i / (Math.pow(1 + i, n) - 1); }
export function mesesPara(fv, i, pmt) { return Math.ceil((i === 0 ? fv / pmt : Math.log(1 + fv * i / pmt) / Math.log(1 + i)) - 1e-9); }
export class Metas {
  constructor(app) { this.app = app; this.modo = 'prazo'; this.meta = 1200; this.i = 0.006; this.n = 12; this.pmt = 100; this.prog = 1; }
  calc() {
    if (this.modo === 'prazo') { const pmt = depositoPara(this.meta, this.i, this.n); return { pmt, n: this.n }; }
    return { pmt: this.pmt, n: Math.min(600, mesesPara(this.meta, this.i, this.pmt)) };
  }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const { pmt, n } = this.calc(), nn = Math.min(n, 120), H = 9, esc = H / Math.max(this.meta, valorFuturo(pmt, this.i, nn));
    // pote transparente que enche conforme a animação
    const R = 2.2, pote = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H + 0.6, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.18, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }));
    pote.position.set(-5, (H + 0.6) / 2, 0); g.add(pote);
    const fundo = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.2, 48), new THREE.MeshStandardMaterial({ color: 0x8fa3b8 })); fundo.position.set(-5, 0.1, 0); g.add(fundo);
    const metaL = new THREE.Mesh(new THREE.TorusGeometry(R + 0.05, 0.06, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffe066 })); metaL.rotation.x = Math.PI / 2; metaL.position.set(-5, this.meta * esc, 0); g.add(metaL);
    const dep = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.15, R - 0.15, 1, 48), new THREE.MeshStandardMaterial({ color: 0xc9a046, metalness: 0.7, roughness: 0.35 }));
    const jur = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.15, R - 0.15, 1, 48), new THREE.MeshStandardMaterial({ color: 0x3fbf7f, metalness: 0.3, roughness: 0.4 }));
    g.add(dep, jur);
    cena.rotulo(`Meta: <b>${brl(this.meta, 0)}</b>`, 'evento', new THREE.Vector3(-5 + R + 0.4, this.meta * esc + 0.3, 0));
    // barras mês a mês: depositado (dourado) + juros acumulados (verde)
    const dx = Math.min(0.6, 12 / Math.max(1, nn)), w = dx * 0.75, geo = new THREE.BoxGeometry(1, 1, 1), mD = dep.material, mJ = jur.material;
    for (let t = 1; t <= nn; t++) {
      const tot = valorFuturo(pmt, this.i, t), d = pmt * t, x = -1.5 + t * dx;
      const a = new THREE.Mesh(geo, mD); a.scale.set(w, Math.max(0.001, Math.min(d, tot) * esc), 1); a.position.set(x, a.scale.y / 2, 0); g.add(a);
      if (tot - d > 1e-6) { const b = new THREE.Mesh(geo, mJ); b.scale.set(w, (tot - d) * esc, 1); b.position.set(x, a.scale.y + b.scale.y / 2, 0); g.add(b); }
    }
    this.prog = 0; const anim = () => {
      const t = this.prog * nn, tot = valorFuturo(pmt, this.i, t), d = Math.min(pmt * t, tot);
      dep.scale.y = Math.max(0.001, d * esc); dep.position.set(-5, 0.2 + dep.scale.y / 2, 0);
      jur.scale.y = Math.max(0.001, (tot - d) * esc); jur.position.set(-5, 0.2 + dep.scale.y + jur.scale.y / 2, 0);
    };
    cena._anima = dt => { if (this.prog < 1) { this.prog = Math.min(1, this.prog + dt / 2.5); anim(); } };
    anim();
    cena.enquadrar(Math.max(9, (nn * dx + 8) * 0.6), [0.2, 0.25, 1], [(-7 + nn * dx) / 2, H / 2.2, 0]);
  }
  lateral() {
    let h = `<section><h3>Pergunta</h3>${seg('sMe', [['prazo', 'Quanto guardar?'], ['deposito', 'Em quanto tempo?']], this.modo)}</section>
      <section><h3>Objetivo</h3>${faixa('fMeta', 'Valor da meta', 50, 20000, 50, this.meta, v => brl(v, 0))}${faixa('fTxM', 'Rendimento ao mês', 0, 0.015, 0.001, this.i, v => pct(v))}`;
    h += this.modo === 'prazo' ? faixa('fNM', 'Prazo (meses)', 1, 60, 1, this.n) : faixa('fPmt', 'Depósito mensal', 10, 2000, 10, this.pmt, v => brl(v, 0));
    return h + '<p class="mini">Rendimento hipotético, para estudo. Use 0% para ver o caso do cofrinho sem rendimento.</p></section>';
  }
  ligar(el) {
    const at = () => { this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarSeg('sMe', v => { this.modo = v; at(); this.app.atualizarLateral(); }, el);
    ligarFaixa('fMeta', v => { this.meta = v; at(); }, v => brl(v, 0)); ligarFaixa('fTxM', v => { this.i = v; at(); }, v => pct(v));
    ligarFaixa('fNM', v => { this.n = v; at(); }); ligarFaixa('fPmt', v => { this.pmt = v; at(); }, v => brl(v, 0));
  }
  painel() {
    const { pmt, n } = this.calc(), fv = valorFuturo(pmt, this.i, n), dep = pmt * n;
    const anos = n >= 12 ? ` (${nf(n / 12, 1)} ${n < 24 ? 'ano' : 'anos'})` : '';
    const topo = this.modo === 'prazo'
      ? `<p>Para juntar <b>${brl(this.meta)}</b> em <b>${n} ${n === 1 ? 'mês' : 'meses'}</b>, guarde por mês:</p><p class="grande">${brl(pmt)}</p><div class="formula-mat">PMT = VF · i / ((1 + i)ⁿ − 1)</div>`
      : `<p>Guardando <b>${brl(pmt)}</b> por mês, a meta de <b>${brl(this.meta)}</b> é alcançada em:</p><p class="grande">${n} ${n === 1 ? 'mês' : 'meses'}${anos}</p><div class="formula-mat">n = log(1 + VF·i/PMT) / log(1 + i)</div><p class="mini">Arredondamos para cima: no último mês o saldo passa um pouco da meta.</p>`;
    return `<div class="cartao destaque"><h2>Poupar para um objetivo</h2>${topo}</div>
      <div class="cartao"><h3>De onde vem o dinheiro</h3><table class="tabela"><tr><td><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:#c9a046"></i> Depositado</td><td>${brl(dep)}</td></tr><tr><td><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:#3fbf7f"></i> Rendimento</td><td>${brl(fv - dep)}</td></tr><tr><th>Saldo final</th><th>${brl(fv)}</th></tr></table>
      <p class="mini">Depósitos iguais no fim de cada mês, com juros compostos. ${this.i === 0 ? 'Sem rendimento, basta dividir a meta pelo número de meses.' : `Sem rendimento, seriam ${this.modo === 'prazo' ? brl(this.meta / n) + ' por mês' : Math.ceil(this.meta / pmt) + ' meses'}.`}</p></div>
      <div class="cartao"><h3>Dica</h3><p class="mini">Guardar primeiro, logo que o dinheiro entra, e só depois gastar, ajuda a cumprir a meta. Lembre também da inflação: em metas longas, o preço do objetivo pode subir.</p></div>`;
  }
  relogio() { const { pmt, n } = this.calc(); return `${brl(pmt)} por mês durante ${n} ${n === 1 ? 'mês' : 'meses'} → ${brl(this.meta, 0)}`; }
}
