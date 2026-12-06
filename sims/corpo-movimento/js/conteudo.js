export const BNCC = [
  ["EF35EF05", "3º ao 5º ano · Educação Física", "Experimentar e fruir diversos tipos de esportes de campo e taco, rede/parede e invasão, identificando seus elementos comuns e criando estratégias individuais e coletivas básicas para sua execução, prezando pelo trabalho coletivo e pelo protagonismo.", "quadras"],
  ["EF67EF04", "6º e 7º anos · Educação Física", "Praticar um ou mais esportes de marca, precisão, invasão e técnico-combinatórios oferecidos pela escola, usando habilidades técnico-táticas básicas e respeitando regras.", "quadras"],
  ["EF89EF04", "8º e 9º anos · Educação Física", "Identificar os elementos técnicos ou técnico-táticos individuais, combinações táticas, sistemas de jogo e regras das modalidades esportivas praticadas, bem como diferenciar as modalidades esportivas com base nos critérios da lógica interna das categorias de esporte: rede/parede, campo e taco, invasão e combate.", "quadras"],
  ["EF12EF05", "1º e 2º anos · Educação Física", "Experimentar e fruir, prezando pelo trabalho coletivo e pelo protagonismo, a prática de esportes de marca e de precisão, identificando os elementos comuns a esses esportes.", "corrida"],
  ["EF67EF03", "6º e 7º anos · Educação Física", "Experimentar e fruir esportes de marca, precisão, invasão e técnico-combinatórios, valorizando o trabalho coletivo e o protagonismo.", "corrida"],
  ["EF09MA07", "9º ano · Matemática", "Resolver problemas que envolvam a razão entre duas grandezas de espécies diferentes, como velocidade e densidade demográfica.", "corrida"],
  ["EF05CI07", "5º ano · Ciências", "Justificar a relação entre o funcionamento do sistema circulatório, a distribuição dos nutrientes pelo organismo e a eliminação dos resíduos produzidos.", "coracao"],
  ["EF67EF08", "6º e 7º anos · Educação Física", "Experimentar e fruir exercícios físicos que solicitem diferentes capacidades físicas, identificando seus tipos (força, velocidade, resistência, flexibilidade) e as sensações corporais provocadas pela sua prática.", "coracao"],
  ["EF67EF10", "6º e 7º anos · Educação Física", "Diferenciar exercício físico de atividade física e propor alternativas para a prática de exercícios físicos dentro e fora do ambiente escolar.", "coracao"],
  ["EF89EF07", "8º e 9º anos · Educação Física", "Experimentar e fruir um ou mais programas de exercícios físicos, identificando as exigências corporais desses diferentes programas e reconhecendo a importância de uma prática individualizada, adequada às características e necessidades de cada sujeito.", "coracao"],
  ["EM13LGG503", "Ensino Médio", "Vivenciar práticas corporais e significá-las em seu projeto de vida, como forma de autoconhecimento, autocuidado com o corpo e com a saúde, socialização e entretenimento.", "coracao"],
  ["EF12EF07", "1º e 2º anos · Educação Física", "Experimentar, fruir e identificar diferentes elementos básicos da ginástica (equilíbrios, saltos, giros, rotações, acrobacias, com e sem materiais) e da ginástica geral, de forma individual e em pequenos grupos, adotando procedimentos de segurança.", "movimento"],
  ["EF89EF11", "8º e 9º anos · Educação Física", "Identificar as diferenças e semelhanças entre a ginástica de conscientização corporal e as de condicionamento físico e discutir como a prática de cada uma dessas manifestações pode contribuir para a melhoria das condições de vida, saúde, bem-estar e cuidado consigo mesmo.", "movimento"],
  ["EF67EF05", "6º e 7º anos · Educação Física", "Planejar e utilizar estratégias para solucionar os desafios técnicos e táticos, tanto nos esportes de marca, precisão, invasão e técnico-combinatórios como nas modalidades esportivas escolhidas para praticar de forma específica.", "arremesso"],
  ["EF89EF03", "8º e 9º anos · Educação Física", "Formular e utilizar estratégias para solucionar os desafios técnicos e táticos, tanto nos esportes de campo e taco, rede/parede, invasão e combate como nas modalidades esportivas escolhidas para praticar de forma específica.", "arremesso"],
  ["EM13CNT204", "Ensino Médio", "Elaborar explicações, previsões e cálculos a respeito dos movimentos de objetos na Terra, no Sistema Solar e no Universo com base na análise das interações gravitacionais, com ou sem o uso de dispositivos e aplicativos digitais (como softwares de simulação e de realidade virtual, entre outros).", "arremesso"],
];

