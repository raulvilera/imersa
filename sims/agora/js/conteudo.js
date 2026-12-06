export const BNCC = [
  ["EM13CHS101", "Ensino Médio", "Identificar, analisar e comparar diferentes fontes e narrativas expressas em diversas linguagens, com vistas à compreensão de ideias filosóficas e de processos e eventos históricos, geográficos, políticos, econômicos, sociais, ambientais e culturais.", "caverna"],
  ["EM13CHS501", "Ensino Médio", "Analisar os fundamentos da ética em diferentes culturas, tempos e espaços, identificando processos que contribuem para a formação de sujeitos éticos que valorizem a liberdade, a cooperação, a autonomia, o empreendedorismo, a convivência democrática e a solidariedade.", "dilemas"],
  ["EM13CHS504", "Ensino Médio", "Analisar e avaliar os impasses ético-políticos decorrentes das transformações culturais, sociais, históricas, científicas e tecnológicas no mundo contemporâneo e seus desdobramentos nas atitudes e nos valores de indivíduos, grupos sociais, sociedades e culturas.", "dilemas"],
  ["EM13CHS103", "Ensino Médio", "Elaborar hipóteses, selecionar evidências e compor argumentos relativos a processos políticos, econômicos, sociais, ambientais, culturais e epistemológicos, com base na sistematização de dados e informações de diversas naturezas (expressões artísticas, textos filosóficos e sociológicos, documentos históricos e geográficos, gráficos, mapas, tabelas, tradições orais, entre outros).", "argumentos"],
  ["EM13CNT301", "Ensino Médio", "Construir questões, elaborar hipóteses, previsões e estimativas, empregar instrumentos de medição e representar e interpretar modelos explicativos, dados e/ou resultados experimentais para construir, avaliar e justificar conclusões no enfrentamento de situações-problema sob uma perspectiva científica.", "argumentos"],
  ["EM13CHS102", "Ensino Médio", "Identificar, analisar e discutir as circunstâncias históricas, geográficas, políticas, econômicas, sociais, ambientais e culturais de matrizes conceituais (etnocentrismo, racismo, evolução, modernidade, cooperativismo/desenvolvimento etc.), avaliando criticamente seu significado histórico e comparando-as a narrativas que contemplem outros agentes e discursos.", "agora"],
];

/* Alegoria da caverna (Platão, República, livro VII) — etapas, em paráfrase própria */
export const CAVERNA = [
  { nome: 'Os prisioneiros', texto: 'Desde a infância, algumas pessoas vivem acorrentadas no fundo de uma caverna, de costas para a entrada. Só conseguem olhar para a parede à frente. Atrás delas há um fogo e, entre o fogo e os prisioneiros, pessoas passam carregando objetos. Os prisioneiros veem apenas as sombras desses objetos e acreditam que elas são toda a realidade.', ideia: 'Opinião (doxa): conhecer apenas aparências.' },
  { nome: 'A libertação', texto: 'Um prisioneiro é solto e obrigado a se virar. O fogo fere seus olhos, e ele vê os objetos que antes conhecia só pela sombra. Confuso, tem vontade de voltar a olhar as sombras, que lhe parecem mais "reais".', ideia: 'O começo do conhecimento é desconfortável: é preciso rever certezas.' },
  { nome: 'A subida', texto: 'Ele é levado pela subida íngreme até a saída. Lá fora, ofuscado pela luz, primeiro só consegue ver sombras e reflexos na água; depois, as próprias coisas; à noite, a lua e as estrelas.', ideia: 'O aprendizado é gradual: os olhos (a mente) precisam se acostumar.' },
  { nome: 'O sol', texto: 'Por fim, consegue olhar o próprio sol e entende que é ele que produz as estações, faz as coisas crescerem e permite que tudo seja visto.', ideia: 'Na interpretação usual, o sol representa a ideia do Bem: o que torna o mundo compreensível.' },
  { nome: 'O retorno', texto: 'Ele volta à caverna para libertar os outros. De volta à escuridão, enxerga mal as sombras, e os prisioneiros zombam dele. Se tentasse soltá-los à força, diz o texto, talvez o matassem.', ideia: 'Muitos leitores veem aqui uma alusão à condenação de Sócrates, mestre de Platão, em 399 a.C.' },
];

