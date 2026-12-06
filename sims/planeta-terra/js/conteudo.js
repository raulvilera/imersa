/* =========================================================================
   PLANETA TERRA 3D — Conteúdo
   Cada número desta página tem fonte listada em FONTES (aba Saiba mais).
   Valores com incerteza científica aparecem como faixa ou com "cerca de".
   ========================================================================= */

export const FICHA = [
  ['Raio equatorial', '6.378,1 km', 'wgs'],
  ['Raio polar', '6.356,8 km', 'wgs'],
  ['Raio médio', '6.371 km', 'iugg'],
  ['Circunferência no Equador', '40.075 km', 'wgs'],
  ['Área da superfície', '510,1 milhões de km²', 'nasa'],
  ['Superfície coberta por água', 'cerca de 71%', 'usgsAgua'],
  ['Massa', '5,972 × 10²⁴ kg', 'nasa'],
  ['Densidade média', '5,51 g/cm³', 'nasa'],
  ['Inclinação do eixo (obliquidade)', 'IN_EPS', 'almanaque'],
  ['Dia sideral (uma volta em relação às estrelas)', '23 h 56 min 4 s', 'nasa'],
  ['Dia solar médio', '24 h', 'nasa'],
  ['Ano tropical (de um equinócio de março ao seguinte)', '365,2422 dias', 'nasa'],
  ['Distância média ao Sol (1 UA)', '149,6 milhões de km', 'iau'],
  ['Velocidade orbital média', '29,8 km/s (≈ 107 mil km/h)', 'nasa'],
  ['Velocidade de rotação no Equador', '≈ 1.670 km/h', 'calc'],
  ['Ponto mais alto: Monte Everest', '8.848,86 m', 'everest'],
  ['Ponto mais profundo: Depressão Challenger (Fossa das Marianas)', 'cerca de 10.900 m abaixo do nível do mar', 'challenger'],
  ['Idade', 'cerca de 4,54 bilhões de anos', 'usgsIdade'],
];

