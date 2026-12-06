export const BNCC = [
  ["EF15AR02", "1º ao 5º ano · Arte", "Explorar e reconhecer elementos constitutivos das artes visuais (ponto, linha, forma, cor, espaço, movimento etc.).", "cor"],
  ["EF15AR04", "1º ao 5º ano · Arte", "Experimentar diferentes formas de expressão artística (desenho, pintura, colagem, quadrinhos, dobradura, escultura, modelagem, instalação, vídeo, fotografia etc.), fazendo uso sustentável de materiais, instrumentos, recursos e técnicas convencionais e não convencionais.", "escultura"],
  ["EF15AR25", "1º ao 5º ano · Arte", "Conhecer e valorizar o patrimônio cultural, material e imaterial, de culturas diversas, em especial a brasileira, incluindo-se suas matrizes indígenas, africanas e europeias, de diferentes épocas, favorecendo a construção de vocabulário e repertório relativos às diferentes linguagens artísticas.", "movimentos"],
  ["EF15AR26", "1º ao 5º ano · Arte", "Explorar diferentes tecnologias e recursos digitais (multimeios, animações, jogos eletrônicos, gravações em áudio e vídeo, fotografia, softwares etc.) nos processos de criação artística.", "escultura"],
  ["EF69AR02", "6º ao 9º ano · Arte", "Pesquisar e analisar diferentes estilos visuais, contextualizando-os no tempo e no espaço.", "movimentos"],
  ["EF69AR04", "6º ao 9º ano · Arte", "Analisar os elementos constitutivos das artes visuais (ponto, linha, forma, direção, cor, tom, escala, dimensão, espaço, movimento etc.) na apreciação de diferentes produções artísticas.", "perspectiva"],
  ["EF69AR05", "6º ao 9º ano · Arte", "Experimentar e analisar diferentes formas de expressão artística (desenho, pintura, colagem, quadrinhos, dobradura, escultura, modelagem, instalação, vídeo, fotografia, performance etc.).", "escultura"],
  ["EF69AR26", "6º ao 9º ano · Arte", "Explorar diferentes elementos envolvidos na composição dos acontecimentos cênicos (figurinos, adereços, cenário, iluminação e sonoplastia) e reconhecer seus vocabulários.", "sombras"],
  ["EF69AR33", "6º ao 9º ano · Arte", "Analisar aspectos históricos, sociais e políticos da produção artística, problematizando as narrativas eurocêntricas e as diversas categorizações da arte (arte, artesanato, folclore, design etc.).", "movimentos"],
  ["EF69AR34", "6º ao 9º ano · Arte", "Analisar e valorizar o patrimônio cultural, material e imaterial, de culturas diversas, em especial a brasileira, incluindo suas matrizes indígenas, africanas e europeias, de diferentes épocas, e favorecendo a construção de vocabulário e repertório relativos às diferentes linguagens artísticas.", "movimentos"],
];

/* Círculo cromático tradicional de 12 cores (pigmento, RYB): [nome, cor aproximada, tipo] */
export const CIRCULO = [
  ['amarelo', '#ffd21f', 'primária'], ['amarelo-alaranjado', '#ffaa1c', 'terciária'], ['laranja', '#ff7f1e', 'secundária'], ['vermelho-alaranjado', '#f2541b', 'terciária'],
  ['vermelho', '#e0262b', 'primária'], ['vermelho-arroxeado', '#b3265e', 'terciária'], ['violeta', '#7a2a8f', 'secundária'], ['azul-arroxeado', '#4a3a9c', 'terciária'],
  ['azul', '#2052b0', 'primária'], ['azul-esverdeado', '#1f8a9a', 'terciária'], ['verde', '#2fa84f', 'secundária'], ['verde-amarelado', '#9cc93a', 'terciária'],
];

