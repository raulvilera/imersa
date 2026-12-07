/* =========================================================================
   Matemática 3D — Funções, Frações, Pitágoras e Probabilidade
   ========================================================================= */
import { THREE, placaTexto } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, lista, ligarLista } from '../../_base/js/shell.js';

const nf = (x, d = 2) => { let v = Number(x); if (Math.abs(v) < 0.5 * 10 ** -d) v = 0; return v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: d }); };
/* monta a expressão sem termos nulos e sem "1x" */
function poli(termos) {
  let s = '';
  for (const [c, v] of termos) {
    if (Math.abs(c) < 1e-9) continue;
    const abs = Math.abs(c), coef = v && Math.abs(abs - 1) < 1e-9 ? '' : nf(abs);
    s += s ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '−' : '');
    s += coef + v;
  }
  return s || '0';
}
const mdc = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const sinal = x => x < 0 ? '− ' + nf(-x) : '+ ' + nf(x);
function tubo(pts, cor, raio = 0.05) {
  if (pts.length < 2) return new THREE.Group();
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  return new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(8, pts.length * 2), raio, 8, false), new THREE.MeshStandardMaterial({ color: cor, roughness: 0.35, emissive: new THREE.Color(cor), emissiveIntensity: 0.25 }));
}
function rotulo3D(txt, pos, cor = '#e9f3ff', px = 48, larg = 0.42) { const m = placaTexto(txt, { cor, px, larg }); m.position.copy(pos); return m; }

/* ======================= FUNÇÕES ======================= */
const TIPOS = {
  afim: { nome: 'Afim (1º grau)', p: { a: 1, b: 1 }, f: (x, p) => p.a * x + p.b, txt: p => `f(x) = ${poli([[p.a, 'x'], [p.b, '']])}` },
  quad: { nome: 'Quadrática (2º grau)', p: { a: 1, b: 0, c: -4 }, f: (x, p) => p.a * x * x + p.b * x + p.c, txt: p => `f(x) = ${poli([[p.a, 'x²'], [p.b, 'x'], [p.c, '']])}` },
  expo: { nome: 'Exponencial', p: { a: 1, b: 2 }, f: (x, p) => p.a * Math.pow(p.b, x), txt: p => `f(x) = ${nf(p.a)} · ${nf(p.b)}ˣ` },
  seno: { nome: 'Seno (trigonométrica)', p: { a: 2, b: 1, c: 0 }, f: (x, p) => p.a * Math.sin(p.b * x + p.c), txt: p => `f(x) = ${nf(p.a)} · sen(${poli([[p.b, 'x'], [p.c, '']])})` },
};
const FAIXAS = { a: [-4, 4, 0.1], b: [-6, 6, 0.1], c: [-6, 6, 0.1] };
const FAIXA_EXPO_B = [0.1, 4, 0.05];
const X0 = -8, X1 = 8, Y0 = -6, Y1 = 6;

