export const BNCC = [
  ["EF01LP10", "1º ano · Língua Portuguesa", "Nomear as letras do alfabeto e recitá-lo na ordem das letras.", "palavras"],
  ["EF01LP06", "1º ano · Língua Portuguesa", "Segmentar oralmente palavras em sílabas.", "palavras"],
  ["EF02LP02", "2º ano · Língua Portuguesa", "Segmentar palavras em sílabas e remover e substituir sílabas iniciais, mediais ou finais para criar novas palavras.", "palavras"],
  ["EF05LP03", "5º ano · Língua Portuguesa", "Acentuar corretamente palavras oxítonas, paroxítonas e proparoxítonas.", "palavras"],
  ["EF03LP08", "3º ano · Língua Portuguesa", "Identificar e diferenciar, em textos, substantivos e verbos e suas funções na oração: agente, ação, objeto da ação.", "classes"],
  ["EF03LP09", "3º ano · Língua Portuguesa", "Identificar, em textos, adjetivos e sua função de atribuição de propriedades aos substantivos.", "classes"],
  ["EF07LP07", "7º ano · Língua Portuguesa", "Identificar, em textos lidos ou de produção própria, a estrutura básica da oração: sujeito, predicado, complemento (objetos direto e indireto).", "classes"],
  ["EF07LP09", "7º ano · Língua Portuguesa", "Identificar, em textos lidos ou de produção própria, advérbios e locuções adverbiais que ampliam o sentido do verbo núcleo da oração.", "classes"],
  ["EF07LP11", "7º ano · Língua Portuguesa", "Identificar, em textos lidos ou de produção própria, períodos compostos nos quais duas orações são conectadas por vírgula, ou por conjunções que expressem soma de sentido (conjunção “e”) ou oposição de sentidos (conjunções “mas”, “porém”).", "classes"],
  ["EF04LP05", "4º ano · Língua Portuguesa", "Identificar a função na leitura e usar, adequadamente, na escrita ponto final, de interrogação, de exclamação, dois-pontos e travessão em diálogos (discurso direto), vírgula em enumerações e em separação de vocativo e de aposto.", "pontuacao"],
  ["EF05LP04", "5º ano · Língua Portuguesa", "Diferenciar, na leitura de textos, vírgula, ponto e vírgula, dois-pontos e reconhecer, na leitura de textos, o efeito de sentido que decorre do uso de reticências, aspas, parênteses.", "pontuacao"],
  ["EF12LP19", "1º e 2º anos · Língua Portuguesa", "Reconhecer, em textos versificados, rimas, sonoridades, jogos de palavras, palavras, expressões, comparações, relacionando-as com sensações e associações.", "poema"],
  ["EF35LP23", "3º ao 5º ano · Língua Portuguesa", "Apreciar poemas e outros textos versificados, observando rimas, aliterações e diferentes modos de divisão dos versos, estrofes e refrões e seu efeito de sentido.", "poema"],
  ["EM13LP48", "Ensino Médio", "Identificar assimilações, rupturas e permanências no processo de constituição da literatura brasileira e ao longo de sua trajetória, por meio da leitura e análise de obras fundamentais do cânone ocidental, em especial da literatura portuguesa, para perceber a historicidade de matrizes e procedimentos estéticos.", "poema"],
  ["EF35LP26", "3º ao 5º ano · Língua Portuguesa", "Ler e compreender, com certa autonomia, narrativas ficcionais que apresentem cenários e personagens, observando os elementos da estrutura narrativa: enredo, tempo, espaço, personagens, narrador e a construção do discurso indireto e discurso direto.", "fabula"],
  ["EF69LP47", "6º ao 9º ano · Língua Portuguesa", "Analisar, em textos narrativos ficcionais, as diferentes formas de composição próprias de cada gênero, os recursos coesivos que constroem a passagem do tempo e articulam suas partes, a escolha lexical típica de cada gênero para a caracterização dos cenários e dos personagens e os efeitos de sentido decorrentes dos tempos verbais, dos tipos de discurso, dos verbos de enunciação e das variedades linguísticas (no discurso direto, se houver) empregados, identificando o enredo e o foco narrativo e percebendo como se estrutura a narrativa nos diferentes gêneros e os efeitos de sentido decorrentes do foco narrativo típico de cada gênero, da caracterização dos espaços físico e psicológico e dos tempos cronológico e psicológico, das diferentes vozes no texto (do narrador, de personagens em discurso direto e indireto), do uso de pontuação expressiva, palavras e expressões conotativas e processos figurativos e do uso de recursos linguístico-gramaticais próprios a cada gênero narrativo.", "fabula"],
];