export const MOVIMENTOS = [
  { nome: 'Arte rupestre', quando: 'há dezenas de milhares de anos', onde: 'vários continentes; no Brasil, Serra da Capivara (PI)', cor: '#a0703a', traços: ['Pinturas e gravuras em rochas e cavernas', 'Pigmentos minerais (como óxidos de ferro) e carvão', 'Cenas de caça, animais, figuras humanas e sinais'], artistas: 'Autores anônimos. O Parque Nacional Serra da Capivara (PI) reúne milhares de pinturas e é Patrimônio Mundial da UNESCO.' },
  { nome: 'Renascimento', quando: 'séculos XIV a XVI', onde: 'Itália, depois Europa', cor: '#c9a24a', traços: ['Perspectiva linear com ponto de fuga', 'Proporção e anatomia do corpo humano', 'Inspiração na Antiguidade greco-romana'], artistas: 'Leonardo da Vinci, Michelangelo, Rafael, Sandro Botticelli.' },
  { nome: 'Barroco', quando: 'séculos XVII e XVIII', onde: 'Europa e América colonial', cor: '#8a3a2a', traços: ['Forte contraste de luz e sombra', 'Movimento, drama e emoção', 'Muito ornamento, especialmente nas igrejas'], artistas: 'Caravaggio, Rembrandt, Bernini. No Brasil: Aleijadinho (Antônio Francisco Lisboa, 1738–1814) e Mestre Ataíde, em Minas Gerais.' },
  { nome: 'Romantismo', quando: 'fim do século XVIII a meados do XIX', onde: 'Europa e Américas', cor: '#5a6a9a', traços: ['Emoção, imaginação e natureza grandiosa', 'Temas nacionais e históricos', 'Cores intensas e composições dramáticas'], artistas: 'Eugène Delacroix, Francisco de Goya, J. M. W. Turner. No Brasil, Pedro Américo e Victor Meirelles pintaram cenas históricas.' },
  { nome: 'Impressionismo', quando: 'a partir de 1874', onde: 'França', cor: '#6ab0d8', traços: ['Pintura ao ar livre, captando a luz de um momento', 'Pinceladas soltas e visíveis', 'Sombras coloridas, em vez de pretas'], artistas: 'Claude Monet, Pierre-Auguste Renoir, Berthe Morisot, Edgar Degas.', extra: 'O nome veio da tela "Impressão, sol nascente", de Monet, exposta na primeira mostra do grupo, em Paris, em 1874.' },
  { nome: 'Pós-impressionismo', quando: 'c. 1885–1905', onde: 'França', cor: '#e0b030', traços: ['Cores intensas e expressivas', 'Formas simplificadas e estrutura geométrica', 'Pinceladas marcantes'], artistas: 'Vincent van Gogh, Paul Cézanne, Paul Gauguin, Georges Seurat.' },
  { nome: 'Expressionismo', quando: 'início do século XX', onde: 'Alemanha e outros países', cor: '#d04a4a', traços: ['Expressar emoções e angústias', 'Cores fortes e não naturais', 'Formas distorcidas'], artistas: 'Edvard Munch (precursor), Ernst Ludwig Kirchner. No Brasil, Lasar Segall e Anita Malfatti.' },
  { nome: 'Cubismo', quando: 'c. 1907–1914', onde: 'França', cor: '#8a7a6a', traços: ['Objetos vistos de vários ângulos ao mesmo tempo', 'Formas geométricas e planos fragmentados', 'Colagem (cubismo sintético)'], artistas: 'Pablo Picasso, Georges Braque, Juan Gris.' },
  { nome: 'Abstracionismo', quando: 'a partir de c. 1910', onde: 'Europa, depois o mundo', cor: '#4a8ad0', traços: ['Sem representar objetos reconhecíveis', 'Cor, linha e forma como assunto', 'Abstração lírica (gestual) e geométrica'], artistas: 'Wassily Kandinsky, Piet Mondrian, Kazimir Malevich. No Brasil, Tomie Ohtake e os artistas concretos e neoconcretos.' },
  { nome: 'Dadaísmo', quando: 'a partir de 1916', onde: 'Zurique (Suíça), depois Europa e EUA', cor: '#9a9a9a', traços: ['Crítica à guerra e à arte tradicional', 'Acaso, humor e provocação', 'Objetos do cotidiano como arte (ready-made)'], artistas: 'Marcel Duchamp, Hannah Höch, Hans Arp.' },
  { nome: 'Surrealismo', quando: 'a partir de 1924', onde: 'França, depois o mundo', cor: '#9a5ac9', traços: ['Sonhos, inconsciente e imaginação', 'Combinações inesperadas de objetos', 'Cenas realistas com situações impossíveis'], artistas: 'Salvador Dalí, René Magritte, Frida Kahlo (que recusava o rótulo), Ismael Nery no Brasil.', extra: 'O "Manifesto do Surrealismo" foi publicado por André Breton em 1924.' },
  { nome: 'Modernismo brasileiro', quando: 'a partir de 1922', onde: 'Brasil', cor: '#3aa86a', traços: ['Busca de uma arte moderna com temas brasileiros', 'Influência das vanguardas europeias, reinterpretadas', 'Antropofagia: "devorar" referências estrangeiras e criar algo próprio'], artistas: 'Anita Malfatti, Tarsila do Amaral, Di Cavalcanti, Vicente do Rego Monteiro, Victor Brecheret.', extra: 'Marcos: Semana de Arte Moderna (fevereiro de 1922, São Paulo) e o Manifesto Antropófago, de Oswald de Andrade (1928).' },
  { nome: 'Pop Art', quando: 'décadas de 1950 e 1960', onde: 'Reino Unido e EUA', cor: '#ff5a9a', traços: ['Imagens da publicidade, dos quadrinhos e do consumo', 'Cores chapadas e repetição', 'Técnicas industriais, como a serigrafia'], artistas: 'Andy Warhol, Roy Lichtenstein. No Brasil, Wesley Duke Lee e Claudio Tozzi dialogaram com a linguagem pop.' },
  { nome: 'Arte contemporânea', quando: 'a partir da segunda metade do século XX', onde: 'mundo todo', cor: '#3ad0c0', traços: ['Instalação, performance, vídeo e arte digital', 'Participação do público', 'Discussão de temas sociais, políticos e ambientais'], artistas: 'Hélio Oiticica (Parangolés), Lygia Clark (Bichos), Lygia Pape, Cildo Meireles, Rosana Paulino.' },
  { nome: 'Arte urbana', quando: 'a partir da década de 1970', onde: 'grandes cidades do mundo', cor: '#ffb030', traços: ['Grafite, pichação, lambe-lambe e murais', 'Arte no espaço público, acessível a todos', 'Discussão sobre a cidade e quem ocupa o espaço'], artistas: 'Os Gêmeos, Eduardo Kobra, Nina Pandolfo (Brasil); Keith Haring (EUA).' },
  { nome: 'Matrizes indígenas e afro-brasileiras', quando: 'presentes em toda a história do Brasil', onde: 'Brasil', cor: '#c9703a', traços: ['Grafismos corporais e em objetos, com significados próprios de cada povo', 'Cerâmica, cestaria, plumária, escultura e tecelagem', 'Arte ligada a rituais, festas e à vida comunitária'], artistas: 'Arte kusiwa dos Wajãpi (Patrimônio Imaterial da Humanidade), cerâmica marajoara, Mestre Didi, Rubem Valentim, Emanoel Araújo, Jaider Esbell.' },
];

