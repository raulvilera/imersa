/* =========================================================================
   Ágora 3D — Caverna, Dilemas éticos, Argumentos e Pensadores
   ========================================================================= */
import { THREE, placaTexto } from '../../_base/js/cena.js';
import { seg, ligarSeg, faixa, ligarFaixa, lista, ligarLista, esc } from '../../_base/js/shell.js';
import * as C from './conteudo.js';

const M = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.7, ...o });
const fAno = a => a < 0 ? `${-a} a.C.` : `${a}`;
function pessoa(cor = 0x8a7a6a, sentado = false) {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, sentado ? 0.35 : 0.6, 6, 12), M(cor)); corpo.position.y = sentado ? 0.45 : 0.75; corpo.castShadow = true; g.add(corpo);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), M(0xc9a27e)); cab.position.y = sentado ? 0.92 : 1.38; cab.castShadow = true; g.add(cab);
  return g;
}

/* ======================= CAVERNA ======================= */
const SILHUETAS = {
  vaso: () => { const s = new THREE.Shape(); s.moveTo(-0.15, 0); s.bezierCurveTo(-0.45, 0.2, -0.4, 0.55, -0.12, 0.7); s.lineTo(-0.15, 0.85); s.lineTo(0.15, 0.85); s.lineTo(0.12, 0.7); s.bezierCurveTo(0.4, 0.55, 0.45, 0.2, 0.15, 0); return s; },
  cavalo: () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(-0.45, 0.35); s.lineTo(-0.5, 0.55); s.lineTo(0.25, 0.6); s.lineTo(0.45, 0.95); s.lineTo(0.6, 0.85); s.lineTo(0.42, 0.55); s.lineTo(0.38, 0); s.lineTo(0.3, 0); s.lineTo(0.28, 0.35); s.lineTo(-0.35, 0.35); s.lineTo(-0.38, 0); return s; },
  arvore: () => { const s = new THREE.Shape(); s.moveTo(-0.06, 0); s.lineTo(-0.06, 0.35); s.lineTo(-0.4, 0.35); s.lineTo(0, 1.0); s.lineTo(0.4, 0.35); s.lineTo(0.06, 0.35); s.lineTo(0.06, 0); return s; },
  passaro: () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0.4); s.quadraticCurveTo(-0.2, 0.6, 0, 0.35); s.quadraticCurveTo(0.2, 0.6, 0.5, 0.4); s.quadraticCurveTo(0.2, 0.45, 0, 0.25); s.quadraticCurveTo(-0.2, 0.45, -0.5, 0.4); return s; },
};
export class Caverna {
  constructor(app) { this.app = app; this.etapa = 0; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.g = g;
    const r = cena.renderer; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const dentro = this.etapa <= 1 || this.etapa === 4;
    cena.luzes.forEach(l => l.visible = !dentro); cena.scene.environment = dentro ? null : cena.ambiente;
    if (!dentro) { cena.scene.background = new THREE.Color(0x9fd3ff); cena.aoLimpar(() => { cena.scene.background = null; }); }
    // caverna: chão, parede do fundo (tela das sombras) e abóbada
    const rocha = M(0x5a4a3c, { roughness: 1 }), parede = M(0xb9a68e, { roughness: 1 });
    const chao = new THREE.Mesh(new THREE.BoxGeometry(14, 0.2, 16), rocha); chao.position.set(0, -0.1, 0); chao.receiveShadow = true; g.add(chao);
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), parede); fundo.position.set(0, 3, -6); fundo.receiveShadow = true; g.add(fundo);
    const abob = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 16, 32, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0x3a3028, roughness: 1, side: THREE.BackSide })); abob.rotation.x = Math.PI / 2; abob.rotation.y = 0; abob.position.set(0, 0, 0); abob.scale.set(1, 1, 0.75); g.add(abob);
    // prisioneiros acorrentados, de costas para o fogo
    for (let i = 0; i < 5; i++) { const p = pessoa(0x6b5a4a, true); p.position.set(-3 + i * 1.5, 0, -2.5); p.rotation.y = Math.PI; g.add(p); const cor = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 16), M(0x777777, { metalness: 0.8 })); cor.rotation.x = Math.PI / 2; cor.position.set(-3 + i * 1.5, 0.3, -2.5); g.add(cor); }
    // mureta e passagem dos carregadores
    const mureta = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 0.3), rocha); mureta.position.set(0, 0.7, 0.8); mureta.castShadow = true; g.add(mureta);
    this.carreg = [];
    const tipos = Object.keys(SILHUETAS);
    for (let i = 0; i < 4; i++) {
      const c = pessoa(0x4a3a2a); c.position.set(-5 + i * 3, 0, 1.4); g.add(c);
      const sh = SILHUETAS[tipos[i]](), ob = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }), M(0x8a6a4a)); ob.castShadow = true;
      const vara = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2), M(0x6b4a2a)); vara.position.y = -0.4; ob.add(vara); ob.position.set(0, 2.2, 0); ob.scale.setScalar(0.9); c.add(ob);
      this.carreg.push(c);
    }
    // fogo: luz pontual que projeta as sombras na parede do fundo
    const fogo = new THREE.PointLight(0xffa040, 80, 40, 1.2); fogo.position.set(0, 2.0, 6); fogo.castShadow = true; fogo.shadow.mapSize.set(1024, 1024); fogo.shadow.bias = -0.002; g.add(fogo); this.fogo = fogo;
    const chama = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 12), new THREE.MeshBasicMaterial({ color: 0xffb347 })); chama.position.set(0, 0.55, 6.2); g.add(chama); this.chama = chama;
    const lenha = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.2, 12), M(0x3a2a1a)); lenha.position.set(0, 0.1, 6.2); g.add(lenha);
    g.add(new THREE.AmbientLight(0x403028, dentro ? 0.35 : 0.1));
    // saída: rampa até o mundo de fora
    const rampa = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.2, 8), rocha); rampa.position.set(4.5, 1.4, 9); rampa.rotation.x = -0.35; g.add(rampa);
    const fora = new THREE.Group(); fora.position.set(4.5, 2.8, 22); g.add(fora);
    const grama = new THREE.Mesh(new THREE.BoxGeometry(24, 0.2, 18), M(0x4a8a3a, { roughness: 1 })); fora.add(grama);
    const lago = new THREE.Mesh(new THREE.CircleGeometry(2.5, 40), new THREE.MeshStandardMaterial({ color: 0x4f8fd6, roughness: 0.05, metalness: 0.4 })); lago.rotation.x = -Math.PI / 2; lago.position.set(-3, 0.11, 2); fora.add(lago);
    for (const [x, z] of [[3, -2], [5, 3], [-6, -3]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.6), M(0x6b4a2a)); t.position.set(x, 0.8, z); fora.add(t); const c = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), M(0x2f7a3a)); c.position.set(x, 2, z); fora.add(c); }
    const sol = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff1a0 })); sol.position.set(0, 12, 14); fora.add(sol);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6c0, transparent: true, opacity: this.etapa === 3 ? 0.45 : 0.18 })); halo.position.copy(sol.position); fora.add(halo);
    // o prisioneiro libertado
    const lib = pessoa(0xd9b38c); g.add(lib); this.lib = lib;
    if (this.etapa === 0) lib.visible = false;
    if (this.etapa === 1) { lib.position.set(1.2, 0, 2.6); lib.rotation.y = 0; }
    if (this.etapa === 2) { lib.position.set(4.5, 1.6, 9.5); lib.rotation.y = 0; }
    if (this.etapa === 3) { lib.position.set(4.5 - 1, 2.9, 22); lib.rotation.y = 0; }
    if (this.etapa === 4) { lib.position.set(1.2, 0, -1.4); lib.rotation.y = Math.PI; }
    // câmera de cada etapa
    const cam = [[[0, 2.6, 3.2], [0, 2.4, -6]], [[-2.5, 2.4, -1.5], [0.5, 1.4, 3.5]], [[1.5, 3.5, 4], [4.5, 2.4, 13]], [[4.5, 5, 13], [4.5, 7, 34]], [[-1.5, 2.6, 2.6], [0.5, 1.5, -4]]][this.etapa];
    cena.camera.position.set(...cam[0]); cena.controls.target.set(...cam[1]); cena.camera.near = 0.1; cena.camera.far = 200; cena.camera.updateProjectionMatrix();
    this.t = 0;
    cena._anima = (dt, t) => {
      this.carreg.forEach((c, i) => { const x = ((-6 + i * 3 + t * 0.6) % 12 + 12) % 12 - 6; c.position.x = x; });
      this.fogo.intensity = 75 + Math.sin(t * 13) * 6 + Math.sin(t * 7.3) * 5; this.chama.scale.y = 1 + Math.sin(t * 11) * 0.08;
    };
  }
  lateral() { return `<section><h3>A alegoria, passo a passo</h3>${lista('lCav', C.CAVERNA.map((e, i) => [i, `${i + 1}. ${e.nome}`]), this.etapa)}</section><section><div class="acoes-prog"><button class="btn" id="cAnt">◀ Anterior</button><button class="btn pri" id="cProx">Próxima ▶</button></div></section>`; }
  ligar(el) {
    const ir = i => { this.etapa = Math.max(0, Math.min(C.CAVERNA.length - 1, i)); this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarLista('lCav', v => ir(+v), el); el.querySelector('#cAnt').onclick = () => ir(this.etapa - 1); el.querySelector('#cProx').onclick = () => ir(this.etapa + 1);
  }
  painel() {
    const E = C.CAVERNA[this.etapa];
    return `<div class="cartao destaque"><p class="mini">Platão · A República, livro VII · etapa ${this.etapa + 1} de ${C.CAVERNA.length}</p><h2>${E.nome}</h2><p class="texto-fil">${E.texto}</p><p><b>${E.ideia}</b></p></div>
      <div class="cartao"><h3>Para pensar</h3><p class="mini">${['Que "sombras" tomamos por realidade hoje? Pense em boatos, notícias falsas, filtros de redes sociais.', 'Por que é difícil mudar de opinião, mesmo diante de algo novo?', 'O que ajuda alguém a aprender aos poucos, sem desistir?', 'O que, para você, faz o mundo ficar compreensível?', 'Que responsabilidade tem quem descobre algo de levar esse conhecimento aos outros?'][this.etapa]}</p></div>
      <div class="cartao"><h3>Dois mundos</h3><table class="tabela"><tr><th>Mundo sensível</th><td>o que percebemos pelos sentidos: mutável, imperfeito (a caverna)</td></tr><tr><th>Mundo inteligível</th><td>as ideias, conhecidas pela razão: eternas e perfeitas (o lado de fora)</td></tr></table><p class="mini">O texto é uma paráfrase própria do trecho de Platão (c. 428–348 a.C.), escrito em forma de diálogo entre Sócrates e Glauco.</p></div>`;
  }
  relogio() { return `Alegoria da caverna · ${C.CAVERNA[this.etapa].nome}`; }
}