/* Quadras oficiais (medidas em metros). Fontes: regras da FIFA (futsal 2025-26), FIVB, IHF e FIBA (2024/2026). */
export const QUADRAS = {
  futsal: { nome: 'Futsal', cat: 'invasão', comp: 40, larg: 20, entidade: 'FIFA — Futsal Laws of the Game 2025-26', jogadores: '5 por equipe (incluindo o goleiro)',
    itens: [['Comprimento', '38 a 42 m (jogos internacionais); 25 a 42 m nos demais'], ['Largura', '20 a 25 m (internacionais); 16 a 25 m nos demais'], ['Gol', '3 m × 2 m (medidas internas)'], ['Área de meta', 'quartos de círculo de 6 m a partir de cada poste, unidos por uma reta de 3,16 m'], ['Marca do pênalti', '6 m do centro do gol'], ['Marca de 10 m', '10 m do centro do gol (tiro livre direto sem barreira)'], ['Círculo central', 'raio de 3 m'], ['Linhas', '8 cm de largura']] },
  volei: { nome: 'Vôlei', cat: 'rede/parede', comp: 18, larg: 9, entidade: 'FIVB — Regras Oficiais de Voleibol', jogadores: '6 por equipe',
    itens: [['Quadra', '18 m × 9 m (dois quadrados de 9 m × 9 m)'], ['Linha de ataque', '3 m da linha central'], ['Altura da rede', '2,43 m (masculino) e 2,24 m (feminino), medida no centro da quadra'], ['Rede', '1 m de altura, malha de 10 cm'], ['Zona livre', 'mínimo de 3 m em volta (em competições da FIVB: 5 m nas laterais e 6,5 m no fundo)'], ['Linhas', '5 cm de largura']] },
  handebol: { nome: 'Handebol', cat: 'invasão', comp: 40, larg: 20, entidade: 'IHF — Rules of the Game (Indoor Handball)', jogadores: '7 por equipe (incluindo o goleiro)',
    itens: [['Quadra', '40 m × 20 m'], ['Gol', '3 m × 2 m'], ['Área de gol', 'linha a 6 m do gol'], ['Linha de tiro livre', 'tracejada, a 9 m (3 m além da área de gol)'], ['Linha de 7 m', 'onde se cobra o tiro de 7 metros'], ['Linha de limitação do goleiro', 'a 4 m do gol'], ['Área de tiro de saída', 'círculo de 4 m de diâmetro no centro (desde 2022)']] },
  basquete: { nome: 'Basquete', cat: 'invasão', comp: 28, larg: 15, entidade: 'FIBA — Official Basketball Rules', jogadores: '5 por equipe',
    itens: [['Quadra', '28 m × 15 m'], ['Aro', 'a 3,05 m do chão; diâmetro interno de 45 a 45,9 cm'], ['Tabela', '1,80 m × 1,05 m'], ['Linha de 3 pontos', 'arco de raio 6,75 m a partir do ponto sob o centro da cesta; trechos retos a 0,90 m das laterais'], ['Linha de lance livre', 'a 5,80 m da linha de fundo, com 3,60 m de comprimento'], ['Garrafão', 'retângulo de 4,90 m de largura até a linha de lance livre'], ['Círculo central', 'raio de 1,80 m'], ['Bola (tamanho 7)', 'circunferência de 750 a 770 mm; massa de 580 a 620 g']] },
};