/* Alfabeto: letra, nome da letra, palavra de exemplo */
export const ALFABETO = [
  ['A', 'á', 'abelha'], ['B', 'bê', 'bola'], ['C', 'cê', 'casa'], ['D', 'dê', 'dado'], ['E', 'é', 'escola'], ['F', 'efe', 'foca'], ['G', 'gê', 'gato'], ['H', 'agá', 'hipopótamo'],
  ['I', 'i', 'ilha'], ['J', 'jota', 'janela'], ['K', 'cá', 'kiwi'], ['L', 'ele', 'lua'], ['M', 'eme', 'macaco'], ['N', 'ene', 'navio'], ['O', 'ó', 'ovo'], ['P', 'pê', 'pato'],
  ['Q', 'quê', 'queijo'], ['R', 'erre', 'rato'], ['S', 'esse', 'sapo'], ['T', 'tê', 'tatu'], ['U', 'u', 'uva'], ['V', 'vê', 'vaca'], ['W', 'dáblio', 'watt'], ['X', 'xis', 'xícara'],
  ['Y', 'ípsilon', 'yakisoba'], ['Z', 'zê', 'zebra'],
];

/* Palavras para separação silábica: [sílabas separadas por hífen, índice da sílaba tônica (a partir de 0), observação] */
export const PALAVRAS = [
  ['sol', 0, 'Monossílabo tônico terminado em l: sem acento gráfico.'],
  ['pé', 0, 'Monossílabo tônico terminado em e: recebe acento.'],
  ['ca-fé', 1, 'Oxítona terminada em e: recebe acento.'],
  ['so-fá', 1, 'Oxítona terminada em a: recebe acento.'],
  ['a-vô', 1, 'Oxítona terminada em o (fechado): acento circunflexo.'],
  ['ca-ju', 1, 'Oxítona terminada em u: não recebe acento.'],
  ['pa-pel', 1, 'Oxítona terminada em l: não recebe acento.'],
  ['ja-ca-ré', 2, 'Oxítona terminada em e: recebe acento.'],
  ['ma-ra-cu-já', 3, 'Oxítona terminada em a: recebe acento.'],
  ['co-ra-ção', 2, 'Oxítona terminada em -ão. O til marca a nasalidade; não há acento agudo ou circunflexo.'],
  ['pa-ís', 1, 'Hiato: o i tônico fica sozinho na sílaba (seguido de s) e recebe acento.'],
  ['nas-cer', 1, 'Oxítona terminada em r: não recebe acento. O sc fica em sílabas diferentes.'],
  ['ca-sa', 0, 'Paroxítona terminada em a: não recebe acento (é o caso mais comum no português).'],
  ['es-co-la', 1, 'Paroxítona terminada em a: sem acento.'],
  ['ca-der-no', 1, 'Paroxítona terminada em o: sem acento.'],
  ['ca-dei-ra', 1, 'Paroxítona com ditongo ei na mesma sílaba.'],
  ['quei-jo', 0, 'O qu é dígrafo (duas letras, um som) e fica na mesma sílaba.'],
  ['chu-va', 0, 'O ch é dígrafo e fica na mesma sílaba.'],
  ['ni-nho', 0, 'O nh é dígrafo e fica na mesma sílaba.'],
  ['car-ro', 0, 'Os dígrafos rr e ss se separam: car-ro, pás-sa-ro.'],
  ['gui-tar-ra', 1, 'Dígrafos gu (inseparável) e rr (separável).'],
  ['lu-a', 0, 'Hiato u-a: as vogais ficam em sílabas diferentes. Paroxítona terminada em a: sem acento.'],
  ['po-e-ma', 1, 'Hiato o-e. Paroxítona terminada em a: sem acento.'],
  ['cri-an-ça', 1, 'Hiato i-a: cri-an-ça.'],
  ['fá-cil', 0, 'Paroxítona terminada em l: recebe acento.'],
  ['lá-pis', 0, 'Paroxítona terminada em is: recebe acento.'],
  ['tá-xi', 0, 'Paroxítona terminada em i: recebe acento.'],
  ['a-çú-car', 1, 'Paroxítona terminada em r: recebe acento.'],
  ['ór-fão', 0, 'Paroxítona terminada em ão: recebe acento.'],
  ['sa-í-da', 1, 'Hiato: i tônico sozinho na sílaba recebe acento.'],
  ['sa-ú-de', 1, 'Hiato: u tônico sozinho na sílaba recebe acento.'],
  ['ex-ce-len-te', 2, 'Paroxítona terminada em e: sem acento. O xc fica em sílabas diferentes.'],
  ['fe-li-ci-da-de', 3, 'Polissílaba paroxítona: sem acento.'],
  ['ár-vo-re', 0, 'Proparoxítona: todas recebem acento.'],
  ['lâm-pa-da', 0, 'Proparoxítona: acento circunflexo (vogal fechada antes de m).'],
  ['pás-sa-ro', 0, 'Proparoxítona: todas recebem acento.'],
  ['mú-si-ca', 0, 'Proparoxítona: todas recebem acento.'],
  ['sá-ba-do', 0, 'Proparoxítona: todas recebem acento.'],
  ['ô-ni-bus', 0, 'Proparoxítona: acento circunflexo.'],
  ['pês-se-go', 0, 'Proparoxítona: acento circunflexo.'],
  ['hi-po-pó-ta-mo', 2, 'Polissílaba proparoxítona. O h inicial não tem som.'],
];

