/* Cidade Financeira 3D — configuração do simulador */
import { iniciarSimulador } from '../../_base/js/shell.js';
import { Moedas, Orcamento, Juros, Inflacao, Metas, brl, centavos, compor, montanteSimples, montanteComposto } from './modulos.js';
import * as C from './conteudo.js';

const sorte = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const unicos = (certo, outros) => { const s = new Set([certo]); for (const o of outros) if (o > 0 && s.size < 4) s.add(o); let k = 1; while (s.size < 4) s.add(certo + 100 * k++); return [...s]; };

/* Desafio 1: troco certo — o preço e a nota aparecem na mesa; o troco fica escondido */
function itensTroco() {
  const notas = [500, 1000, 2000, 5000, 10000], r = [];
  for (let k = 0; k < 12; k++) {
    const pago = notas[sorte(0, notas.length - 1)], preco = 5 * sorte(Math.ceil(pago * 0.15 / 5), Math.floor((pago - 5) / 5)), t = pago - preco;
    const op = unicos(t, [t + 100, t - 100, t + 50, t - 10, t + 10, pago - (preco - preco % 100), t + 1000].filter(x => x !== t));
    r.push({ p: `Preço ${centavos(preco)}, pagamento com ${centavos(pago)}. Qual é o troco?`, o: op.map(centavos), c: 0,
      e: `${centavos(pago)} − ${centavos(preco)} = ${centavos(t)}. Menor número de peças: ${compor(t).pecas.map(([v, q]) => `${q} × ${centavos(v)}`).join(' + ')}.`,
      antes: app => { const m = app.M.moedas; Object.assign(m, { modo: 'troco', preco, pago, oculto: true }); app.modo('moedas'); app.atualizarLateral(); } });
  }
  return r;
}
/* Desafio 2: porcentagens e juros, com números sorteados */
function itensJuros() {
  const r = [];
  for (let k = 0; k < 4; k++) {
    const p = [10, 20, 25, 50, 75][sorte(0, 4)], v = 20 * sorte(2, 40), c = v * p / 100;
    r.push({ p: `Quanto é ${p}% de ${brl(v, 0)}?`, o: unicos(c, [c * 2, c / 2, v - c, c + 10]).map(x => brl(x)), c: 0, e: `${p}% = ${p}/100; ${v} × ${p}/100 = ${brl(c)}.` });
  }
  for (let k = 0; k < 4; k++) {
    const C0 = 500 * sorte(1, 8), i = sorte(1, 5) / 100, n = sorte(2, 6), ms = montanteSimples(C0, i, n), mc = montanteComposto(C0, i, n);
    if (k % 2 === 0) r.push({ p: `${brl(C0, 0)} a juros <b>simples</b> de ${i * 100}% ao mês, por ${n} meses. Montante?`, o: [brl(ms), brl(mc), brl(C0 * i * n), brl(C0 * (1 + i))], c: 0, e: `M = C(1 + i·n) = ${brl(C0, 0)} × ${(1 + i * n).toFixed(2).replace('.', ',')} = ${brl(ms)}.`,
      antes: app => { Object.assign(app.M.juros, { modo: 'comparar', C: C0, i, n }); app.modo('juros'); app.atualizarLateral(); } });
    else r.push({ p: `${brl(C0, 0)} a juros <b>compostos</b> de ${i * 100}% ao mês, por ${n} meses. Montante?`, o: [brl(mc), brl(ms), brl(C0 * Math.pow(i, n) + C0), brl(C0 * (1 + i) * 2)], c: 0, e: `M = C(1 + i)ⁿ = ${brl(C0, 0)} × ${(1 + i).toFixed(2).replace('.', ',')}^${n} = ${brl(mc)}.` });
  }
  for (const [a, b] of [[10, -10], [20, -20], [50, -50], [10, 10], [-20, 25]]) {
    const f = (1 + a / 100) * (1 + b / 100) - 1, txt = x => `${x >= 0 ? '+' : '−'}${Math.abs(Math.round(x * 10000) / 100).toLocaleString('pt-BR')}%`;
    r.push({ p: `Um preço varia ${a > 0 ? '+' : '−'}${Math.abs(a)}% e depois ${b > 0 ? '+' : '−'}${Math.abs(b)}%. Variação total?`, o: [txt(f), txt((a + b) / 100), txt(f + 0.05), txt(f - 0.03)].filter((x, i, s) => s.indexOf(x) === i).concat([txt(f + 0.1), txt(f - 0.1), txt(f + 0.2)]).slice(0, 4), c: 0,
      e: `(1 ${a >= 0 ? '+' : '−'} ${Math.abs(a / 100).toLocaleString('pt-BR')}) × (1 ${b >= 0 ? '+' : '−'} ${Math.abs(b / 100).toLocaleString('pt-BR')}) − 1 = ${txt(f)}.`,
      antes: app => { Object.assign(app.M.juros, { modo: 'sucessivos', P: 100, p1: a / 100, p2: b / 100 }); app.modo('juros'); app.atualizarLateral(); } });
  }
  return r;
}

