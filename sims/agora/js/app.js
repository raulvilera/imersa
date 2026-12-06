/* Ágora 3D — configuração do simulador */
import { iniciarSimulador } from '../../_base/js/shell.js';
import { Caverna, Dilemas, Argumentos, Agora } from './modulos.js';
import * as C from './conteudo.js';

const embaralhar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const fAno = a => a < 0 ? `${-a} a.C.` : `${a}`;

/* Desafio 1: quem pensou isso? */
function itensPensadores() {
  return embaralhar(C.FILOSOFOS).slice(0, 10).map(f => {
    const outros = embaralhar(C.FILOSOFOS.filter(x => x !== f)).slice(0, 3).map(x => x.nome);
    return { p: `Quem pensou isto? <i>${f.ideia}</i>`, o: [f.nome, ...outros], c: 0, e: `${f.nome} (${f.aprox ? 'c. ' : ''}${fAno(f.n)} – ${fAno(f.m)}).` };
  });
}
/* Desafio 2: válido ou falácia? */
function itensArgumentos() {
  const extra = [
    { p: ['Todo metal conduz eletricidade.', 'O cobre é um metal.'], c: 'Logo, o cobre conduz eletricidade.', v: true, e: 'Silogismo válido.' },
    { p: ['Se estudo, passo na prova.', 'Passei na prova.'], c: 'Logo, estudei.', v: false, e: 'Afirmação do consequente: é possível passar por outro motivo.' },
    { p: ['Se o celular está sem bateria, ele não liga.', 'O celular ligou.'], c: 'Logo, ele não está sem bateria.', v: true, e: 'Modus tollens: válido.' },
    { p: ['Se faço exercício, fico cansado.', 'Não fiz exercício.'], c: 'Logo, não estou cansado.', v: false, e: 'Negação do antecedente: o cansaço pode ter outra causa.' },
    { p: ['Toda ave tem penas.', 'O pinguim é uma ave.'], c: 'Logo, o pinguim tem penas.', v: true, e: 'Silogismo válido.' },
    { p: ['Todo peixe vive na água.', 'A baleia vive na água.'], c: 'Logo, a baleia é um peixe.', v: false, e: 'Termo médio não distribuído (e, de fato, a baleia é um mamífero).' },
  ];
  const r = [...C.ARGUMENTOS.map((a, i) => ({ p: a.p, c: a.c, v: a.valido, e: a.exp, i })), ...extra];
  return embaralhar(r).slice(0, 8).map(x => ({ p: `${x.p.join(' ')} <b>${x.c}</b>`, o: x.v ? ['Válido', 'Falácia'] : ['Falácia', 'Válido'], c: 0, e: x.e,
    antes: x.i != null ? app => { Object.assign(app.M.argumentos, { modo: 'logica', arg: x.i }); app.modo('argumentos'); } : undefined }));
}

iniciarSimulador({
  id: 'agora-3d', chave: 'ag3d', inicial: 'caverna',
  modulos: { caverna: Caverna, dilemas: Dilemas, argumentos: Argumentos, agora: Agora },
  nomesModulos: { caverna: 'Caverna', dilemas: 'Dilemas éticos', argumentos: 'Argumentos', agora: 'Pensadores' },
  conteudo: C,
  dicaInicial: 'Avance pelas etapas da alegoria na lateral.',
  busca: { placeholder: 'Buscar pensador', itens: () => C.FILOSOFOS.map(f => ({ rotulo: f.nome, acao: () => { const a = window.__imersa, m = a.M.agora; m.sel = m.lista.indexOf(f); a.modo('agora'); a.aba('explorar'); } })) },
  roteiros: [
    { t: 'Sombras na parede', n: 'Ensino Médio · EM13CHS101', f: app => { app.M.caverna.etapa = 0; app.modo('caverna'); } },
    { t: 'Sair da caverna', n: 'Ensino Médio · EM13CHS101', f: app => { app.M.caverna.etapa = 3; app.modo('caverna'); } },
    { t: 'O dilema do bonde', n: 'Ensino Médio · EM13CHS501', f: app => { Object.assign(app.M.dilemas, { modo: 'bonde', decidido: false }); app.modo('dilemas'); } },
    { t: 'Puxar não é empurrar?', n: 'Ensino Médio · EM13CHS501', f: app => { Object.assign(app.M.dilemas, { modo: 'passarela', decidido: false }); app.modo('dilemas'); } },
    { t: 'Cooperar ou trair', n: 'Ensino Médio · EM13CHS504', f: app => { Object.assign(app.M.dilemas, { modo: 'prisioneiro', rodadas: [] }); app.modo('dilemas'); app.dica('Compare "olho por olho" com "sempre trair" em 10 rodadas.'); } },
    { t: 'Validade e falácias', n: 'Ensino Médio · EM13CHS103', f: app => { Object.assign(app.M.argumentos, { modo: 'logica', arg: 3 }); app.modo('argumentos'); } },
    { t: 'O cisne negro', n: 'Ensino Médio · EM13CNT301', f: app => { Object.assign(app.M.argumentos, { modo: 'inducao', cisnes: 30, negro: false }); app.modo('argumentos'); } },
    { t: 'De Tales a Beauvoir', n: 'Ensino Médio · EM13CHS102', f: app => { app.M.agora.sel = 0; app.modo('agora'); } },
  ],
  desafios: [
    { t: 'Quem pensou isso?', sub: '8 rodadas · ideias e pensadores', iniciar: app => app.desafioMC({ itens: itensPensadores() }) },
    { t: 'Válido ou falácia?', sub: '8 rodadas · lógica', iniciar: app => app.desafioMC({ itens: itensArgumentos() }) },
  ],
});