/* Formas de argumento: tipo de diagrama, premissas, conclusão, validade, explicação */
export const ARGUMENTOS = [
  { nome: 'Silogismo categórico', p: ['Todo ser humano é mortal.', 'Sócrates é um ser humano.'], c: 'Logo, Sócrates é mortal.', valido: true, A: 'seres humanos', B: 'mortais', x: 'Sócrates', pos: 'A', exp: 'Se o círculo dos seres humanos está dentro do círculo dos mortais, quem está no primeiro está, necessariamente, no segundo.' },
  { nome: 'Modus ponens', p: ['Se chove, a rua fica molhada.', 'Choveu.'], c: 'Logo, a rua está molhada.', valido: true, A: 'chuva', B: 'rua molhada', x: 'hoje', pos: 'A', exp: 'Afirmando o antecedente ("choveu"), o consequente decorre.' },
  { nome: 'Modus tollens', p: ['Se chove, a rua fica molhada.', 'A rua não está molhada.'], c: 'Logo, não choveu.', valido: true, A: 'chuva', B: 'rua molhada', x: 'hoje', pos: 'fora', exp: 'Quem está fora do círculo maior também está fora do menor, que fica dentro dele.' },
  { nome: 'Afirmação do consequente', p: ['Se chove, a rua fica molhada.', 'A rua está molhada.'], c: 'Logo, choveu.', valido: false, A: 'chuva', B: 'rua molhada', x: 'hoje', pos: 'B?', exp: 'Falácia: a rua pode estar molhada por outro motivo (um caminhão-pipa, uma mangueira). O ponto pode estar no círculo maior sem estar no menor.' },
  { nome: 'Negação do antecedente', p: ['Se chove, a rua fica molhada.', 'Não choveu.'], c: 'Logo, a rua não está molhada.', valido: false, A: 'chuva', B: 'rua molhada', x: 'hoje', pos: 'naoA?', exp: 'Falácia: sem chuva, a rua ainda pode estar molhada por outro motivo.' },
  { nome: 'Termo médio não distribuído', p: ['Todo gato é mamífero.', 'Todo cachorro é mamífero.'], c: 'Logo, todo gato é cachorro.', valido: false, A: 'gatos', B: 'mamíferos', A2: 'cachorros', x: '', pos: 'dois', exp: 'Falácia: os dois grupos estão dentro dos mamíferos, mas isso não diz nada sobre a relação entre eles.' },
];

/* Dilema do prisioneiro (anos de prisão de A e de B) */
export const PRISIONEIRO = { cc: [1, 1], ct: [10, 0], tc: [0, 10], tt: [5, 5] };
export const ESTRATEGIAS = {
  coopera: ['Sempre cooperar', (h) => 'c'],
  trai: ['Sempre trair', (h) => 't'],
  olho: ['Olho por olho', (h) => h.length ? h[h.length - 1][0] : 'c'],
  sorte: ['Ao acaso', () => Math.random() < 0.5 ? 'c' : 't'],
};

