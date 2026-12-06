/* =========================================================================
   Ateliê 3D — Cor, Perspectiva, Luz e sombra, Escultura e Movimentos
   ========================================================================= */
import { THREE, placaTexto } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, lista, ligarLista, esc } from '../../_base/js/shell.js';
import * as C from './conteudo.js';

const nf = (x, d = 1) => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: d });
const hex = c => '#' + c.getHexString();
function nomeCor(r, g, b) {
  // nomes para as combinações típicas das misturas (valores de 0 a 1)
  const on = v => v > 0.5, off = v => v < 0.15;
  if (on(r) && on(g) && on(b)) return 'branco'; if (off(r) && off(g) && off(b)) return 'preto';
  if (on(r) && on(g) && off(b)) return 'amarelo'; if (on(r) && off(g) && on(b)) return 'magenta'; if (off(r) && on(g) && on(b)) return 'ciano';
  if (on(r) && off(g) && off(b)) return 'vermelho'; if (off(r) && on(g) && off(b)) return 'verde'; if (off(r) && off(g) && on(b)) return 'azul';
  return 'mistura intermediária';
}

/* ======================= COR ======================= */
export class Cor {
  constructor(app) { this.app = app; this.modo = 'luz'; this.I = { r: 1, g: 1, b: 1 }; this.F = { c: 1, m: 1, y: 1 }; this.sel = 0; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    if (this.modo === 'luz') this._luz(g); else if (this.modo === 'pigmento') this._pigmento(g); else this._circulo(g);
  }
  _luz(g) {
    const cena = this.app.cena;
    cena.luzes.forEach(l => l.visible = false); cena.scene.environment = null; cena.renderer.toneMapping = THREE.NoToneMapping;
    const parede = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshLambertMaterial({ color: 0xffffff })); g.add(parede);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshLambertMaterial({ color: 0x777777 })); chao.rotation.x = -Math.PI / 2; chao.position.set(0, -4.5, 4); g.add(chao);
    g.add(new THREE.AmbientLight(0xffffff, 0.02));
    this.spots = {};
    const defs = { r: [0xff0000, -1.1, 0.75], g: [0x00ff00, 1.1, 0.75], b: [0x0000ff, 0, -1.1] };
    for (const [k, [cor, x, y]] of Object.entries(defs)) {
      const s = new THREE.SpotLight(cor, 0, 30, 0.2, 0.35, 0); s.position.set(x * 2.2, y * 2.2, 11); s.target.position.set(x, y, 0);
      g.add(s, s.target); this.spots[k] = s;
      const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 0.7, 20), new THREE.MeshBasicMaterial({ color: cor })); lan.position.copy(s.position); lan.lookAt(s.target.position); lan.rotateX(Math.PI / 2); g.add(lan);
    }
    this.aplicarLuz();
    cena.enquadrarCaixa(14, 9, [0, 0, 1], [0, 0, 0], 1.0);
  }
  aplicarLuz() { for (const k of ['r', 'g', 'b']) this.spots[k].intensity = this.I[k] * 900; }
  _pigmento(g) {
    const c = document.createElement('canvas'); c.width = 900; c.height = 600; this.cvP = c;
    this.texP = new THREE.CanvasTexture(c); this.texP.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshBasicMaterial({ map: this.texP, toneMapped: false })); g.add(m);
    this.desenharPigmento();
    this.app.cena.enquadrarCaixa(12, 8, [0, 0, 1], [0, 0, 0], 1.02);
  }
  desenharPigmento() {
    const c = this.cvP, g = c.getContext('2d'), W = c.width, H = c.height, img = g.createImageData(W, H), d = img.data;
    const C0 = [[330, 250, 'c'], [570, 250, 'm'], [450, 420, 'y']], R = 190, R2 = R * R;
    // filtros subtrativos: ciano absorve vermelho, magenta absorve verde, amarelo absorve azul
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let r = 1, gg = 1, b = 1;
      for (const [cx, cy, k] of C0) if ((x - cx) ** 2 + (y - cy) ** 2 < R2) { const f = this.F[k]; if (k === 'c') r *= 1 - f; if (k === 'm') gg *= 1 - f; if (k === 'y') b *= 1 - f; }
      const i = (y * W + x) * 4; d[i] = r * 250; d[i + 1] = gg * 250; d[i + 2] = b * 250; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.font = '600 26px system-ui'; g.fillStyle = '#333'; g.textAlign = 'center';
    g.fillText('ciano', 200, 110); g.fillText('magenta', 700, 110); g.fillText('amarelo', 450, 640 - 40);
    this.texP.needsUpdate = true;
  }
  _circulo(g) {
    const N = 12, cena = this.app.cena; this.fatias = [];
    C.CIRCULO.forEach((cor, i) => {
      const a0 = Math.PI / 2 - i * 2 * Math.PI / N, a1 = a0 - 2 * Math.PI / N;
      const s = new THREE.Shape(); s.absarc(0, 0, 4, a0, a1, true); s.absarc(0, 0, 1.8, a1, a0, false);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 24 }), new THREE.MeshStandardMaterial({ color: cor[1], roughness: 0.55 }));
      g.add(m); cena.clicavel(m, { i }); this.fatias.push(m);
      const am = (a0 + a1) / 2, l = placaTexto(cor[0], { cor: '#ffffff', px: 44, larg: 0.32, fundo: 'rgba(0,0,0,.45)' }); l.position.set(Math.cos(am) * 4.75, Math.sin(am) * 4.75, 0.3); g.add(l);
    });
    cena.aoTocar = h => { if (h && h.dados.i != null) { this.sel = h.dados.i; this.destacar(); this.app.atualizarPainel(); } };
    this.destacar();
    cena.enquadrarCaixa(11.5, 11.5, [0, -0.25, 1], [0, 0, 0]);
  }
  destacar() { const comp = (this.sel + 6) % 12; this.fatias.forEach((m, i) => { m.position.z = i === this.sel || i === comp ? 0.5 : 0; m.material.emissive.setScalar(i === this.sel || i === comp ? 0.12 : 0); }); }
  lateral() {
    let h = `<section><h3>Tipo de mistura</h3>${seg('sCor', [['luz', 'Luz (RGB)'], ['pigmento', 'Pigmento (CMY)'], ['circulo', 'Círculo']], this.modo)}</section>`;
    if (this.modo === 'luz') h += `<section><h3>Lanternas</h3>${faixa('iR', 'Vermelho', 0, 1, 0.05, this.I.r, v => Math.round(v * 100) + '%')}${faixa('iG', 'Verde', 0, 1, 0.05, this.I.g, v => Math.round(v * 100) + '%')}${faixa('iB', 'Azul', 0, 1, 0.05, this.I.b, v => Math.round(v * 100) + '%')}</section>`;
    if (this.modo === 'pigmento') h += `<section><h3>Filtros (tintas transparentes)</h3>${faixa('fC', 'Ciano', 0, 1, 0.05, this.F.c, v => Math.round(v * 100) + '%')}${faixa('fM', 'Magenta', 0, 1, 0.05, this.F.m, v => Math.round(v * 100) + '%')}${faixa('fY', 'Amarelo', 0, 1, 0.05, this.F.y, v => Math.round(v * 100) + '%')}</section>`;
    if (this.modo === 'circulo') h += `<section><p class="mini">Toque numa cor do círculo: ela e sua complementar (do lado oposto) se destacam.</p></section>`;
    return h;
  }
  ligar(el) {
    ligarSeg('sCor', v => { this.modo = v; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    const p = v => Math.round(v * 100) + '%';
    for (const [id, k] of [['iR', 'r'], ['iG', 'g'], ['iB', 'b']]) ligarFaixa(id, v => { this.I[k] = v; this.aplicarLuz(); this.app.atualizarPainel(); }, p);
    for (const [id, k] of [['fC', 'c'], ['fM', 'm'], ['fY', 'y']]) ligarFaixa(id, v => { this.F[k] = v; this.desenharPigmento(); this.app.atualizarPainel(); }, p);
  }
  painel() {
    if (this.modo === 'luz') {
      const { r, g, b } = this.I, cor = new THREE.Color(r, g, b);
      return `<div class="cartao destaque"><h2>Mistura aditiva (luz)</h2><p>As cores-luz primárias são <b>vermelho, verde e azul</b> (RGB). Somando luzes, a cor fica mais clara: as três juntas formam o <b>branco</b>.</p>
        <table class="tabela"><tr><td>vermelho + verde</td><td>amarelo</td></tr><tr><td>vermelho + azul</td><td>magenta</td></tr><tr><td>verde + azul</td><td>ciano</td></tr><tr><td>as três</td><td>branco</td></tr></table>
        <p style="margin-top:10px">No centro, agora: <span style="display:inline-block;width:18px;height:18px;border-radius:4px;vertical-align:-3px;background:${hex(cor)};border:1px solid #888"></span> <b>${nomeCor(r, g, b)}</b></p></div>
        <div class="cartao"><h3>Onde isso acontece</h3><p class="mini">Telas de celular, TV e computador formam todas as cores com pontinhos vermelhos, verdes e azuis. Na iluminação de teatro e shows, refletores coloridos se misturam da mesma forma.</p></div>`;
    }
    if (this.modo === 'pigmento') return `<div class="cartao destaque"><h2>Mistura subtrativa (pigmento)</h2><p>Tintas e filtros <b>absorvem</b> parte da luz. Cada camada tira uma cor: ciano absorve o vermelho, magenta absorve o verde, amarelo absorve o azul. Por isso, misturando pigmentos, a cor fica mais escura.</p>
      <table class="tabela"><tr><td>ciano + magenta</td><td>azul</td></tr><tr><td>ciano + amarelo</td><td>verde</td></tr><tr><td>magenta + amarelo</td><td>vermelho</td></tr><tr><td>os três</td><td>quase preto</td></tr></table></div>
      <div class="cartao"><h3>Primárias: depende do sistema</h3><p class="mini">Na impressão (gráficas, impressoras), as primárias são ciano, magenta e amarelo (CMY, com o preto: CMYK). Na tradição da pintura e no ensino de arte, usa-se muitas vezes vermelho, amarelo e azul (RYB). Na luz, vermelho, verde e azul (RGB).</p></div>`;
    const c = C.CIRCULO[this.sel], comp = C.CIRCULO[(this.sel + 6) % 12];
    return `<div class="cartao destaque"><h2>Círculo cromático</h2><p>Escolhida: <b>${c[0]}</b> (${c[2]}). Complementar: <b>${comp[0]}</b>, do lado oposto.</p>
      <p class="mini">Cores complementares lado a lado criam o maior contraste. Cores vizinhas (análogas) criam harmonia.</p>
      <table class="tabela"><tr><th>Primárias (RYB)</th><td>vermelho, amarelo, azul</td></tr><tr><th>Secundárias</th><td>laranja, verde, violeta</td></tr><tr><th>Terciárias</th><td>misturas de uma primária com uma secundária vizinha</td></tr>
      <tr><th>Quentes</th><td>vermelhos, laranjas, amarelos</td></tr><tr><th>Frias</th><td>azuis, verdes, violetas</td></tr></table></div>`;
  }
  relogio() { return { luz: 'Mistura aditiva: três lanternas sobre uma parede branca', pigmento: 'Mistura subtrativa: filtros transparentes sobre luz branca', circulo: 'Círculo cromático tradicional (RYB)' }[this.modo]; }
}

/* ======================= PERSPECTIVA ======================= */
export class Perspectiva {
  constructor(app) { this.app = app; this.tipo = '1'; this.olho = 1.6; this.linhas = true; this.giro = 0; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x3a4a3a, roughness: 1 })); chao.rotation.x = -Math.PI / 2; g.add(chao);
    const rua = new THREE.Mesh(new THREE.PlaneGeometry(6, 400), new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.9 })); rua.rotation.x = -Math.PI / 2; rua.position.set(0, 0.01, -150); g.add(rua);
    for (let z = 0; z > -300; z -= 6) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 2.5), new THREE.MeshBasicMaterial({ color: 0xf0e6a0 })); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.02, z); g.add(f); }
    this.caixas = [];
    const cores = [0xc9705a, 0xd8b26a, 0x6a9ac9, 0x9ac97a, 0xb98ad1];
    if (this.tipo === '3') {
      const t = new THREE.Mesh(new THREE.BoxGeometry(6, 40, 6), new THREE.MeshStandardMaterial({ color: 0x8aa6c8, roughness: 0.6 })); t.position.set(0, 20, -8); g.add(t); this.caixas.push(t);
    } else for (let i = 0; i < 10; i++) for (const lado of [-1, 1]) {
      const h = 3 + ((i * 7 + (lado > 0 ? 3 : 0)) % 5) * 1.4, w = 4, d = 6;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: cores[(i + (lado > 0 ? 2 : 0)) % 5], roughness: 0.7 }));
      m.position.set(lado * 6, h / 2, -i * 9 - 4); g.add(m); this.caixas.push(m);
    }
    // câmera fixa conforme o tipo de perspectiva (a órbita fica livre para explorar)
    const cam = cena.camera; cam.fov = 55; cam.near = 0.1; cam.far = 2000; cam.updateProjectionMatrix();
    if (this.tipo === '1') { cam.position.set(0, this.olho, 8); cena.controls.target.set(0, this.olho, -50); }
    else if (this.tipo === '2') { cam.position.set(14, this.olho, 10); cena.controls.target.set(6, this.olho, 2); if (this.caixas.length) { this.caixas.forEach(c => c.visible = false); const b = new THREE.Mesh(new THREE.BoxGeometry(5, 6, 5), new THREE.MeshStandardMaterial({ color: 0xd8b26a, roughness: 0.7 })); b.position.set(0, 3, 0); b.rotation.y = Math.PI / 4; g.add(b); this.caixas = [b]; cam.position.set(0, this.olho, 15); cena.controls.target.set(0, this.olho, 0); cam.fov = 80; cam.updateProjectionMatrix(); } }
    else { cam.position.set(6, this.olho, 6); cena.controls.target.set(0, 26, -8); }
    cena.controls.enablePan = false; cena.controls.enableRotate = false; cena.controls.enableZoom = false;
    this.alvo0 = cena.controls.target.clone(); this.aplicarGiro();
    // camada 2D para pontos de fuga
    const cv = document.createElement('canvas'); cv.className = 'sobreposicao'; document.querySelector('.palco-area').appendChild(cv); this.cv = cv;
    cena.aoLimpar(() => { cv.remove(); cena.camera.fov = 40; cena.camera.updateProjectionMatrix(); });
    cena._anima = () => this.desenhar();
  }
  aplicarGiro() { const c = this.app.cena, d = this.alvo0.clone().sub(c.camera.position); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.giro * Math.PI / 180); c.controls.target.copy(c.camera.position).add(d); }
  proj(v) { const c = this.app.cena, p = v.clone().project(c.camera), el = c.renderer.domElement; return { x: (p.x + 1) / 2 * el.clientWidth, y: (1 - p.y) / 2 * el.clientHeight, ok: p.z < 1 && p.z > -1 }; }
  pf(dir) { const c = this.app.cena.camera; const v = c.position.clone().addScaledVector(dir.clone().normalize(), 1e5); const toCam = dir.clone().normalize().dot(c.getWorldDirection(new THREE.Vector3())); const p = this.proj(v); p.ok = toCam > 0.01; return p; }
  desenhar() {
    const cv = this.cv, el = this.app.cena.renderer.domElement, W = el.clientWidth, H = el.clientHeight;
    if (cv.width !== W * 2) { cv.width = W * 2; cv.height = H * 2; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H);
    if (!this.linhas) return;
    // linha do horizonte: altura dos olhos
    const cam = this.app.cena.camera, fw = cam.getWorldDirection(new THREE.Vector3()); fw.y = 0;
    if (fw.lengthSq() > 1e-6) { const h = this.pf(fw); if (h.ok) { g.strokeStyle = '#ffd166'; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(0, h.y); g.lineTo(W, h.y); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffd166'; g.font = '600 13px system-ui'; g.fillText('linha do horizonte (altura dos olhos)', 10, h.y - 8); } }
    // pontos de fuga das direções das arestas das caixas
    const dirs = [];
    for (const c of this.caixas) { c.updateMatrixWorld(); const q = c.getWorldQuaternion(new THREE.Quaternion()); for (const d of [[1, 0, 0], [0, 0, 1], [0, 1, 0]]) dirs.push(new THREE.Vector3(...d).applyQuaternion(q)); }
    const vps = [];
    for (const d of dirs) for (const s of [1, -1]) { const dd = d.clone().multiplyScalar(s); const p = this.pf(dd); if (p.ok && Math.abs(p.x) < W * 6 && Math.abs(p.y) < H * 6 && !vps.some(v => Math.hypot(v.x - p.x, v.y - p.y) < 3)) vps.push({ ...p, dir: dd }); }
    // linhas das quinas até os pontos de fuga
    g.lineWidth = 1.2;
    for (const c of this.caixas) {
      const bx = c.geometry.parameters, cs = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) cs.push(new THREE.Vector3(sx * bx.width / 2, sy * bx.height / 2, sz * bx.depth / 2).applyMatrix4(c.matrixWorld));
      for (const v of vps) for (const p of cs) { const a = this.proj(p); if (!a.ok) continue; g.strokeStyle = 'rgba(255,107,138,.45)'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(v.x, v.y); g.stroke(); }
    }
    for (const v of vps) { g.fillStyle = '#ff6b8a'; g.beginPath(); g.arc(v.x, v.y, 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 13px system-ui'; g.fillText('PF', v.x + 9, v.y - 8); }
    this.nPF = vps.length;
  }
  lateral() {
    return `<section><h3>Tipo de perspectiva</h3>${lista('lPer', [['1', 'Com 1 ponto de fuga', 'olhando de frente para a rua'], ['2', 'Com 2 pontos de fuga', 'olhando para a quina de um prédio'], ['3', 'Com 3 pontos de fuga', 'olhando para cima, para uma torre']], this.tipo)}</section>
      <section><h3>Observador</h3>${faixa('rOlho', 'Altura dos olhos (m)', 0.3, 20, 0.1, this.olho, v => nf(v))}
      <label class="chave"><span>Linhas de construção</span><input type="checkbox" id="cLin" ${this.linhas ? 'checked' : ''}></label>
      ${faixa('rGiro', 'Girar o olhar', -40, 40, 1, this.giro, v => v + '°')}<p class="mini">Gire o olhar: os pontos de fuga se movem junto, sempre sobre a linha do horizonte.</p></section>`;
  }
  ligar(el) {
    ligarLista('lPer', v => { this.tipo = v; this.giro = 0; this.olho = v === '3' ? 1.6 : this.olho; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    ligarFaixa('rOlho', v => { this.olho = v; const c = this.app.cena; const dy = v - c.camera.position.y; c.camera.position.y += dy; if (this.tipo !== '3') this.alvo0.y += dy; this.aplicarGiro(); }, v => nf(v));
    ligarFaixa('rGiro', v => { this.giro = v; this.aplicarGiro(); }, v => v + '°');
    document.getElementById('cLin').onchange = e => { this.linhas = e.target.checked; };
  }
  painel() {
    return `<div class="cartao destaque"><h2>Perspectiva linear</h2><p>Linhas paralelas que se afastam de nós parecem se encontrar num <b>ponto de fuga</b>. Os pontos de fuga das linhas horizontais ficam sempre na <b>linha do horizonte</b>, que está na altura dos nossos olhos.</p>
      ${{ 1: '<p><b>1 ponto de fuga:</b> olhando de frente, as linhas que vão para o fundo convergem num só ponto; as linhas horizontais e verticais da fachada continuam paralelas.</p>', 2: '<p><b>2 pontos de fuga:</b> vendo um prédio pela quina, as arestas horizontais convergem para dois pontos na linha do horizonte, um de cada lado.</p>', 3: '<p><b>3 pontos de fuga:</b> olhando para cima, até as linhas verticais convergem, para um terceiro ponto fora do horizonte.</p>' }[this.tipo]}
      <p class="mini">Mude a altura dos olhos: a linha do horizonte acompanha você. Deitado no chão, ela desce; do alto de um prédio, ela sobe.</p></div>
      <div class="cartao"><h3>Um pouco de história</h3><p class="mini">A perspectiva com ponto de fuga foi sistematizada no Renascimento italiano: o arquiteto Filippo Brunelleschi fez demonstrações por volta de 1415–1420, e Leon Battista Alberti a descreveu no tratado "Da pintura", de 1435.</p></div>`;
  }
  relogio() { return `Perspectiva com ${this.tipo} ponto${this.tipo === '1' ? '' : 's'} de fuga · olhos a ${nf(this.olho)} m`; }
}

/* ======================= LUZ E SOMBRA ======================= */
const FORMAS = {
  estrela: () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 1, a = Math.PI / 2 + i * Math.PI / 5; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)); } return s; },
  passaro: () => { const s = new THREE.Shape(); s.moveTo(-1.1, 0.1); s.quadraticCurveTo(-0.5, 0.7, 0, 0.15); s.quadraticCurveTo(0.5, 0.7, 1.1, 0.1); s.quadraticCurveTo(0.5, 0.35, 0, -0.05); s.quadraticCurveTo(-0.5, 0.35, -1.1, 0.1); return s; },
  casa: () => new THREE.Shape([new THREE.Vector2(-0.8, -0.8), new THREE.Vector2(0.8, -0.8), new THREE.Vector2(0.8, 0.2), new THREE.Vector2(0, 0.95), new THREE.Vector2(-0.8, 0.2)]),
  circulo: () => { const s = new THREE.Shape(); s.absarc(0, 0, 0.8, 0, Math.PI * 2); return s; },
};
export class Sombras {
  constructor(app) { this.app = app; this.forma = 'passaro'; this.dLuz = 3; this.duas = false; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    cena.luzes.forEach(l => l.visible = false); cena.scene.environment = null; cena.renderer.shadowMap.enabled = true; cena.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    g.add(new THREE.AmbientLight(0xffffff, 0.08));
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 1 })); tela.position.z = -6; tela.receiveShadow = true; g.add(tela);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), new THREE.MeshStandardMaterial({ color: 0x3b332a, roughness: 1 })); chao.rotation.x = -Math.PI / 2; chao.position.set(0, -5, 1); g.add(chao);
    const fig = new THREE.Mesh(new THREE.ExtrudeGeometry(FORMAS[this.forma](), { depth: 0.04, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x222222 })); fig.castShadow = true; fig.position.z = 0; g.add(fig);
    const vara = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4, 8), new THREE.MeshStandardMaterial({ color: 0x6b4a2a })); vara.position.set(0, -2.9, 0); g.add(vara);
    this.luzes = [];
    const mk = (cor, x) => { const l = new THREE.PointLight(cor, 60, 0, 2); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; g.add(l); const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshBasicMaterial({ color: cor })); g.add(b); this.luzes.push({ l, b, x }); };
    if (this.duas) { mk(0xff3030, -0.6); mk(0x30ff60, 0.6); } else mk(0xfff4dd, 0);
    this.posicionar();
    cena.enquadrarCaixa(16, 10.5, [0.55, 0.25, 1], [0, 0, -2]);
  }
  posicionar() { for (const x of this.luzes) { x.l.position.set(x.x, 0, this.dLuz); x.b.position.copy(x.l.position); x.l.intensity = 25 * (this.dLuz + 6) ** 2 / 20; } }
  get escala() { return (this.dLuz + 6) / this.dLuz; }   // distância luz–tela ÷ distância luz–objeto
  lateral() {
    return `<section><h3>Figura</h3>${seg('sForma', [['passaro', 'Pássaro'], ['estrela', 'Estrela'], ['casa', 'Casa'], ['circulo', 'Círculo']], this.forma)}</section>
      <section><h3>Lanterna</h3>${faixa('rDL', 'Distância da lanterna até a figura (m)', 0.8, 12, 0.1, this.dLuz, v => nf(v))}
      <label class="chave"><span>Duas lanternas coloridas</span><input type="checkbox" id="cDuas" ${this.duas ? 'checked' : ''}></label>
      <p class="mini">A tela está sempre a 6 m da figura.</p></section>`;
  }
  ligar(el) {
    ligarSeg('sForma', v => { this.forma = v; this.montar(); }, el);
    ligarFaixa('rDL', v => { this.dLuz = v; this.posicionar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, v => nf(v));
    document.getElementById('cDuas').onchange = e => { this.duas = e.target.checked; this.montar(); this.app.atualizarPainel(); };
  }
  painel() {
    return `<div class="cartao destaque"><h2>Luz e sombra</h2><p>A luz anda em linha reta. A sombra é a região onde a figura bloqueia essa luz.</p>
      <dl class="kv"><dt>Lanterna → figura</dt><dd>${nf(this.dLuz)} m</dd><dt>Lanterna → tela</dt><dd>${nf(this.dLuz + 6)} m</dd><dt>A sombra fica</dt><dd>${nf(this.escala, 2)} vezes maior que a figura</dd></dl>
      <p class="formula-mat">ampliação = distância lanterna–tela ÷ distância lanterna–figura</p>
      <p class="mini">Aproximando a lanterna, a sombra cresce e as bordas ficam mais nítidas ou borradas conforme o tamanho da fonte de luz.</p></div>
      ${this.duas ? `<div class="cartao"><h3>Sombras coloridas</h3><p class="mini">Onde a figura bloqueia a luz vermelha, só chega a verde (sombra verde) — e vice-versa. Onde as duas luzes chegam, elas se somam e dão amarelo (mistura aditiva).</p></div>` : ''}
      <div class="cartao"><h3>Teatro de sombras</h3><p class="mini">Arte tradicional em vários países, como o wayang kulit da Indonésia (Patrimônio Imaterial da Humanidade pela UNESCO) e o teatro de sombras chinês. Os artistas controlam o tamanho das figuras mudando a distância até a luz.</p></div>`;
  }
  relogio() { return `Sombra ${nf(this.escala, 2)}× maior que a figura`; }
}