export class Funcoes {
  constructor(app) { this.app = app; this.tipo = 'quad'; this.p = {}; for (const k in TIPOS) this.p[k] = { ...TIPOS[k].p }; }
  get t() { return TIPOS[this.tipo]; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    // grade e eixos
    const linhas = [], fortes = [];
    for (let x = X0; x <= X1; x++) (x === 0 ? fortes : linhas).push(x, Y0, 0, x, Y1, 0);
    for (let y = Y0; y <= Y1; y++) (y === 0 ? fortes : linhas).push(X0, y, 0, X1, y, 0);
    const ls = (arr, cor, op) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: op })); };
    g.add(ls(linhas, 0x6a8aa8, 0.25), ls(fortes, 0xdfe9f5, 0.9));
    for (let x = X0; x <= X1; x += 2) if (x) g.add(rotulo3D(String(x).replace('-', '−'), new THREE.Vector3(x, -0.4, 0.01), '#9fb3c8', 40, 0.34));
    for (let y = Y0; y <= Y1; y += 2) if (y) g.add(rotulo3D(String(y).replace('-', '−'), new THREE.Vector3(-0.45, y, 0.01), '#9fb3c8', 40, 0.34));
    g.add(rotulo3D('x', new THREE.Vector3(X1 + 0.4, 0.3, 0)), rotulo3D('y', new THREE.Vector3(0.35, Y1 + 0.3, 0)));
    this.curva = new THREE.Group(); g.add(this.curva);
    this.desenhar();
    cena.enquadrarCaixa(17.5, 13.5, [0.12, 0.08, 1], [0, 0, 0]);
  }
  desenhar() {
    const c = this.curva; while (c.children.length) { const o = c.children.pop(); o.traverse(x => { if (x.geometry) x.geometry.dispose(); }); }
    const p = this.p[this.tipo], f = x => this.t.f(x, p);
    let trecho = [];
    const flush = () => { if (trecho.length > 1) c.add(tubo(trecho, 0x58b8ff, 0.06)); trecho = []; };
    for (let i = 0; i <= 640; i++) { const x = X0 + (X1 - X0) * i / 640, y = f(x); if (isFinite(y) && y >= Y0 - 0.05 && y <= Y1 + 0.05) trecho.push(new THREE.Vector3(x, y, 0.02)); else flush(); }
    flush();
    for (const [x, y, nome, cor] of this.pontos()) if (x >= X0 && x <= X1 && y >= Y0 && y <= Y1) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshStandardMaterial({ color: cor, emissive: new THREE.Color(cor), emissiveIntensity: 0.4 }));
      s.position.set(x, y, 0.05); c.add(s);
      c.add(rotulo3D(`${nome} (${nf(x)}; ${nf(y)})`, new THREE.Vector3(x + 0.2, y + 0.55, 0.06), cor, 40, 0.38));
    }
  }
  pontos() {
    const p = this.p[this.tipo], P = [];
    if (this.tipo === 'afim') { P.push([0, p.b, 'corta y', '#ffd166']); if (p.a) P.push([-p.b / p.a, 0, 'raiz', '#ff6b8a']); }
    if (this.tipo === 'quad') {
      const d = p.b * p.b - 4 * p.a * p.c;
      P.push([0, p.c, 'corta y', '#ffd166']);
      if (p.a) { P.push([-p.b / (2 * p.a), -d / (4 * p.a), 'vértice', '#8ee36a']); if (d >= 0) { const r1 = (-p.b - Math.sqrt(d)) / (2 * p.a), r2 = (-p.b + Math.sqrt(d)) / (2 * p.a); P.push([r1, 0, 'raiz', '#ff6b8a']); if (Math.abs(r2 - r1) > 1e-9) P.push([r2, 0, 'raiz', '#ff6b8a']); } }
    }
    if (this.tipo === 'expo') P.push([0, p.a, 'corta y', '#ffd166']);
    if (this.tipo === 'seno') P.push([0, p.a * Math.sin(p.c), 'corta y', '#ffd166']);
    return P;
  }
  lateral() {
    const p = this.p[this.tipo];
    return `<section><h3>Tipo de função</h3>${lista('lFn', Object.entries(TIPOS).map(([k, t]) => [k, t.nome]), this.tipo)}</section>
      <section><h3>Coeficientes</h3>${Object.keys(p).map(k => { const [mi, ma, st] = this.tipo === 'expo' && k === 'b' ? FAIXA_EXPO_B : FAIXAS[k]; return faixa('c-' + k, k, mi, ma, st, p[k], v => nf(v)); }).join('')}
      <button class="btn bloco" id="bPad">Valores iniciais</button></section>`;
  }
  ligar(el) {
    ligarLista('lFn', v => { this.tipo = v; this.desenhar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    for (const k of Object.keys(this.p[this.tipo])) ligarFaixa('c-' + k, v => { this.p[this.tipo][k] = v; this.desenhar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, v => nf(v));
    document.getElementById('bPad').onclick = () => { this.p[this.tipo] = { ...TIPOS[this.tipo].p }; this.desenhar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
  }
  painel() {
    const p = this.p[this.tipo], t = this.t; let info = '';
    if (this.tipo === 'afim') info = `<dl class="kv"><dt>Coeficiente angular (a)</dt><dd>${nf(p.a)}</dd><dt>Coeficiente linear (b)</dt><dd>${nf(p.b)}</dd>
      <dt>Comportamento</dt><dd>${p.a > 0 ? 'crescente' : p.a < 0 ? 'decrescente' : 'constante'}</dd><dt>Raiz (f(x) = 0)</dt><dd>${p.a ? 'x = ' + nf(-p.b / p.a) : p.b ? 'não tem' : 'todo x'}</dd></dl>
      <p class="mini">O gráfico é uma reta. "a" é a inclinação: quanto y muda quando x aumenta 1. "b" é onde a reta corta o eixo y.</p>`;
    if (this.tipo === 'quad') {
      const d = p.b * p.b - 4 * p.a * p.c;
      info = p.a === 0 ? '<p>Com a = 0 a função deixa de ser quadrática: vira afim.</p>' : `<dl class="kv"><dt>Concavidade</dt><dd>${p.a > 0 ? 'para cima (a > 0)' : 'para baixo (a < 0)'}</dd>
        <dt>Discriminante Δ = b² − 4ac</dt><dd>${nf(d)}</dd><dt>Raízes</dt><dd>${d < 0 ? 'não há raízes reais (Δ < 0)' : d === 0 ? 'uma raiz dupla: x = ' + nf(-p.b / (2 * p.a)) : 'x₁ = ' + nf((-p.b - Math.sqrt(d)) / (2 * p.a)) + ' e x₂ = ' + nf((-p.b + Math.sqrt(d)) / (2 * p.a))}</dd>
        <dt>Vértice</dt><dd>(${nf(-p.b / (2 * p.a))}; ${nf(-d / (4 * p.a))})</dd><dt>${p.a > 0 ? 'Valor mínimo' : 'Valor máximo'}</dt><dd>${nf(-d / (4 * p.a))}</dd></dl>
        <p class="formula-mat">x = (−b ± √Δ) / 2a &nbsp;&nbsp; x<sub>v</sub> = −b / 2a &nbsp;&nbsp; y<sub>v</sub> = −Δ / 4a</p>`;
    }
    if (this.tipo === 'expo') info = p.b <= 0 || p.b === 1 ? '<p>A base precisa ser positiva e diferente de 1.</p>' : `<dl class="kv"><dt>Comportamento</dt><dd>${(p.b > 1) === (p.a > 0) ? 'crescente' : 'decrescente'}</dd><dt>Corta o eixo y em</dt><dd>${nf(p.a)}</dd><dt>Assíntota</dt><dd>y = 0 (a curva se aproxima, sem tocar)</dd></dl>
      <p class="mini">A cada aumento de 1 em x, o valor é multiplicado por ${nf(p.b)}. É o modelo dos juros compostos e do crescimento de populações.</p>`;
    if (this.tipo === 'seno') info = `<dl class="kv"><dt>Amplitude</dt><dd>${nf(Math.abs(p.a))}</dd><dt>Período</dt><dd>${p.b ? nf(2 * Math.PI / Math.abs(p.b)) + ' (= 2π / |b|)' : '—'}</dd><dt>Imagem</dt><dd>[${nf(-Math.abs(p.a))}; ${nf(Math.abs(p.a))}]</dd></dl>
      <p class="mini">Funções periódicas descrevem fenômenos que se repetem: ondas, marés, a altura de um ponto numa roda-gigante.</p>`;
    const tab = [-3, -2, -1, 0, 1, 2, 3].map(x => `<tr><td>${String(x).replace('-', '−')}</td><td>${isFinite(t.f(x, p)) ? nf(t.f(x, p)) : '—'}</td></tr>`).join('');
    return `<div class="cartao destaque"><h2>${t.nome}</h2><p class="formula-mat">${t.txt(p)}</p>${info}</div>
      <div class="cartao"><h3>Tabela de valores</h3><table class="tabela"><tr><th>x</th><th>f(x)</th></tr>${tab}</table>
      <p class="mini" style="margin-top:8px">Uma função associa a cada x um único valor f(x). A tabela, a fórmula e o gráfico são três representações da mesma função.</p></div>`;
  }
  relogio() { return `<b>${this.t.txt(this.p[this.tipo])}</b>`; }
}

/* ======================= FRAÇÕES ======================= */
export class Fracoes {
  constructor(app) { this.app = app; this.forma = 'pizza'; this.n = 3; this.d = 4; this.comparar = false; this.n2 = 6; this.d2 = 8; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const desenha = (n, d, x0, cor) => {
      const inteiros = Math.max(1, Math.ceil(n / d)), grp = new THREE.Group();
      for (let w = 0; w < inteiros; w++) for (let k = 0; k < d; k++) {
        const cheio = w * d + k < n;
        const mat = new THREE.MeshStandardMaterial({ color: cheio ? cor : 0x2f4656, roughness: 0.5, transparent: !cheio, opacity: cheio ? 1 : 0.45 });
        let m;
        if (this.forma === 'pizza') {
          const shape = new THREE.Shape(); const a0 = Math.PI / 2 - k * 2 * Math.PI / d, a1 = a0 - 2 * Math.PI / d;
          shape.moveTo(0, 0); shape.absarc(0, 0, 1.6, a0, a1, true); shape.lineTo(0, 0);
          m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: cheio ? 0.35 : 0.15, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 48 }), mat);
          const meio = (a0 + a1) / 2; m.position.set(Math.cos(meio) * 0.05 + w * 3.6, Math.sin(meio) * 0.05, 0);
        } else {
          const L = 4.8 / d; m = new THREE.Mesh(new THREE.BoxGeometry(L - 0.06, 0.9, cheio ? 0.5 : 0.25), mat);
          m.position.set(-2.4 + L / 2 + k * L, -w * 1.2, 0);
        }
        grp.add(m);
      }
      const bb = new THREE.Box3().setFromObject(grp), c = bb.getCenter(new THREE.Vector3());
      grp.position.set(x0 - c.x, -c.y, 0); g.add(grp);
      const lb = placaTexto(`${n}/${d}`, { cor: '#ffffff', px: 72, larg: 0.8 }); lb.position.set(x0, bb.max.y - c.y + 0.75, 0.3); g.add(lb);
    };
    if (this.comparar) { desenha(this.n, this.d, -3.6, 0x58b8ff); desenha(this.n2, this.d2, 3.6, 0xffb347); }
    else desenha(this.n, this.d, 0, 0x58b8ff);
    cena.enquadrarCaixa(this.comparar ? 15 : 9, 7, [0, -0.35, 1], [0, 0, 0]);
  }
  lateral() {
    return `<section><h3>Representação</h3>${seg('sForma', [['pizza', 'Pizza'], ['barra', 'Barra']], this.forma)}</section>
      <section><h3>Fração</h3>${faixa('fN', 'Numerador (partes tomadas)', 0, 24, 1, this.n)}${faixa('fD', 'Denominador (partes do inteiro)', 1, 12, 1, this.d)}</section>
      <section><label class="chave"><span>Comparar com outra fração</span><input type="checkbox" id="cCmp" ${this.comparar ? 'checked' : ''}></label>
      ${this.comparar ? faixa('fN2', 'Numerador 2', 0, 24, 1, this.n2) + faixa('fD2', 'Denominador 2', 1, 12, 1, this.d2) : ''}</section>`;
  }
  ligar(el) {
    const upd = () => { this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarSeg('sForma', v => { this.forma = v; upd(); }, el);
    ligarFaixa('fN', v => { this.n = v; upd(); }); ligarFaixa('fD', v => { this.d = v; upd(); });
    ligarFaixa('fN2', v => { this.n2 = v; upd(); }); ligarFaixa('fD2', v => { this.d2 = v; upd(); });
    document.getElementById('cCmp').onchange = e => { this.comparar = e.target.checked; upd(); this.app.atualizarLateral(); };
  }
  info(n, d) {
    const m = mdc(n, d), dec = n / d;
    return `<dl class="kv"><dt>Leitura</dt><dd>${n} de ${d} partes iguais</dd><dt>Número decimal</dt><dd>${nf(dec, 4)}</dd><dt>Porcentagem</dt><dd>${nf(dec * 100, 2)}%</dd>
      <dt>Forma irredutível</dt><dd>${n === 0 ? '0' : m > 1 ? `${n / m}/${d / m} (dividindo por ${m})` : `${n}/${d} (já é irredutível)`}</dd>
      ${n > d ? `<dt>Número misto</dt><dd>${Math.floor(n / d)} inteiro(s) e ${n % d}/${d}</dd>` : ''}
      <dt>Tipo</dt><dd>${n < d ? 'própria (menor que 1)' : n === d ? 'aparente (igual a 1)' : n % d === 0 ? 'aparente (número inteiro)' : 'imprópria (maior que 1)'}</dd></dl>`;
  }
  painel() {
    let h = `<div class="cartao destaque"><h2 class="grande">${this.n}/${this.d}</h2>${this.info(this.n, this.d)}</div>`;
    if (this.comparar) {
      const a = this.n * this.d2, b = this.n2 * this.d, den = this.d * this.d2 / mdc(this.d, this.d2);
      const s1 = this.n * den / this.d + this.n2 * den / this.d2;
      h += `<div class="cartao"><h2 class="grande" style="color:#ffb347">${this.n2}/${this.d2}</h2>${this.info(this.n2, this.d2)}</div>
        <div class="cartao"><h3>Comparando</h3><p class="formula-mat">${this.n}/${this.d} ${a === b ? '=' : a > b ? '>' : '<'} ${this.n2}/${this.d2}</p>
        <p class="mini">Produto cruzado: ${this.n} × ${this.d2} = ${a} e ${this.n2} × ${this.d} = ${b}. ${a === b ? 'São frações equivalentes: representam a mesma quantidade.' : ''}</p>
        <h4>Soma com denominador comum (MMC = ${den})</h4><p class="formula-mat">${this.n}/${this.d} + ${this.n2}/${this.d2} = ${this.n * den / this.d}/${den} + ${this.n2 * den / this.d2}/${den} = ${s1}/${den}${mdc(s1, den) > 1 ? ' = ' + s1 / mdc(s1, den) + '/' + den / mdc(s1, den) : ''}</p></div>`;
    } else h += `<div class="cartao"><h3>Experimente</h3><ul style="margin:0;padding-left:18px;font-size:.9rem"><li>Compare 1/2 com 2/4 e 4/8: mesma quantidade, frações equivalentes.</li><li>Aumente o denominador mantendo o numerador 1: as partes ficam menores.</li><li>Passe o numerador do denominador: surge mais de um inteiro.</li></ul></div>`;
    return h;
  }
  relogio() { return `Fração <b>${this.n}/${this.d}</b>${this.comparar ? ` e <b>${this.n2}/${this.d2}</b>` : ''}`; }
}

/* ======================= PITÁGORAS ======================= */
export class Pitagoras {
  constructor(app) { this.app = app; this.a = 3; this.b = 4; this.malha = true; this.alt = 0.6; this.fase = 'parado'; }
  get c() { return Math.hypot(this.a, this.b); }
  get terno() { const c = this.c; return Number.isInteger(this.a) && Number.isInteger(this.b) && Math.abs(c - Math.round(c)) < 1e-9 && c <= 15; }
  montar() {
    const cena = this.app.cena; cena.limpar(); this.fase = 'parado';
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    const a = this.a, b = this.b, c = this.c, H = this.alt;
    /* sombras suaves sobre uma mesa invisível: dá a sensação de profundidade */
    const R = cena.renderer, luz = cena.luzes[1];
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    luz.castShadow = true; luz.shadow.mapSize.set(2048, 2048); luz.shadow.bias = -0.0004; luz.shadow.normalBias = 0.02;
    const S = Math.max(a, b, c) * 2.2; Object.assign(luz.shadow.camera, {left: -S, right: S, top: S, bottom: -S, near: 0.5, far: 80}); luz.shadow.camera.updateProjectionMatrix();
    const luzPos = luz.position.clone(); luz.position.set(-6, -10, 18).normalize().multiplyScalar(30); luz.target.position.set(0, 0, 0); cena.scene.add(luz.target);
    cena.aoLimpar(() => { luz.castShadow = false; luz.position.copy(luzPos); });
    const A = new THREE.Vector2(0, 0), B = new THREE.Vector2(b, 0), Cc = new THREE.Vector2(0, a);
    // triângulo: prisma mais alto que os quadrados, com borda arredondada
    const tri = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([A, B, Cc]), {depth: H * 1.25, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2}),
      new THREE.MeshStandardMaterial({color: 0xf1f4f9, roughness: 0.35, metalness: 0.05}));
    tri.castShadow = tri.receiveShadow = true; g.add(tri);
    this.quads = {};
    const quadrado = (nome, p, q, cor, lado) => {
      const d = q.clone().sub(p), n = new THREE.Vector2(d.y, -d.x);
      const centroTri = new THREE.Vector2(b / 3, a / 3), meio = p.clone().add(q).multiplyScalar(0.5);
      if (n.dot(centroTri.clone().sub(meio)) > 0) n.negate();
      const L = Math.round(lado), inteiro = Math.abs(lado - L) < 1e-6 && L <= 15;
      const cen = p.clone().add(q).add(q.clone().add(n)).add(p.clone().add(n)).multiplyScalar(0.25);
      const ang = Math.atan2(d.y, d.x), rot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ang);
      const info = {p, d, n, L, inteiro, cor, cen, rot, celulas: []};
      // base fina: marca o contorno do quadrado (vira "molde" durante a demonstração)
      const base = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([p, q, q.clone().add(n), p.clone().add(n)]), {depth: 0.06, bevelEnabled: false}),
        new THREE.MeshStandardMaterial({color: new THREE.Color(cor).multiplyScalar(0.45), roughness: 0.8}));
      base.receiveShadow = true; g.add(base); info.base = base;
      if (this.malha && inteiro) {
        // cada unidade de área vira um bloco: dá para contar e ver o volume
        const geo = new THREE.BoxGeometry(0.9, 0.9, H), mat = new THREE.MeshStandardMaterial({color: cor, roughness: 0.42, metalness: 0.04});
        const im = new THREE.InstancedMesh(geo, mat, L * L); im.castShadow = im.receiveShadow = true;
        const u = d.clone().divideScalar(L), v = n.clone().divideScalar(L), m4 = new THREE.Matrix4(), cor2 = new THREE.Color();
        let k = 0;
        for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) {
          const pos = p.clone().add(u.clone().multiplyScalar(i + 0.5)).add(v.clone().multiplyScalar(j + 0.5));
          const P = new THREE.Vector3(pos.x, pos.y, 0.06 + H / 2); info.celulas.push({pos: P, i, j});
          m4.compose(P, rot, new THREE.Vector3(1, 1, 1)); im.setMatrixAt(k, m4);
          im.setColorAt(k, cor2.set(cor).offsetHSL(0, 0, ((i + j) % 2 ? -0.035 : 0.03))); k++;
        }
        im.instanceMatrix.needsUpdate = true; g.add(im); info.blocos = im;
      } else {
        const s = new THREE.Shape([p, q, q.clone().add(n), p.clone().add(n)]);
        const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: H, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2}), new THREE.MeshStandardMaterial({color: cor, roughness: 0.45}));
        m.position.z = 0.06; m.castShadow = m.receiveShadow = true; g.add(m); info.solido = m;
      }
      const lbl = placaTexto(`${nf(lado * lado)}`, {cor: '#ffffff', fundo: 'rgba(11,24,32,.72)', px: 72, larg: Math.max(0.7, lado * 0.24)});
      lbl.position.set(cen.x, cen.y, 0.06 + H + 0.35); g.add(lbl); info.rotulo = lbl;
      this.quads[nome] = info;
    };
    quadrado('b', A, B, 0x58b8ff, b); quadrado('a', Cc, A, 0xffb347, a); quadrado('c', B, Cc, 0x8ee36a, c);
    const lbl = (t, x, y) => { const m = placaTexto(t, {cor: '#16202a', px: 60, larg: 0.55}); m.position.set(x, y, H * 1.25 + 0.12); g.add(m); };
    lbl(`b = ${nf(b)}`, b / 2, 0.45); lbl(`a = ${nf(a)}`, 0.75, a / 2); lbl(`c = ${nf(c)}`, b / 2 - 0.35, a / 2 - 0.2);
    // mesa que recebe as sombras
    const mesa = new THREE.Mesh(new THREE.PlaneGeometry(S * 2, S * 2), new THREE.ShadowMaterial({opacity: 0.28}));
    mesa.receiveShadow = true; mesa.position.z = -0.001; g.add(mesa);
    const bb = new THREE.Box3().setFromObject(tri); for (const q of Object.values(this.quads)) bb.expandByObject(q.base);
    const cen = bb.getCenter(new THREE.Vector3()); g.position.set(-cen.x, -cen.y, 0);
    const sz = bb.getSize(new THREE.Vector3());
    cena.enquadrarCaixa(sz.x + 1.5, sz.y + 1.5, [0.3, -0.85, 1.1], [0, -sz.y * 0.04, 0], 1.3);
    cena.controls.maxPolarAngle = Math.PI * 0.62;
  }
  /* demonstração: os blocos de a² e b² voam e enchem exatamente o quadrado c² */
  demonstrar() {
    if (!this.terno || !this.malha) return;
    this.montar();
    const Qa = this.quads.a, Qb = this.quads.b, Qc = this.quads.c, cena = this.app.cena;
    Qc.blocos.visible = false; Qc.rotulo.visible = false;
    Qc.base.material = new THREE.MeshStandardMaterial({color: Qc.cor, roughness: 0.6, transparent: true, opacity: 0.45});
    // ordem de chegada: preenche c² fileira por fileira, a partir da hipotenusa
    const alvos = Qc.celulas.slice().sort((x, y) => x.j - y.j || x.i - y.i);
    const origens = [...Qa.celulas.map((c, k) => ({c, Q: Qa, k})), ...Qb.celulas.map((c, k) => ({c, Q: Qb, k}))];
    const geo = new THREE.BoxGeometry(0.9, 0.9, this.alt);
    const voo = origens.map((o, idx) => {
      const mat = new THREE.MeshStandardMaterial({color: o.Q.cor, roughness: 0.42});
      const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
      m.position.copy(o.c.pos); m.quaternion.copy(o.Q.rot); this.g.add(m);
      return {m, de: o.c.pos.clone(), para: alvos[idx].pos.clone(), q0: o.Q.rot.clone(), q1: Qc.rot.clone(), t0: idx * 0.045, Q: o.Q, k: o.k};
    });
    // esconde os blocos de origem (cada um sai quando começa a voar)
    const esconde = (Q, k) => { const m4 = new THREE.Matrix4(); Q.blocos.getMatrixAt(k, m4); m4.scale(new THREE.Vector3(0, 0, 0)); Q.blocos.setMatrixAt(k, m4); Q.blocos.instanceMatrix.needsUpdate = true; };
    const dur = 0.9, fim = voo[voo.length - 1].t0 + dur + 0.3; let t = 0, chegaram = 0;
    this.fase = 'animando'; this.contador = 0; this.app.atualizarRelogio();
    Qa.rotulo.visible = Qb.rotulo.visible = false;
    cena._anima = dt => {
      t += Math.min(dt, 0.05);
      let n = 0;
      for (const v of voo) {
        const s = Math.min(1, Math.max(0, (t - v.t0) / dur));
        if (s > 0 && !v.saiu) { v.saiu = true; esconde(v.Q, v.k); }
        const e = s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
        v.m.position.lerpVectors(v.de, v.para, e); v.m.position.z += Math.sin(Math.PI * e) * (2.2 + this.c * 0.25);
        v.m.quaternion.slerpQuaternions(v.q0, v.q1, e);
        if (s >= 1) n++;
      }
      if (n !== chegaram) { chegaram = n; this.contador = n; this.app.atualizarRelogio(); }
      if (t >= fim) { cena._anima = null; this.fase = 'pronto'; Qc.rotulo.visible = true; this.app.atualizarRelogio(); this.app.dica && this.app.dica(`Os ${nf(this.a ** 2)} blocos de a² e os ${nf(this.b ** 2)} de b² encheram exatamente os ${nf(this.c ** 2)} de c².`); }
    };
  }
  lateral() {
    const pode = this.terno && this.malha;
    return `<section><h3>Catetos</h3>${faixa('pA', 'Cateto a', 1, 12, 0.5, this.a, v => nf(v, 1))}${faixa('pB', 'Cateto b', 1, 12, 0.5, this.b, v => nf(v, 1))}
      ${faixa('pH', 'Altura dos blocos', 0.1, 2, 0.1, this.alt, v => nf(v, 1))}
      <label class="chave"><span>Blocos de 1 × 1 (lados inteiros)</span><input type="checkbox" id="cMalha" ${this.malha ? 'checked' : ''}></label></section>
      <section><h3>Demonstração em 3D</h3><p class="mini">Os blocos de a² e de b² voam e enchem o quadrado da hipotenusa.</p>
      <button class="btn pri bloco" id="bDemo" ${pode ? '' : 'disabled'}>Encher c² com a² + b²</button>
      ${pode ? '' : '<p class="mini">Escolha um terno pitagórico abaixo (lados inteiros) e ligue os blocos.</p>'}
      <button class="btn bloco" id="bRefaz" style="margin-top:8px">Montar de novo</button></section>
      <section><h3>Ternos pitagóricos</h3><div class="grade2" id="ternos">${[[3, 4], [6, 8], [5, 12], [8, 15], [9, 12], [7, 24]].filter(([x, y]) => x <= 12 && y <= 12).map(([x, y]) => `<button class="btn" data-a="${x}" data-b="${y}">${x}, ${y}, ${Math.hypot(x, y)}</button>`).join('')}</div></section>`;
  }
  ligar(el) {
    const demoOk = () => { const b = document.getElementById('bDemo'); if (b) b.disabled = !(this.terno && this.malha); };
    const upd = () => { this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); demoOk(); };
    ligarFaixa('pA', v => { this.a = v; upd(); }, v => nf(v, 1)); ligarFaixa('pB', v => { this.b = v; upd(); }, v => nf(v, 1));
    ligarFaixa('pH', v => { this.alt = v; this.montar(); }, v => nf(v, 1));
    document.getElementById('cMalha').onchange = e => { this.malha = e.target.checked; upd(); this.app.atualizarLateral(); };
    document.getElementById('bDemo').onclick = () => this.demonstrar();
    document.getElementById('bRefaz').onclick = () => { this.montar(); this.app.atualizarRelogio(); };
    el.querySelectorAll('#ternos button').forEach(bt => bt.onclick = () => { this.a = +bt.dataset.a; this.b = +bt.dataset.b; upd(); this.app.atualizarLateral(); });
  }
  painel() {
    const a = this.a, b = this.b, c = this.c, th = Math.atan2(a, b) * 180 / Math.PI;
    const inteiro = Math.abs(c - Math.round(c)) < 1e-9;
    return `<div class="cartao destaque"><h2>Teorema de Pitágoras</h2><p>Num triângulo retângulo, a área do quadrado sobre a hipotenusa é igual à soma das áreas dos quadrados sobre os catetos.</p>
      <p class="formula-mat">a² + b² = c²<br>${nf(a * a)} + ${nf(b * b)} = ${nf(c * c)}</p>
      <dl class="kv"><dt>Hipotenusa c = √(a² + b²)</dt><dd>${inteiro ? nf(c) : '√' + nf(a * a + b * b) + ' ≈ ' + nf(c, 3)}</dd><dt>Terno pitagórico (3 inteiros)?</dt><dd>${Number.isInteger(a) && Number.isInteger(b) && inteiro ? 'sim' : 'não'}</dd></dl></div>
      <div class="cartao"><h3>Razões trigonométricas</h3><p class="mini">Para o ângulo θ oposto ao cateto a (θ ≈ ${nf(th, 1)}°):</p>
      <dl class="kv"><dt>sen θ = a / c</dt><dd>${nf(a / c, 4)}</dd><dt>cos θ = b / c</dt><dd>${nf(b / c, 4)}</dd><dt>tg θ = a / b</dt><dd>${nf(a / b, 4)}</dd><dt>sen²θ + cos²θ</dt><dd>${nf((a / c) ** 2 + (b / c) ** 2, 4)}</dd></dl></div>`;
  }
  relogio() { if (this.fase === 'animando') return `<b>${this.contador || 0} de ${nf(this.c ** 2)} blocos no lugar</b>`; return `<b>${nf(this.a * this.a)} + ${nf(this.b * this.b)} = ${nf(this.c ** 2)}${this.fase === 'pronto' ? ' ✓' : ''}</b>`; }
}