export const GLOSSARIO = [
  ['Cores primárias', 'Cores que, misturadas, geram as outras. Dependem do sistema: luz (vermelho, verde, azul), impressão (ciano, magenta, amarelo) ou pintura tradicional (vermelho, amarelo, azul).'],
  ['Cores complementares', 'Cores opostas no círculo cromático. Lado a lado, criam forte contraste.'],
  ['Mistura aditiva', 'Mistura de luzes: quanto mais luz, mais clara a cor; as três primárias somadas formam o branco.'],
  ['Mistura subtrativa', 'Mistura de pigmentos ou filtros: cada um absorve parte da luz e a cor escurece.'],
  ['Ponto de fuga', 'Ponto para onde linhas paralelas parecem convergir numa imagem em perspectiva.'],
  ['Linha do horizonte', 'Linha na altura dos olhos do observador; nela ficam os pontos de fuga das linhas horizontais.'],
  ['Escultura', 'Obra tridimensional, feita por modelagem, entalhe, fundição ou montagem.'],
  ['Instalação', 'Obra que ocupa um espaço e muitas vezes é percorrida pelo público.'],
  ['Performance', 'Ação artística realizada pelo próprio artista, ao vivo, com o corpo.'],
  ['Patrimônio imaterial', 'Saberes, celebrações, formas de expressão e lugares que uma comunidade reconhece como parte de sua identidade.'],
];
export const FONTES = {
  bncc: ['Ministério da Educação — BNCC (texto das habilidades via bncc-dados, CC BY 4.0)', 'https://github.com/bncc-dev/bncc-dados'],
  gombrich: ['Gombrich, E. H. A história da arte. Rio de Janeiro: LTC', ''],
  unesco: ['UNESCO — Patrimônio Mundial e Patrimônio Imaterial (Serra da Capivara, kusiwa, wayang)', 'https://whc.unesco.org/'],
  iphan: ['IPHAN — Instituto do Patrimônio Histórico e Artístico Nacional', 'https://www.gov.br/iphan/'],
};
export const CREDITOS = [['Motor 3D', 'three.js (MIT)', 'https://threejs.org/'], ['Obras de arte', 'não reproduzidas; apenas descritas', '']];