/* Classes de palavras e análise sintática em frases originais.
   Cada palavra: [texto, classe, detalhe]. Termos: [início, fim (inclusive), função]. */
export const CLASSES = {
  substantivo: ['Substantivo', '#4fb3ff', 'nomeia seres, objetos, lugares, sentimentos'],
  artigo: ['Artigo', '#9aa3ad', 'acompanha o substantivo, definindo-o (o, a) ou não (um, uma)'],
  adjetivo: ['Adjetivo', '#3fd68f', 'atribui característica ao substantivo'],
  verbo: ['Verbo', '#ff8a3d', 'indica ação, estado ou fenômeno da natureza'],
  adverbio: ['Advérbio', '#f2c14e', 'modifica o verbo, o adjetivo ou outro advérbio (tempo, lugar, modo, intensidade)'],
  pronome: ['Pronome', '#e05ad8', 'substitui ou acompanha o substantivo'],
  preposicao: ['Preposição', '#b9a7d9', 'liga palavras, estabelecendo relação entre elas'],
  contracao: ['Preposição + artigo', '#c9b6ea', 'contração de uma preposição com um artigo (no = em + o)'],
  conjuncao: ['Conjunção', '#ff6b6b', 'liga orações ou termos de mesma função'],
  numeral: ['Numeral', '#5ad1c8', 'indica quantidade, ordem, multiplicação ou fração'],
  interjeicao: ['Interjeição', '#ffd1e0', 'exprime emoção ou sensação'],
};
export const FRASES = [
  { palavras: [['A', 'artigo', 'definido'], ['menina', 'substantivo', 'comum'], ['curiosa', 'adjetivo', ''], ['leu', 'verbo', 'ler, pretérito perfeito'], ['dois', 'numeral', 'cardinal'], ['livros', 'substantivo', 'comum, plural'], ['ontem', 'adverbio', 'de tempo']], fim: '.',
    termos: [[0, 2, 'Sujeito'], [3, 6, 'Predicado verbal']], extra: 'Objeto direto: "dois livros". Adjunto adverbial de tempo: "ontem".' },
  { palavras: [['Nós', 'pronome', 'pessoal do caso reto'], ['plantamos', 'verbo', 'plantar'], ['uma', 'artigo', 'indefinido'], ['árvore', 'substantivo', 'comum'], ['no', 'contracao', 'em + o'], ['quintal', 'substantivo', 'comum']], fim: '.',
    termos: [[0, 0, 'Sujeito'], [1, 5, 'Predicado verbal']], extra: 'Objeto direto: "uma árvore". Adjunto adverbial de lugar: "no quintal".' },
  { palavras: [['Aquela', 'pronome', 'demonstrativo'], ['casa', 'substantivo', 'comum'], ['amarela', 'adjetivo', ''], ['é', 'verbo', 'ser (verbo de ligação)'], ['antiga', 'adjetivo', 'predicativo do sujeito']], fim: '.',
    termos: [[0, 2, 'Sujeito'], [3, 4, 'Predicado nominal']], extra: 'O verbo de ligação "é" liga o sujeito a uma característica (antiga): o predicado é nominal.' },
  { palavras: [['Meu', 'pronome', 'possessivo'], ['irmão', 'substantivo', 'comum'], ['e', 'conjuncao', 'coordenativa aditiva'], ['eu', 'pronome', 'pessoal do caso reto'], ['gostamos', 'verbo', 'gostar'], ['muito', 'adverbio', 'de intensidade'], ['de', 'preposicao', ''], ['futebol', 'substantivo', 'comum']], fim: '.',
    termos: [[0, 3, 'Sujeito composto'], [4, 7, 'Predicado verbal']], extra: 'Dois núcleos no sujeito (irmão, eu): sujeito composto, e o verbo vai para o plural. Objeto indireto: "de futebol".' },
  { palavras: [['Choveu', 'verbo', 'chover (fenômeno da natureza)'], ['bastante', 'adverbio', 'de intensidade'], ['durante', 'preposicao', ''], ['a', 'artigo', 'definido'], ['noite', 'substantivo', 'comum']], fim: '.',
    termos: [[0, 4, 'Oração sem sujeito']], extra: 'Verbos que indicam fenômenos da natureza (chover, ventar, nevar) formam orações sem sujeito.' },
  { palavras: [['Os', 'artigo', 'definido'], ['alunos', 'substantivo', 'comum'], ['fizeram', 'verbo', 'fazer'], ['um', 'artigo', 'indefinido'], ['cartaz', 'substantivo', 'comum'], ['colorido', 'adjetivo', ''], ['para', 'preposicao', ''], ['a', 'artigo', 'definido'], ['feira', 'substantivo', 'comum']], fim: '.',
    termos: [[0, 1, 'Sujeito'], [2, 8, 'Predicado verbal']], extra: 'Objeto direto: "um cartaz colorido". O adjetivo "colorido" caracteriza o núcleo "cartaz".' },
  { palavras: [['Ufa', 'interjeicao', 'alívio'], ['O', 'artigo', 'definido'], ['ônibus', 'substantivo', 'comum'], ['chegou', 'verbo', 'chegar'], ['cedo', 'adverbio', 'de tempo'], ['mas', 'conjuncao', 'coordenativa adversativa'], ['a', 'artigo', 'definido'], ['escola', 'substantivo', 'comum'], ['estava', 'verbo', 'estar (verbo de ligação)'], ['fechada', 'adjetivo', 'predicativo do sujeito']], fim: '.', pont: { 0: '!' },
    termos: [[1, 4, '1ª oração'], [5, 9, '2ª oração (adversativa)']], extra: 'Período composto por coordenação: a conjunção "mas" liga duas orações e indica oposição.' },
  { palavras: [['Quando', 'conjuncao', 'subordinativa temporal'], ['o', 'artigo', 'definido'], ['sinal', 'substantivo', 'comum'], ['tocou', 'verbo', 'tocar'], ['todos', 'pronome', 'indefinido'], ['correram', 'verbo', 'correr'], ['para', 'preposicao', ''], ['o', 'artigo', 'definido'], ['pátio', 'substantivo', 'comum']], fim: '.', pont: { 3: ',' },
    termos: [[0, 3, 'Oração subordinada (tempo)'], [4, 8, 'Oração principal']], extra: 'Período composto por subordinação: "Quando o sinal tocou" indica o tempo da ação da oração principal.' },
];

