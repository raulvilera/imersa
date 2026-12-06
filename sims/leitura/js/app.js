/* Leitura em Cena 3D — configuração do simulador */
import { iniciarSimulador } from '../../_base/js/shell.js';
import { Palavras, Classes, Pontuacao, Poema, Fabula, falar } from './modulos.js';
import * as C from './conteudo.js';

const embaralhar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const tipoPal = (sep, ton) => { const n = sep.split('-').length, pos = n - 1 - ton; return n === 1 ? 'monossílabo' : pos === 0 ? 'oxítona' : pos === 1 ? 'paroxítona' : 'proparoxítona'; };

/* Desafio 1: classificar palavras quanto à sílaba tônica */
function itensTonica() {
  return embaralhar(C.PALAVRAS.map((p, i) => [p, i]).filter(([p]) => p[0].includes('-'))).slice(0, 10).map(([[sep, ton], i]) => {
    const w = sep.replace(/-/g, ''), certo = tipoPal(sep, ton);
    return { p: `"${w}" é…`, o: [certo, ...['oxítona', 'paroxítona', 'proparoxítona'].filter(x => x !== certo)], c: 0, e: `${sep.split('-').map((s, k) => k === ton ? s.toUpperCase() : s).join('-')}: ${certo}.`,
      antes: app => { Object.assign(app.M.palavras, { modo: 'silabas', sel: i }); app.modo('palavras'); } };
  });
}
/* Desafio 2: classe da palavra destacada (em branco, com "?") */
function itensClasses() {
  const r = [];
  C.FRASES.forEach((F, fi) => F.palavras.forEach(([t, cl], wi) => { if (cl !== 'contracao') r.push({ fi, wi, t, cl }); }));
  return embaralhar(r).slice(0, 10).map(({ fi, wi, t, cl }) => {
    const outros = embaralhar(Object.keys(C.CLASSES).filter(k => k !== cl && k !== 'contracao')).slice(0, 3);
    return { p: `Qual é a classe da palavra "<b>${t}</b>" (em branco)?`, o: [C.CLASSES[cl][0], ...outros.map(k => C.CLASSES[k][0])], c: 0, e: `${t}: ${C.CLASSES[cl][0].toLowerCase()} — ${C.FRASES[fi].palavras[wi][2] || C.CLASSES[cl][2]}.`,
      antes: app => { Object.assign(app.M.classes, { frase: fi, visao: 'classes', oculto: wi, sel: null }); app.modo('classes'); } };
  });
}

iniciarSimulador({
  id: 'leitura-em-cena-3d', chave: 'lc3d', inicial: 'palavras',
  modulos: { palavras: Palavras, classes: Classes, pontuacao: Pontuacao, poema: Poema, fabula: Fabula },
  nomesModulos: { palavras: 'Letras e sílabas', classes: 'Classes e oração', pontuacao: 'Pontuação', poema: 'Poema', fabula: 'Fábula' },
  conteudo: C,
  dicaInicial: 'Escolha uma palavra na lateral e veja as sílabas se separarem.',
  busca: { placeholder: 'Buscar palavra', itens: () => C.PALAVRAS.map((p, i) => ({ rotulo: p[0].replace(/-/g, ''), acao: () => { const a = window.__imersa; Object.assign(a.M.palavras, { modo: 'silabas', sel: i }); a.modo('palavras'); a.aba('explorar'); } })) },
  roteiros: [
    { t: 'O alfabeto', n: 'Anos iniciais · EF01LP10', f: app => { Object.assign(app.M.palavras, { modo: 'alfabeto', letra: 0 }); app.modo('palavras'); app.dica('Toque nas letras para ouvir o nome e um exemplo.'); } },
    { t: 'Bater as sílabas', n: 'Anos iniciais · EF01LP06 e EF02LP02', f: app => { Object.assign(app.M.palavras, { modo: 'silabas', sel: 13 }); app.modo('palavras'); app.dica('Toque em cada bloco para ouvir a sílaba.'); } },
    { t: 'Oxítonas, paroxítonas e proparoxítonas', n: 'Anos iniciais · EF05LP03', f: app => { Object.assign(app.M.palavras, { modo: 'silabas', sel: 33 }); app.modo('palavras'); } },
    { t: 'Substantivo, adjetivo e verbo', n: 'Anos iniciais · EF03LP08 e EF03LP09', f: app => { Object.assign(app.M.classes, { frase: 0, visao: 'classes', oculto: null }); app.modo('classes'); } },
    { t: 'Sujeito e predicado', n: 'Anos finais · EF07LP07', f: app => { Object.assign(app.M.classes, { frase: 3, visao: 'sintaxe', oculto: null }); app.modo('classes'); } },
    { t: 'Orações coordenadas e subordinadas', n: 'Anos finais · EF07LP11', f: app => { Object.assign(app.M.classes, { frase: 6, visao: 'sintaxe', oculto: null }); app.modo('classes'); } },
    { t: 'A vírgula que salva vidas', n: 'Anos iniciais · EF05LP04', f: app => { app.M.pontuacao.par = 0; app.modo('pontuacao'); app.dica('Toque nas duas frases e compare.'); } },
    { t: 'Rimas e quadrinhas', n: 'Anos iniciais · EF12LP19', f: app => { Object.assign(app.M.poema, { qual: 'q0' }); app.modo('poema'); } },
    { t: 'Canção do Exílio', n: 'Anos finais e EM · EF35LP23 e EM13LP48', f: app => { Object.assign(app.M.poema, { qual: 'cancao', estrofe: 0 }); app.modo('poema'); } },
    { t: 'A estrutura da fábula', n: 'Anos iniciais · EF35LP26', f: app => { app.M.fabula.parte = 0; app.modo('fabula'); app.dica('Avance pelas partes da narrativa na lateral.'); } },
  ],
  desafios: [
    { t: 'Sílaba tônica', sub: '8 rodadas · oxítona, paroxítona ou proparoxítona', iniciar: app => app.desafioMC({ itens: itensTonica() }) },
    { t: 'Classes de palavras', sub: '8 rodadas · palavra destacada na frase', iniciar: app => app.desafioMC({ itens: itensClasses() }) },
  ],
});
