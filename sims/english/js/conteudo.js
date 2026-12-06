export const BNCC = [
  ["EF06LI17", "6º ano · Língua Inglesa", "Construir repertório lexical relativo a temas familiares (escola, família, rotina diária, atividades de lazer, esportes, entre outros).", "palavras"],
  ["EF06LI18", "6º ano · Língua Inglesa", "Reconhecer semelhanças e diferenças na pronúncia de palavras da língua inglesa e da língua materna e/ou outras línguas conhecidas.", "palavras"],
  ["EF06LI11", "6º ano · Língua Inglesa", "Explorar ambientes virtuais e/ou aplicativos para construir repertório lexical na língua inglesa.", "palavras"],
  ["EF06LI19", "6º ano · Língua Inglesa", "Utilizar o presente do indicativo para identificar pessoas (verbo to be) e descrever rotinas diárias.", "horas"],
  ["EF07LI15", "7º ano · Língua Inglesa", "Construir repertório lexical relativo a verbos regulares e irregulares (formas no passado), preposições de tempo (in, on, at) e conectores (and, but, because, then, so, before, after, entre outros).", "horas"],
  ["EF06LI21", "6º ano · Língua Inglesa", "Reconhecer o uso do imperativo em enunciados de atividades, comandos e instruções.", "cidade"],
  ["EF06LI01", "6º ano · Língua Inglesa", "Interagir em situações de intercâmbio oral, demonstrando iniciativa para utilizar a língua inglesa.", "cidade"],
  ["EF06LI20", "6º ano · Língua Inglesa", "Utilizar o presente contínuo para descrever ações em progresso.", "frases"],
  ["EF07LI16", "7º ano · Língua Inglesa", "Reconhecer a pronúncia de verbos regulares no passado (-ed).", "frases"],
  ["EF07LI18", "7º ano · Língua Inglesa", "Utilizar o passado simples e o passado contínuo para produzir textos orais e escritos, mostrando relações de sequência e causalidade.", "frases"],
  ["EF07LI20", "7º ano · Língua Inglesa", "Empregar, de forma inteligível, o verbo modal can para descrever habilidades (no presente e no passado).", "frases"],
  ["EF08LI14", "8º ano · Língua Inglesa", "Utilizar formas verbais do futuro para descrever planos e expectativas e fazer previsões.", "frases"],
  ["EM13LGG403", "Ensino Médio", "Fazer uso do inglês como língua de comunicação global, levando em conta a multiplicidade e variedade de usos, usuários e funções dessa língua no mundo contemporâneo.", "palavras"],
];