/* Pontuação: pares de frases em que o sinal muda o sentido */
export const PONTUACAO = [
  { a: 'Vamos comer, crianças!', b: 'Vamos comer crianças!', sinal: 'vírgula', ea: 'A vírgula isola o vocativo: estamos chamando as crianças para comer.', eb: 'Sem a vírgula, "crianças" vira o que será comido!' },
  { a: 'Não, espere!', b: 'Não espere!', sinal: 'vírgula', ea: 'Primeiro uma negação; depois, um pedido para esperar.', eb: 'Um pedido para NÃO esperar.' },
  { a: 'Maria, a professora, chegou.', b: 'Maria, a professora chegou.', sinal: 'vírgula', ea: '"a professora" é um aposto: Maria é a professora, e ela chegou.', eb: '"Maria" é um vocativo: alguém avisa a Maria que a professora chegou.' },
  { a: 'Você vai à festa.', b: 'Você vai à festa?', sinal: 'ponto de interrogação', ea: 'Ponto final: uma afirmação.', eb: 'Ponto de interrogação: uma pergunta. Na fala, a entonação sobe no final.' },
  { a: 'Ganhamos o jogo!', b: 'Ganhamos o jogo...', sinal: 'exclamação e reticências', ea: 'Exclamação: emoção, entusiasmo.', eb: 'Reticências: hesitação, algo fica no ar (talvez a vitória não tenha sido tão boa).' },
  { a: 'Comprei: arroz, feijão e ovos.', b: 'Comprei arroz; feijão e ovos ficaram para amanhã.', sinal: 'dois-pontos e ponto e vírgula', ea: 'Dois-pontos anunciam uma enumeração.', eb: 'Ponto e vírgula separa duas partes do período com uma pausa maior que a vírgula.' },
];

