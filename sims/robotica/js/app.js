/* Robótica e Programação 3D — configuração do simulador */
import { iniciarSimulador } from '../../_base/js/shell.js';
import { Programar, Sensores, Binario, Logica, Algoritmos } from './modulos.js';
import * as C from './conteudo.js';

const sorte = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* Desafio 1: ler números binários nas lâmpadas */
function itensBinario() {
  const r = [];
  for (let k = 0; k < 10; k++) {
    const v = sorte(1, 255), b = v.toString(2).padStart(8, '0');
    const inv = parseInt([...b].reverse().join(''), 2), op = new Set([v]);
    for (const x of [inv, v ^ (1 << sorte(0, 7)), v ^ (1 << sorte(0, 7)), v + 10, Math.abs(v - 10), parseInt(b.replace(/^0+/, '') || '0', 10) % 1000]) if (x >= 0 && x <= 255 && op.size < 4) op.add(x);
    while (op.size < 4) op.add(sorte(0, 255));
    r.push({ p: 'Que número decimal as lâmpadas acesas representam?', o: [...op].map(String), c: 0,
      e: `${b} = ${[...b].map((d, i) => d === '1' ? 2 ** (7 - i) : 0).filter(x => x).join(' + ')} = ${v}.`,
      antes: app => { Object.assign(app.M.binario, { modo: 'numero', valor: v, oculto: true }); app.modo('binario'); } });
  }
  return r;
}
/* Desafio 2: verdadeiro ou falso com as portas lógicas */
function itensLogica() {
  const r = [], nomes = { nao: 'NÃO', e: 'E', ou: 'OU' }, F = { nao: (a) => !a, e: (a, b) => a && b, ou: (a, b) => a || b };
  for (const porta of ['nao', 'nao', 'e', 'e', 'e', 'ou', 'ou', 'ou', 'e', 'ou']) {
    const A = Math.random() < 0.5, B = Math.random() < 0.5, s = F[porta](A, B), vf = v => v ? 'V' : 'F';
    r.push({ p: porta === 'nao' ? `A = ${vf(A)}. Quanto vale NÃO A?` : `A = ${vf(A)} e B = ${vf(B)}. Quanto vale A ${nomes[porta]} B?`, o: s ? ['verdadeiro', 'falso'] : ['falso', 'verdadeiro'], c: 0,
      e: { nao: 'A negação inverte o valor.', e: 'E só é verdadeiro se as duas entradas forem verdadeiras.', ou: 'OU é verdadeiro se pelo menos uma entrada for verdadeira.' }[porta],
      antes: app => { Object.assign(app.M.logica, { porta, A, B, oculto: true }); app.modo('logica'); } });
  }
  return r;
}
const fase = i => app => { const m = app.M.programar; m.carregarFase(i); app.modo('programar'); };

iniciarSimulador({
  id: 'robotica-3d', chave: 'rb3d', inicial: 'programar',
  modulos: { programar: Programar, sensores: Sensores, binario: Binario, logica: Logica, algoritmos: Algoritmos },
  nomesModulos: { programar: 'Programar', sensores: 'Sensores', binario: 'Binário', logica: 'Lógica', algoritmos: 'Algoritmos' },
  conteudo: C,
  dicaInicial: 'Toque nos blocos da lateral para montar o programa e depois em Executar.',
  busca: { placeholder: 'Buscar fase', itens: () => C.FASES.map((f, i) => ({ rotulo: `Fase ${i + 1}: ${f.nome}`, acao: () => { const a = window.__imersa; a.M.programar.carregarFase(i); a.modo('programar'); a.aba('explorar'); } })) },
  roteiros: [
    { t: 'Meu primeiro algoritmo', n: 'Anos iniciais · EF01CO03', f: app => { fase(0)(app); app.dica('Use 4 blocos "Avançar" e toque em Executar.'); } },
    { t: 'Repetir em vez de copiar', n: 'Anos iniciais · EF02CO02', f: app => { fase(2)(app); app.dica('Coloque "Avançar" dentro de um "Repetir" e ajuste o número de vezes.'); } },
    { t: 'Achando o padrão da escada', n: 'Anos iniciais · EF04CO03', f: app => { fase(3)(app); } },
    { t: 'O robô que decide', n: 'Anos iniciais e finais · EF05CO04', f: app => { fase(5)(app); app.dica('Use "Enquanto não chegou" com um "Se / senão" dentro.'); } },
    { t: 'Um programa para qualquer labirinto', n: 'Anos finais · EF69CO02', f: app => { fase(6)(app); } },
    { t: 'Caçando o bug', n: 'Anos finais · EF07CO02', f: app => { fase(1)(app); app.dica('Monte o programa e use "Passo" para ver cada comando sendo executado.'); } },
    { t: 'Sensor ultrassônico', n: 'Anos iniciais e finais · EF05CO05', f: app => { app.M.sensores.modo = 'distancia'; app.modo('sensores'); } },
    { t: 'Seguidor de linha', n: 'Anos finais · EF09CO03', f: app => { app.M.sensores.modo = 'linha'; app.modo('sensores'); app.dica('Aumente a velocidade até o robô perder a linha.'); } },
    { t: 'Letras viram números', n: 'Anos iniciais · EF04CO05', f: app => { Object.assign(app.M.binario, { modo: 'texto', txt: 'Ação', oculto: false }); app.modo('binario'); app.dica('Compare quantos bytes ocupam "A" e "ç".'); } },
    { t: 'Pixels e cores', n: 'Anos iniciais · EF04CO05', f: app => { Object.assign(app.M.binario, { modo: 'cor', rgb: [255, 255, 0], oculto: false }); app.modo('binario'); } },
    { t: 'Verdadeiro ou falso?', n: 'Anos iniciais · EF03CO01 e EF05CO03', f: app => { Object.assign(app.M.logica, { porta: 'e', A: true, B: false, oculto: false }); app.modo('logica'); } },
    { t: 'Ordenar de três jeitos', n: 'Anos finais · EF07MA05 e EF08CO03', f: app => { app.M.algoritmos.alg = 'bolha'; app.M.algoritmos.novaLista(); app.modo('algoritmos'); } },
    { t: 'Busca binária', n: 'Anos finais e EM · EF08CO03', f: app => { app.M.algoritmos.alg = 'binaria'; app.M.algoritmos.n = 20; app.M.algoritmos.novaLista(); app.modo('algoritmos'); } },
  ],
  desafios: [
    { t: 'Que número é este?', sub: '8 rodadas · leitura de bits', iniciar: app => app.desafioMC({ itens: itensBinario() }) },
    { t: 'Verdadeiro ou falso?', sub: '8 rodadas · NÃO, E e OU', iniciar: app => app.desafioMC({ itens: itensLogica() }) },
  ],
});