/* Camadas internas — limites do modelo PREM (Dziewonski & Anderson, 1981). */
export const CAMADAS_INFO = {
  'crosta': {
    nome: 'Crosta', prof: '0 a 5–70 km', cor: '#7a5a3a',
    resumo: 'A camada mais fina e a única que conhecemos diretamente. É sólida e rochosa.',
    dados: [
      ['Espessura', 'oceânica: cerca de 5 a 10 km · continental: cerca de 30 a 70 km (média ≈ 35 km)'],
      ['Rochas típicas', 'continental: granito e rochas parecidas · oceânica: basalto'],
      ['Densidade', '≈ 2,7 g/cm³ (continental) a ≈ 3,0 g/cm³ (oceânica)'],
      ['Temperatura', 'aumenta, em média, 25 a 30 °C a cada quilômetro de profundidade nos primeiros quilômetros'],
      ['Limite inferior', 'descontinuidade de Mohorovičić (Moho), descoberta em 1909'],
    ],
    curiosidade: 'O furo mais profundo já feito, o poço superprofundo de Kola (Rússia), chegou a 12,26 km: nem atravessou a crosta continental.',
    fontes: ['prem', 'usgsInterior', 'kola'],
  },
  'manto-superior': {
    nome: 'Manto superior', prof: 'da base da crosta até ≈ 660 km', cor: '#b8421f',
    resumo: 'Rocha sólida, mas quente o bastante para se deformar muito lentamente, como uma massa espessa ao longo de milhões de anos.',
    dados: [
      ['Litosfera', 'crosta + topo do manto, rígida, com cerca de 100 km de espessura (varia de região para região). É ela que forma as placas tectônicas.'],
      ['Astenosfera', 'faixa mais plástica logo abaixo da litosfera (de ≈ 100 km até ≈ 350 km); é sobre ela que as placas deslizam'],
      ['Rocha típica', 'peridotito, rico em olivina'],
      ['Densidade', '≈ 3,3 a 4,0 g/cm³'],
    ],
    curiosidade: 'O manto não é um "mar de lava". Ele é quase todo sólido; a rocha só derrete em lugares e condições especiais, formando o magma.',
    fontes: ['prem', 'usgsInterior'],
  },
  'manto-inferior': {
    nome: 'Manto inferior', prof: '≈ 660 a 2.891 km', cor: '#d9481c',
    resumo: 'A maior camada da Terra em volume. A pressão enorme deixa a rocha mais densa e rígida.',
    dados: [
      ['Espessura', '≈ 2.230 km'],
      ['Densidade', '≈ 4,4 a 5,6 g/cm³'],
      ['Temperatura perto do núcleo', 'cerca de 3.500 a 4.000 °C (estimativa)'],
      ['Limite inferior', 'descontinuidade de Gutenberg (limite manto–núcleo), identificada em 1914'],
    ],
    curiosidade: 'Junto com o manto superior, o manto corresponde a cerca de 84% do volume da Terra.',
    fontes: ['prem', 'usgsInterior', 'britannica'],
  },
  'nucleo-externo': {
    nome: 'Núcleo externo', prof: '≈ 2.891 a 5.150 km', cor: '#f07a1a',
    resumo: 'A única camada líquida do interior: ferro e níquel derretidos, com elementos mais leves.',
    dados: [
      ['Estado', 'líquido'],
      ['Composição', 'principalmente ferro e níquel, com pequenas quantidades de elementos leves (como enxofre e oxigênio)'],
      ['Densidade', '≈ 9,9 a 12,2 g/cm³'],
      ['Temperatura', 'cerca de 4.000 a 5.000 °C (estimativa)'],
    ],
    curiosidade: 'O movimento do ferro líquido gera o campo magnético da Terra, que orienta as bússolas e nos protege de parte das partículas do vento solar. As ondas sísmicas do tipo S não atravessam líquidos — foi assim que se descobriu que esta camada é líquida.',
    fontes: ['prem', 'usgsInterior', 'britannica'],
  },
  'nucleo-interno': {
    nome: 'Núcleo interno', prof: '≈ 5.150 a 6.371 km (centro)', cor: '#ffd166',
    resumo: 'Uma esfera de ferro e níquel com raio de ≈ 1.220 km. É sólida, apesar de muito quente, por causa da pressão gigantesca.',
    dados: [
      ['Estado', 'sólido'],
      ['Raio', '≈ 1.221 km (cerca de 70% do raio da Lua)'],
      ['Densidade', '≈ 12,8 a 13,1 g/cm³'],
      ['Temperatura', 'cerca de 5.000 a 6.000 °C (estimativa) — perto da temperatura da superfície do Sol (≈ 5.500 °C)'],
      ['Pressão no centro', '≈ 3,6 milhões de vezes a pressão do ar ao nível do mar (≈ 364 GPa)'],
    ],
    curiosidade: 'Foi descoberto em 1936 pela sismóloga dinamarquesa Inge Lehmann, analisando ondas de terremotos.',
    fontes: ['prem', 'usgsInterior', 'lehmann'],
  },
};

/* Atmosfera — limites médios (variam com a latitude e a estação). */
export const ATMOSFERA = [
  ['Exosfera', 'acima de ≈ 600 km', 'O ar é tão rarefeito que as partículas quase não se chocam e algumas escapam para o espaço.'],
  ['Termosfera', '≈ 85 a 600 km', 'Onde ocorrem as auroras. A Estação Espacial Internacional orbita a ≈ 400 km.'],
  ['Mesosfera', '≈ 50 a 85 km', 'A camada mais fria (pode chegar a ≈ −90 °C). A maioria dos meteoros queima aqui.'],
  ['Estratosfera', '≈ 12 a 50 km', 'Abriga a camada de ozônio (≈ 15 a 35 km), que filtra grande parte da radiação ultravioleta do Sol.'],
  ['Troposfera', '0 a ≈ 12 km (≈ 8 km nos polos, ≈ 18 km no Equador)', 'Onde vivemos e onde acontece o tempo atmosférico: nuvens, chuva e ventos. A temperatura cai ≈ 6,5 °C por km de subida.'],
];
export const AR_SECO = [['Nitrogênio (N₂)', '78,08%'], ['Oxigênio (O₂)', '20,95%'], ['Argônio (Ar)', '0,93%'], ['Gás carbônico (CO₂)', '≈ 0,04% (≈ 420 ppm, em alta)'], ['Outros gases', 'traços']];