/* ======================= ESCULTURA (torno) ======================= */
const MATERIAIS = {
  argila: { nome: 'Argila crua', m: () => new THREE.MeshStandardMaterial({ color: 0xb4704a, roughness: 0.9 }) },
  terracota: { nome: 'Cerâmica (terracota)', m: () => new THREE.MeshStandardMaterial({ color: 0xc96b3c, roughness: 0.7 }) },
  marmore: { nome: 'Mármore', m: () => new THREE.MeshPhysicalMaterial({ color: 0xf2f0ea, roughness: 0.25, clearcoat: 0.5 }) },
  bronze: { nome: 'Bronze', m: () => new THREE.MeshStandardMaterial({ color: 0xb08040, roughness: 0.3, metalness: 1 }) },
  vidro: { nome: 'Vidro', m: () => new THREE.MeshPhysicalMaterial({ color: 0xbfe8ff, roughness: 0.05, transmission: 0.95, thickness: 0.4, ior: 1.5 }) },
};
export class Escultura {
  constructor(app) { this.app = app; this.raios = [0.9, 1.4, 1.7, 1.5, 0.9, 0.6, 0.75, 1.0]; this.mat = 'terracota'; this.giro = true; this.esp = 0.12; }
  perfil() {
    const H = 5, n = this.raios.length, ext = [], pts = [];
    const curva = new THREE.SplineCurve(this.raios.map((r, i) => new THREE.Vector2(r, i / (n - 1) * H)));
    for (const p of curva.getPoints(64)) ext.push(new THREE.Vector2(Math.max(0.05, p.x), p.y));
    // parede com espessura: sobe por fora, desce por dentro
    pts.push(new THREE.Vector2(0.001, 0)); for (const p of ext) pts.push(p);
    for (let i = ext.length - 1; i >= 0; i--) { const p = ext[i]; pts.push(new THREE.Vector2(Math.max(0.02, p.x - this.esp), Math.max(this.esp, p.y))); }
    pts.push(new THREE.Vector2(0.001, this.esp));
    return { pts, ext, H };
  }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    const mesa = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.3, 64), new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.8 })); mesa.position.y = -0.15; g.add(mesa);
    this.peca = new THREE.Mesh(new THREE.BufferGeometry(), MATERIAIS[this.mat].m()); g.add(this.peca);
    this.refazer();
    cena.enquadrar(4.4, [0.7, 0.45, 1], [0, 2.4, 0]);
    cena._anima = dt => { if (this.giro) this.peca.rotation.y += dt * 0.7; };
  }
  refazer() { const { pts } = this.perfil(); this.peca.geometry.dispose(); this.peca.geometry = new THREE.LatheGeometry(pts, 96); this.peca.geometry.computeVertexNormals(); }
  volumes() {
    // volume do material (integral de π(R² − r²) dy) e capacidade interna, pela fórmula do sólido de revolução
    const { ext, H } = this.perfil(); let mat = 0, cap = 0;
    for (let i = 1; i < ext.length; i++) {
      const a = ext[i - 1], b = ext[i], dy = b.y - a.y, R = (a.x + b.x) / 2, r = Math.max(0, R - this.esp), y = (a.y + b.y) / 2;
      if (y < this.esp) { mat += Math.PI * R * R * dy; continue; }
      mat += Math.PI * (R * R - r * r) * dy; cap += Math.PI * r * r * dy;
    }
    return { mat, cap, H };
  }
  lateral() {
    return `<section><h3>Perfil da peça (raio em cada altura)</h3>${this.raios.slice().reverse().map((r, k) => { const i = this.raios.length - 1 - k; return faixa('r' + i, i === this.raios.length - 1 ? 'Boca' : i === 0 ? 'Base' : `Altura ${i}`, 0.2, 2.4, 0.05, r, v => nf(v, 2)); }).join('')}</section>
      <section><h3>Material</h3>${lista('lMat', Object.entries(MATERIAIS).map(([k, m]) => [k, m.nome]), this.mat)}
      ${faixa('rEsp', 'Espessura da parede', 0.05, 0.4, 0.01, this.esp, v => nf(v, 2))}
      <label class="chave"><span>Girar o torno</span><input type="checkbox" id="cGiro" ${this.giro ? 'checked' : ''}></label></section>`;
  }
  ligar(el) {
    this.raios.forEach((_, i) => ligarFaixa('r' + i, v => { this.raios[i] = v; this.refazer(); this.app.atualizarPainel(); }, v => nf(v, 2)));
    ligarFaixa('rEsp', v => { this.esp = v; this.refazer(); this.app.atualizarPainel(); }, v => nf(v, 2));
    ligarLista('lMat', v => { this.mat = v; this.peca.material = MATERIAIS[v].m(); this.app.atualizarPainel(); }, el);
    document.getElementById('cGiro').onchange = e => { this.giro = e.target.checked; };
  }
  painel() {
    const v = this.volumes(), dm = 10; // 1 unidade = 1 dm (10 cm)
    return `<div class="cartao destaque"><h2>Torno de oleiro</h2><p>No torno, a argila gira e o artista modela uma forma simétrica em volta de um eixo. Ajuste o raio em cada altura e a parede da peça.</p>
      <dl class="kv"><dt>Altura</dt><dd>${nf(v.H * dm, 0)} cm</dd><dt>Material usado</dt><dd>${nf(v.mat, 2)} L</dd><dt>Capacidade (cabe dentro)</dt><dd>${nf(v.cap, 2)} L</dd></dl>
      <p class="mini">Considerando 1 unidade = 10 cm. Volumes calculados pela soma de fatias circulares (sólido de revolução): 1 dm³ = 1 litro.</p></div>
      <div class="cartao"><h3>Escultura: somar ou tirar</h3><p class="mini">Na <b>modelagem</b> (argila, cera), o artista adiciona e empurra material. No <b>entalhe</b> (pedra, madeira), retira material de um bloco. Na <b>fundição</b> (bronze), o metal derretido é despejado num molde. A cerâmica marajoara, produzida na Ilha de Marajó (PA) por povos indígenas, é um dos grandes exemplos de arte em argila no Brasil.</p></div>`;
  }
  relogio() { return `Escultura em ${MATERIAIS[this.mat].nome.toLowerCase()}`; }
}

