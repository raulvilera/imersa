/* English World 3D — configuração do simulador */
import { iniciarSimulador } from '../../_base/js/shell.js';
import { Palavras, Horas, Cidade, Frases, horaPorExtenso, montarFrase, falar } from './modulos.js';
import * as C from './conteudo.js';

const embaralhar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

/* Desafio 1: What is this? — o objeto fica em destaque, sem a palavra */
function itensPalavras() {
  const r = [];
  for (const tema of ['comida', 'escola', 'animais', 'corpo', 'tempo', 'formas']) {
    const itens = C.TEMAS[tema].itens;
    for (const i of embaralhar([...itens.keys()]).slice(0, 2)) {
      const outros = embaralhar(itens.filter((_, k) => k !== i)).slice(0, 3).map(x => x[0]);
      r.push({ p: 'What is this? <span class="mini">(veja o objeto em destaque)</span>', o: [itens[i][0], ...outros], c: 0, e: `${itens[i][0]} = ${itens[i][2]}.`,
        antes: app => { Object.assign(app.M.palavras, { tema, sel: i, oculto: true }); app.modo('palavras'); } });
    }
  }
  return r;
}
/* Desafio 2: What time is it? */
function itensHoras() {
  const r = [];
  for (let k = 0; k < 10; k++) {
    const h = 1 + Math.floor(Math.random() * 11), m = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][Math.floor(Math.random() * 12)];
    const certo = horaPorExtenso(h, m).britanico, ops = new Set([certo]);
    for (const [hh, mm] of [[h, (m + 30) % 60], [(h % 12) + 1, m], [h, 60 - m === 60 ? 0 : 60 - m], [(h + 10) % 12 + 1, m], [h, (m + 15) % 60]]) { const t = horaPorExtenso(hh, mm).britanico; if (ops.size < 4) ops.add(t); }
    r.push({ p: 'What time is it?', o: [...ops], c: 0, e: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} → ${certo}`,
      antes: app => { const H = app.M.horas; H.definir(h, m); H.oculto = true; app.modo('horas'); } });
  }
  return r;
}
/* Desafio 3: complete a frase com a forma verbal correta */
function itensFrases() {
  const r = [], tempos = ['ps', 'pc', 'past', 'will', 'goingto', 'ps', 'past', 'pc'];
  for (const tempo of tempos) {
    const vi = Math.floor(Math.random() * C.VERBOS.length), si = Math.floor(Math.random() * C.SUJEITOS.length), [s, p] = C.SUJEITOS[si], v = C.VERBOS[vi];
    const f = montarFrase(s, p, v, tempo, 'aff'), alvo = f.partes.filter(x => x[1] === 'aux' || x[1] === 'aux2' || x[1] === 'verbo').map(x => x[0]).join(' ');
    const lacuna = f.texto.replace(alvo, '___');
    const cands = [v[0], v[1], v[2], v[3], 'will ' + v[0], 'is ' + v[2], 'are ' + v[2], 'am ' + v[2], 'is going to ' + v[0], 'are going to ' + v[0], 'am going to ' + v[0], 'did ' + v[0]].filter(x => x !== alvo);
    r.push({ p: `${lacuna} <span class="mini">(${C.TEMPOS[tempo][1]})</span>`, o: [alvo, ...embaralhar([...new Set(cands)]).slice(0, 3)], c: 0, e: f.texto });
  }
  return r;
}

iniciarSimulador({
  id: 'english-world-3d', chave: 'ew3d', inicial: 'palavras',
  modulos: { palavras: Palavras, horas: Horas, cidade: Cidade, frases: Frases },
  nomesModulos: { palavras: 'Words', horas: 'Time', cidade: 'City', frases: 'Sentences' },
  conteudo: C,
  dicaInicial: 'Toque num objeto para ouvir a palavra em inglês.',
  busca: { placeholder: 'Search a word', itens: () => Object.entries(C.TEMAS).flatMap(([k, t]) => t.itens.map((it, i) => ({ rotulo: `${it[0]} — ${it[2]}`, acao: () => { const a = window.__imersa; Object.assign(a.M.palavras, { tema: k, sel: i, oculto: false }); a.modo('palavras'); a.aba('explorar'); falar(it[0]); } }))) },
  roteiros: [
    { t: 'Colors and shapes', n: 'Anos iniciais · repertório lexical', f: app => { Object.assign(app.M.palavras, { tema: 'cores', sel: 0 }); app.modo('palavras'); } },
    { t: 'Numbers 1 to 20', n: 'Anos iniciais', f: app => { Object.assign(app.M.palavras, { tema: 'numeros', sel: 0 }); app.modo('palavras'); app.dica('Conte os cubinhos e ouça o número.'); } },
    { t: 'Parts of the body', n: 'Anos iniciais', f: app => { Object.assign(app.M.palavras, { tema: 'corpo', sel: 0 }); app.modo('palavras'); } },
    { t: 'At school', n: 'Anos finais · EF06LI17', f: app => { Object.assign(app.M.palavras, { tema: 'escola', sel: 0 }); app.modo('palavras'); } },
    { t: 'What time is it?', n: 'Anos finais · EF06LI19', f: app => { app.M.horas.definir(3, 15); app.modo('horas'); } },
    { t: 'My daily routine', n: 'Anos finais · EF06LI19 e EF07LI15', f: app => { app.M.horas.definir(7, 30); app.modo('horas'); app.dica('Escolha um momento da rotina na lateral.'); } },
    { t: 'Asking for directions', n: 'Anos finais · EF06LI21', f: app => { app.M.cidade.destino = 2; app.modo('cidade'); app.dica('Toque em Walk para seguir as direções.'); } },
    { t: 'Now or every day?', n: 'Anos finais · EF06LI19 e EF06LI20', f: app => { Object.assign(app.M.frases, { tempo: 'pc', forma: 'aff' }); app.modo('frases'); } },
    { t: 'Yesterday: past simple', n: 'Anos finais · EF07LI18 e EF07LI16', f: app => { Object.assign(app.M.frases, { tempo: 'past', verbo: 3 }); app.modo('frases'); app.dica('Compare a pronúncia do -ed em visited, played e watched.'); } },
    { t: 'Plans for the future', n: 'Anos finais · EF08LI14', f: app => { Object.assign(app.M.frases, { tempo: 'goingto' }); app.modo('frases'); } },
  ],
  desafios: [
    { t: 'What is this?', sub: '8 rodadas · vocabulário', iniciar: app => app.desafioMC({ itens: itensPalavras() }) },
    { t: 'What time is it?', sub: '8 rodadas · horas em inglês', iniciar: app => app.desafioMC({ itens: itensHoras() }) },
    { t: 'Complete the sentence', sub: '8 rodadas · tempos verbais', iniciar: app => app.desafioMC({ itens: itensFrases() }) },
  ],
});