export const GRUPOS_LIMITE = {
  div: { nome: 'Divergente', verbo: 'as placas se afastam', texto: 'O magma sobe e forma crosta nova. No oceano, isso cria as dorsais (cordilheiras submarinas); nos continentes, abre riftes, como o Vale do Rift, na África.' },
  conv: { nome: 'Convergente', verbo: 'as placas se aproximam', texto: 'Quando uma placa oceânica encontra outra placa, a mais densa mergulha (subducção), formando fossas, vulcões e terremotos. Quando dois continentes colidem, a crosta se dobra e ergue cordilheiras, como o Himalaia.' },
  trans: { nome: 'Transformante', verbo: 'as placas deslizam lado a lado', texto: 'Não se cria nem se destrói crosta, mas o atrito trava as placas e depois as solta de repente, causando terremotos, como na Falha de San Andreas (EUA).' },
};

export const FUSOS_BRASIL = [
  ['UTC−2', 'Fernando de Noronha e outras ilhas oceânicas'],
  ['UTC−3', 'Horário de Brasília: a maior parte do país (Sul, Sudeste, Nordeste, GO, DF, TO, PA e AP)'],
  ['UTC−4', 'Amazonas (maior parte), Roraima, Rondônia, Mato Grosso e Mato Grosso do Sul'],
  ['UTC−5', 'Acre e sudoeste do Amazonas'],
];

/* Habilidades da BNCC (texto oficial). */
export const BNCC = [
  ['EF02CI07', '2º ano · Ciências', 'Descrever as posições do Sol em diversos horários do dia e associá-las ao tamanho da sombra projetada.', 'sol'],
  ['EF03CI07', '3º ano · Ciências', 'Identificar características da Terra (como seu formato esférico, a presença de água, solo etc.), com base na observação, manipulação e comparação de diferentes formas de representação do planeta (mapas, globos, fotografias etc.).', 'globo'],
  ['EF04CI09', '4º ano · Ciências', 'Identificar os pontos cardeais, com base no registro de diferentes posições relativas do Sol e da sombra de uma vara (gnômon).', 'sol'],
  ['EF04CI11', '4º ano · Ciências', 'Associar os movimentos cíclicos da Lua e da Terra a períodos de tempo regulares e ao uso desse conhecimento para a construção de calendários em diferentes culturas.', 'orbita'],
  ['EF04GE09', '4º ano · Geografia', 'Utilizar as direções cardeais na localização de componentes físicos e humanos nas paisagens rurais e urbanas.', 'globo'],
  ['EF06GE03', '6º ano · Geografia', 'Descrever os movimentos do planeta e sua relação com a circulação geral da atmosfera, o tempo atmosférico e os padrões climáticos.', 'sol'],
  ['EF06GE09', '6º ano · Geografia', 'Elaborar modelos tridimensionais, blocos-diagramas e perfis topográficos e de vegetação, visando à representação de elementos e estruturas da superfície terrestre.', 'globo'],
  ['EF06CI11', '6º ano · Ciências', 'Identificar as diferentes camadas que estruturam o planeta Terra (da estrutura interna à atmosfera) e suas principais características.', 'interior'],
  ['EF06CI13', '6º ano · Ciências', 'Selecionar argumentos e evidências que demonstrem a esfericidade da Terra.', 'globo'],
  ['EF06CI14', '6º ano · Ciências', 'Inferir que as mudanças na sombra de uma vara (gnômon) ao longo do dia em diferentes períodos do ano são uma evidência dos movimentos relativos entre a Terra e o Sol, que podem ser explicados por meio dos movimentos de rotação e translação da Terra e da inclinação de seu eixo de rotação em relação ao plano de sua órbita em torno do Sol.', 'sol'],
  ['EF07CI15', '7º ano · Ciências', 'Interpretar fenômenos naturais (como vulcões, terremotos e tsunamis) e justificar a rara ocorrência desses fenômenos no Brasil, com base no modelo das placas tectônicas.', 'placas'],
  ['EF07CI16', '7º ano · Ciências', 'Justificar o formato das costas brasileira e africana com base na teoria da deriva dos continentes.', 'placas'],
  ['EF08CI13', '8º ano · Ciências', 'Representar os movimentos de rotação e translação da Terra e analisar o papel da inclinação do eixo de rotação da Terra em relação à sua órbita na ocorrência das estações do ano, com a utilização de modelos tridimensionais.', 'orbita'],
  ['EM13CNT201', 'Ensino Médio · Ciências da Natureza', 'Analisar e discutir modelos, teorias e leis propostos em diferentes épocas e culturas para comparar distintas explicações sobre o surgimento e a evolução da Vida, da Terra e do Universo com as teorias científicas aceitas atualmente.', 'interior'],
];