/* Pensadores na ágora (datas: nascimento e morte; negativas = a.C.; aprox = datas aproximadas) */
export const FILOSOFOS = [
  { nome: 'Tales de Mileto', n: -624, m: -546, aprox: true, regiao: 'Grécia (Jônia)', ideia: 'Buscou um princípio natural (arché) para todas as coisas e propôs a água. É considerado o primeiro filósofo grego.' },
  { nome: 'Confúcio', n: -551, m: -479, aprox: true, regiao: 'China', ideia: 'Ética da virtude, do respeito e da educação; a boa ordem social nasce do aperfeiçoamento de cada pessoa.' },
  { nome: 'Heráclito', n: -535, m: -475, aprox: true, regiao: 'Grécia (Éfeso)', ideia: 'Tudo está em mudança: não se entra duas vezes no mesmo rio.' },
  { nome: 'Parmênides', n: -515, m: -450, aprox: true, regiao: 'Magna Grécia (Eleia)', ideia: 'O ser é uno e imutável; a mudança percebida pelos sentidos seria ilusão.' },
  { nome: 'Sócrates', n: -470, m: -399, aprox: false, regiao: 'Atenas', ideia: 'Não deixou escritos. Investigava pelo diálogo e por perguntas (maiêutica) e reconhecia a própria ignorância. Foi condenado à morte em 399 a.C.' },
  { nome: 'Platão', n: -428, m: -348, aprox: true, regiao: 'Atenas', ideia: 'Discípulo de Sócrates. Distinguiu o mundo sensível do inteligível (das ideias). Autor de A República, onde está a alegoria da caverna.' },
  { nome: 'Aristóteles', n: -384, m: -322, aprox: false, regiao: 'Grécia (Estagira) e Atenas', ideia: 'Sistematizou a lógica (o silogismo). Na ética, a virtude é o meio-termo entre o excesso e a falta, e o fim da vida humana é a felicidade (eudaimonia).' },
  { nome: 'Epicuro', n: -341, m: -270, aprox: false, regiao: 'Grécia', ideia: 'A felicidade é o prazer entendido como ausência de dor no corpo e de perturbação na alma (ataraxia).' },
  { nome: 'Agostinho de Hipona', n: 354, m: 430, aprox: false, regiao: 'Norte da África', ideia: 'Aproximou o cristianismo da filosofia platônica; refletiu sobre o tempo, o mal e a vontade.' },
  { nome: 'Avicena (Ibn Sina)', n: 980, m: 1037, aprox: true, regiao: 'Pérsia', ideia: 'Médico e filósofo; com o experimento do "homem suspenso" no ar, argumentou que temos consciência de nós mesmos sem os sentidos.' },
  { nome: 'Tomás de Aquino', n: 1225, m: 1274, aprox: false, regiao: 'Itália', ideia: 'Conciliou fé e razão a partir de Aristóteles; formulou as "cinco vias" para demonstrar a existência de Deus.' },
  { nome: 'Nicolau Maquiavel', n: 1469, m: 1527, aprox: false, regiao: 'Florença', ideia: 'Em O Príncipe, separou a análise da política da moral tradicional: descrever o poder como ele é, não como deveria ser.' },
  { nome: 'René Descartes', n: 1596, m: 1650, aprox: false, regiao: 'França', ideia: 'Dúvida metódica: duvidar de tudo até achar algo certo. "Penso, logo existo" (Discurso do Método, 1637).' },
  { nome: 'Thomas Hobbes', n: 1588, m: 1679, aprox: false, regiao: 'Inglaterra', ideia: 'No estado de natureza, haveria guerra de todos contra todos; o contrato social cria o Estado (Leviatã, 1651).' },
  { nome: 'John Locke', n: 1632, m: 1704, aprox: false, regiao: 'Inglaterra', ideia: 'Empirismo: a mente começa como uma "tábula rasa". Direitos naturais à vida, à liberdade e à propriedade.' },
  { nome: 'David Hume', n: 1711, m: 1776, aprox: false, regiao: 'Escócia', ideia: 'Problema da indução: nenhuma quantidade de casos observados garante logicamente o próximo. A causalidade vem do hábito.' },
  { nome: 'Jean-Jacques Rousseau', n: 1712, m: 1778, aprox: false, regiao: 'Genebra e França', ideia: 'Do Contrato Social (1762): a legitimidade política vem da vontade geral.' },
  { nome: 'Immanuel Kant', n: 1724, m: 1804, aprox: false, regiao: 'Prússia', ideia: 'Imperativo categórico: age apenas segundo uma regra que possas querer que valha para todos; trate as pessoas sempre como fins, nunca apenas como meios.' },
  { nome: 'Mary Wollstonecraft', n: 1759, m: 1797, aprox: false, regiao: 'Inglaterra', ideia: 'Reivindicação dos Direitos da Mulher (1792): defendeu educação igual para mulheres e homens.' },
  { nome: 'John Stuart Mill', n: 1806, m: 1873, aprox: false, regiao: 'Inglaterra', ideia: 'Utilitarismo: a ação certa é a que produz a maior felicidade para o maior número. Defendeu a liberdade de expressão.' },
  { nome: 'Karl Marx', n: 1818, m: 1883, aprox: false, regiao: 'Alemanha e Inglaterra', ideia: 'Materialismo histórico: as condições econômicas e a luta de classes movem a história (O Capital, 1867).' },
  { nome: 'Friedrich Nietzsche', n: 1844, m: 1900, aprox: false, regiao: 'Alemanha', ideia: 'Crítica da moral tradicional e dos valores herdados; propôs a "transvaloração de todos os valores".' },
  { nome: 'Karl Popper', n: 1902, m: 1994, aprox: false, regiao: 'Áustria e Inglaterra', ideia: 'Uma teoria é científica se pode ser falseada por observações. Ciência avança por conjecturas e refutações.' },
  { nome: 'Jean-Paul Sartre', n: 1905, m: 1980, aprox: false, regiao: 'França', ideia: 'Existencialismo: a existência precede a essência; somos responsáveis pelo que fazemos de nós.' },
  { nome: 'Hannah Arendt', n: 1906, m: 1975, aprox: false, regiao: 'Alemanha e EUA', ideia: 'Ao analisar o julgamento de Eichmann, falou da "banalidade do mal": o mal praticado por quem deixa de pensar.' },
  { nome: 'Simone de Beauvoir', n: 1908, m: 1986, aprox: false, regiao: 'França', ideia: 'O Segundo Sexo (1949): os papéis atribuídos às mulheres são construções sociais, não destino natural.' },
];

