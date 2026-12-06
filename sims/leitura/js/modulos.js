/* =========================================================================
   Leitura em Cena 3D — Letras e sílabas, Classes, Pontuação, Poema e Fábula
   ========================================================================= */
import { THREE, placaTexto } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, lista, ligarLista, esc } from '../../_base/js/shell.js';
import * as C from './conteudo.js';

/* ---------- leitura em voz alta (pt-BR) ---------- */
export function falar(txt, taxa = 0.95) {
  try {
    if (!('speechSynthesis' in window)) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt); u.lang = 'pt-BR'; u.rate = taxa;
    const v = speechSynthesis.getVoices().find(v => /^pt[-_]BR/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^pt/i.test(v.lang));
    if (v) u.voice = v; speechSynthesis.speak(u); return true;
  } catch (e) { return false; }
}
const btnOuvir = (txt, rot = '🔊 Ouvir') => `<button class="btn ouvir" data-falar="${esc(txt)}">${rot}</button>`;
function ligarOuvir(el) { el.querySelectorAll('[data-falar]').forEach(b => b.onclick = () => { if (!falar(b.dataset.falar)) b.textContent = 'Voz indisponível neste aparelho'; }); }
const M = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.45, ...o });
const VOGAIS = /[aeiouáéíóúâêôãõà]/i;

/* bloco 3D com texto na frente */
function bloco(txt, cor, { w = null, h = 0.9, d = 0.45, txtCor = '#10151c', px = 72, alt = 0.55 } = {}) {
  const largura = w || Math.max(0.9, String(txt).length * 0.3 + 0.45);
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(largura, h, d), M(new THREE.Color(cor).getHex()));
  g.add(m); const p = placaTexto(txt, { cor: txtCor, px, larg: alt }); p.position.z = d / 2 + 0.01; g.add(p);
  g.userData.w = largura; g.userData.mesh = m; return g;
}