/* ======================= DILEMAS ======================= */
export class Dilemas {
  constructor(app) { this.app = app; this.modo = 'bonde'; this.alavanca = false; this.empurrar = false; this.decidido = false; this.rodadas = []; this.estA = 'olho'; this.estB = 'trai'; this.escolhaA = 'c'; this.escolhaB = 'c'; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    if (this.modo === 'prisioneiro') return this._prisioneiro(g);
    const chao = new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 16), M(0x5a7a4a, { roughness: 1 })); chao.position.y = -0.1; g.add(chao);
    const trilho = (pts) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); for (const off of [-0.35, 0.35]) { const p2 = c.getPoints(60).map(v => v.clone().add(new THREE.Vector3(0, 0, off))); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p2), 80, 0.04, 6), M(0x9aa3ad, { metalness: 0.7, roughness: 0.3 }))); } for (let i = 0; i <= 40; i++) { const p = c.getPoint(i / 40); const d = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 1.0), M(0x6b4a2a)); d.position.set(p.x, 0.02, p.z); g.add(d); } return c; };
    this.tPrinc = trilho([[-14, 0.08, 0], [-4, 0.08, 0], [4, 0.08, 0], [12, 0.08, 0]]);
    this.tDesvio = trilho([[-4, 0.08, 0], [0, 0.08, 0.5], [4, 0.08, 3], [12, 0.08, 4]]);
    // pessoas (figuras abstratas): 5 na linha principal, 1 no desvio
    for (let i = 0; i < 5; i++) { const p = pessoa(0x4f8fd6); p.position.set(9 + (i % 3) * 0.6, 0, -0.4 + Math.floor(i / 3) * 0.8); p.rotation.y = -Math.PI / 2; g.add(p); }
    const um = pessoa(0xe05a5a); um.position.set(9.5, 0, 3.8); um.rotation.y = -Math.PI / 2; g.add(um);
    // alavanca e você
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.5), M(0x333333)); base.position.set(-4, 0.15, -2.2); g.add(base);
    const hasta = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2), M(0xe05a5a)); hasta.position.set(-4, 0.75, -2.2); hasta.rotation.z = this.alavanca ? -0.6 : 0.6; g.add(hasta); cena.clicavel(hasta, { alav: true }); cena.clicavel(base, { alav: true });
    const voce = pessoa(0xffd23f); voce.position.set(-4.8, 0, -2.4); g.add(voce); cena.rotulo('você', 'evento', new THREE.Vector3(-4.8, 1.8, -2.4));
    if (this.modo === 'passarela') {
      const pass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 6), M(0x8a8f99)); pass.position.set(4, 3, 0); g.add(pass);
      for (const z of [-3, 3]) { const pil = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3, 0.3), M(0x6b6f78)); pil.position.set(4, 1.5, z); g.add(pil); }
      const grande = pessoa(0x9a6ae0); grande.scale.setScalar(1.25); grande.position.set(4, 3.07, 0.6); g.add(grande); cena.rotulo('pessoa na passarela', 'evento', new THREE.Vector3(4, 5, 0.6));
      voce.position.set(4, 3.07, -0.8); base.visible = hasta.visible = false;
    }
    // bonde
    const bonde = new THREE.Group(); const cx = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 1.2), M(0xf2c14e, { roughness: 0.4 })); cx.position.y = 0.85; bonde.add(cx);
    const jan = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 1.22), M(0x2b3f5a)); jan.position.y = 1.1; bonde.add(jan); g.add(bonde); this.bonde = bonde;
    this.t = 0;
    const desvia = this.modo === 'bonde' && this.alavanca, para = this.modo === 'passarela' && this.empurrar;
    cena._anima = dt => {
      if (!this.decidido) { const p = this.tPrinc.getPoint(0); this.bonde.position.set(p.x, 0.1, p.z); return; }
      this.t = Math.min(1, this.t + dt * 0.18);
      // o bonde para antes de alcançar as pessoas: a simulação mostra apenas a decisão
      const lim = para ? 0.55 : 0.78, u = Math.min(this.t, lim), curva = desvia && u > 0.38 ? this.tDesvio : this.tPrinc, uu = desvia && u > 0.38 ? (u - 0.38) / 0.62 * 0.85 : u;
      const p = curva.getPoint(uu), q = curva.getPoint(Math.min(1, uu + 0.01)); this.bonde.position.set(p.x, 0.1, p.z); this.bonde.rotation.y = -Math.atan2(q.z - p.z, q.x - p.x);
    };
    cena.aoTocar = h => { if (h && h.dados.alav && this.modo === 'bonde' && !this.decidido) { this.alavanca = !this.alavanca; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); } };
    cena.enquadrar(10, [-0.3, 0.75, 1], [1, 0.5, 0.8]);
  }
  _prisioneiro(g) {
    const cena = this.app.cena, P = C.PRISIONEIRO;
    const celulas = [['cc', -1.3, -1.3], ['ct', 1.3, -1.3], ['tc', -1.3, 1.3], ['tt', 1.3, 1.3]];
    const ult = this.rodadas.length ? this.rodadas[this.rodadas.length - 1] : null, atual = ult ? ult.a + ult.b : this.escolhaA + this.escolhaB;
    celulas.forEach(([k, x, z]) => {
      const [a, b] = P[k], on = k === atual;
      const c = new THREE.Mesh(new THREE.BoxGeometry(2.4, on ? 0.6 : 0.3, 2.4), M(on ? 0xffd23f : 0x2c3a52, { roughness: 0.5 })); c.position.set(x, (on ? 0.6 : 0.3) / 2, z); g.add(c);
      // pilhas: altura = anos de prisão
      for (const [s, anos, cor] of [[-0.5, a, 0x4fb3ff], [0.5, b, 0xff8a3d]]) { if (!anos) continue; const pil = new THREE.Mesh(new THREE.BoxGeometry(0.5, anos * 0.25, 0.5), M(cor)); pil.position.set(x + s, (on ? 0.6 : 0.3) + anos * 0.125, z); g.add(pil); }
      cena.rotulo(`A: ${a} ${a === 1 ? 'ano' : 'anos'} · B: ${b} ${b === 1 ? 'ano' : 'anos'}`, 'evento', new THREE.Vector3(x, (on ? 0.6 : 0.3) + Math.max(a, b) * 0.25 + 0.5, z));
    });
    cena.rotulo('B coopera (cala)', 'evento eixo', new THREE.Vector3(-1.3, 0.1, -2.9)); cena.rotulo('B trai (delata)', 'evento eixo', new THREE.Vector3(1.3, 0.1, -2.9));
    cena.rotulo('A coopera', 'evento eixo', new THREE.Vector3(-3.3, 0.1, -1.3)); cena.rotulo('A trai', 'evento eixo', new THREE.Vector3(-3.3, 0.1, 1.3));
    cena.enquadrar(4.6, [0, 1.3, 1], [0, 0.6, 0.2]);
  }
  lateral() {
    let h = `<section><h3>Dilema</h3>${seg('sDil', [['bonde', 'Bonde'], ['passarela', 'Passarela'], ['prisioneiro', 'Prisioneiro']], this.modo)}</section>`;
    if (this.modo === 'bonde') h += `<section><p class="mini">Um bonde sem freio vai em direção a cinco pessoas. Você pode puxar a alavanca e desviá-lo para outro trilho, onde há uma pessoa.</p>${seg('sAlav', [[0, 'Não puxar'], [1, 'Puxar a alavanca']], +this.alavanca)}<button class="btn pri bloco" id="dDec" style="margin-top:8px">${this.decidido ? '⟲ Recomeçar' : 'Decidir'}</button></section>`;
    if (this.modo === 'passarela') h += `<section><p class="mini">Agora não há alavanca. Você está numa passarela. A única forma de parar o bonde seria empurrar uma pessoa grande nos trilhos.</p>${seg('sEmp', [[0, 'Não empurrar'], [1, 'Empurrar']], +this.empurrar)}<button class="btn pri bloco" id="dDec" style="margin-top:8px">${this.decidido ? '⟲ Recomeçar' : 'Decidir'}</button></section>`;
    if (this.modo === 'prisioneiro') h += `<section><h3>Uma rodada</h3><p class="mini" style="margin-bottom:4px">Prisioneiro A</p>${seg('sA', [['c', 'Cooperar'], ['t', 'Trair']], this.escolhaA)}<p class="mini" style="margin:6px 0 4px">Prisioneiro B</p>${seg('sB', [['c', 'Cooperar'], ['t', 'Trair']], this.escolhaB)}</section>
      <section><h3>Jogo repetido (10 rodadas)</h3><p class="mini">Estratégia de A</p><select id="eA" class="campo-num" style="width:100%">${Object.entries(C.ESTRATEGIAS).map(([k, e]) => `<option value="${k}" ${k === this.estA ? 'selected' : ''}>${e[0]}</option>`).join('')}</select><p class="mini" style="margin-top:6px">Estratégia de B</p><select id="eB" class="campo-num" style="width:100%">${Object.entries(C.ESTRATEGIAS).map(([k, e]) => `<option value="${k}" ${k === this.estB ? 'selected' : ''}>${e[0]}</option>`).join('')}</select><button class="btn pri bloco" id="dJogar" style="margin-top:8px">Jogar 10 rodadas</button></section>`;
    return h;
  }
  ligar(el) {
    const re = () => { this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarSeg('sDil', v => { this.modo = v; this.decidido = false; this.rodadas = []; re(); }, el);
    ligarSeg('sAlav', v => { this.alavanca = v === '1'; this.decidido = false; re(); }, el);
    ligarSeg('sEmp', v => { this.empurrar = v === '1'; this.decidido = false; re(); }, el);
    const d = el.querySelector('#dDec'); if (d) d.onclick = () => { this.decidido = !this.decidido; re(); };
    ligarSeg('sA', v => { this.escolhaA = v; this.rodadas = []; re(); }, el); ligarSeg('sB', v => { this.escolhaB = v; this.rodadas = []; re(); }, el);
    const eA = el.querySelector('#eA'); if (eA) { eA.onchange = () => { this.estA = eA.value; }; el.querySelector('#eB').onchange = e => { this.estB = e.target.value; }; }
    const j = el.querySelector('#dJogar'); if (j) j.onclick = () => {
      const hA = [], hB = []; this.rodadas = [];
      for (let i = 0; i < 10; i++) { const a = C.ESTRATEGIAS[this.estA][1](hB.map(x => [x])), b = C.ESTRATEGIAS[this.estB][1](hA.map(x => [x])); hA.push(a); hB.push(b); this.rodadas.push({ a, b }); }
      this.montar(); this.app.atualizarPainel();
    };
  }
  painel() {
    const teorias = (o) => `<div class="cartao"><h3>O que diriam as teorias éticas</h3><table class="tabela"><tr><th>Consequencialismo (Bentham, Mill)</th><td>${o[0]}</td></tr><tr><th>Deontologia (Kant)</th><td>${o[1]}</td></tr><tr><th>Ética das virtudes (Aristóteles)</th><td>${o[2]}</td></tr></table><p class="mini">Não existe uma resposta "oficial". O objetivo do dilema é tornar visíveis os princípios que usamos para decidir.</p></div>`;
    if (this.modo === 'bonde') return `<div class="cartao destaque"><h2>O dilema do bonde</h2><p>${this.decidido ? (this.alavanca ? 'Você puxou a alavanca: o bonde foi para o desvio. Cinco pessoas se salvam; uma é atingida.' : 'Você não interferiu: o bonde seguiu na linha principal. Cinco pessoas são atingidas; uma se salva.') : 'Escolha na lateral (ou toque na alavanca) e depois em Decidir.'}</p><p class="mini">Proposto por Philippa Foot (1967) e batizado de "trolley problem" por Judith Jarvis Thomson (1976). Na simulação, o bonde para antes de chegar: o que importa é a decisão.</p></div>
      ${teorias(['Puxar: uma perda é menor que cinco. O que conta é o resultado.', 'Dividida: desviar não usa a pessoa como meio, apenas redireciona um perigo; muitos kantianos aceitam, mas há quem veja nisso escolher quem morre.', 'Pergunta como agiria uma pessoa prudente e justa, considerando a situação concreta.'])}`;
    if (this.modo === 'passarela') return `<div class="cartao destaque"><h2>A variante da passarela</h2><p>${this.decidido ? (this.empurrar ? 'Você empurrou: o bonde para. Cinco pessoas se salvam, mas uma pessoa foi usada para isso.' : 'Você não empurrou: cinco pessoas são atingidas.') : 'O resultado numérico é o mesmo do bonde: uma vida contra cinco. Mas muita gente que puxaria a alavanca não empurraria. Por quê?'}</p><p class="mini">Variante proposta por Judith Jarvis Thomson (1985).</p></div>
      ${teorias(['Se só os resultados importam, empurrar equivale a puxar a alavanca.', 'Empurrar usa uma pessoa apenas como meio: é proibido, mesmo para salvar cinco.', 'Pergunta o que esse ato faria do caráter de quem o pratica.'])}`;
    const P = C.PRISIONEIRO, tot = this.rodadas.reduce((s, r) => [s[0] + P[r.a + r.b][0], s[1] + P[r.a + r.b][1]], [0, 0]);
    return `<div class="cartao destaque"><h2>Dilema do prisioneiro</h2><p>Dois suspeitos, presos em salas separadas, não podem conversar. Cada um pode cooperar com o outro (ficar calado) ou trair (delatar).</p>
      <table class="tabela"><tr><th></th><th>B coopera</th><th>B trai</th></tr><tr><th>A coopera</th><td>1 e 1 ano</td><td>A: 10 · B: livre</td></tr><tr><th>A trai</th><td>A: livre · B: 10</td><td>5 e 5 anos</td></tr></table>
      <p class="mini">Seja qual for a escolha do outro, trair dá uma pena menor para quem trai. Mas, se os dois traem, ficam pior (5 anos) do que se os dois cooperassem (1 ano). Formulado em 1950 por Merrill Flood e Melvin Dresher; a história dos prisioneiros é de Albert Tucker.</p></div>
      ${this.rodadas.length ? `<div class="cartao"><h3>10 rodadas: ${C.ESTRATEGIAS[this.estA][0]} × ${C.ESTRATEGIAS[this.estB][0]}</h3><p class="rodadas">${this.rodadas.map(r => `<span class="${r.a}">${r.a === 'c' ? 'C' : 'T'}</span>`).join('')} ← A<br>${this.rodadas.map(r => `<span class="${r.b}">${r.b === 'c' ? 'C' : 'T'}</span>`).join('')} ← B</p><p>Total de anos: <b>A ${tot[0]}</b> · <b>B ${tot[1]}</b> (menos é melhor)</p>
        <p class="mini">Nos torneios organizados por Robert Axelrod (1980), a estratégia "olho por olho" (começar cooperando e depois repetir o último lance do outro) teve o melhor desempenho: é gentil, retribui a traição e perdoa.</p></div>` : ''}`;
  }
  relogio() { return { bonde: 'Dilema do bonde', passarela: 'Dilema da passarela', prisioneiro: 'Dilema do prisioneiro' }[this.modo]; }
}