/* ======================= MOVIMENTOS ======================= */
export class Movimentos {
  constructor(app) { this.app = app; this.sel = 0; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.blocos = [];
    const M = C.MOVIMENTOS, n = M.length;
    M.forEach((m, i) => {
      const a = i / n * Math.PI * 1.6 - Math.PI * 0.8, R = 9, x = Math.sin(a) * R, z = -Math.cos(a) * R + 6;
      const h = 1.2 + (i % 3) * 0.5;
      const b = new THREE.Mesh(new THREE.BoxGeometry(1.4, h, 1.4), new THREE.MeshStandardMaterial({ color: m.cor, roughness: 0.5 }));
      b.position.set(x, h / 2, z); g.add(b); cena.clicavel(b, { i }); this.blocos.push(b);
      cena.rotulo(`<b>${esc(m.nome)}</b><br><small>${esc(m.quando)}</small>`, 'evento', new THREE.Vector3(x, h + 0.5, z));
    });
    const chao = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: 0x2a2530, roughness: 1 })); chao.rotation.x = -Math.PI / 2; g.add(chao);
    cena.aoTocar = h => { if (h && h.dados.i != null) { this.sel = h.dados.i; this.app.atualizarPainel(); this.app.atualizarLateral(); this.app.atualizarRelogio(); } };
    cena._anima = (dt, t) => this.blocos.forEach((b, i) => { b.rotation.y = i === this.sel ? t : 0; b.material.emissive.setScalar(i === this.sel ? 0.18 : 0); });
    cena.enquadrar(12, [0, 0.75, 1], [0, 1, 2]);
  }
  lateral() { return `<section><h3>Movimentos e manifestações</h3>${lista('lMov', C.MOVIMENTOS.map((m, i) => [i, m.nome, m.quando]), this.sel)}</section>`; }
  ligar(el) { ligarLista('lMov', v => { this.sel = +v; this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el); }
  painel() {
    const m = C.MOVIMENTOS[this.sel];
    return `<div class="cartao destaque"><h2 style="color:${m.cor}">${m.nome}</h2><p class="muted" style="margin:0 0 8px">${m.quando} · ${m.onde}</p>
      <h4>Características</h4><ul style="margin:0;padding-left:18px">${m.traços.map(t => `<li>${t}</li>`).join('')}</ul>
      <h4>Artistas</h4><p>${m.artistas}</p>${m.extra ? `<p class="mini">${m.extra}</p>` : ''}</div>
      <div class="cartao"><p class="mini">As obras não são reproduzidas aqui. Procure-as nos sites oficiais dos museus, muitos com acervo on-line aberto, e compare com as características descritas.</p></div>`;
  }
  relogio() { return `<b>${C.MOVIMENTOS[this.sel].nome}</b> · ${C.MOVIMENTOS[this.sel].quando}`; }
}
