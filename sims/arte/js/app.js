/* Ateliê 3D — configuração do simulador */
import { iniciarSimulador } from '../../_base/js/shell.js';
import { Cor, Perspectiva, Sombras, Escultura, Movimentos } from './modulos.js';
import * as C from './conteudo.js';

const itensCor = [
  { p: 'Luz vermelha + luz azul resultam em…', o: ['magenta', 'roxo-escuro', 'marrom', 'verde'], c: 0, e: 'Mistura aditiva: vermelho + azul = magenta.', antes: app => { const m = app.M.cor; m.modo = 'luz'; m.I = { r: 1, g: 0, b: 1 }; app.modo('cor'); } },
  { p: 'Luz verde + luz azul resultam em…', o: ['ciano', 'amarelo', 'branco', 'preto'], c: 0, e: 'Mistura aditiva: verde + azul = ciano.', antes: app => { const m = app.M.cor; m.modo = 'luz'; m.I = { r: 0, g: 1, b: 1 }; app.modo('cor'); } },
  { p: 'Filtro ciano + filtro amarelo deixam passar…', o: ['verde', 'vermelho', 'azul', 'branco'], c: 0, e: 'O ciano absorve o vermelho e o amarelo absorve o azul: sobra o verde.', antes: app => { const m = app.M.cor; m.modo = 'pigmento'; m.F = { c: 1, m: 0, y: 1 }; app.modo('cor'); } },
  { p: 'Magenta + amarelo (pigmento) dão…', o: ['vermelho', 'verde', 'azul', 'ciano'], c: 0, e: 'Magenta absorve o verde; amarelo absorve o azul; sobra o vermelho.', antes: app => { const m = app.M.cor; m.modo = 'pigmento'; m.F = { c: 0, m: 1, y: 1 }; app.modo('cor'); } },
  { p: 'Complementar do vermelho no círculo tradicional:', o: ['verde', 'laranja', 'violeta', 'amarelo'], c: 0, e: 'Vermelho e verde estão em lados opostos.', antes: app => { const m = app.M.cor; m.modo = 'circulo'; m.sel = 4; app.modo('cor'); } },
  { p: 'Complementar do amarelo no círculo tradicional:', o: ['violeta', 'azul', 'verde', 'laranja'], c: 0, e: 'Amarelo e violeta estão em lados opostos.', antes: app => { const m = app.M.cor; m.modo = 'circulo'; m.sel = 0; app.modo('cor'); } },
  { p: 'As três luzes primárias juntas formam…', o: ['branco', 'preto', 'cinza', 'marrom'], c: 0, e: 'Mistura aditiva completa: branco.', antes: app => { const m = app.M.cor; m.modo = 'luz'; m.I = { r: 1, g: 1, b: 1 }; app.modo('cor'); } },
  { p: 'Os três filtros (ciano, magenta e amarelo) juntos resultam em…', o: ['quase preto', 'branco', 'verde', 'cinza-claro'], c: 0, e: 'Cada um absorve uma das cores-luz: quase nada passa.', antes: app => { const m = app.M.cor; m.modo = 'pigmento'; m.F = { c: 1, m: 1, y: 1 }; app.modo('cor'); } },
  { p: 'Luz vermelha + luz verde resultam em…', o: ['amarelo', 'marrom', 'laranja-escuro', 'azul'], c: 0, e: 'É assim que as telas mostram o amarelo.', antes: app => { const m = app.M.cor; m.modo = 'luz'; m.I = { r: 1, g: 1, b: 0 }; app.modo('cor'); } },
];
const itensMov = C.MOVIMENTOS.filter(m => m.artistas.split(',').length > 1).map(m => {
  const outros = C.MOVIMENTOS.filter(x => x !== m).sort(() => Math.random() - .5).slice(0, 3).map(x => x.nome);
  return { p: `Qual movimento tem estas características: <i>${m.traços.slice(0, 2).join('; ').toLowerCase()}</i>?`, o: [m.nome, ...outros], c: 0, e: `${m.nome} (${m.quando}). Artistas: ${m.artistas}` };
});

iniciarSimulador({
  id: 'atelie-3d', chave: 'at3d', inicial: 'cor',
  modulos: { cor: Cor, perspectiva: Perspectiva, sombras: Sombras, escultura: Escultura, movimentos: Movimentos },
  nomesModulos: { cor: 'Cor', perspectiva: 'Perspectiva', sombras: 'Luz e sombra', escultura: 'Escultura', movimentos: 'Movimentos' },
  conteudo: C,
  dicaInicial: 'Ajuste as três lanternas na lateral e veja as cores-luz se somarem na parede.',
  busca: { placeholder: 'Buscar movimento', itens: () => C.MOVIMENTOS.map((m, i) => ({ rotulo: m.nome, acao: () => { const a = window.__imersa; a.M.movimentos.sel = i; a.modo('movimentos'); a.aba('explorar'); } })) },
  roteiros: [
    { t: 'Cores primárias e secundárias', n: 'Anos iniciais · EF15AR02', f: app => { const m = app.M.cor; m.modo = 'circulo'; m.sel = 0; app.modo('cor'); app.dica('Toque nas cores: primárias, secundárias e terciárias se alternam no círculo.'); } },
    { t: 'Luz não é tinta!', n: 'Anos finais · EF69AR04', f: app => { const m = app.M.cor; m.modo = 'luz'; m.I = { r: 1, g: 1, b: 0 }; app.modo('cor'); app.dica('Vermelho + verde em luz dá amarelo. Com tinta, daria um marrom escuro.'); } },
    { t: 'O ponto de fuga', n: 'Anos finais · EF69AR04', f: app => { const p = app.M.perspectiva; p.tipo = '1'; p.olho = 1.6; app.modo('perspectiva'); app.dica('As linhas da rua e dos prédios convergem para um ponto na linha do horizonte.'); } },
    { t: 'Do chão ao alto do prédio', n: 'Anos finais · EF69AR04', f: app => { const p = app.M.perspectiva; p.tipo = '2'; p.olho = 0.4; app.modo('perspectiva'); app.dica('Suba a altura dos olhos e veja a linha do horizonte subir junto.'); } },
    { t: 'Teatro de sombras', n: 'Anos iniciais e finais · EF69AR26', f: app => { const s = app.M.sombras; s.forma = 'passaro'; s.dLuz = 1.5; s.duas = false; app.modo('sombras'); app.dica('Afaste a lanterna: a sombra diminui e se aproxima do tamanho real da figura.'); } },
    { t: 'Sombras coloridas', n: 'Anos finais · EF69AR26', f: app => { const s = app.M.sombras; s.duas = true; s.dLuz = 3; app.modo('sombras'); } },
    { t: 'Modelando um vaso', n: 'Anos iniciais e finais · EF69AR05', f: app => { app.modo('escultura'); app.dica('Mude os raios na lateral e veja a capacidade do vaso mudar.'); } },
    { t: 'Modernismo brasileiro', n: 'Anos finais · EF69AR02', f: app => { app.M.movimentos.sel = C.MOVIMENTOS.findIndex(m => m.nome === 'Modernismo brasileiro'); app.modo('movimentos'); } },
  ],
  desafios: [
    { t: 'Misturas de cor', sub: '8 rodadas · luz e pigmento na tela', iniciar: app => app.desafioMC({ itens: itensCor }) },
    { t: 'Que movimento é este?', sub: '8 rodadas · características dos movimentos', iniciar: app => app.desafioMC({ itens: itensMov }) },
  ],
});