/* Vocabulário por tema: [inglês, artigo ('a', 'an' ou '' para incontáveis/plurais), português, modelo 3D, extra] */
export const TEMAS = {
  cores: { nome: 'Colors and shapes', pt: 'Cores e formas', itens: [
    ['red', '', 'vermelho', 'cubo', '#e0262b'], ['blue', '', 'azul', 'esfera', '#2f6fe0'], ['yellow', '', 'amarelo', 'cilindro', '#ffd21f'], ['green', '', 'verde', 'cone', '#2fa84f'],
    ['orange', '', 'laranja', 'piramide', '#ff8a1e'], ['purple', '', 'roxo', 'estrela', '#8a3fc8'], ['pink', '', 'rosa', 'coracao', '#ff7ab8'], ['brown', '', 'marrom', 'quadrado', '#8a5a33'],
    ['black', '', 'preto', 'triangulo', '#1d1d1d'], ['white', '', 'branco', 'circulo', '#f2f2f2'], ['gray', '', 'cinza', 'retangulo', '#8a8f99']] },
  formas: { nome: 'Shapes', pt: 'Formas', itens: [
    ['cube', 'a', 'cubo', 'cubo', '#4fb3ff'], ['sphere', 'a', 'esfera', 'esfera', '#ff8a3d'], ['cylinder', 'a', 'cilindro', 'cilindro', '#3fd68f'], ['cone', 'a', 'cone', 'cone', '#f2c14e'],
    ['pyramid', 'a', 'pirâmide', 'piramide', '#e05ad8'], ['circle', 'a', 'círculo', 'circulo', '#4fb3ff'], ['square', 'a', 'quadrado', 'quadrado', '#ff8a3d'], ['triangle', 'a', 'triângulo', 'triangulo', '#3fd68f'],
    ['rectangle', 'a', 'retângulo', 'retangulo', '#f2c14e'], ['star', 'a', 'estrela', 'estrela', '#e05ad8'], ['heart', 'a', 'coração', 'coracao', '#e0262b']] },
  numeros: { nome: 'Numbers 1 to 20', pt: 'Números de 1 a 20', itens: [
    ['one', '', 'um', 'n1'], ['two', '', 'dois', 'n2'], ['three', '', 'três', 'n3'], ['four', '', 'quatro', 'n4'], ['five', '', 'cinco', 'n5'], ['six', '', 'seis', 'n6'], ['seven', '', 'sete', 'n7'],
    ['eight', '', 'oito', 'n8'], ['nine', '', 'nove', 'n9'], ['ten', '', 'dez', 'n10'], ['eleven', '', 'onze', 'n11'], ['twelve', '', 'doze', 'n12'], ['thirteen', '', 'treze', 'n13'], ['fourteen', '', 'catorze', 'n14'],
    ['fifteen', '', 'quinze', 'n15'], ['sixteen', '', 'dezesseis', 'n16'], ['seventeen', '', 'dezessete', 'n17'], ['eighteen', '', 'dezoito', 'n18'], ['nineteen', '', 'dezenove', 'n19'], ['twenty', '', 'vinte', 'n20']] },
  corpo: { nome: 'Parts of the body', pt: 'Partes do corpo', itens: [
    ['head', 'a', 'cabeça', 'b:cabeca'], ['eye', 'an', 'olho', 'b:olho'], ['ear', 'an', 'orelha', 'b:orelha'], ['nose', 'a', 'nariz', 'b:nariz'], ['mouth', 'a', 'boca', 'b:boca'], ['neck', 'a', 'pescoço', 'b:pescoco'],
    ['shoulder', 'a', 'ombro', 'b:ombro'], ['arm', 'an', 'braço', 'b:braco'], ['elbow', 'an', 'cotovelo', 'b:cotovelo'], ['hand', 'a', 'mão', 'b:mao'], ['chest', 'a', 'peito', 'b:peito'], ['stomach', 'a', 'barriga', 'b:barriga'],
    ['leg', 'a', 'perna', 'b:perna'], ['knee', 'a', 'joelho', 'b:joelho'], ['foot', 'a', 'pé', 'b:pe']] },
  comida: { nome: 'Food and drinks', pt: 'Comidas e bebidas', itens: [
    ['apple', 'an', 'maçã', 'maca'], ['banana', 'a', 'banana', 'banana'], ['orange', 'an', 'laranja', 'laranja'], ['grapes', '', 'uvas', 'uvas'], ['carrot', 'a', 'cenoura', 'cenoura'], ['egg', 'an', 'ovo', 'ovo'],
    ['bread', '', 'pão', 'pao'], ['cheese', '', 'queijo', 'queijo'], ['cake', 'a', 'bolo', 'bolo'], ['milk', '', 'leite', 'leite'], ['water', '', 'água', 'agua'], ['juice', '', 'suco', 'suco']] },
  escola: { nome: 'My school', pt: 'Minha escola', itens: [
    ['desk', 'a', 'carteira', 'carteira'], ['chair', 'a', 'cadeira', 'cadeira'], ['book', 'a', 'livro', 'livro'], ['notebook', 'a', 'caderno', 'caderno'], ['pencil', 'a', 'lápis', 'lapis'], ['eraser', 'an', 'borracha', 'borracha'],
    ['ruler', 'a', 'régua', 'regua'], ['backpack', 'a', 'mochila', 'mochila'], ['board', 'a', 'quadro', 'quadro'], ['clock', 'a', 'relógio', 'relogio'], ['computer', 'a', 'computador', 'computador'], ['globe', 'a', 'globo', 'globo']] },
  tempo: { nome: 'Weather', pt: 'O tempo (clima)', itens: [
    ['sunny', '', 'ensolarado', 'sol', "It's sunny."], ['cloudy', '', 'nublado', 'nuvem', "It's cloudy."], ['rainy', '', 'chuvoso', 'chuva', "It's rainy. / It's raining."], ['snowy', '', 'com neve', 'neve', "It's snowy. / It's snowing."],
    ['windy', '', 'com vento', 'vento', "It's windy."], ['stormy', '', 'com tempestade', 'tempestade', "It's stormy."], ['rainbow', 'a', 'arco-íris', 'arcoiris', "Look! A rainbow!"]] },
  animais: { nome: 'Animals', pt: 'Animais', itens: [
    ['fish', 'a', 'peixe', 'peixe'], ['bird', 'a', 'pássaro', 'passaro'], ['snake', 'a', 'cobra', 'cobra'], ['turtle', 'a', 'tartaruga', 'tartaruga'], ['butterfly', 'a', 'borboleta', 'borboleta'],
    ['spider', 'a', 'aranha', 'aranha'], ['snail', 'a', 'caracol', 'caracol'], ['ladybug', 'a', 'joaninha', 'joaninha']] },
};