/* ======================= ARGUMENTOS ======================= */
export class Argumentos {
  constructor(app) { this.app = app; this.modo = 'logica'; this.arg = 0; this.cisnes = 0; }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g);
    if (this.modo === 'inducao') return this._cisnes(g);
    const A = C.ARGUMENTOS[this.arg];
    const disco = (r, cor, x = 0, z = 0, y = 0) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 64), new THREE.MeshStandardMaterial({ color: cor, transparent: true, opacity: 0.55, roughness: 0.4 })); d.position.set(x, y, z); g.add(d); const b = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 80), M(cor)); b.rotation.x = Math.PI / 2; b.position.set(x, y + 0.07, z); g.add(b); return d; };
    const univ = new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 6.5), M(0x22303f)); univ.position.y = -0.1; g.add(univ);
    disco(2.6, 0x3fd68f); cena.rotulo(A.B, 'evento conj', new THREE.Vector3(0, 0.2, -2.3));
    if (A.pos === 'dois') { disco(0.9, 0x4fb3ff, -1, 0.3, 0.1); disco(0.9, 0xff8a3d, 1, 0.3, 0.1); cena.rotulo(A.A, 'evento conj', new THREE.Vector3(-1, 0.3, 0.3)); cena.rotulo(A.A2, 'evento conj', new THREE.Vector3(1, 0.3, 0.3)); }
    else { disco(1.2, 0x4fb3ff, -0.5, 0.2, 0.1); cena.rotulo(A.A, 'evento conj', new THREE.Vector3(-0.5, 0.3, -0.6)); }
    // o elemento x e onde ele pode estar
    const ponto = (x, z, cor = 0xffd23f, fantasma = false) => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 14), new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: fantasma ? 0.2 : 0.6, transparent: fantasma, opacity: fantasma ? 0.5 : 1 })); p.position.set(x, 0.35, z); g.add(p); return p; };
    if (A.pos === 'A') { ponto(-0.5, 0.3); cena.rotulo(A.x, 'evento', new THREE.Vector3(-0.5, 0.6, 0.3)); }
    if (A.pos === 'fora') { ponto(3.4, 1.8); cena.rotulo(A.x, 'evento', new THREE.Vector3(3.4, 0.6, 1.8)); }
    if (A.pos === 'B?') { ponto(-0.5, 0.3, 0xffd23f, true); ponto(1.5, 1.2, 0xffd23f, true); cena.rotulo('pode estar aqui…', 'evento', new THREE.Vector3(-0.5, 0.6, 0.3)); cena.rotulo('…ou aqui', 'evento', new THREE.Vector3(1.5, 0.6, 1.2)); }
    if (A.pos === 'naoA?') { ponto(1.5, 1.2, 0xffd23f, true); ponto(3.4, 1.8, 0xffd23f, true); cena.rotulo('pode estar aqui…', 'evento', new THREE.Vector3(1.5, 0.6, 1.2)); cena.rotulo('…ou aqui', 'evento', new THREE.Vector3(3.4, 0.6, 1.8)); }
    cena.enquadrar(4, [0, 1.6, 1], [0, 0, 0.3]);
  }
  _cisnes(g) {
    const cena = this.app.cena;
    const lago = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.1, 64), new THREE.MeshStandardMaterial({ color: 0x3f7fc0, roughness: 0.1, metalness: 0.3 })); g.add(lago);
    const cisne = (cor) => { const s = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 14), M(cor, { roughness: 0.4 })); c.scale.set(1.4, 0.7, 0.9); c.position.y = 0.2; s.add(c); const pesc = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 20, Math.PI * 0.9), M(cor, { roughness: 0.4 })); pesc.position.set(0.35, 0.45, 0); pesc.rotation.z = 0.3; s.add(pesc); const cab = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), M(cor)); cab.position.set(0.58, 0.72, 0); s.add(cab); const bico = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 8), M(cor === 0xffffff ? 0xff8a3d : 0xd42a2a)); bico.rotation.z = -Math.PI / 2; bico.position.set(0.7, 0.7, 0); s.add(bico); return s; };
    const n = Math.min(this.cisnes, 40);
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = 1.2 + (i % 8) * 0.7; const s = cisne(0xffffff); s.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r); s.rotation.y = -a; g.add(s); }
    if (this.negro) { const s = cisne(0x151515); s.position.set(0, 0.05, 0); s.scale.setScalar(1.3); g.add(s); cena.rotulo('cisne negro (Austrália, 1697)', 'evento', new THREE.Vector3(0, 1.4, 0)); }
    cena.enquadrar(6.5, [0, 1.2, 1], [0, 0, 0]);
  }
  lateral() {
    let h = `<section><h3>Raciocínio</h3>${seg('sArg', [['logica', 'Dedução'], ['inducao', 'Indução']], this.modo)}</section>`;
    if (this.modo === 'logica') h += `<section>${lista('lArg', C.ARGUMENTOS.map((a, i) => [i, a.nome, a.valido ? 'válido' : 'falácia']), this.arg)}</section>`;
    else h += `<section><div class="acoes-prog"><button class="btn pri" id="aObs">Observar +10 cisnes</button><button class="btn" id="aNeg">Viajar à Austrália</button><button class="btn" id="aZer">⟲</button></div></section>`;
    return h;
  }
  ligar(el) {
    const re = () => { this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); };
    ligarSeg('sArg', v => { this.modo = v; re(); }, el);
    ligarLista('lArg', v => { this.arg = +v; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el);
    const o = el.querySelector('#aObs'); if (o) { o.onclick = () => { this.cisnes += 10; re(); }; el.querySelector('#aNeg').onclick = () => { this.negro = true; re(); }; el.querySelector('#aZer').onclick = () => { this.cisnes = 0; this.negro = false; re(); }; }
  }
  painel() {
    if (this.modo === 'inducao') return `<div class="cartao destaque"><h2>Todos os cisnes são brancos?</h2><p>Cisnes observados: <b>${this.cisnes}</b>, todos brancos${this.negro ? ', e um negro' : ''}.</p>
      <p>${this.negro ? 'Basta um único cisne negro para mostrar que "todos os cisnes são brancos" é falso. Para os europeus, isso aconteceu em 1697, quando a expedição de Willem de Vlamingh encontrou cisnes negros na Austrália.' : 'Por mais cisnes brancos que observemos, a lógica não garante que o próximo será branco. Esse é o problema da indução, discutido por David Hume no século XVIII.'}</p></div>
      <div class="cartao"><h3>Popper e a falseabilidade</h3><p class="mini">Karl Popper (1902–1994) propôs que nenhuma quantidade de confirmações prova uma teoria, mas uma única observação contrária pode refutá-la. Por isso, uma boa teoria científica precisa dizer o que <b>não</b> deveria acontecer: precisa ser falseável.</p></div>`;
    const A = C.ARGUMENTOS[this.arg];
    return `<div class="cartao destaque"><p class="mini">${A.valido ? 'Argumento válido' : 'Falácia (argumento inválido)'}</p><h2>${A.nome}</h2><ol class="premissas">${A.p.map(x => `<li>${x}</li>`).join('')}</ol><p class="conclusao ${A.valido ? 'ok' : 'er'}">${A.c}</p><p class="mini">${A.exp}</p></div>
      <div class="cartao"><h3>Validade × verdade</h3><p class="mini">Um argumento é <b>válido</b> quando a conclusão decorre necessariamente das premissas. Isso não garante que as premissas sejam verdadeiras: "Todo peixe voa; o tubarão é peixe; logo, o tubarão voa" é válido, mas tem uma premissa falsa. Um argumento válido com premissas verdadeiras é chamado de <b>sólido</b> (ou cogente).</p></div>`;
  }
  relogio() { return this.modo === 'logica' ? C.ARGUMENTOS[this.arg].nome : 'O problema da indução'; }
}