export const GLOSSARIO = [
  ['Afélio', 'Ponto da órbita em que a Terra fica mais longe do Sol (início de julho, ≈ 152,1 milhões de km).'],
  ['Astenosfera', 'Parte do manto superior, abaixo da litosfera, que se deforma lentamente e permite o movimento das placas.'],
  ['Declinação solar', 'Latitude onde o Sol está a pino (exatamente acima) ao meio-dia. Varia entre ≈ 23,44° N e 23,44° S ao longo do ano.'],
  ['Dorsal oceânica', 'Cordilheira submarina formada onde duas placas se afastam e o magma cria crosta nova.'],
  ['Equinócio', 'Momento em que o Sol fica a pino sobre o Equador; dia e noite têm durações quase iguais em todo o planeta. Ocorre por volta de 20 de março e 22 de setembro.'],
  ['Fuso horário', 'Faixa da Terra que adota a mesma hora oficial. Em teoria, cada fuso tem 15° de longitude (360° ÷ 24 h); na prática, os limites seguem fronteiras e decisões de cada país.'],
  ['Gnômon', 'Haste vertical cuja sombra indica a posição do Sol. É o princípio do relógio de sol.'],
  ['Latitude', 'Distância angular de um lugar até o Equador, de 0° a 90° para o norte (N) ou para o sul (S).'],
  ['Litosfera', 'Camada rígida formada pela crosta e pelo topo do manto. É dividida em placas tectônicas.'],
  ['Longitude', 'Distância angular de um lugar até o meridiano de Greenwich, de 0° a 180° para leste (L) ou oeste (O).'],
  ['Meridiano', 'Linha imaginária que liga o polo Norte ao polo Sul. O de Greenwich (0°) é a referência internacional.'],
  ['Paralelo', 'Linha imaginária paralela ao Equador. Os principais são o Equador, os trópicos e os círculos polares.'],
  ['Periélio', 'Ponto da órbita em que a Terra fica mais perto do Sol (início de janeiro, ≈ 147,1 milhões de km).'],
  ['Placa tectônica', 'Grande bloco da litosfera que se move lentamente, poucos centímetros por ano.'],
  ['Rotação', 'Giro da Terra em torno do próprio eixo, de oeste para leste. Causa a sucessão dos dias e das noites.'],
  ['Solstício', 'Momento em que o Sol fica a pino sobre um dos trópicos; marca o dia mais longo em um hemisfério e o mais curto no outro. Ocorre por volta de 21 de junho e 21 de dezembro.'],
  ['Subducção', 'Mergulho de uma placa mais densa por baixo de outra, em direção ao manto.'],
  ['Terminador', 'Linha que separa o lado iluminado (dia) do lado escuro (noite) da Terra.'],
  ['Translação', 'Movimento da Terra ao redor do Sol. Uma volta completa dura cerca de 365 dias e 6 horas.'],
  ['Trópicos', 'Paralelos a ≈ 23,44° N (Câncer) e 23,44° S (Capricórnio): limites onde o Sol pode ficar a pino.'],
];