export const QUIZ = [
  { n: 1, p: 'Misturando tinta amarela com tinta azul, que cor obtemos?', o: ['Verde', 'Laranja', 'Roxo', 'Marrom'], c: 0, e: 'Azul + amarelo = verde, uma cor secundária.' },
  { n: 1, p: 'Quais são as cores primárias usadas tradicionalmente na pintura escolar?', o: ['Vermelho, amarelo e azul', 'Verde, laranja e roxo', 'Preto, branco e cinza', 'Rosa, marrom e bege'], c: 0, e: 'Na tradição da pintura (RYB), vermelho, amarelo e azul são as primárias.' },
  { n: 1, p: 'O que acontece com a sombra quando aproximamos a lanterna do objeto?', o: ['Fica maior', 'Fica menor', 'Desaparece', 'Muda de cor sozinha'], c: 0, e: 'Mais perto da luz, o objeto bloqueia um "cone" de luz mais aberto e a sombra cresce.' },
  { n: 1, p: 'Uma escultura é uma obra…', o: ['tridimensional (com volume)', 'só desenhada no papel', 'feita apenas de sons', 'sempre pintada na parede'], c: 0, e: 'Esculturas têm altura, largura e profundidade.' },
  { n: 2, p: 'Somando luz vermelha e luz verde, que cor aparece?', o: ['Amarelo', 'Marrom', 'Azul', 'Preto'], c: 0, e: 'Na mistura aditiva da luz, vermelho + verde = amarelo.' },
  { n: 2, p: 'As três cores-luz primárias somadas resultam em…', o: ['branco', 'preto', 'marrom', 'cinza-escuro'], c: 0, e: 'Telas de celular formam o branco acendendo pontos vermelhos, verdes e azuis.' },
  { n: 2, p: 'Qual é a cor complementar do azul no círculo cromático tradicional?', o: ['Laranja', 'Verde', 'Violeta', 'Amarelo-esverdeado'], c: 0, e: 'Complementares ficam em lados opostos do círculo.' },
  { n: 2, p: 'Na perspectiva, onde ficam os pontos de fuga das linhas horizontais?', o: ['Na linha do horizonte', 'Sempre no canto da folha', 'Fora do papel, embaixo', 'No centro de qualquer objeto'], c: 0, e: 'A linha do horizonte fica na altura dos olhos do observador.' },
  { n: 2, p: 'Qual movimento buscava captar a luz de um momento, pintando ao ar livre?', o: ['Impressionismo', 'Cubismo', 'Barroco', 'Pop Art'], c: 0, e: 'O nome veio de "Impressão, sol nascente", de Monet (1874).' },
  { n: 2, p: 'Qual evento de 1922 marcou o Modernismo no Brasil?', o: ['Semana de Arte Moderna', 'Bienal de Veneza', 'Inauguração de Brasília', 'Manifesto Surrealista'], c: 0, e: 'Aconteceu em fevereiro de 1922, em São Paulo.' },
  { n: 2, p: 'Qual artista é o grande nome do Barroco mineiro?', o: ['Aleijadinho', 'Tarsila do Amaral', 'Andy Warhol', 'Claude Monet'], c: 0, e: 'Antônio Francisco Lisboa, o Aleijadinho (1738–1814).' },
  { n: 3, p: 'Por que a mistura de pigmentos escurece a cor?', o: ['Porque cada pigmento absorve parte da luz', 'Porque os pigmentos emitem luz preta', 'Porque a tinta seca', 'Porque a luz fica mais forte'], c: 0, e: 'É a mistura subtrativa: cada camada "subtrai" comprimentos de onda.' },
  { n: 3, p: 'O que caracteriza o Cubismo?', o: ['Representar o objeto por vários ângulos ao mesmo tempo', 'Pintar só paisagens ao ar livre', 'Usar só imagens de publicidade', 'Imitar fotografias com perfeição'], c: 0, e: 'Picasso e Braque fragmentavam as formas em planos geométricos.' },
  { n: 3, p: 'A ideia de "devorar" referências estrangeiras para criar arte brasileira vem de qual manifesto?', o: ['Manifesto Antropófago', 'Manifesto Futurista', 'Manifesto do Surrealismo', 'Manifesto Dadá'], c: 0, e: 'Oswald de Andrade, 1928.' },
];