/* ======================= LETRAS E SÍLABAS ======================= */
export class Palavras {
  constructor(app) { this.app = app; this.modo = 'silabas'; this.sel = 2; this.letra = 0; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    if (this.modo === 'alfabeto') return this._alfabeto(g);
    const [sep, ton] = C.PALAVRAS[this.sel], sil = sep.split('-'), n = sil.length;
    this.blocos = []; let x = 0; const gap = 0.25;
    const ws = sil.map(s => Math.max(1.2, s.length * 0.42 + 0.5)), total = ws.reduce((a, b) => a + b, 0) + gap * (n - 1); x = -total / 2;
    sil.forEach((s, i) => {
      const tonica = i === ton, b = bloco(s, tonica ? '#ff8a3d' : '#4fb3ff', { w: ws[i], h: tonica ? 1.35 : 1.05, d: 0.55, px: 84, alt: 0.7 });
      b.position.set(x + ws[i] / 2, 0, 0); b.userData.alvo = b.position.clone(); g.add(b); this.blocos.push(b);
      cena.clicavel(b, { s: i });
      // letras: vogais em amarelo, consoantes em branco (pequenas abaixo)
      [...s].forEach((ch, k) => { const l = placaTexto(ch, { cor: VOGAIS.test(ch) ? '#ffd23f' : '#ffffff', px: 64, larg: 0.32 }); l.position.set(x + ws[i] / 2 + (k - (s.length - 1) / 2) * 0.3, -1.0, 0.2); g.add(l); });
      cena.rotulo(tonica ? 'tônica' : '', 'evento', new THREE.Vector3(x + ws[i] / 2, (tonica ? 1.35 : 1.05) / 2 + 0.2, 0), () => tonica);
      x += ws[i] + gap;
    });
    this.tAnim = 0;
    cena._anima = dt => { this.tAnim += dt; this.blocos.forEach((b, i) => { const sep_ = 0.5 + 0.5 * Math.sin(this.tAnim * 1.4); b.position.x = b.userData.alvo.x * (0.88 + 0.12 * sep_); b.position.y = i === ton ? Math.sin(this.tAnim * 3) * 0.06 : 0; }); };
    cena.aoTocar = h => { if (h && h.dados.s != null) falar(sil[h.dados.s]); };
    cena.enquadrar(Math.max(3, total * 0.62), [0, 0.12, 1], [0, -0.15, 0]);
  }
  _alfabeto(g) {
    const cena = this.app.cena, cols = 7; this.blocos = [];
    C.ALFABETO.forEach(([L], i) => {
      const vog = 'AEIOU'.includes(L), col = i % cols, lin = Math.floor(i / cols);
      const b = bloco(L, vog ? '#ffd23f' : '#4fb3ff', { w: 0.95, h: 0.95, d: 0.95, px: 96, alt: 0.72 });
      b.position.set((col - (cols - 1) / 2) * 1.15, (1.5 - lin) * 1.15, 0); g.add(b); this.blocos.push(b); cena.clicavel(b, { l: i });
    });
    cena.aoTocar = h => { if (h && h.dados.l != null) { this.letra = h.dados.l; const [L, nome, ex] = C.ALFABETO[this.letra]; falar(`${nome}. ${ex}`); this.app.atualizarPainel(); this.app.atualizarRelogio(); } };
    cena._anima = (dt, t) => this.blocos.forEach((b, i) => { const s = i === this.letra; b.rotation.y = s ? Math.sin(t * 2) * 0.4 : 0; b.position.z = s ? 0.5 : 0; });
    cena.enquadrar(4.6, [0, 0.05, 1], [0, 0, 0]);
  }
  classif() {
    const [sep, ton] = C.PALAVRAS[this.sel], n = sep.split('-').length, pos = n - 1 - ton;
    const qtd = n === 1 ? 'monossílaba' : n === 2 ? 'dissílaba' : n === 3 ? 'trissílaba' : 'polissílaba';
    const tipo = n === 1 ? 'monossílabo tônico' : pos === 0 ? 'oxítona' : pos === 1 ? 'paroxítona' : 'proparoxítona';
    return { n, qtd, tipo };
  }
  lateral() {
    return `<section><h3>Explorar</h3>${seg('sPal', [['alfabeto', 'Alfabeto'], ['silabas', 'Sílabas']], this.modo)}</section>
      ${this.modo === 'silabas' ? `<section><h3>Palavra</h3>${lista('lPal', C.PALAVRAS.map((p, i) => [i, p[0].replace(/-/g, ''), p[0]]), this.sel)}</section>` : '<section><p class="mini">Toque numa letra para ouvir o nome dela e uma palavra de exemplo. Vogais em amarelo, consoantes em azul.</p></section>'}`;
  }
  ligar(el) {
    ligarSeg('sPal', v => { this.modo = v; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    ligarLista('lPal', v => { this.sel = +v; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); falar(C.PALAVRAS[this.sel][0].replace(/-/g, '')); }, el);
  }
  painel() {
    if (this.modo === 'alfabeto') {
      const [L, nome, ex] = C.ALFABETO[this.letra];
      return `<div class="cartao destaque"><h2 class="letra-g">${L} ${L.toLowerCase()}</h2><p>Nome da letra: <b>${nome}</b></p><p>Exemplo: <b>${ex}</b></p>${btnOuvir(`${nome}. ${ex}`)}
        ${L === 'H' ? '<p class="mini">No início das palavras, o h não tem som: hipopótamo, hoje, hora.</p>' : ''}${'KWY'.includes(L) ? '<p class="mini">K, W e Y fazem parte do alfabeto desde o Acordo Ortográfico de 1990 (em vigor no Brasil desde 2009). Aparecem em nomes, símbolos e palavras estrangeiras.</p>' : ''}</div>
        <div class="cartao"><h3>O alfabeto</h3><p class="mini">São 26 letras: 5 vogais (a, e, i, o, u) e 21 consoantes. Toda sílaba tem pelo menos uma vogal.</p></div>`;
    }
    const [sep, ton, obs] = C.PALAVRAS[this.sel], w = sep.replace(/-/g, ''), c = this.classif();
    return `<div class="cartao destaque"><h2 class="letra-g">${w}</h2><p class="silabas">${sep.split('-').map((s, i) => i === ton ? `<b>${s}</b>` : s).join(' · ')}</p>${btnOuvir(w)}${btnOuvir(sep.replace(/-/g, ', '), '🔊 Sílaba por sílaba')}
      <table class="tabela"><tr><th>Número de sílabas</th><td>${c.n} — ${c.qtd}</td></tr><tr><th>Sílaba tônica</th><td>${sep.split('-')[ton]} — ${c.tipo}</td></tr><tr><th>Letras</th><td>${w.length} (${[...w].filter(ch => VOGAIS.test(ch)).length} vogais)</td></tr></table><p>${obs}</p></div>
      <div class="cartao"><h3>Regras de acentuação</h3><table class="tabela"><tr><th>Proparoxítonas</th><td>todas são acentuadas</td></tr><tr><th>Paroxítonas</th><td>acentuadas quando terminam em l, n, r, x, ps, i(s), us, um, uns, ã(s), ão(s) ou ditongo</td></tr><tr><th>Oxítonas</th><td>acentuadas quando terminam em a(s), e(s), o(s), em, ens</td></tr><tr><th>Monossílabos tônicos</th><td>acentuados quando terminam em a(s), e(s), o(s)</td></tr><tr><th>Hiatos</th><td>i e u tônicos, sozinhos na sílaba ou com s, são acentuados (sa-í-da, sa-ú-de)</td></tr></table></div>`;
  }
  ligarPainel(el) { ligarOuvir(el); const b = [...el.querySelectorAll('[data-falar]')].find(x => x.textContent.includes('Sílaba')); if (b) b.onclick = () => falar(b.dataset.falar, 0.6); }
  relogio() { return this.modo === 'alfabeto' ? `Letra ${C.ALFABETO[this.letra][0]}` : `${C.PALAVRAS[this.sel][0]} · ${this.classif().tipo}`; }
}

/* ======================= CLASSES DE PALAVRAS E ORAÇÃO ======================= */
const COR_TERMO = ['#4fb3ff', '#ff8a3d', '#3fd68f', '#e05ad8'];
export class Classes {
  constructor(app) { this.app = app; this.frase = 0; this.visao = 'classes'; this.sel = null; this.oculto = null; }
  texto() { const F = C.FRASES[this.frase]; return F.palavras.map((p, i) => p[0] + ((F.pont && F.pont[i]) || '')).join(' ') + F.fim; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const F = C.FRASES[this.frase]; this.blocos = [];
    const ws = F.palavras.map(([t]) => Math.max(0.9, t.length * 0.28 + 0.45)), gap = 0.18, total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); let x = -total / 2;
    F.palavras.forEach(([t, cl], i) => {
      let cor = C.CLASSES[cl][1];
      if (this.visao === 'sintaxe') { const k = F.termos.findIndex(([a, b]) => i >= a && i <= b); cor = k >= 0 ? COR_TERMO[k] : '#9aa3ad'; }
      if (this.oculto === i) cor = '#ffffff';
      const txt = t + ((F.pont && F.pont[i]) || '') + (i === F.palavras.length - 1 ? F.fim : '');
      const b = bloco(txt, cor, { w: ws[i] });
      b.position.set(x + ws[i] / 2, 0, 0); g.add(b); this.blocos.push(b); cena.clicavel(b, { i });
      if (this.visao === 'classes') cena.rotulo(this.oculto === i ? '?' : C.CLASSES[cl][0].toLowerCase(), 'evento tipo', new THREE.Vector3(x + ws[i] / 2, -0.62, 0));
      x += ws[i] + gap;
    });
    if (this.visao === 'sintaxe') F.termos.forEach(([a, b_, nome], k) => {
      const x0 = this.blocos[a].position.x - ws[a] / 2, x1 = this.blocos[b_].position.x + ws[b_] / 2;
      const chave = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: COR_TERMO[k] })); chave.position.set((x0 + x1) / 2, -0.7, 0); g.add(chave);
      cena.rotulo(nome, 'evento termo', new THREE.Vector3((x0 + x1) / 2, -0.8, 0));
    });
    cena.aoTocar = h => { if (h && h.dados.i != null) { this.sel = h.dados.i; this.app.atualizarPainel(); } };
    cena._anima = (dt, t) => this.blocos.forEach((b, i) => { b.position.y = i === this.sel ? 0.25 + Math.sin(t * 4) * 0.05 : 0; });
    cena.enquadrar(Math.max(2.6, total * 0.52), [0, 0.15, 1], [0, -0.25, 0]);
  }
  lateral() {
    return `<section><h3>Frase</h3>${lista('lFr', C.FRASES.map((f, i) => [i, f.palavras.map(p => p[0]).join(' ').slice(0, 34) + '…']), this.frase)}</section>
      <section><h3>Ver</h3>${seg('sVis', [['classes', 'Classes de palavras'], ['sintaxe', 'Termos da oração']], this.visao)}</section>`;
  }
  ligar(el) {
    ligarLista('lFr', v => { this.frase = +v; this.sel = null; this.oculto = null; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    ligarSeg('sVis', v => { this.visao = v; this.montar(); this.app.atualizarPainel(); }, el);
  }
  painel() {
    const F = C.FRASES[this.frase], usadas = [...new Set(F.palavras.map(p => p[1]))];
    const det = this.sel != null && this.oculto !== this.sel ? (() => { const [t, cl, d] = F.palavras[this.sel], K = C.CLASSES[cl]; return `<div class="cartao"><h3>"${t}"</h3><p><b style="color:${K[1]}">${K[0]}</b>${d ? ` — ${d}` : ''}</p><p class="mini">${K[0]}: ${K[2]}.</p></div>`; })() : '';
    return `<div class="cartao destaque"><h2>${esc(this.texto())}</h2>${btnOuvir(this.texto())}
      ${this.visao === 'classes' ? `<div class="legenda-tipos">${usadas.map(k => `<span><i style="background:${C.CLASSES[k][1]}"></i>${C.CLASSES[k][0]}</span>`).join('')}</div><p class="mini">Toque numa palavra para ver a classe e o detalhe.</p>`
        : `<table class="tabela">${F.termos.map(([a, b, n], k) => `<tr><th><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${COR_TERMO[k]}"></i> ${n}</th><td>${F.palavras.slice(a, b + 1).map(p => p[0]).join(' ')}</td></tr>`).join('')}</table><p class="mini">${F.extra}</p>`}</div>${det}
      <div class="cartao"><h3>As 10 classes de palavras</h3><table class="tabela">${Object.entries(C.CLASSES).filter(([k]) => k !== 'contracao').map(([, v]) => `<tr><th><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${v[1]}"></i> ${v[0]}</th><td>${v[2]}</td></tr>`).join('')}</table></div>`;
  }
  ligarPainel(el) { ligarOuvir(el); }
  relogio() { return this.visao === 'classes' ? 'Classes de palavras' : 'Termos da oração'; }
}

/* ======================= PONTUAÇÃO ======================= */
export class Pontuacao {
  constructor(app) { this.app = app; this.par = 0; this.lado = 'a'; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const P = C.PONTUACAO[this.par];
    [['a', 0.9], ['b', -0.9]].forEach(([k, y]) => {
      const txt = P[k], ativo = k === this.lado, partes = txt.match(/[^\s]+/g);
      const ws = partes.map(t => Math.max(0.8, t.length * 0.26 + 0.4)), total = ws.reduce((a, b) => a + b, 0) + 0.12 * (ws.length - 1); let x = -total / 2;
      partes.forEach((t, i) => {
        const temP = /[,.!?;:…]+$/.test(t) || t.endsWith('...');
        const b = bloco(t, ativo ? (temP ? '#ff8a3d' : '#4fb3ff') : (temP ? '#a8775a' : '#55687f'), { w: ws[i], h: 0.75, d: 0.35, alt: 0.45 });
        b.position.set(x + ws[i] / 2, y, ativo ? 0.3 : 0); g.add(b); cena.clicavel(b, { k });
        x += ws[i] + 0.12;
      });
      cena.rotulo(k === 'a' ? 'A' : 'B', 'evento', new THREE.Vector3(-total / 2 - 0.45, y + 0.3, 0));
    });
    cena.aoTocar = h => { if (h && h.dados.k) { this.lado = h.dados.k; falar(P[this.lado]); this.montar(); this.app.atualizarPainel(); } };
    cena.enquadrar(4.2, [0, 0.1, 1], [0, 0, 0]);
  }
  lateral() { return `<section><h3>Exemplos</h3>${lista('lPont', C.PONTUACAO.map((p, i) => [i, p.sinal, p.a]), this.par)}</section>`; }
  ligar(el) { ligarLista('lPont', v => { this.par = +v; this.lado = 'a'; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el); }
  painel() {
    const P = C.PONTUACAO[this.par];
    return `<div class="cartao destaque"><h2>Um sinal muda o sentido</h2>
      <div class="par-pont ${this.lado === 'a' ? 'ativo' : ''}"><b>A.</b> ${esc(P.a)} ${btnOuvir(P.a, '🔊')}<p class="mini">${P.ea}</p></div>
      <div class="par-pont ${this.lado === 'b' ? 'ativo' : ''}"><b>B.</b> ${esc(P.b)} ${btnOuvir(P.b, '🔊')}<p class="mini">${P.eb}</p></div></div>
      <div class="cartao"><h3>Para que servem os sinais</h3><table class="tabela"><tr><td>.</td><td>ponto final: encerra uma frase declarativa</td></tr><tr><td>?</td><td>interrogação: pergunta</td></tr><tr><td>!</td><td>exclamação: emoção, ordem, surpresa</td></tr><tr><td>,</td><td>vírgula: separa vocativo, aposto, itens de enumeração e algumas orações</td></tr><tr><td>;</td><td>ponto e vírgula: pausa maior que a vírgula</td></tr><tr><td>:</td><td>dois-pontos: anunciam enumeração, explicação ou fala</td></tr><tr><td>...</td><td>reticências: hesitação, suspense, ideia não concluída</td></tr><tr><td>—</td><td>travessão: marca a fala das personagens</td></tr></table></div>`;
  }
  ligarPainel(el) { ligarOuvir(el); }
  relogio() { return `Pontuação: ${C.PONTUACAO[this.par].sinal}`; }
}

/* ======================= POEMA ======================= */
const RIMAS = [{ re: /(á|lá|cá)[;.,]?$/i, cor: '#ff8a3d', nome: 'rima em -á' }, { re: /(flores|amores)[;.,]?$/i, cor: '#3fd68f', nome: 'rima em -ores' }];
export class Poema {
  constructor(app) { this.app = app; this.qual = 'cancao'; this.estrofe = 0; this.verRimas = true; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.paineis = [];
    const ests = this.qual === 'cancao' ? C.POEMA.estrofes : [C.QUADRINHAS[+this.qual.slice(1)].versos];
    const n = ests.length;
    ests.forEach((e, i) => {
      const ang = n > 1 ? (i - (n - 1) / 2) * 0.42 : 0, R = 7;
      const piv = new THREE.Group(); piv.position.set(Math.sin(ang) * R, 0, -Math.cos(ang) * R + R); piv.rotation.y = -ang; g.add(piv);
      const H = e.length * 0.42 + 0.5, fundo = new THREE.Mesh(new THREE.BoxGeometry(3.4, H, 0.08), M(i === this.estrofe ? 0xfff4dc : 0xe8e2d6, { roughness: 0.9 })); piv.add(fundo);
      e.forEach((v, k) => {
        const rimaC = this.verRimas && this.qual === 'cancao' ? RIMAS.find(r => r.re.test(v)) : null;
        const cv = document.createElement('canvas'), ctx = cv.getContext('2d'); cv.width = 1024; cv.height = 96;
        ctx.font = 'italic 500 46px Georgia, serif'; ctx.fillStyle = '#2b2118'; ctx.textBaseline = 'middle'; ctx.fillText(v, 20, 50);
        if (rimaC) { const pal = v.replace(/[;.,—]+$/, '').split(' ').pop(); const w0 = ctx.measureText(v.slice(0, v.lastIndexOf(pal))).width, w1 = ctx.measureText(pal).width; ctx.fillStyle = rimaC.cor; ctx.globalAlpha = 0.35; ctx.fillRect(20 + w0 - 4, 22, w1 + 8, 58); }
        const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.3), new THREE.MeshBasicMaterial({ map: t, transparent: true })); pl.position.set(0, H / 2 - 0.45 - k * 0.42, 0.05); piv.add(pl);
      });
      cena.clicavel(fundo, { e: i }); this.paineis.push(piv);
    });
    // palmeiras estilizadas ao fundo (só na Canção do Exílio)
    if (this.qual === 'cancao') for (const x of [-7, 7]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 4, 10), M(0x8a6a4a)); tr.position.set(x, -0.5, 3); tr.rotation.z = x > 0 ? 0.08 : -0.08; g.add(tr);
      for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.25, 2.2, 4), M(0x2f8a3f, { flatShading: true })); const a = k / 7 * Math.PI * 2; f.position.set(x + Math.cos(a) * 0.9, 1.6, 3 + Math.sin(a) * 0.9); f.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); g.add(f); }
    }
    cena.aoTocar = h => { if (h && h.dados.e != null) { this.estrofe = h.dados.e; this.montar(); this.app.atualizarPainel(); } };
    cena._anima = (dt, t) => this.paineis.forEach((p, i) => { p.position.y = i === this.estrofe ? 0.25 + Math.sin(t * 1.5) * 0.05 : 0; });
    const alvo = this.paineis[Math.min(this.estrofe, n - 1)].position, ang = n > 1 ? (Math.min(this.estrofe, n - 1) - (n - 1) / 2) * 0.42 : 0;
    cena.enquadrar(2.3, [-Math.sin(ang), 0.1, Math.cos(ang)], [alvo.x, 0.1, alvo.z]);
  }
  lateral() {
    return `<section><h3>Poema</h3>${lista('lPoe', [['cancao', 'Canção do Exílio', 'Gonçalves Dias · domínio público'], ...C.QUADRINHAS.map((q, i) => ['q' + i, q.titulo, 'quadrinha original'])], this.qual)}</section>
      ${this.qual === 'cancao' ? `<section><label class="campo"><input type="checkbox" id="cRim" ${this.verRimas ? 'checked' : ''}> Destacar rimas</label></section>` : ''}`;
  }
  ligar(el) {
    ligarLista('lPoe', v => { this.qual = v; this.estrofe = 0; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    const c = el.querySelector('#cRim'); if (c) c.onchange = e => { this.verRimas = e.target.checked; this.montar(); };
  }
  painel() {
    if (this.qual !== 'cancao') {
      const q = C.QUADRINHAS[+this.qual.slice(1)];
      return `<div class="cartao destaque"><h2>${q.titulo}</h2><p class="poema">${q.versos.map(esc).join('<br>')}</p>${btnOuvir(q.versos.join(' '))}
        <p class="mini">Quadrinha: estrofe de 4 versos. Aqui, o 1º verso rima com o 3º e o 2º com o 4º (esquema ABAB).</p></div>`;
    }
    const P = C.POEMA, e = P.estrofes[this.estrofe], tot = P.estrofes.reduce((s, x) => s + x.length, 0);
    return `<div class="cartao destaque"><p class="mini">${P.autor} · ${P.escola}</p><h2>${P.titulo}</h2><p class="poema">${e.map(esc).join('<br>')}</p>${btnOuvir(e.join(' '))}
      <table class="tabela"><tr><th>Estrofes</th><td>${P.estrofes.length} (${P.estrofes.map(x => x.length).join(', ')} versos)</td></tr><tr><th>Versos</th><td>${tot}</td></tr><tr><th>Metro</th><td>redondilha maior (7 sílabas poéticas)</td></tr></table></div>
      <div class="cartao"><h3>Contando sílabas poéticas</h3>${P.escansao.map(v => `<p class="escansao">${v.map(s => s.startsWith('(') ? `<span class="fora">${s}</span>` : `<span class="${s === s.toUpperCase() && /[A-ZÁ]/.test(s) ? 'ton' : ''}">${s}</span>`).join('')}</p>`).join('')}
      <p class="mini">Conta-se até a última sílaba tônica (em destaque); o que vem depois fica de fora. Vogais que se encontram entre palavras podem se juntar (elisão: "can-ta‿o").</p></div>
      <div class="cartao"><h3>Leitura</h3><p class="mini">Escrito em Coimbra (Portugal), em 1843, por um estudante com saudade do Brasil. O "lá" (Brasil) é sempre melhor que o "cá" (Portugal): a natureza da pátria é exaltada, traço da 1ª geração romântica. O poema inspirou dezenas de releituras, como as de Oswald de Andrade e Murilo Mendes.</p></div>`;
  }
  ligarPainel(el) { ligarOuvir(el); }
  relogio() { return this.qual === 'cancao' ? `Canção do Exílio · estrofe ${this.estrofe + 1}` : C.QUADRINHAS[+this.qual.slice(1)].titulo; }
}

/* ======================= FÁBULA ======================= */
function passaro(cor, corBarriga, bico) {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), M(cor)); corpo.scale.set(1.25, 1, 0.95); g.add(corpo);
  const barriga = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), M(corBarriga)); barriga.scale.set(1.1, 0.9, 0.9); barriga.position.set(0.08, -0.06, 0.08); g.add(barriga);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), M(cor)); cab.position.set(0.32, 0.25, 0); g.add(cab);
  const b = new THREE.Mesh(new THREE.ConeGeometry(0.05, bico, 8), M(0x3a2a1a)); b.rotation.z = -Math.PI / 2; b.position.set(0.52 + bico / 2 - 0.05, 0.22, 0); g.add(b);
  for (const z of [-0.12, 0.12]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M(0x111111)); o.position.set(0.42, 0.3, z); g.add(o); }
  const cauda = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.18), M(cor)); cauda.position.set(-0.42, 0.02, 0); cauda.rotation.z = 0.35; g.add(cauda);
  const asa = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10), M(new THREE.Color(cor).multiplyScalar(0.8).getHex())); asa.scale.set(1.2, 0.5, 0.3); asa.position.set(-0.05, 0.05, 0.28); g.add(asa); g.userData.asa = asa;
  return g;
}
export class Fabula {
  constructor(app) { this.app = app; this.parte = 0; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const cenaK = C.FABULA.partes[this.parte].cena, tempestade = cenaK === 'climax';
    const chao = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 0.3, 48), M(tempestade ? 0x2f4a2f : 0x4a8a3a, { roughness: 1 })); chao.position.y = -2.2; g.add(chao);
    // ipê
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, 4, 12), M(0x6b4a2a)); tronco.position.set(0, -0.2, -0.5); g.add(tronco);
    const galho = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 10), M(0x6b4a2a)); galho.rotation.z = Math.PI / 2; galho.position.set(0.4, 1.4, -0.3); g.add(galho);
    const flor = tempestade ? 0x8a7a3a : 0xffd23f;
    for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + Math.random() * 0.25, 0), M(flor, { flatShading: true })); f.position.set((Math.random() - 0.5) * 4, 2.4 + Math.random() * 1.2, -0.8 + (Math.random() - 0.5) * 1.6); g.add(f); }
    // casa de barro (forno)
    const casa = new THREE.Group(); const domo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(0xa0623a, { roughness: 0.95 })); domo.scale.set(1.3, 1, 1); casa.add(domo);
    const porta = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), M(0x2b1a10)); porta.position.set(0.45, 0.2, 0.3); porta.rotation.y = 0.9; casa.add(porta); casa.position.set(1.2, 1.5, -0.3); g.add(casa);
    // ninho de gravetos
    const ninho = new THREE.Group(); for (let i = 0; i < 18; i++) { const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6), M(0x8a6a3a)); gr.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); ninho.add(gr); }
    ninho.position.set(-1.1, tempestade || cenaK === 'desfecho' || cenaK === 'moral' ? -1.9 : 1.6, -0.3); g.add(ninho);
    const joao = passaro(0xb5733f, 0xe9c9a0, 0.18), bem = passaro(0x5a4a2a, 0xffd23f, 0.22);
    joao.position.set(1.5, 2.0, 0.3); g.add(joao);
    if (cenaK === 'inicio') bem.visible = false;
    if (cenaK === 'conflito') bem.position.set(-0.6, 1.85, 0.1);
    if (cenaK === 'climax') { bem.position.set(1.0, 1.75, 0.6); bem.rotation.y = -0.4; }
    if (cenaK === 'desfecho' || cenaK === 'moral') { bem.position.set(1.0, 2.0, 0.55); joao.position.set(1.6, 2.0, 0.45); }
    g.add(bem); this.aves = [joao, bem];
    // chuva e vento
    this.gotas = null;
    if (tempestade) { const N = 600, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 12; pos[i * 3 + 1] = Math.random() * 8 - 2; pos[i * 3 + 2] = (Math.random() - 0.5) * 6; } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); this.gotas = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x9fc8ff, size: 0.06 })); g.add(this.gotas); cena.luzes.forEach(l => l.intensity *= 0.5); cena.aoLimpar(() => cena.luzes.forEach(l => l.intensity *= 2)); }
    if (cenaK === 'moral') { const s = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd23f })); s.position.set(-4, 4, -3); g.add(s); }
    cena._anima = (dt, t) => {
      this.aves.forEach((a, i) => { a.userData.asa.rotation.x = Math.sin(t * (i ? 9 : 4)) * 0.3; a.position.y += Math.sin(t * 2 + i) * 0.0015; });
      if (this.gotas) { const p = this.gotas.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 7, x = p.getX(i) + dt * 2; if (y < -2) { y = 6; x = (Math.random() - 0.5) * 12; } p.setY(i, y); p.setX(i, x); } p.needsUpdate = true; ninho.rotation.z += dt * 0.3; }
    };
    cena.enquadrar(4.3, [0.2, 0.2, 1], [0, 0.9, 0]);
  }
  lateral() { return `<section><h3>Partes da narrativa</h3>${lista('lFab', C.FABULA.partes.map((p, i) => [i, `${i + 1}. ${p.nome}`]), this.parte)}</section><section><button class="btn bloco" id="fTudo">🔊 Ler a fábula inteira</button></section>`; }
  ligar(el) {
    ligarLista('lFab', v => { this.parte = +v; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    el.querySelector('#fTudo').onclick = () => falar(C.FABULA.titulo + '. ' + C.FABULA.partes.map(p => p.texto).join(' '));
  }
  painel() {
    const P = C.FABULA.partes[this.parte];
    return `<div class="cartao destaque"><p class="mini">${C.FABULA.titulo} · parte ${this.parte + 1} de ${C.FABULA.partes.length}</p><h2>${P.nome}</h2><p class="texto-fab">${esc(P.texto)}</p>${btnOuvir(P.texto)}
      <div class="linha-narr">${C.FABULA.partes.map((p, i) => `<span class="${i === this.parte ? 'ativo' : ''}">${p.nome}</span>`).join('')}</div></div>
      <div class="cartao"><h3>Elementos da narrativa</h3><table class="tabela">${C.FABULA.elementos.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table></div>
      <div class="cartao"><h3>O gênero fábula</h3><p class="mini">Narrativa curta, com animais que falam e agem como pessoas, e uma moral no final. Fábulas são contadas há milênios: muitas chegaram até nós atribuídas ao grego Esopo e ao francês La Fontaine. Esta foi escrita para a plataforma, com aves brasileiras.</p></div>`;
  }
  ligarPainel(el) { ligarOuvir(el); }
  relogio() { return `${C.FABULA.titulo}: ${C.FABULA.partes[this.parte].nome}`; }
}