/* Tempos de passagem de Usain Bolt a cada 10 m — Mundial de Berlim, 16/08/2009 (9,58 s, tempo de reação 0,146 s) */
export const BOLT = [0, 1.89, 2.88, 3.78, 4.64, 5.47, 6.29, 7.10, 7.92, 8.75, 9.58];
export const CORREDORES = [
  { id: 'bolt', nome: 'Usain Bolt (recorde mundial)', t: 9.58, cor: '#f2c14e', obs: 'Berlim, 2009 — tempos reais a cada 10 m' },
  { id: 'flojo', nome: 'Florence Griffith-Joyner (recorde mundial)', t: 10.49, cor: '#e05ad8', obs: 'Indianápolis, 1988' },
  { id: 'voce', nome: 'Você', t: 16, cor: '#4fb3ff', obs: 'tempo escolhido por você' },
  { id: 'caminhada', nome: 'Caminhada (≈ 5 km/h)', t: 72, cor: '#9aa3ad', obs: '1,4 m/s, ritmo comum de caminhada' },
];

/* Exercícios do módulo Movimento: músculos que mais trabalham (principais motores) */
export const EXERCICIOS = {
  agachamento: { nome: 'Agachamento', plano: 'sagital', capacidade: 'força', musculos: ['quadriceps', 'gluteos', 'isquiotibiais', 'adutores'],
    texto: 'Flexão de quadril, joelho e tornozelo ao descer; extensão ao subir. Os joelhos acompanham a direção dos pés.' },
  polichinelo: { nome: 'Polichinelo', plano: 'frontal', capacidade: 'resistência', musculos: ['deltoide', 'gluteoMedio', 'adutores', 'panturrilha'],
    texto: 'Abdução e adução de ombros e quadris, com pequenos saltos. Movimento no plano frontal.' },
  flexao: { nome: 'Flexão de braço', plano: 'sagital', capacidade: 'força', musculos: ['peitoral', 'triceps', 'deltoide', 'abdome'],
    texto: 'Flexão e extensão dos cotovelos com o corpo alinhado, apoiado nas mãos e nas pontas dos pés.' },
  prancha: { nome: 'Prancha', plano: 'isométrico', capacidade: 'resistência muscular', musculos: ['abdome', 'gluteos', 'deltoide'],
    texto: 'Exercício isométrico: os músculos trabalham sem que as articulações se movam. O tronco fica alinhado.' },
  corrida: { nome: 'Corrida', plano: 'sagital', capacidade: 'resistência e velocidade', musculos: ['quadriceps', 'isquiotibiais', 'gluteos', 'panturrilha'],
    texto: 'Alternância de flexão e extensão de quadris e joelhos, com balanço dos braços em oposição às pernas.' },
};
export const MUSCULOS = {
  quadriceps: ['Quadríceps femoral', 'frente da coxa; estende o joelho'],
  isquiotibiais: ['Isquiotibiais', 'parte de trás da coxa; flexionam o joelho e estendem o quadril'],
  gluteos: ['Glúteo máximo', 'estende o quadril (levantar-se, subir escadas)'],
  gluteoMedio: ['Glúteo médio', 'lateral do quadril; afasta a perna (abdução)'],
  adutores: ['Adutores da coxa', 'parte interna da coxa; aproximam as pernas'],
  panturrilha: ['Tríceps sural (panturrilha)', 'gastrocnêmio e sóleo; elevam o calcanhar e impulsionam saltos'],
  peitoral: ['Peitoral maior', 'peito; empurra os braços para a frente'],
  triceps: ['Tríceps braquial', 'parte de trás do braço; estende o cotovelo'],
  deltoide: ['Deltoide', 'ombro; eleva o braço'],
  abdome: ['Reto e transverso do abdome', 'estabilizam o tronco e a coluna'],
};

/* Zonas de intensidade usadas em educação física, em % da frequência cardíaca máxima (FCmáx) */
export const ZONAS = [
  { min: 50, max: 60, nome: 'Muito leve', cor: '#7fb8ff', ex: 'aquecimento, caminhada tranquila' },
  { min: 60, max: 70, nome: 'Leve', cor: '#3fd68f', ex: 'caminhada rápida, pedalar devagar' },
  { min: 70, max: 80, nome: 'Moderada', cor: '#f2c14e', ex: 'corrida leve, jogos recreativos' },
  { min: 80, max: 90, nome: 'Intensa', cor: '#f2994a', ex: 'corrida rápida, momentos intensos de jogos' },
  { min: 90, max: 100, nome: 'Máxima', cor: '#e05a5a', ex: 'tiros curtos, por poucos segundos' },
];