/* Poema em domínio público: "Canção do Exílio", de Gonçalves Dias (escrito em Coimbra, 1843; publicado em Primeiros cantos, 1846). Texto em ortografia atual. */
export const POEMA = {
  titulo: 'Canção do Exílio', autor: 'Gonçalves Dias (1823–1864)', escola: 'Romantismo (1ª geração)',
  estrofes: [
    ['Minha terra tem palmeiras,', 'Onde canta o Sabiá;', 'As aves, que aqui gorjeiam,', 'Não gorjeiam como lá.'],
    ['Nosso céu tem mais estrelas,', 'Nossas várzeas têm mais flores,', 'Nossos bosques têm mais vida,', 'Nossa vida mais amores.'],
    ['Em cismar, sozinho, à noite,', 'Mais prazer encontro eu lá;', 'Minha terra tem palmeiras,', 'Onde canta o Sabiá.'],
    ['Minha terra tem primores,', 'Que tais não encontro eu cá;', 'Em cismar — sozinho, à noite —', 'Mais prazer encontro eu lá;', 'Minha terra tem palmeiras,', 'Onde canta o Sabiá.'],
    ['Não permita Deus que eu morra,', 'Sem que eu volte para lá;', 'Sem que desfrute os primores', 'Que não encontro por cá;', 'Sem qu\'inda aviste as palmeiras,', 'Onde canta o Sabiá.'],
  ],
  /* escansão (sílabas poéticas) de alguns versos: '‿' marca a elisão; conta-se até a última sílaba tônica */
  escansao: [
    ['Mi', 'nha', 'ter', 'ra', 'tem', 'pal', 'MEI', '(ras)'],
    ['On', 'de', 'can', 'ta‿o', 'Sa', 'bi', 'Á'],
    ['As', 'a', 'ves,', 'que‿a', 'qui', 'gor', 'JEI', '(am)'],
    ['Não', 'gor', 'jei', 'am', 'co', 'mo', 'LÁ'],
  ],
};
/* Quadrinhas originais (criadas para a plataforma) para os anos iniciais */
export const QUADRINHAS = [
  { titulo: 'O gato e a lua', versos: ['No telhado mora um gato', 'que conversa com a lua;', 'ela acende o seu retrato', 'e ele dorme no meio da rua.'] },
  { titulo: 'A chuva', versos: ['Pinga, pinga, a chuva fina', 'faz batuque no portão;', 'molha a flor, molha a menina,', 'canta bem no meu chão.'] },
];