/* Números por extenso em inglês (0 a 59), para as horas */
const UN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const DEZ = { 2: 'twenty', 3: 'thirty', 4: 'forty', 5: 'fifty' };
export function numeroEn(n) { if (n < 20) return UN[n]; const d = Math.floor(n / 10), u = n % 10; return DEZ[d] + (u ? '-' + UN[u] : ''); }

/* Rotina diária (hora, minuto, inglês, português) */
export const ROTINA = [
  [6, 30, 'I wake up.', 'Eu acordo.'], [7, 0, 'I have breakfast.', 'Eu tomo café da manhã.'], [7, 30, 'I go to school.', 'Eu vou para a escola.'], [12, 0, 'I have lunch.', 'Eu almoço.'],
  [15, 0, 'I do my homework.', 'Eu faço a lição de casa.'], [17, 0, 'I play with my friends.', 'Eu brinco com meus amigos.'], [19, 30, 'I have dinner.', 'Eu janto.'], [21, 30, 'I go to bed.', 'Eu vou dormir.'],
];

/* Verbos com formas explícitas: [base, 3ª pessoa, -ing, passado, tipo, pronúncia do -ed, complemento, português] */
export const VERBOS = [
  ['play', 'plays', 'playing', 'played', 'regular', '/d/', 'soccer', 'jogar futebol'],
  ['watch', 'watches', 'watching', 'watched', 'regular', '/t/', 'TV', 'assistir à TV'],
  ['study', 'studies', 'studying', 'studied', 'regular', '/d/', 'English', 'estudar inglês'],
  ['visit', 'visits', 'visiting', 'visited', 'regular', '/ɪd/', 'my grandparents', 'visitar meus avós'],
  ['cook', 'cooks', 'cooking', 'cooked', 'regular', '/t/', 'dinner', 'cozinhar o jantar'],
  ['dance', 'dances', 'dancing', 'danced', 'regular', '/t/', 'at the party', 'dançar na festa'],
  ['listen', 'listens', 'listening', 'listened', 'regular', '/d/', 'to music', 'ouvir música'],
  ['clean', 'cleans', 'cleaning', 'cleaned', 'regular', '/d/', 'my room', 'limpar meu quarto'],
  ['start', 'starts', 'starting', 'started', 'regular', '/ɪd/', 'the game', 'começar o jogo'],
  ['stop', 'stops', 'stopping', 'stopped', 'regular', '/t/', 'the car', 'parar o carro'],
  ['go', 'goes', 'going', 'went', 'irregular', '', 'to school', 'ir à escola'],
  ['have', 'has', 'having', 'had', 'irregular', '', 'breakfast', 'tomar café da manhã'],
  ['eat', 'eats', 'eating', 'ate', 'irregular', '', 'an apple', 'comer uma maçã'],
  ['drink', 'drinks', 'drinking', 'drank', 'irregular', '', 'water', 'beber água'],
  ['read', 'reads', 'reading', 'read', 'irregular', '', 'a book', 'ler um livro'],
  ['write', 'writes', 'writing', 'wrote', 'irregular', '', 'a letter', 'escrever uma carta'],
  ['swim', 'swims', 'swimming', 'swam', 'irregular', '', 'in the pool', 'nadar na piscina'],
  ['ride', 'rides', 'riding', 'rode', 'irregular', '', 'a bike', 'andar de bicicleta'],
  ['make', 'makes', 'making', 'made', 'irregular', '', 'a cake', 'fazer um bolo'],
  ['do', 'does', 'doing', 'did', 'irregular', '', 'homework', 'fazer a lição'],
];
export const SUJEITOS = [['I', 1], ['You', 2], ['He', 3], ['She', 3], ['We', 4], ['They', 4], ['My friend', 3]];
export const TEMPOS = {
  ps: ['Present simple', 'Presente simples', 'every day', 'hábitos e rotinas'],
  pc: ['Present continuous', 'Presente contínuo', 'now', 'ações acontecendo agora'],
  past: ['Past simple', 'Passado simples', 'yesterday', 'ações terminadas no passado'],
  pastc: ['Past continuous', 'Passado contínuo', 'at 8 p.m. yesterday', 'ações em andamento num momento do passado'],
  will: ['Future with will', 'Futuro com will', 'tomorrow', 'previsões e decisões na hora'],
  goingto: ['Future with going to', 'Futuro com going to', 'next weekend', 'planos e intenções'],
  can: ['Can (ability)', 'Can (habilidade)', '', 'habilidades e possibilidades'],
};

