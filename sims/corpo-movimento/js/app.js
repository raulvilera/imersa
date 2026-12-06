/* Corpo em Movimento 3D — configuração do simulador */
import { iniciarSimulador } from '../../_base/js/shell.js';
import { Quadras, Coracao, Movimento, Corrida, Arremesso } from './modulos.js';
import * as C from './conteudo.js';

const nf = (x, d = 2) => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: d });
const embaralhar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

/* Desafio 1: medidas oficiais das quadras (a cena mostra a quadra de cada pergunta) */
const itensQuadras = [
  ['basquete', 'A que altura do chão fica o aro de basquete?', ['3,05 m', '2,43 m', '3,50 m', '2,80 m'], 'Altura oficial da FIBA.'],
  ['basquete', 'Qual é a distância da linha de 3 pontos até o ponto sob a cesta (FIBA)?', ['6,75 m', '5,80 m', '7,24 m', '9 m'], 'Nos trechos retos, a linha fica a 0,90 m das laterais.'],
  ['volei', 'Qual é a altura da rede no vôlei masculino?', ['2,43 m', '2,24 m', '3,05 m', '2,00 m'], 'No feminino, 2,24 m.'],
  ['volei', 'A linha de ataque fica a que distância da linha central?', ['3 m', '6 m', '9 m', '4,5 m'], 'Ela separa a zona de frente da zona de defesa.'],
  ['handebol', 'A área de gol do handebol é limitada por uma linha a…', ['6 m do gol', '9 m do gol', '7 m do gol', '4 m do gol'], 'A linha tracejada de 9 m é a de tiro livre.'],
  ['handebol', 'Quais são as medidas da quadra de handebol?', ['40 m × 20 m', '28 m × 15 m', '18 m × 9 m', '50 m × 25 m'], 'Área: 800 m².'],
  ['futsal', 'A que distância do gol fica a marca do pênalti no futsal?', ['6 m', '10 m', '9 m', '11 m'], 'A marca de 10 m é usada a partir da 6ª falta acumulada.'],
  ['futsal', 'Qual é o tamanho interno do gol de futsal?', ['3 m × 2 m', '7,32 m × 2,44 m', '5 m × 2 m', '2 m × 1 m'], 'O mesmo tamanho do gol de handebol.'],
  ['basquete', 'Qual é o diâmetro interno mínimo do aro de basquete?', ['45 cm', '24 cm', '60 cm', '35 cm'], 'Quase o dobro do diâmetro da bola (cerca de 24 cm).'],
  ['volei', 'Qual é o tamanho da quadra de vôlei?', ['18 m × 9 m', '20 m × 10 m', '28 m × 15 m', '40 m × 20 m'], 'Dois quadrados de 9 m × 9 m.'],
].map(([tipo, p, o, e]) => ({ p, o, c: 0, e, antes: app => { app.M.quadras.tipo = tipo; app.M.quadras.pontos = []; app.modo('quadras'); } }));

/* Desafio 2: velocidade média e frequência cardíaca, com números sorteados */
function itensCalculo() {
  const r = [];
  for (let k = 0; k < 4; k++) {
    const t = [10, 12.5, 16, 20, 25][Math.floor(Math.random() * 5)], v = 100 / t;
    r.push({ p: `Quem corre 100 m em ${nf(t, 1)} s tem velocidade média de…`, o: [`${nf(v)} m/s`, `${nf(t / 10)} m/s`, `${nf(v * 2)} m/s`, `${nf(v / 2)} m/s`], c: 0, e: `100 ÷ ${nf(t, 1)} = ${nf(v)} m/s (× 3,6 = ${nf(v * 3.6, 1)} km/h).` });
  }
  for (let k = 0; k < 4; k++) {
    const b = 15 + Math.floor(Math.random() * 20);
    r.push({ p: `Contei ${b} batidas em 15 segundos. Qual é a frequência cardíaca?`, o: [`${b * 4} bpm`, `${b * 2} bpm`, `${b + 60} bpm`, `${b * 6} bpm`], c: 0, e: `1 minuto = 4 × 15 s, então ${b} × 4 = ${b * 4} bpm.`,
      antes: app => { Object.assign(app.M.coracao, { fc: b * 4, ativ: 'personalizada' }); app.modo('coracao'); } });
  }
  for (const [c, l] of [[40, 20], [28, 15], [18, 9]]) r.push({ p: `Qual é o perímetro de uma quadra de ${c} m × ${l} m?`, o: [`${2 * (c + l)} m`, `${c * l} m`, `${c + l} m`, `${4 * c} m`], c: 0, e: `2 × (${c} + ${l}) = ${2 * (c + l)} m.` });
  return embaralhar(r);
}