export const GLOSSARIO = [
  ['Esportes de marca', 'Comparam resultados registrados em tempo, distância ou peso (atletismo, natação, levantamento de peso).'],
  ['Esportes de precisão', 'O objetivo é acertar um alvo ou chegar o mais perto dele (bocha, golfe, tiro com arco).'],
  ['Esportes de invasão', 'Equipes invadem o campo adversário para marcar pontos (futsal, basquete, handebol).'],
  ['Esportes de rede/parede', 'A bola é enviada à quadra adversária por cima de uma rede ou contra uma parede (vôlei, tênis, squash).'],
  ['Esportes de campo e taco', 'Rebate-se a bola para longe para percorrer bases (beisebol, críquete, taco/bets).'],
  ['Esportes técnico-combinatórios', 'O desempenho é avaliado pela qualidade dos movimentos (ginástica artística, saltos ornamentais).'],
  ['Frequência cardíaca (FC)', 'Número de batimentos do coração por minuto (bpm).'],
  ['FC máxima', 'Maior FC que uma pessoa atinge em esforço máximo. As fórmulas por idade são só estimativas.'],
  ['Atividade física', 'Qualquer movimento corporal que gaste energia acima do repouso (brincar, andar, varrer).'],
  ['Exercício físico', 'Atividade física planejada, estruturada e repetitiva, com objetivo de melhorar ou manter capacidades físicas.'],
  ['Exercício isométrico', 'Contração muscular sem movimento da articulação (prancha).'],
  ['Planos de movimento', 'Sagital (frente e trás), frontal (para os lados) e transversal (rotações).'],
  ['Velocidade média', 'Distância percorrida dividida pelo tempo gasto.'],
];
export const FONTES = {
  bncc: ['Ministério da Educação — BNCC (texto das habilidades via bncc-dados, CC BY 4.0)', 'https://github.com/bncc-dev/bncc-dados'],
  futsal: ['FIFA — Futsal Laws of the Game 2025-26 (Lei 1: a quadra)', 'https://the-aiff.com/media/uploads/2025/09/Futsal-Laws-of-the-Game-2025-2026_EN.pdf'],
  fiba: ['FIBA — Official Basketball Rules 2024 e Basketball Equipment 2026', 'https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-equipment-v1-0.pdf'],
  ihf: ['IHF — Rules of the Game: Indoor Handball', 'https://www.ihf.info/sites/default/files/2022-03/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_E.pdf'],
  fivb: ['FIVB — Official Volleyball Rules', 'https://www.fivb.com/'],
  wa: ['World Athletics — recordes mundiais dos 100 m', 'https://worldathletics.org/records/by-discipline/sprints/100-metres/all/men'],
  tanaka: ['Tanaka, Monahan e Seals (2001). Age-predicted maximal heart rate revisited. J Am Coll Cardiol 37(1):153-6', 'https://pubmed.ncbi.nlm.nih.gov/11153730/'],
  jovens: ['Fedewa et al. (2019). Age-based prediction of maximal heart rate in children and adolescents: a systematic review and meta-analysis. Res Q Exerc Sport 90:417-428', ''],
  oms: ['OMS — Diretrizes sobre atividade física e comportamento sedentário (2020)', 'https://www.paho.org/pt/noticias/26-11-2020-oms-lanca-novas-diretrizes-sobre-atividade-fisica-e-comportamento-sedentario'],
};
export const CREDITOS = [['Motor 3D', 'three.js (MIT)', 'https://threejs.org/'], ['Boneco, quadras e coração', 'modelos 3D próprios, desenhados com as medidas oficiais', '']];

