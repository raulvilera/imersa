/* Matemática 3D — configuração do simulador */
import { iniciarSimulador } from '../../_base/js/shell.js';
import { Solidos, SOLIDOS } from './solidos.js';
import { Funcoes, Fracoes, Pitagoras, Probabilidade } from './modulos.js';
import * as C from './conteudo.js';

const prepSolido = (t, p = 0) => app => { app.M.solidos.tipo = t; app.M.solidos.p = p; app.modo('solidos'); };
const itensElementos = [];
for (const [k, s] of Object.entries(SOLIDOS)) if (s.vaf) {
  const [V, A, F] = s.vaf, alt = x => [x, x + 2, Math.max(1, x - 2), x * 2].filter((v, i, a) => a.indexOf(v) === i);
  for (const [nome, val] of [['vértices', V], ['arestas', A], ['faces', F]]) {
    const ops = alt(val).slice(0, 4); while (ops.length < 4) ops.push(ops[ops.length - 1] + 1);
    itensElementos.push({ p: `Quantas <b>${nome}</b> tem o sólido na tela (${s.nome.toLowerCase()})?`, o: ops.map(String), c: 0, e: `${s.nome}: ${V} vértices, ${A} arestas e ${F} faces. V − A + F = 2.`, antes: prepSolido(k) });
  }
}
const itensCalculo = [
  { p: 'Quanto é 25% de 80?', o: ['20', '25', '40', '16'], c: 0, e: '25% = 1/4; 80 ÷ 4 = 20.' },
  { p: '1/2 + 1/4 = ?', o: ['3/4', '2/6', '1/6', '2/4'], c: 0, e: '1/2 = 2/4; 2/4 + 1/4 = 3/4.' },
  { p: 'Qual fração é igual a 0,75?', o: ['3/4', '7/5', '1/75', '75/10'], c: 0, e: '0,75 = 75/100 = 3/4.' },
  { p: 'Hipotenusa de um triângulo de catetos 5 e 12:', o: ['13', '17', '15', '11'], c: 0, e: '25 + 144 = 169 = 13².' },
  { p: 'Volume de um cubo de aresta 4:', o: ['64', '16', '48', '12'], c: 0, e: '4 × 4 × 4 = 64.' },
  { p: 'Raiz de f(x) = 3x − 12:', o: ['4', '−4', '12', '3'], c: 0, e: '3x − 12 = 0 → x = 4.' },
  { p: 'Probabilidade de tirar 6 num dado:', o: ['1/6', '1/2', '6/1', '1/36'], c: 0, e: 'Um caso favorável em 6 possíveis.' },
  { p: '2/3 de 90 é:', o: ['60', '45', '30', '135'], c: 0, e: '90 ÷ 3 = 30; 30 × 2 = 60.' },
  { p: 'Qual é maior: 3/5 ou 5/8?', o: ['5/8', '3/5', 'são iguais', 'não dá para comparar'], c: 0, e: 'Produto cruzado: 3 × 8 = 24 e 5 × 5 = 25, logo 5/8 > 3/5.' },
  { p: 'Área total de um cubo de aresta 3:', o: ['54', '27', '9', '36'], c: 0, e: '6 faces × 9 = 54.' },
];

iniciarSimulador({
  id: 'matematica-3d', chave: 'mt3d', inicial: 'solidos',
  modulos: { solidos: Solidos, funcoes: Funcoes, fracoes: Fracoes, pitagoras: Pitagoras, prob: Probabilidade },
  nomesModulos: { solidos: 'Sólidos', funcoes: 'Funções', fracoes: 'Frações', pitagoras: 'Pitágoras', prob: 'Probabilidade' },
  conteudo: C,
  dicaInicial: 'Escolha um sólido na lateral e use "Planificar" para abri-lo como uma caixa.',
  busca: { placeholder: 'Buscar sólido', itens: () => Object.entries(SOLIDOS).map(([k, s]) => ({ rotulo: s.nome, acao: () => { const a = window.__imersa; a.M.solidos.tipo = k; a.M.solidos.p = 0; a.modo('solidos'); a.aba('explorar'); } })) },
  roteiros: [
    { t: 'Abrindo uma caixa: a planificação do cubo', n: 'Anos iniciais · EF03MA14', f: app => { prepSolido('cubo')(app); app.dica('Use "Planificar": as 6 faces quadradas aparecem lado a lado.'); } },
    { t: 'Cilindro: de lata a retângulo', n: 'Anos iniciais · EF05MA16', f: app => { prepSolido('cil', 1)(app); app.dica('A lateral vira um retângulo cujo comprimento é o da circunferência da base.'); } },
    { t: 'Relação de Euler nos prismas e pirâmides', n: 'Anos finais · EF06MA17', f: app => { prepSolido('phex')(app); app.dica('Compare V, A e F do prisma hexagonal com os da pirâmide: V − A + F é sempre 2.'); } },
    { t: 'Volume do cone × cilindro', n: 'EM · EM13MAT309', f: app => { prepSolido('cone')(app); app.dica('Com o mesmo raio e altura, o cone tem 1/3 do volume do cilindro. Compare os dois no painel.'); } },
    { t: 'Frações equivalentes', n: 'Anos iniciais e finais · EF06MA07', f: app => { const f = app.M.fracoes; f.n = 1; f.d = 2; f.comparar = true; f.n2 = 4; f.d2 = 8; app.modo('fracoes'); app.dica('1/2 e 4/8 ocupam a mesma quantidade: são equivalentes.'); } },
    { t: 'A parábola e suas raízes', n: 'EM · EM13MAT302', f: app => { const fn = app.M.funcoes; fn.tipo = 'quad'; fn.p.quad = { a: 1, b: -2, c: -3 }; app.modo('funcoes'); app.dica('Mude "c" e veja as raízes se aproximarem até sumirem (Δ < 0).'); } },
    { t: 'Pitágoras com quadradinhos', n: 'Anos finais · EF09MA13', f: app => { const p = app.M.pitagoras; p.a = 3; p.b = 4; p.malha = true; app.modo('pitagoras'); app.dica('Conte: 9 + 16 quadradinhos = 25, a área do quadrado da hipotenusa.'); } },
    { t: 'Dois dados: por que o 7 sai mais?', n: 'Anos finais · EF08MA22', f: app => { const p = app.M.prob; p.modo = 'soma'; p.zerar(); app.modo('prob'); app.dica('Lance 10, depois 1.000 vezes: as barras se aproximam do traço amarelo.'); } },
  ],
  desafios: [
    { t: 'Conte os elementos', sub: '8 rodadas · vértices, arestas e faces de sólidos em 3D', iniciar: app => app.desafioMC({ itens: itensElementos }) },
    { t: 'Cálculo rápido', sub: '8 rodadas · frações, porcentagem, volume e Pitágoras', iniciar: app => app.desafioMC({ itens: itensCalculo }) },
  ],
});