iniciarSimulador({
  id: 'corpo-movimento-3d', chave: 'cm3d', inicial: 'quadras',
  modulos: { quadras: Quadras, coracao: Coracao, movimento: Movimento, corrida: Corrida, arremesso: Arremesso },
  nomesModulos: { quadras: 'Quadras', coracao: 'Coração', movimento: 'Movimento', corrida: 'Corrida', arremesso: 'Arremesso' },
  conteudo: C,
  dicaInicial: 'Troque a quadra na lateral e toque em dois pontos do piso para medir.',
  busca: { placeholder: 'Buscar quadra ou exercício', itens: () => [
    ...Object.entries(C.QUADRAS).map(([k, q]) => ({ rotulo: 'Quadra de ' + q.nome, acao: () => { const a = window.__imersa; a.M.quadras.tipo = k; a.modo('quadras'); a.aba('explorar'); } })),
    ...Object.entries(C.EXERCICIOS).map(([k, e]) => ({ rotulo: e.nome, acao: () => { const a = window.__imersa; a.M.movimento.ex = k; a.modo('movimento'); a.aba('explorar'); } })),
  ] },
  roteiros: [
    { t: 'Esportes de invasão: as quadras', n: 'Anos iniciais e finais · EF35EF05', f: app => { app.M.quadras.tipo = 'handebol'; app.modo('quadras'); app.dica('Compare a área de gol do handebol com a do futsal.'); } },
    { t: 'Quadras lado a lado', n: 'Anos finais · EF89EF04', f: app => { Object.assign(app.M.quadras, { tipo: 'handebol', sobrepor: true }); app.modo('quadras'); } },
    { t: 'Rede/parede: o vôlei', n: 'Anos finais · EF89EF04', f: app => { Object.assign(app.M.quadras, { tipo: 'volei', sobrepor: false }); app.modo('quadras'); } },
    { t: 'O coração no exercício', n: 'Anos iniciais e finais · EF05CI07 e EF67EF08', f: app => { Object.assign(app.M.coracao, { ativ: 'corrida' }); app.M.coracao.aplicarAtiv(); app.modo('coracao'); } },
    { t: 'Contando o pulso', n: 'Anos iniciais · EF67EF10', f: app => { app.modo('coracao'); app.dica('Toque em "Contar por 15 segundos" no painel.'); } },
    { t: 'Agachamento e os músculos da coxa', n: 'Anos finais · EF67EF08', f: app => { app.M.movimento.ex = 'agachamento'; app.modo('movimento'); } },
    { t: 'Isometria: a prancha', n: 'Anos finais · EF89EF11', f: app => { app.M.movimento.ex = 'prancha'; app.modo('movimento'); } },
    { t: 'Os 100 m de Bolt', n: 'Anos finais · EF67EF03 e EF09MA07', f: app => { app.modo('corrida'); app.dica('Toque em Largar e acompanhe a aceleração de cada corredor.'); } },
    { t: 'A física do lance livre', n: 'Ensino Médio · EM13CNT204', f: app => { Object.assign(app.M.arremesso, { ang: 52, d: 4 }); app.modo('arremesso'); app.dica('Toque em "Usar velocidade ideal" e depois em Arremessar.'); } },
  ],
  desafios: [
    { t: 'Medidas oficiais', sub: '8 rodadas · quadras e equipamentos', iniciar: app => app.desafioMC({ itens: itensQuadras }) },
    { t: 'Cálculos do esporte', sub: '8 rodadas · velocidade, pulso e perímetro', iniciar: app => app.desafioMC({ itens: itensCalculo() }) },
  ],
});