export const QUIZ = [
  { n: 1, p: 'Quantos jogadores de cada equipe ficam em quadra no vôlei?', o: ['6', '5', '7', '11'], c: 0, e: 'No vôlei de quadra, são 6 por equipe.' },
  { n: 1, p: 'Qual destes é um esporte de marca?', o: ['Corrida de 100 metros', 'Vôlei', 'Futsal', 'Basquete'], c: 0, e: 'Nos esportes de marca, compara-se um resultado medido (tempo, distância, peso).' },
  { n: 1, p: 'O que acontece com os batimentos do coração quando corremos?', o: ['Ficam mais rápidos', 'Param', 'Ficam mais lentos', 'Não mudam'], c: 0, e: 'Os músculos precisam de mais oxigênio, e o coração bombeia mais sangue.' },
  { n: 1, p: 'Basquete, handebol e futsal são esportes de…', o: ['invasão', 'rede/parede', 'marca', 'precisão'], c: 0, e: 'As equipes invadem o campo adversário para marcar pontos.' },
  { n: 2, p: 'A quadra de vôlei mede…', o: ['18 m × 9 m', '40 m × 20 m', '28 m × 15 m', '20 m × 10 m'], c: 0, e: 'Dois quadrados de 9 m × 9 m separados pela rede.' },
  { n: 2, p: 'A que altura fica o aro de basquete?', o: ['3,05 m', '2,43 m', '2,50 m', '3,50 m'], c: 0, e: 'Medida oficial da FIBA (10 pés).' },
  { n: 2, p: 'Qual é a área de uma quadra de handebol oficial (40 m × 20 m)?', o: ['800 m²', '120 m²', '60 m²', '400 m²'], c: 0, e: '40 × 20 = 800 m².' },
  { n: 2, p: 'Qual é a velocidade média de Bolt no recorde de 9,58 s nos 100 m?', o: ['cerca de 10,4 m/s', 'cerca de 5 m/s', 'cerca de 20 m/s', 'cerca de 100 m/s'], c: 0, e: '100 ÷ 9,58 ≈ 10,44 m/s, ou cerca de 37,6 km/h.' },
  { n: 2, p: 'Exercício físico é diferente de atividade física porque é…', o: ['planejado, estruturado e repetitivo', 'sempre feito em academia', 'qualquer movimento do corpo', 'só praticado por atletas'], c: 0, e: 'Toda atividade que movimenta o corpo é atividade física; o exercício é a parte planejada.' },
  { n: 2, p: 'A OMS recomenda, para crianças e adolescentes de 5 a 17 anos, em média…', o: ['60 minutos por dia de atividade moderada a vigorosa', '10 minutos por semana', '5 horas por dia', 'nenhuma atividade intensa'], c: 0, e: 'Diretrizes da OMS de 2020.' },
  { n: 2, p: 'No agachamento, qual músculo estende o joelho para subir?', o: ['Quadríceps', 'Bíceps', 'Peitoral', 'Deltoide'], c: 0, e: 'O quadríceps fica na frente da coxa.' },
  { n: 3, p: 'A prancha é um exercício isométrico. Isso significa que…', o: ['os músculos se contraem sem movimento das articulações', 'ele dura exatamente 1 minuto', 'só trabalha as pernas', 'não exige esforço'], c: 0, e: 'Iso = igual; métrico = medida: o comprimento do músculo quase não muda.' },
  { n: 3, p: 'A fórmula 208 − 0,7 × idade (Tanaka) estima a FC máxima de…', o: ['adultos saudáveis', 'bebês', 'qualquer animal', 'apenas atletas profissionais'], c: 0, e: 'Para crianças e adolescentes, as fórmulas de adultos não são precisas; a FC máxima costuma ficar perto de 200 bpm.' },
  { n: 3, p: 'Por que Bolt não manteve a mesma velocidade durante os 100 m?', o: ['Precisa acelerar a partir do repouso; atingiu a máxima entre 60 e 80 m', 'Porque o vento mudou a cada 10 m', 'Porque correu de costas no início', 'Ele manteve, sim, velocidade constante'], c: 0, e: 'O trecho mais rápido (60–80 m) levou 1,61 s: cerca de 12,4 m/s.' },
  { n: 3, p: 'Sem resistência do ar, qual ângulo de lançamento dá o maior alcance quando a bola sai e cai na mesma altura?', o: ['45°', '30°', '60°', '90°'], c: 0, e: 'Alcance = v² sen(2θ)/g, máximo quando 2θ = 90°.' },
  { n: 3, p: 'O polichinelo acontece principalmente em qual plano de movimento?', o: ['Frontal', 'Sagital', 'Transversal', 'Nenhum'], c: 0, e: 'Os braços e as pernas se afastam e se aproximam do corpo, para os lados.' },
];