/* Cidade: lugares (inglês, português, cor) */
export const LUGARES = [
  ['school', 'escola', '#f2c14e'], ['hospital', 'hospital', '#f4f4f4'], ['bank', 'banco', '#4f8fd6'], ['bakery', 'padaria', '#d9a066'], ['library', 'biblioteca', '#8a5a33'],
  ['supermarket', 'supermercado', '#3fbf7f'], ['post office', 'correio', '#e0c23a'], ['police station', 'delegacia', '#2b3f7a'], ['park', 'parque', '#2fa84f'],
  ['museum', 'museu', '#b9a7d9'], ['restaurant', 'restaurante', '#e05a5a'], ['drugstore', 'farmácia', '#5ad1c8'], ['movie theater', 'cinema', '#8a3fc8'], ['bus station', 'rodoviária', '#9aa3ad'],
];
export const RUAS = { h: ['Main Street', 'Green Street', 'Oak Street'], v: ['First Avenue', 'Second Avenue', 'Third Avenue', 'Fourth Avenue'] };

export const GLOSSARIO = [
  ['a / an', 'Artigos indefinidos. Usa-se "an" antes de som de vogal: an apple, an egg, an hour; e "a" antes de som de consoante: a book, a university.'],
  ['Present simple', 'Hábitos e verdades gerais. Na 3ª pessoa do singular (he, she, it) o verbo ganha -s/-es: she plays, he watches.'],
  ['Present continuous', 'Ações em andamento: am/is/are + verbo com -ing (I am reading).'],
  ['Past simple', 'Ações terminadas. Verbos regulares terminam em -ed; os irregulares têm formas próprias (go → went).'],
  ['Pronúncia do -ed', '/ɪd/ depois de som de t ou d (wanted, needed); /t/ depois de sons surdos como p, k, f, s, sh, ch (stopped, watched); /d/ nos demais casos (played, cleaned).'],
  ['Imperativo', 'Forma usada para dar instruções e direções: Go straight. Turn left. Open your book.'],
  ['Preposições de tempo', 'at + horário (at 7 o\'clock), on + dia (on Monday), in + mês, ano ou parte do dia (in July, in the morning; mas at night).'],
  ['a.m. / p.m.', 'Do latim ante meridiem e post meridiem: antes e depois do meio-dia.'],
  ['Cognatos', 'Palavras parecidas nas duas línguas e com o mesmo sentido (computer, hospital). Cuidado com os falsos cognatos: "pretend" significa fingir.'],
];
export const FONTES = {
  bncc: ['Ministério da Educação — BNCC (texto das habilidades via bncc-dados, CC BY 4.0)', 'https://github.com/bncc-dev/bncc-dados'],
  cambridge: ['Cambridge Dictionary — pronúncia britânica e americana', 'https://dictionary.cambridge.org/'],
  bc: ['British Council — LearnEnglish: telling the time, past simple, future forms', 'https://learnenglish.britishcouncil.org/'],
  swan: ['Swan, M. Practical English Usage. Oxford University Press', ''],
};
export const CREDITOS = [['Motor 3D', 'three.js (MIT)', 'https://threejs.org/'], ['Pronúncia', 'síntese de voz do próprio navegador (Web Speech API); a voz depende do aparelho', ''], ['Modelos 3D', 'objetos simples criados no simulador', '']];