/* Fábula original (criada para a plataforma): partes da narrativa */
export const FABULA = {
  titulo: 'O joão-de-barro e o bem-te-vi',
  partes: [
    { nome: 'Situação inicial', texto: 'No galho mais alto de um ipê, o joão-de-barro trabalhava devagar. Bolinha por bolinha de barro, sua casa ia ficando redonda e firme.', cena: 'inicio' },
    { nome: 'Conflito', texto: '— Para que tanto cuidado? — zombou o bem-te-vi, pousando ao lado. — Eu fiz meu ninho de gravetos numa única manhã! O joão-de-barro apenas sorriu e continuou o serviço.', cena: 'conflito' },
    { nome: 'Clímax', texto: 'Dias depois, uma ventania chegou com a noite. O ninho de gravetos rodopiou e caiu. Molhado e assustado, o bem-te-vi bateu à porta da casa de barro.', cena: 'climax' },
    { nome: 'Desfecho', texto: 'O joão-de-barro abriu espaço, e os dois esperaram juntos a tempestade passar. De manhã, o bem-te-vi pediu: — Você me ensina a construir?', cena: 'desfecho' },
    { nome: 'Moral', texto: 'O que é feito com paciência resiste ao vento.', cena: 'moral' },
  ],
  elementos: [['Personagens', 'o joão-de-barro e o bem-te-vi'], ['Espaço', 'um ipê, na mata'], ['Tempo', 'alguns dias e uma noite de tempestade'], ['Narrador', 'em 3ª pessoa (observador): conta a história sem participar dela'], ['Discurso direto', 'as falas aparecem com travessão (—)']],
};