/* ======================= PROBABILIDADE ======================= */
function texDado(v) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#f7f9fc'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#16202a';
  const P = { 1: [[64, 64]], 2: [[36, 36], [92, 92]], 3: [[34, 34], [64, 64], [94, 94]], 4: [[36, 36], [92, 36], [36, 92], [92, 92]], 5: [[34, 34], [94, 34], [64, 64], [34, 94], [94, 94]], 6: [[36, 30], [92, 30], [36, 64], [92, 64], [36, 98], [92, 98]] }[v];
  for (const [x, y] of P) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const NORMAIS = { 1: [1, 0, 0], 6: [-1, 0, 0], 2: [0, 1, 0], 5: [0, -1, 0], 3: [0, 0, 1], 4: [0, 0, -1] };   // faces opostas somam 7
export class Probabilidade {
  constructor(app) { this.app = app; this.modo = 'soma'; this.zerar(); }
  zerar() { this.freq = {}; this.total = 0; this.ultimo = null; }
  get resultados() { return this.modo === 'um' ? [1, 2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; }
  teorica(r) { return this.modo === 'um' ? 1 / 6 : (6 - Math.abs(r - 7)) / 36; }
  casos(r) { return this.modo === 'um' ? 1 : 6 - Math.abs(r - 7); }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    const mats = [1, 6, 2, 5, 3, 4].map(v => new THREE.MeshStandardMaterial({ map: texDado(v), roughness: 0.35 }));
    this.dados = [];
    for (let i = 0; i < (this.modo === 'um' ? 1 : 2); i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mats); d.position.set(this.modo === 'um' ? -4.5 : -5.2 + i * 1.5, 0.5, 2); g.add(d); this.dados.push({ m: d, giro: 0 }); }
    const mesa = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshStandardMaterial({ color: 0x1e5a44, roughness: 0.9 })); mesa.rotation.x = -Math.PI / 2; mesa.position.set(0, 0, 0.5); g.add(mesa);
    this.barras = new THREE.Group(); g.add(this.barras);
    this.desenharBarras();
    cena.enquadrarCaixa(16, 9, [0, 0.55, 1], [0, 1.6, 0]);
    cena._anima = dt => { for (const d of this.dados) if (d.giro > 0) { d.giro -= dt; d.m.rotation.x += dt * 14; d.m.rotation.z += dt * 11; d.m.position.y = 0.5 + Math.abs(Math.sin(d.giro * 9)) * 0.8; if (d.giro <= 0) { d.m.quaternion.copy(d.final); d.m.position.y = 0.5; } } };
  }
  desenharBarras() {
    const b = this.barras; while (b.children.length) b.children.pop();
    const R = this.resultados, larg = 9.5 / R.length, x0 = -1.8, esc = 5.5 / Math.max(...R.map(r => this.teorica(r))) * 0.75;
    R.forEach((r, i) => {
      const x = x0 + i * larg, fe = this.total ? (this.freq[r] || 0) / this.total : 0, ft = this.teorica(r);
      const h = Math.max(0.02, fe * esc);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(larg * 0.62, h, 0.6), new THREE.MeshStandardMaterial({ color: 0x58b8ff, roughness: 0.4 }));
      bar.position.set(x, h / 2, 0); b.add(bar);
      const alvo = new THREE.Mesh(new THREE.BoxGeometry(larg * 0.8, 0.05, 0.75), new THREE.MeshBasicMaterial({ color: 0xffd166 })); alvo.position.set(x, ft * esc, 0); b.add(alvo);
      const l = placaTexto(String(r), { cor: '#ffffff', px: 56, larg: 0.42 }); l.position.set(x, -0.01, 0.6); l.rotation.x = -Math.PI / 2; b.add(l);
    });
  }
  lancar(n) {
    let ult = null;
    for (let k = 0; k < n; k++) { const v = this.dados.map(() => 1 + Math.floor(Math.random() * 6)); const r = this.modo === 'um' ? v[0] : v[0] + v[1]; this.freq[r] = (this.freq[r] || 0) + 1; this.total++; ult = v; }
    this.ultimo = ult;
    this.dados.forEach((d, i) => { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...NORMAIS[ult[i]]), new THREE.Vector3(0, 1, 0)); q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * 6.28)); d.final = q; d.giro = 0.9; });
    this.desenharBarras(); this.app.atualizarPainel(); this.app.atualizarRelogio();
  }
  lateral() {
    return `<section><h3>Experimento</h3>${seg('sDado', [['um', 'Um dado'], ['soma', 'Soma de dois dados']], this.modo)}</section>
      <section><h3>Lançar</h3><div class="grade2" id="lanc">${[1, 10, 100, 1000, 10000].map(n => `<button class="btn${n === 1 ? ' pri' : ''}" data-n="${n}">${n.toLocaleString('pt-BR')} ${n === 1 ? 'vez' : 'vezes'}</button>`).join('')}<button class="btn" id="bZerar">Zerar</button></div>
      <p class="mini" style="margin-top:8px">Barras azuis: frequência observada. Traço amarelo: probabilidade teórica.</p></section>`;
  }
  ligar(el) {
    ligarSeg('sDado', v => { this.modo = v; this.zerar(); this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    el.querySelectorAll('#lanc [data-n]').forEach(b => b.onclick = () => this.lancar(+b.dataset.n));
    document.getElementById('bZerar').onclick = () => { this.zerar(); this.desenharBarras(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
  }
  painel() {
    const R = this.resultados, esp = this.modo === 'um' ? 6 : 36;
    return `<div class="cartao destaque"><h2>${this.modo === 'um' ? 'Lançamento de um dado' : 'Soma de dois dados'}</h2>
      <p class="mini">Espaço amostral: ${esp} resultados igualmente prováveis${this.modo === 'soma' ? ' (6 × 6 pares ordenados)' : ''}. ${this.total ? `Lançamentos feitos: <b>${this.total.toLocaleString('pt-BR')}</b>${this.ultimo ? ` · último: ${this.ultimo.join(' + ')}${this.modo === 'soma' ? ' = ' + (this.ultimo[0] + this.ultimo[1]) : ''}` : ''}.` : 'Ainda sem lançamentos.'}</p>
      <table class="tabela"><tr><th>${this.modo === 'um' ? 'Face' : 'Soma'}</th><th>Teórica</th><th>Observada</th></tr>
      ${R.map(r => `<tr><td><b>${r}</b></td><td>${this.casos(r)}/${esp} = ${nf(this.teorica(r) * 100, 1)}%</td><td>${this.total ? nf(100 * (this.freq[r] || 0) / this.total, 1) + '%' : '—'}</td></tr>`).join('')}</table></div>
      <div class="cartao"><h3>Lei dos grandes números</h3><p class="mini">Com poucos lançamentos, as frequências variam muito. Com milhares, elas se aproximam das probabilidades teóricas.${this.modo === 'soma' ? ' A soma 7 é a mais provável porque pode sair de 6 jeitos: 1+6, 2+5, 3+4, 4+3, 5+2, 6+1.' : ''}</p></div>`;
  }
  relogio() { return this.total ? `<b>${this.total.toLocaleString('pt-BR')}</b> lançamentos` : 'Lance os dados'; }
}