export const GLOSSARIO = [
  ['Filosofia', 'Do grego: "amor à sabedoria". Investigação racional sobre o conhecimento, a realidade, a ética, a política e a linguagem.'],
  ['Mito e logos', 'Explicações pela narrativa tradicional (mito) e pela razão argumentativa (logos).'],
  ['Doxa e episteme', 'Opinião (doxa) e conhecimento fundamentado (episteme), em Platão.'],
  ['Ética e moral', 'Moral: conjunto de normas e costumes de um grupo. Ética: reflexão filosófica sobre essas normas e sobre o que é agir bem.'],
  ['Consequencialismo', 'Avalia as ações pelas consequências (o utilitarismo é o exemplo mais conhecido).'],
  ['Deontologia', 'Avalia as ações pelo dever e por regras, independentemente das consequências (Kant).'],
  ['Ética das virtudes', 'Pergunta que tipo de pessoa devemos ser; virtudes como coragem e justiça se formam pelo hábito (Aristóteles).'],
  ['Argumento válido', 'Aquele em que, se as premissas forem verdadeiras, a conclusão não pode ser falsa.'],
  ['Falácia', 'Raciocínio que parece correto, mas não é.'],
  ['Indução', 'Inferência que vai de casos observados a uma generalização.'],
  ['Falseabilidade', 'Critério de Popper: uma teoria científica precisa poder ser desmentida por alguma observação possível.'],
];
export const FONTES = {
  bncc: ['Ministério da Educação — BNCC (texto das habilidades via bncc-dados, CC BY 4.0)', 'https://github.com/bncc-dev/bncc-dados'],
  platao: ['Platão. A República, livro VII (alegoria da caverna) — texto em domínio público', ''],
  sep: ['Stanford Encyclopedia of Philosophy — verbetes sobre Platão, Aristóteles, Kant, Mill e outros', 'https://plato.stanford.edu/'],
  foot: ['Foot, P. (1967). The Problem of Abortion and the Doctrine of the Double Effect. Oxford Review 5', ''],
  thomson: ['Thomson, J. J. (1985). The Trolley Problem. Yale Law Journal 94(6)', ''],
  axelrod: ['Axelrod, R. (1984). The Evolution of Cooperation. Basic Books', ''],
  popper: ['Popper, K. A lógica da pesquisa científica (1934)', ''],
};
export const CREDITOS = [['Motor 3D', 'three.js (MIT)', 'https://threejs.org/'], ['Cenas e figuras', 'modelos 3D próprios; os pensadores são representados por colunas, sem retratos', ''], ['Textos', 'paráfrases próprias', '']];