export const FONTES = {
  wgs: ['NGA — World Geodetic System 1984 (WGS 84), parâmetros do elipsoide', 'https://earth-info.nga.mil/'],
  iugg: ['Moritz, H. (2000). Geodetic Reference System 1980. Journal of Geodesy, 74, 128–133', 'https://doi.org/10.1007/s001900050278'],
  nasa: ['NASA — Earth Fact Sheet (NSSDCA)', 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html'],
  iau: ['União Astronômica Internacional — Resolução B2 (2012), definição da unidade astronômica', 'https://www.iau.org/'],
  almanaque: ['U.S. Naval Observatory — Astronomical Almanac, algoritmo de baixa precisão para a posição do Sol', 'https://aa.usno.navy.mil/'],
  calc: ['Cálculo: circunferência equatorial ÷ dia sideral (40.075 km ÷ 23,93 h)', ''],
  usgsAgua: ['USGS — How much water is there on Earth?', 'https://www.usgs.gov/special-topics/water-science-school/science/how-much-water-there-earth'],
  usgsIdade: ['USGS — Age of the Earth', 'https://pubs.usgs.gov/gip/geotime/age.html'],
  usgsInterior: ['USGS — Inside the Earth (This Dynamic Earth)', 'https://pubs.usgs.gov/gip/dynamic/inside.html'],
  everest: ['Levantamento conjunto China–Nepal, anunciado em 8/12/2020 (8.848,86 m)', 'https://www.britannica.com/place/Mount-Everest'],
  challenger: ['NOAA — How deep is the ocean? / medições da Depressão Challenger', 'https://oceanservice.noaa.gov/facts/oceandepth.html'],
  prem: ['Dziewonski, A. M. & Anderson, D. L. (1981). Preliminary Reference Earth Model (PREM). Physics of the Earth and Planetary Interiors, 25, 297–356', 'https://doi.org/10.1016/0031-9201(81)90046-7'],
  britannica: ['Encyclopaedia Britannica — Earth: the interior', 'https://www.britannica.com/place/Earth/The-interior'],
  lehmann: ['Lehmann, I. (1936). P′. Publications du Bureau Central Séismologique International, A14, 87–115', ''],
  etopo: ['NOAA — ETOPO Global Relief Model (grade de 20′ derivada do ETOPO5)', 'https://www.ncei.noaa.gov/products/etopo-global-relief-model'],
  kola: ['Kola Superdeep Borehole — 12.262 m (1989)', 'https://www.britannica.com/place/Kola-Superdeep-Borehole'],
  pb2002: ['Bird, P. (2003). An updated digital model of plate boundaries. Geochemistry, Geophysics, Geosystems, 4(3), 1027', 'https://doi.org/10.1029/2001GC000252'],
  bncc: ['Ministério da Educação — Base Nacional Comum Curricular', 'http://basenacionalcomum.mec.gov.br/'],
};

export const CREDITOS = [
  ['Imagem diurna da Terra', 'NASA Visible Earth — Blue Marble com relevo e batimetria (domínio público), via exemplos do three-globe (MIT)', 'https://visibleearth.nasa.gov/'],
  ['Luzes noturnas', 'NASA Earth Observatory — Earth at Night / Black Marble (domínio público), via exemplos do three-globe (MIT)', 'https://earthobservatory.nasa.gov/'],
  ['Altitudes e relevo 3D', 'grade ETOPO de 20′, derivada do ETOPO5 da NOAA (domínio público), distribuída com o matplotlib basemap', 'https://www.ncei.noaa.gov/products/etopo-global-relief-model'],
  ['Máscara de terra e água', 'Natural Earth 1:50m (domínio público)', 'https://www.naturalearthdata.com/'],
  ['Nuvens', 'Natural Earth III (Tom Patterson), derivada do mapa de nuvens do NASA Blue Marble, via webgl-earth', 'https://www.shadedrelief.com/natural3/pages/clouds.html'],
  ['Fronteiras e costas', 'Natural Earth 1:50m (domínio público), via world-atlas. As fronteiras seguem a representação de facto do Natural Earth e não expressam posição sobre territórios em disputa.', 'https://www.naturalearthdata.com/'],
  ['Nomes dos países', 'i18n-iso-countries (MIT), ajustados ao português do Brasil', 'https://github.com/michaelwittig/node-i18n-iso-countries'],
  ['Limites e velocidades das placas', 'Modelo PB2002 (Bird, 2003). GeoJSON por Hugo Ahlenius (Nordpil) e Peter Bird — Open Data Commons Attribution License 1.0', 'https://github.com/fraxen/tectonicplates'],
  ['Fundo de estrelas', 'ilustrativo, gerado para o simulador (não representa constelações reais)', ''],
  ['Motor 3D', 'three.js (MIT)', 'https://threejs.org/'],
];

/* Banco de questões. nivel: 1 = anos iniciais, 2 = anos finais, 3 = ensino médio. */
export const QUIZ = [
  { n: 1, p: 'Qual movimento da Terra provoca a sucessão dos dias e das noites?', o: ['Rotação', 'Translação', 'Precessão', 'Revolução da Lua'], c: 0, e: 'Na rotação, a Terra gira em torno do próprio eixo; a metade voltada para o Sol tem dia, a outra tem noite.' },
  { n: 1, p: 'Em que direção o Sol aparece ao amanhecer?', o: ['Do lado leste', 'Do lado oeste', 'Sempre exatamente no norte', 'Sempre exatamente no sul'], c: 0, e: 'Como a Terra gira de oeste para leste, o Sol parece nascer do lado leste e se pôr do lado oeste. O ponto exato muda ao longo do ano.' },
  { n: 1, p: 'Ao meio-dia, a sombra de uma vara fica…', o: ['Mais curta do que de manhã cedo', 'Mais longa do que ao entardecer', 'Do mesmo tamanho o dia todo', 'Desaparece sempre, em qualquer lugar'], c: 0, e: 'Perto do meio-dia solar o Sol está mais alto no céu, então a sombra é a mais curta do dia.' },
  { n: 1, p: 'Aproximadamente quanto da superfície da Terra é coberta por água?', o: ['Cerca de 71%', 'Cerca de 30%', 'Cerca de 50%', 'Cerca de 95%'], c: 0, e: 'Cerca de 71% da superfície é coberta por água, a maior parte nos oceanos.' },
  { n: 1, p: 'Quanto tempo a Terra leva para dar uma volta completa ao redor do Sol?', o: ['Cerca de 365 dias', 'Cerca de 24 horas', 'Cerca de 30 dias', 'Cerca de 7 dias'], c: 0, e: 'A translação leva cerca de 365 dias e 6 horas. As 6 horas que sobram formam o dia extra dos anos bissextos.' },
  { n: 2, p: 'Qual é a principal causa das estações do ano?', o: ['A inclinação do eixo de rotação da Terra', 'A distância entre a Terra e o Sol', 'A velocidade de rotação da Terra', 'As nuvens que cobrem o planeta'], c: 0, e: 'O eixo inclinado (≈ 23,44°) faz cada hemisfério receber luz mais direta em uma época do ano. A distância muda pouco: a Terra fica mais perto do Sol em janeiro, quando é verão no hemisfério sul e inverno no norte.' },
  { n: 2, p: 'No solstício de dezembro, o que acontece no Círculo Polar Antártico?', o: ['O Sol fica 24 horas acima do horizonte', 'Fica 24 horas de noite', 'Dia e noite duram 12 horas', 'O Sol fica a pino ao meio-dia'], c: 0, e: 'Em dezembro, o polo Sul está inclinado para o Sol; dentro do Círculo Polar Antártico há pelo menos um dia de Sol da meia-noite.' },
  { n: 2, p: 'Sobre qual paralelo o Sol fica a pino ao meio-dia no solstício de dezembro?', o: ['Trópico de Capricórnio', 'Trópico de Câncer', 'Equador', 'Círculo Polar Ártico'], c: 0, e: 'No solstício de dezembro, a declinação do Sol é ≈ 23,44° S: o Sol fica a pino sobre o Trópico de Capricórnio.' },
  { n: 2, p: 'Quantos graus de longitude correspondem, em teoria, a um fuso horário?', o: ['15°', '24°', '30°', '1°'], c: 0, e: 'A Terra gira 360° em 24 horas: 360 ÷ 24 = 15° por hora.' },
  { n: 2, p: 'Qual camada da Terra é líquida?', o: ['Núcleo externo', 'Núcleo interno', 'Crosta', 'Manto inferior'], c: 0, e: 'O núcleo externo é de ferro e níquel líquidos. O núcleo interno é sólido por causa da enorme pressão.' },
  { n: 2, p: 'Por que o núcleo interno é sólido, se é tão quente?', o: ['Por causa da pressão enorme', 'Porque é feito de gelo', 'Porque está longe do Sol', 'Porque não tem ferro'], c: 0, e: 'A pressão no centro é cerca de 3,6 milhões de vezes a do ar ao nível do mar; nessa pressão, o ferro permanece sólido mesmo a milhares de graus.' },
  { n: 2, p: 'Qual é a camada mais fina da Terra?', o: ['Crosta', 'Manto', 'Núcleo externo', 'Núcleo interno'], c: 0, e: 'A crosta tem de ≈ 5 km (oceânica) a ≈ 70 km (continental): menos de 1% do raio da Terra.' },
  { n: 2, p: 'Por que terremotos fortes são raros no Brasil?', o: ['O Brasil fica no interior da Placa Sul-Americana, longe dos limites entre placas', 'O Brasil não tem montanhas', 'O solo brasileiro é muito macio', 'O Brasil fica no Equador'], c: 0, e: 'A maioria dos grandes terremotos acontece nos limites entre placas. O Brasil está no meio da Placa Sul-Americana; os tremores que ocorrem aqui costumam ser fracos.' },
  { n: 2, p: 'O que explica o "encaixe" entre a costa leste da América do Sul e a costa oeste da África?', o: ['Os dois continentes já estiveram unidos e se separaram', 'Os oceanos esculpiram as costas da mesma forma', 'É apenas coincidência', 'A Lua puxou os continentes'], c: 0, e: 'É uma das evidências da deriva continental: os continentes formavam a Pangeia e se separaram com a abertura do Atlântico, que continua se alargando.' },
  { n: 2, p: 'Que tipo de limite de placas forma a Cordilheira dos Andes?', o: ['Convergente, com subducção da Placa de Nazca', 'Divergente', 'Transformante', 'Não há limite de placas ali'], c: 0, e: 'A Placa de Nazca mergulha sob a Placa Sul-Americana (subducção), erguendo os Andes e causando vulcões e terremotos.' },
  { n: 3, p: 'No modelo PB2002, a velocidade com que as placas Africana e Sul-Americana se afastam na Dorsal Mesoatlântica é de cerca de…', o: ['3 cm por ano', '3 m por ano', '3 km por ano', '3 mm por século'], c: 0, e: 'Os valores do modelo para esse trecho ficam entre ≈ 25 e 34 mm por ano — mais ou menos a velocidade com que crescem as unhas.' },
  { n: 3, p: 'O que é a declinação solar?', o: ['A latitude onde o Sol está a pino naquele momento', 'A altura do Sol no pôr do sol', 'A distância da Terra ao Sol', 'O ângulo entre dois meridianos'], c: 0, e: 'A declinação varia entre ≈ +23,44° e −23,44° ao longo do ano; é ela que define onde o Sol fica a pino.' },
  { n: 3, p: 'Que tipo de onda sísmica não atravessa o núcleo externo, revelando que ele é líquido?', o: ['Ondas S (secundárias)', 'Ondas P (primárias)', 'Ondas de rádio', 'Ondas sonoras no ar'], c: 0, e: 'As ondas S só se propagam em sólidos. A "zona de sombra" dessas ondas mostrou que o núcleo externo é líquido.' },
  { n: 3, p: 'Em que mês a Terra passa mais perto do Sol (periélio)?', o: ['Janeiro', 'Julho', 'Março', 'Setembro'], c: 0, e: 'O periélio ocorre no início de janeiro. Isso mostra que a distância não é a causa das estações: é inverno no hemisfério norte nessa época.' },
  { n: 3, p: 'Um dia sideral (uma volta da Terra em relação às estrelas) dura…', o: ['23 h 56 min', '24 h exatas', '24 h 4 min', '12 h'], c: 0, e: 'Enquanto gira, a Terra também avança na órbita; por isso precisa girar um pouco mais (≈ 4 min) para o Sol voltar à mesma posição no céu: o dia solar de 24 h.' },
];

/* Desafio "Encontre no globo" — códigos ISO 3166-1 alfa-2. */
export const DESAFIO_PAISES = ['BR', 'AR', 'CL', 'PE', 'CO', 'MX', 'US', 'CA', 'PT', 'ES', 'FR', 'IT', 'DE', 'GB', 'NO', 'EG', 'NG', 'ZA', 'AO', 'MZ', 'KE', 'IN', 'CN', 'JP', 'RU', 'AU', 'ID', 'SA', 'TR', 'MG', 'NZ', 'MN'];