export const GLOSSARIO = [
  ['Sílaba tônica', 'Sílaba pronunciada com mais força. Pela posição dela, as palavras são oxítonas (última), paroxítonas (penúltima) ou proparoxítonas (antepenúltima).'],
  ['Dígrafo', 'Duas letras que representam um único som: ch, lh, nh, rr, ss, qu, gu, sc, xc...'],
  ['Ditongo e hiato', 'Ditongo: duas vogais na mesma sílaba (cai-xa). Hiato: vogais vizinhas em sílabas diferentes (sa-í-da).'],
  ['Sujeito', 'Termo da oração sobre o qual se declara algo.'],
  ['Predicado', 'O que se declara sobre o sujeito. É verbal quando o núcleo é um verbo de ação e nominal quando há verbo de ligação.'],
  ['Período composto', 'Frase com mais de uma oração (mais de um verbo).'],
  ['Vocativo', 'Termo usado para chamar alguém, separado por vírgula: "Ana, venha cá!".'],
  ['Aposto', 'Termo que explica outro, geralmente entre vírgulas: "Maria, a professora, chegou."'],
  ['Verso e estrofe', 'Verso é cada linha do poema; estrofe é um grupo de versos.'],
  ['Rima', 'Repetição de sons, geralmente no final dos versos.'],
  ['Redondilha maior', 'Verso de sete sílabas poéticas, muito presente na poesia popular.'],
  ['Sílaba poética', 'Contagem pela fala: vogais vizinhas de palavras diferentes podem se juntar (elisão) e conta-se só até a última sílaba tônica do verso.'],
  ['Fábula', 'Narrativa curta, geralmente com animais que agem como pessoas, que termina com uma moral.'],
];
export const FONTES = {
  bncc: ['Ministério da Educação — BNCC (texto das habilidades via bncc-dados, CC BY 4.0)', 'https://github.com/bncc-dev/bncc-dados'],
  volp: ['Academia Brasileira de Letras — Vocabulário Ortográfico da Língua Portuguesa (VOLP)', 'https://www.academia.org.br/nossa-lingua/busca-no-vocabulario'],
  acordo: ['Acordo Ortográfico da Língua Portuguesa (Decreto nº 6.583/2008) — regras de acentuação', 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2008/decreto/d6583.htm'],
  cunha: ['Cunha, C.; Cintra, L. Nova gramática do português contemporâneo. Lexikon', ''],
  gdias: ['Gonçalves Dias — Primeiros cantos (1846), obra em domínio público', 'https://www.dominiopublico.gov.br/'],
};
export const CREDITOS = [['Motor 3D', 'three.js (MIT)', 'https://threejs.org/'], ['Leitura em voz alta', 'síntese de voz do navegador (Web Speech API)', ''], ['Textos', 'frases, quadrinhas e fábula originais; "Canção do Exílio" em domínio público', '']];

export const QUIZ = [
  { n: 1, p: 'Quantas sílabas tem a palavra "borboleta"?', o: ['4', '3', '5', '2'], c: 0, e: 'bor-bo-le-ta.' },
  { n: 1, p: 'Qual palavra começa com a mesma letra de "macaco"?', o: ['mesa', 'navio', 'bola', 'casa'], c: 0, e: 'Macaco e mesa começam com M.' },
  { n: 1, p: 'Qual é a sílaba tônica de "café"?', o: ['fé', 'ca', 'as duas', 'nenhuma'], c: 0, e: 'ca-FÉ: a última é a mais forte (oxítona).' },
  { n: 1, p: 'Em "A menina curiosa leu dois livros", qual palavra é um adjetivo?', o: ['curiosa', 'menina', 'leu', 'dois'], c: 0, e: '"Curiosa" atribui uma característica à menina.' },
  { n: 2, p: 'Como se separa "pássaro"?', o: ['pás-sa-ro', 'pá-ssa-ro', 'pás-sar-o', 'pá-s-sa-ro'], c: 0, e: 'Os dígrafos ss e rr se separam.' },
  { n: 2, p: '"Lâmpada", "música" e "ônibus" são todas…', o: ['proparoxítonas', 'oxítonas', 'paroxítonas', 'monossílabas'], c: 0, e: 'A tônica é a antepenúltima sílaba; todas as proparoxítonas são acentuadas.' },
  { n: 2, p: 'Por que "fácil" tem acento?', o: ['É paroxítona terminada em l', 'É oxítona terminada em l', 'É proparoxítona', 'Todas as palavras com f têm acento'], c: 0, e: 'Paroxítonas terminadas em l, n, r, x, ps, i(s), us, ã(s), ão(s), um, uns e ditongo são acentuadas.' },
  { n: 2, p: 'Em "Vamos comer, crianças!", a vírgula indica um…', o: ['vocativo', 'aposto', 'sujeito', 'objeto direto'], c: 0, e: 'O vocativo chama alguém e é separado por vírgula.' },
  { n: 2, p: 'Qual sinal indica uma pergunta?', o: ['?', '!', '.', ';'], c: 0, e: 'Ponto de interrogação.' },
  { n: 2, p: 'Numa fábula, a "moral" é…', o: ['o ensinamento da história', 'o nome do autor', 'o lugar onde ela acontece', 'o personagem principal'], c: 0, e: 'A moral resume a lição da narrativa.' },
  { n: 2, p: 'Em "Canção do Exílio", "Sabiá" rima com…', o: ['lá', 'palmeiras', 'gorjeiam', 'terra'], c: 0, e: 'Sabiá / lá / cá: rimas em -á, nos versos pares.' },
  { n: 3, p: 'Qual oração NÃO tem sujeito?', o: ['Choveu bastante durante a noite.', 'Nós plantamos uma árvore.', 'A casa é antiga.', 'Os alunos fizeram um cartaz.'], c: 0, e: 'Verbos de fenômenos da natureza formam orações sem sujeito.' },
  { n: 3, p: 'Em "Aquela casa amarela é antiga", o predicado é…', o: ['nominal', 'verbal', 'verbo-nominal', 'inexistente'], c: 0, e: 'O verbo "ser" é de ligação: o núcleo do predicado é o adjetivo "antiga".' },
  { n: 3, p: 'Em "O ônibus chegou cedo, mas a escola estava fechada", a conjunção "mas" indica…', o: ['oposição (adversativa)', 'adição', 'conclusão', 'tempo'], c: 0, e: 'É uma conjunção coordenativa adversativa.' },
  { n: 3, p: 'Os versos de "Canção do Exílio" têm sete sílabas poéticas. Esse verso se chama…', o: ['redondilha maior', 'decassílabo', 'alexandrino', 'redondilha menor'], c: 0, e: 'Redondilha maior = 7 sílabas poéticas; menor = 5.' },
  { n: 3, p: 'A "Canção do Exílio" pertence a qual movimento literário?', o: ['Romantismo', 'Modernismo', 'Barroco', 'Realismo'], c: 0, e: 'É marco da primeira geração romântica, de exaltação da pátria e da natureza.' },
  { n: 3, p: 'Em "Maria, a professora, chegou", o trecho "a professora" é…', o: ['aposto', 'vocativo', 'sujeito', 'predicado'], c: 0, e: 'Ele explica quem é Maria.' },
];