export const QUIZ = [
  { n: 1, p: 'A palavra "filosofia" vem do grego e significa…', o: ['amor à sabedoria', 'estudo dos números', 'arte de governar', 'medo do desconhecido'], c: 0, e: 'Philo (amor) + sophia (sabedoria).' },
  { n: 1, p: 'Qual destes pensadores viveu na Grécia antiga?', o: ['Sócrates', 'Descartes', 'Kant', 'Simone de Beauvoir'], c: 0, e: 'Sócrates viveu em Atenas, no século V a.C.' },
  { n: 1, p: 'Uma pergunta típica da ética é…', o: ['Como devemos agir?', 'Quanto pesa a Terra?', 'Qual é a capital da França?', 'Quantos ossos tem o corpo?'], c: 0, e: 'A ética reflete sobre o bem agir.' },
  { n: 2, p: 'Na alegoria da caverna, o que os prisioneiros enxergam?', o: ['Sombras projetadas na parede', 'O sol', 'Os objetos verdadeiros', 'Outros prisioneiros'], c: 0, e: 'Eles tomam as sombras pela realidade.' },
  { n: 2, p: 'Quem escreveu a alegoria da caverna?', o: ['Platão', 'Aristóteles', 'Descartes', 'Kant'], c: 0, e: 'Está no livro VII de A República.' },
  { n: 2, p: 'A frase "Penso, logo existo" é de…', o: ['René Descartes', 'Sócrates', 'Karl Marx', 'Jean-Paul Sartre'], c: 0, e: 'Discurso do Método (1637).' },
  { n: 2, p: 'Para o utilitarismo, a ação correta é a que…', o: ['produz a maior felicidade para o maior número', 'segue a tradição', 'agrada ao governante', 'é feita por dever, sem pensar nas consequências'], c: 0, e: 'Bentham e Mill são os nomes mais conhecidos.' },
  { n: 2, p: 'Sócrates foi condenado à morte em…', o: ['399 a.C.', '1637', '476 d.C.', '1789'], c: 0, e: 'Em Atenas, acusado de corromper a juventude e de impiedade.' },
  { n: 2, p: 'Para Aristóteles, a virtude é…', o: ['o meio-termo entre o excesso e a falta', 'sempre o máximo possível', 'algo que nasce pronto', 'obedecer cegamente às leis'], c: 0, e: 'A coragem fica entre a covardia e a temeridade.' },
  { n: 3, p: '"Se chove, a rua fica molhada. A rua está molhada. Logo, choveu." Esse argumento é…', o: ['inválido (afirmação do consequente)', 'válido (modus ponens)', 'válido (modus tollens)', 'um silogismo categórico válido'], c: 0, e: 'A rua pode ter sido molhada por outra causa.' },
  { n: 3, p: '"Se chove, a rua fica molhada. A rua não está molhada. Logo, não choveu." Esse argumento é…', o: ['válido (modus tollens)', 'inválido', 'uma falácia de autoridade', 'indutivo'], c: 0, e: 'Negando o consequente, nega-se o antecedente.' },
  { n: 3, p: 'O imperativo categórico de Kant manda agir…', o: ['segundo uma regra que possa valer para todos', 'sempre pelo melhor resultado', 'conforme o próprio interesse', 'como a maioria age'], c: 0, e: 'Kant é o principal nome da ética deontológica.' },
  { n: 3, p: 'Para Popper, uma teoria é científica quando…', o: ['pode ser falseada por observações', 'foi confirmada muitas vezes', 'é aceita pela maioria', 'não pode ser contestada'], c: 0, e: 'Critério da falseabilidade.' },
  { n: 3, p: 'O "problema da indução" foi formulado de modo clássico por…', o: ['David Hume', 'Platão', 'Maquiavel', 'Tales'], c: 0, e: 'Observar muitos casos não garante logicamente o próximo.' },
  { n: 3, p: 'No dilema do prisioneiro, por que a cooperação é difícil?', o: ['Cada um, pensando só em si, tem incentivo para trair, embora ambos fiquem melhor cooperando', 'Porque cooperar é proibido', 'Porque trair sempre dá a pena máxima', 'Porque os dois podem conversar'], c: 0, e: 'O interesse individual leva a um resultado pior para os dois.' },
  { n: 3, p: 'Nos torneios de Robert Axelrod (1980), qual estratégia simples venceu o dilema do prisioneiro repetido?', o: ['Olho por olho (tit for tat)', 'Sempre trair', 'Sempre cooperar', 'Jogar ao acaso'], c: 0, e: 'Começa cooperando e depois repete o último lance do outro.' },
  { n: 3, p: 'A ideia de "banalidade do mal" é de…', o: ['Hannah Arendt', 'Simone de Beauvoir', 'Epicuro', 'Locke'], c: 0, e: 'Eichmann em Jerusalém (1963).' },
];
