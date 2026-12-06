/* Linha do Tempo 3D — configuração do simulador */
import { iniciarSimulador } from '../../_base/js/shell.js';
import { Linha, Navegacoes, Monumentos, Seculos, fAno, romano, seculo, xDe } from './modulos.js';
import * as C from './conteudo.js';

const itensSeculo = [1500, 1501, 1822, 2000, 2001, 476, 1888, 1969, 1100, 1789].map(a => {
  const s = seculo(a), ops = [s, s + 1, s - 1, s + 2].map(romano);
  return { p: `Em que século está o ano <b>${a}</b>?`, o: ops, c: 0, e: `${a} pertence ao século ${romano(s)}, que vai de ${s * 100 - 99} a ${s * 100}.` };
});
const ord = C.EVENTOS.filter(e => e.ano > 1400);
const itensOrdem = [];
for (let i = 0; i < 14; i++) {
  const [a, b] = [ord[Math.floor(Math.random() * ord.length)], ord[Math.floor(Math.random() * ord.length)]];
  if (a === b || a.ano === b.ano) continue;
  const prim = a.ano < b.ano ? a : b, seg_ = a.ano < b.ano ? b : a;
  itensOrdem.push({ p: 'Qual aconteceu <b>primeiro</b>?', o: [prim.t, seg_.t], c: 0, e: `${prim.t}: ${fAno(prim.ano, prim.aprox)}. ${seg_.t}: ${fAno(seg_.ano, seg_.aprox)}.`, antes: app => { if (app.S.modo === 'linha') app.M.linha.irPara(xDe(prim.ano)); } });
}

iniciarSimulador({
  id: 'linha-do-tempo-3d', chave: 'lt3d', inicial: 'linha',
  modulos: { linha: Linha, mapa: Navegacoes, monumentos: Monumentos, seculos: Seculos },
  nomesModulos: { linha: 'Linha do tempo', mapa: 'Navegações', monumentos: 'Monumentos', seculos: 'Séculos' },
  conteudo: C,
  dicaInicial: 'Arraste o controle "Viajar no tempo" ou toque numa esfera para ler sobre o acontecimento.',
  busca: { placeholder: 'Buscar acontecimento', itens: () => C.EVENTOS.map(e => ({ rotulo: `${e.t} ${e.ano}`, html: `<b>${fAno(e.ano, e.aprox)}</b> · ${e.t}`, acao: () => { const a = window.__imersa; if (a.S.modo !== 'linha') a.modo('linha'); a.aba('explorar'); a.M.linha.escolher(e); } })) },
  roteiros: [
    { t: 'Que século é este?', n: 'Anos iniciais · EF02HI07', f: app => { app.M.seculos.ano = 2001; app.M.seculos.era = 'dc'; app.modo('seculos'); app.dica('Compare 2000 e 2001: um é o último ano do século XX, o outro o primeiro do XXI.'); } },
    { t: 'Antes e depois de Cristo', n: 'Anos finais · EF06HI01', f: app => { app.M.seculos.ano = 753; app.M.seculos.era = 'ac'; app.modo('seculos'); app.dica('Antes de Cristo, os séculos são contados de trás para frente.'); } },
    { t: 'Da escrita às pirâmides', n: 'Anos finais · EF06HI07', f: app => { app.modo('linha'); app.M.linha.escolher(C.EVENTOS.find(e => e.ano === -3200)); } },
    { t: 'Monumentos lado a lado', n: 'Anos finais · EF06HI09', f: app => { app.M.monumentos.sel = 'queops'; app.modo('monumentos'); app.dica('Compare a Grande Pirâmide com o Coliseu e o Partenon: todos na mesma escala.'); } },
    { t: 'A viagem de Cabral', n: 'Anos finais · EF07HI02', f: app => { const n = app.M.mapa; n.ativas = new Set(['cabral']); n.foco = 'cabral'; n.t = 0; app.modo('mapa'); setTimeout(() => document.getElementById('bAnim').click(), 300); } },
    { t: 'A primeira volta ao mundo', n: 'Anos finais · EF07HI06', f: app => { const n = app.M.mapa; n.ativas = new Set(['magalhaes']); n.foco = 'magalhaes'; n.t = 0; app.modo('mapa'); setTimeout(() => document.getElementById('bAnim').click(), 300); } },
    { t: 'Da abolição à República', n: 'Anos finais · EF09HI01', f: app => { app.modo('linha'); app.M.linha.escolher(C.EVENTOS.find(e => e.ano === 1888)); } },
    { t: 'Ditadura e redemocratização', n: 'Anos finais · EF09HI19', f: app => { app.modo('linha'); app.M.linha.escolher(C.EVENTOS.find(e => e.ano === 1964)); } },
  ],
  desafios: [
    { t: 'Qual veio primeiro?', sub: '8 rodadas · ordene acontecimentos', iniciar: app => { app.modo('linha'); return app.desafioMC({ itens: itensOrdem }); } },
    { t: 'Século certo', sub: '8 rodadas · descubra o século de cada ano', iniciar: app => app.desafioMC({ itens: itensSeculo }) },
  ],
});