/* ======================= ÁGORA (pensadores) ======================= */
export class Agora {
  constructor(app) { this.app = app; this.sel = 4; this.lista = [...C.FILOSOFOS].sort((a, b) => a.n - b.n); }
  montar() {
    const cena = this.app.cena; cena.limpar();
    const g = new THREE.Group(); cena.raiz.add(g); this.cols = [];
    const piso = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 0.3, 64), M(0xd9cbb0, { roughness: 0.9 })); piso.position.y = -0.15; g.add(piso);
    const marm = M(0xf2ede3, { roughness: 0.5 }), dest = M(0xffd27a, { roughness: 0.4, emissive: 0x3a2a00 });
    // colunas em espiral do tempo: ângulo cresce com o ano de nascimento
    const n0 = -650, n1 = 1920, N = this.lista.length;
    this.lista.forEach((f, i) => {
      const u = i / (N - 1), ang = -Math.PI * 0.95 + u * Math.PI * 1.9, r = 8.5;
      const x = Math.sin(ang) * r, z = -Math.cos(ang) * r;
      const h = 2.2 + ((f.m - f.n) / 100) * 2.2; // altura proporcional à duração da vida
      const col = new THREE.Group(); col.position.set(x, 0, z); g.add(col);
      const fuste = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, h, 20), i === this.sel ? dest : marm); fuste.position.y = h / 2 + 0.2; col.add(fuste);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 0.85), marm); base.position.y = 0.1; col.add(base);
      const capitel = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.18, 0.8), marm); capitel.position.y = h + 0.29; col.add(capitel);
      cena.clicavel(col, { i }); this.cols.push(col);
      cena.rotulo(`${f.nome}<br><small>${fAno(f.n)}</small>`, 'evento pensador', new THREE.Vector3(x, h + 0.75, z), () => Math.abs(i - this.sel) <= 2);
    });
    // marcadores de época no chão
    for (const [nome, ano] of [['Antiguidade', -400], ['Idade Média', 1000], ['Modernidade', 1650], ['Contemporânea', 1880]]) {
      const i = this.lista.findIndex(f => f.n >= ano); const u = Math.max(0, i) / (N - 1), ang = -Math.PI * 0.95 + u * Math.PI * 1.9;
      cena.rotulo(nome, 'evento epoca', new THREE.Vector3(Math.sin(ang) * 11, 0.1, -Math.cos(ang) * 11));
    }
    cena.aoTocar = h => { if (h && h.dados.i != null) { this.sel = h.dados.i; this.montar(); this.app.atualizarLateral(); this.app.atualizarPainel(); this.app.atualizarRelogio(); } };
    const c = this.cols[this.sel].position;
    cena.enquadrar(7, [c.x * 0.15, 0.55, -c.z * 0.15 + 1], [c.x * 0.45, 2, c.z * 0.45]);
  }
  lateral() { return `<section><h3>Pensadores</h3>${lista('lFil', this.lista.map((f, i) => [i, f.nome, `${f.aprox ? 'c. ' : ''}${fAno(f.n)} – ${fAno(f.m)}`]), this.sel)}</section>`; }
  ligar(el) { ligarLista('lFil', v => { this.sel = +v; this.montar(); this.app.atualizarPainel(); this.app.atualizarRelogio(); }, el); }
  painel() {
    const f = this.lista[this.sel], ant = this.lista[this.sel - 1], prox = this.lista[this.sel + 1];
    return `<div class="cartao destaque"><p class="mini">${f.regiao}</p><h2>${f.nome}</h2><p class="mini">${f.aprox ? 'c. ' : ''}${fAno(f.n)} – ${fAno(f.m)}${f.aprox ? ' (datas aproximadas)' : ''}</p><p class="texto-fil">${f.ideia}</p></div>
      <div class="cartao"><h3>Na linha do tempo</h3><p class="mini">${ant ? `Antes: <b>${ant.nome}</b> (${fAno(ant.n)}). ` : ''}${prox ? `Depois: <b>${prox.nome}</b> (${fAno(prox.n)}).` : ''}</p><p class="mini">As colunas estão em ordem de nascimento; a altura de cada uma é proporcional à duração da vida. Os pensadores são representados por colunas, sem retratos.</p></div>`;
  }
  relogio() { return this.lista[this.sel].nome; }
}