const todas = [...C.MOEDAS, ...C.CEDULAS];
iniciarSimulador({
  id: 'cidade-financeira-3d', chave: 'cf3d', inicial: 'moedas',
  modulos: { moedas: Moedas, orcamento: Orcamento, juros: Juros, inflacao: Inflacao, metas: Metas },
  nomesModulos: { moedas: 'Moedas e troco', orcamento: 'Orçamento', juros: 'Juros', inflacao: 'Inflação', metas: 'Metas' },
  conteudo: C,
  dicaInicial: 'Toque numa cédula ou moeda para ver suas medidas oficiais.',
  busca: { placeholder: 'Buscar moeda ou cédula', itens: () => todas.map(x => ({ rotulo: (x.d ? 'Moeda de ' : 'Nota de ') + centavos(x.v), acao: () => { const a = window.__imersa; Object.assign(a.M.moedas, { modo: 'conhecer', sel: x.v }); a.modo('moedas'); a.atualizarLateral(); a.aba('explorar'); } })) },
  roteiros: [
    { t: 'Conhecendo o dinheiro', n: 'Anos iniciais · EF01MA19', f: app => { Object.assign(app.M.moedas, { modo: 'conhecer', sel: 100 }); app.modo('moedas'); app.dica('Compare os tamanhos: as notas de maior valor são mais compridas.'); } },
    { t: 'Quantas moedas fazem 1 real?', n: 'Anos iniciais · EF02MA20', f: app => { Object.assign(app.M.moedas, { modo: 'compor', valor: 100 }); app.modo('moedas'); app.dica('Veja a tabela de equivalências no painel.'); } },
    { t: 'O troco do lanche', n: 'Anos iniciais · EF03MA24 e EF04MA25', f: app => { Object.assign(app.M.moedas, { modo: 'troco', preco: 1385, pago: 2000, oculto: false }); app.modo('moedas'); app.dica('Mude o preço e a nota: o troco se recompõe com o menor número de peças.'); } },
    { t: 'Necessidades e desejos', n: 'Anos iniciais e finais · EF05MA06', f: app => { app.M.orcamento.carregar('mesada'); app.modo('orcamento'); app.dica('Azul: necessidades. Laranja: desejos. Verde: poupança.'); } },
    { t: 'Orçamento da família', n: 'Anos finais e EM · EF06MA13 e EM13MAT203', f: app => { app.M.orcamento.carregar('familia'); app.modo('orcamento'); app.dica('Aumente o lazer até o orçamento entrar no vermelho.'); } },
    { t: '+10% e −10% não se anulam', n: 'Anos finais · EF09MA05', f: app => { Object.assign(app.M.juros, { modo: 'sucessivos', P: 100, p1: 0.1, p2: -0.1 }); app.modo('juros'); } },
    { t: 'Linear × exponencial', n: 'Ensino Médio · EM13MAT303', f: app => { Object.assign(app.M.juros, { modo: 'comparar', C: 1000, i: 0.05, n: 36 }); app.modo('juros'); app.dica('As torres azuis crescem em linha reta; as laranjas, cada vez mais rápido.'); } },
    { t: 'O que a inflação faz com R$ 100', n: 'Ensino Médio · EM13MAT104', f: app => { Object.assign(app.M.inflacao, { taxa: 0.045, anos: 10, cesta: 100 }); app.modo('inflacao'); } },
    { t: 'Juntar para um objetivo', n: 'Anos finais e EM · EM13MAT304', f: app => { Object.assign(app.M.metas, { modo: 'deposito', meta: 1200, pmt: 100, i: 0.006 }); app.modo('metas'); app.dica('Mude o depósito e veja quantos meses faltam.'); } },
  ],
  desafios: [
    { t: 'Troco certo', sub: '8 rodadas · compras com cédulas', iniciar: app => app.desafioMC({ itens: itensTroco() }) },
    { t: 'Porcentagens e juros', sub: '8 rodadas · cálculo rápido', iniciar: app => app.desafioMC({ itens: itensJuros() }) },
  ],
});