export const QUIZ = [
  { n: 1, p: 'How do you say "vermelho" in English?', o: ['red', 'blue', 'green', 'yellow'], c: 0, e: 'Red = vermelho.' },
  { n: 1, p: 'Which number is "twelve"?', o: ['12', '20', '2', '11'], c: 0, e: 'Twelve = 12; twenty = 20.' },
  { n: 1, p: 'Choose the correct article: ___ apple.', o: ['an', 'a', 'the a', '—'], c: 0, e: '"Apple" começa com som de vogal: an apple.' },
  { n: 1, p: 'What is "joelho" in English?', o: ['knee', 'nose', 'neck', 'hand'], c: 0, e: 'Knee = joelho (o k não é pronunciado).' },
  { n: 1, p: '"It\'s raining" means…', o: ['Está chovendo.', 'Está ensolarado.', 'Está nevando.', 'Está ventando.'], c: 0, e: 'Rain = chuva; raining = chovendo.' },
  { n: 2, p: 'She ___ soccer every day.', o: ['plays', 'play', 'playing', 'is play'], c: 0, e: 'Present simple, 3ª pessoa: plays.' },
  { n: 2, p: 'Look! They ___ now.', o: ['are dancing', 'dance', 'danced', 'dances'], c: 0, e: 'Ação acontecendo agora: present continuous.' },
  { n: 2, p: 'Yesterday I ___ to the park.', o: ['went', 'go', 'goed', 'going'], c: 0, e: 'Go é irregular: go → went.' },
  { n: 2, p: 'What time is it? (3:30)', o: ["It's half past three.", "It's three past half.", "It's quarter to three.", "It's thirty to four."], c: 0, e: 'Half past = e meia.' },
  { n: 2, p: 'What time is it? (4:45)', o: ["It's quarter to five.", "It's quarter past four.", "It's half past four.", "It's five to four."], c: 0, e: 'Faltam 15 minutos para as cinco: quarter to five.' },
  { n: 2, p: '"Turn left" means…', o: ['Vire à esquerda.', 'Vire à direita.', 'Siga em frente.', 'Pare aqui.'], c: 0, e: 'Left = esquerda; right = direita.' },
  { n: 2, p: 'The bank is ___ the bakery and the library.', o: ['between', 'on', 'at', 'under'], c: 0, e: 'Between = entre (duas coisas).' },
  { n: 3, p: 'How is the -ed pronounced in "wanted"?', o: ['/ɪd/', '/t/', '/d/', 'não é pronunciado'], c: 0, e: 'Depois de som de t ou d, o -ed forma uma sílaba: /ɪd/.' },
  { n: 3, p: 'How is the -ed pronounced in "watched"?', o: ['/t/', '/d/', '/ɪd/', '/ed/'], c: 0, e: 'Depois do som surdo /tʃ/, o -ed soa como /t/.' },
  { n: 3, p: 'Choose the correct negative: He ___ TV yesterday.', o: ["didn't watch", "didn't watched", "doesn't watched", "not watched"], c: 0, e: 'Com did/didn\'t, o verbo volta à forma base.' },
  { n: 3, p: 'I think it ___ tomorrow. (previsão)', o: ['will rain', 'rains', 'is raining yesterday', 'rained'], c: 0, e: 'Will é usado para previsões.' },
  { n: 3, p: 'We ___ visit our grandparents next weekend. It\'s our plan.', o: ['are going to', 'going to', 'will to', 'are go to'], c: 0, e: 'Planos e intenções: be going to + verbo.' },
  { n: 3, p: 'Which is a FALSE cognate?', o: ['pretend (fingir)', 'computer (computador)', 'hospital (hospital)', 'animal (animal)'], c: 0, e: '"Pretend" não significa pretender: significa fingir.' },
];
