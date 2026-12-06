/* Catálogo da plataforma: disciplinas, agentes especialistas e temas por ano.
   Temas baseados nas unidades temáticas e objetos de conhecimento da BNCC.
   Os simuladores completos que cobrem cada tema estão em dados/simuladores.js. */
window.DISC = [
  {id:'cie', nome:'Ciências', cor:'#1f8a70', agente:'Especialista em Ciências da Natureza (Biologia, Química, Física, Terra e Universo)'},
  {id:'mat', nome:'Matemática', cor:'#2b59c3', agente:'Especialista em Matemática e educação matemática'},
  {id:'geo', nome:'Geografia', cor:'#b5651d', agente:'Especialista em Geografia física e humana'},
  {id:'his', nome:'História', cor:'#8c3b2f', agente:'Especialista em História e patrimônio cultural'},
  {id:'art', nome:'Arte', cor:'#c2185b', agente:'Especialista em Artes visuais, música, dança e teatro'},
  {id:'lpo', nome:'Língua Portuguesa', cor:'#5a4fcf', agente:'Especialista em Língua Portuguesa, leitura e literatura'},
  {id:'ing', nome:'Língua Inglesa', cor:'#0b7a9e', agente:'Specialist in English as a foreign language for Brazilian students'},
  {id:'edf', nome:'Educação Física', cor:'#d84315', agente:'Especialista em Educação Física e práticas corporais'},
  {id:'fin', nome:'Educação Financeira', cor:'#00796b', agente:'Especialista em Educação Financeira e consumo consciente'},
  {id:'tec', nome:'Tecnologia', cor:'#455a64', agente:'Especialista em Computação: pensamento computacional, mundo digital e cultura digital'},
  {id:'bio', nome:'Biologia', cor:'#2e7d32', agente:'Especialista em Biologia'},
  {id:'qui', nome:'Química', cor:'#6a1b9a', agente:'Especialista em Química'},
  {id:'fis', nome:'Física', cor:'#1565c0', agente:'Especialista em Física'},
  {id:'fil', nome:'Filosofia', cor:'#4e342e', agente:'Especialista em Filosofia'}
];

/* Anos: 1 a 9 = Ensino Fundamental; 10 a 12 = 1ª a 3ª série do Ensino Médio */
window.BNCC = {
 cie:{
  1:['Materiais do dia a dia','Corpo humano e hábitos de higiene','Dia e noite: escalas de tempo','Ritmos dos seres vivos'],
  2:['Plantas e seus ambientes','Movimento aparente do Sol e as sombras','Prevenção de acidentes domésticos','Propriedades dos materiais'],
  3:['Produção e propagação do som','Luz, cores e efeitos da luz','Características do planeta Terra','Ciclo de vida dos animais','Usos do solo'],
  4:['Misturas e transformações','Cadeias alimentares','Microrganismos','Pontos cardeais e movimentos da Terra'],
  5:['Ciclo hidrológico','Consumo consciente e reciclagem','Nutrição e sistema digestório','Constelações e Sistema Solar','Lentes e instrumentos ópticos'],
  6:['Misturas homogêneas e heterogêneas','Célula como unidade da vida','Visão e correção com lentes','Forma, estrutura e movimentos da Terra','Camadas da Terra'],
  7:['Máquinas simples','Propagação do calor','Ecossistemas brasileiros','Vacinas e saúde pública','Placas tectônicas e composição do ar'],
  8:['Fontes e tipos de energia','Circuitos elétricos e consumo','Sistema Sol, Terra e Lua: fases e eclipses','Clima e estações do ano','Mecanismos reprodutivos'],
  9:['Estrutura da matéria e modelos atômicos','Radiações e suas aplicações','Hereditariedade e genética','Composição do Universo','Preservação da biodiversidade']
 },
 mat:{
  1:['Contagem e números até 100','Figuras geométricas espaciais','Comparação de comprimentos','Padrões e sequências'],
  2:['Sistema de numeração decimal','Figuras planas e espaciais','Relógio e calendário','Adição e subtração'],
  3:['Multiplicação e divisão','Planificação de sólidos','Massa e capacidade','Gráficos de barras'],
  4:['Frações unitárias','Ângulos e simetria','Área e perímetro','Malha quadriculada e localização'],
  5:['Frações e números decimais','Porcentagem','Volume com cubos empilhados','Plano cartesiano'],
  6:['Operações com frações','Prismas e pirâmides','Porcentagem e juros simples','Estatística e gráficos'],
  7:['Números inteiros','Proporcionalidade','Circunferência e ângulos','Equações do 1º grau'],
  8:['Potências e notação científica','Volume de prismas e cilindros','Sistemas de equações','Probabilidade'],
  9:['Funções','Teorema de Pitágoras','Semelhança de triângulos','Juros compostos'],
  10:['Função afim e quadrática','Geometria espacial'],
  11:['Trigonometria no triângulo retângulo','Análise combinatória e probabilidade'],
  12:['Matemática financeira','Estatística']
 },
 geo:{
  1:['O lugar de vivência','Ciclos da natureza: dia e noite','Representação do espaço'],
  2:['Rotação da Terra e o tempo','Paisagem e transformações','Meios de transporte e comunicação'],
  3:['Paisagens naturais e antrópicas','Usos da água','Produção e circulação de alimentos'],
  4:['Orientação e pontos cardeais','Território e fronteiras','Relação campo e cidade'],
  5:['Dinâmica populacional','Qualidade ambiental e poluição','Mapas e escalas'],
  6:['Movimentos da Terra e estações','Relevo e hidrografia','Clima e vegetação','Ciclo da água'],
  7:['Formação territorial do Brasil','Biomas brasileiros','Regionalização do Brasil'],
  8:['América e África','Globalização e fluxos','Recursos naturais e energia'],
  9:['Europa, Ásia e Oceania','Fusos horários','Integração mundial e conflitos']
 },
 his:{
  1:['Minha história e minha família','A escola e a comunidade','Tempo: antes e agora'],
  2:['Memória e objetos antigos','O trabalho na comunidade','Tempo cronológico'],
  3:['A cidade e seus espaços','Patrimônio histórico','Formas de trabalho ao longo do tempo'],
  4:['Nomadismo e sedentarização','Grandes navegações','Migrações para o Brasil'],
  5:['Povos e formação das cidades','Cidadania e direitos','A escrita e os registros da história'],
  6:['Origem da humanidade','Egito Antigo','Grécia e Roma','Povos originários da América'],
  7:['Sociedades indígenas e europeias','Renascimento e Reforma','Colonização do Brasil'],
  8:['Revolução Industrial','Independência do Brasil','Abolição da escravidão'],
  9:['Proclamação da República','Guerras mundiais','Ditadura e redemocratização']
 },
 art:{
  1:['Cores primárias e secundárias','Formas e texturas','Sons do corpo'],
  2:['Ponto, linha e forma','Brincadeiras cantadas','Teatro de sombras'],
  3:['Patrimônio artístico','Dança e movimento','Escultura e volume'],
  4:['Matrizes culturais brasileiras','Ritmo e pulsação','Cor e luz'],
  5:['Arte e tecnologia','Teatro e personagens','Perspectiva'],
  6:['Luz, cor e mistura aditiva','Perspectiva e profundidade','Arte indígena e afro-brasileira'],
  7:['Arte urbana','Elementos da música','Escultura e instalação'],
  8:['Movimentos artísticos modernos','Dança contemporânea','Arte digital'],
  9:['Arte contemporânea','Teatro e crítica social','Design e cultura visual']
 },
 lpo:{
  1:['Alfabeto e sons das letras','Leitura de imagens e cenários','Contos e histórias'],
  2:['Sílabas e formação de palavras','Bilhetes e cartas','Cantigas e parlendas'],
  3:['Ortografia','Textos instrucionais','Fábulas'],
  4:['Pontuação','Notícias','Poemas'],
  5:['Concordância','Reportagens','Narrativas de aventura'],
  6:['Classes de palavras','Gêneros jornalísticos','Mitos e lendas'],
  7:['Frase e oração','Textos argumentativos','Contos de mistério'],
  8:['Período composto','Artigo de opinião','Literatura de cordel'],
  9:['Coesão e coerência','Debate regrado','Literatura brasileira'],
  10:['Interpretação de textos e gêneros','Literatura: do Barroco ao Romantismo'],
  11:['Argumentação e redação dissertativa','Realismo e Modernismo'],
  12:['Variação linguística','Literatura contemporânea']
 },
 ing:{
  1:['Colors and shapes','Animals'],
  2:['Numbers 1 to 20','Toys and games'],
  3:['My family','Parts of the body'],
  4:['Food and drinks','My school'],
  5:['Daily routine','Weather and seasons'],
  6:['Greetings and the classroom','Numbers and family','My house'],
  7:['Daily routines','Places in the city','Food and health'],
  8:['Future plans','Travel and culture','Technology'],
  9:['Global issues','The environment','Careers'],
  10:['Reading strategies'],11:['Media and technology'],12:['Reading and writing in English']
 },
 edf:{
  1:['Brincadeiras e jogos','Ginástica geral'],
  2:['Jogos populares','Danças da comunidade'],
  3:['Esportes de marca e precisão','Lutas da comunidade'],
  4:['Jogos de matriz africana e indígena','Ginástica e equilíbrio'],
  5:['Esportes de campo e taco','Danças do Brasil'],
  6:['Esportes de marca','Práticas corporais de aventura urbanas'],
  7:['Esportes de invasão','Ginástica de condicionamento'],
  8:['Esportes de rede e parede','Lutas do mundo'],
  9:['Esportes técnico-combinatórios','Práticas de aventura na natureza']
 },
 fin:{
  1:['Dinheiro e trocas','Necessidades e desejos'],
  2:['Moedas e cédulas','Poupar para um objetivo'],
  3:['Orçamento da família','Consumo consciente'],
  4:['Planejar compras','Preço e desconto'],
  5:['Orçamento pessoal','Porcentagem no dia a dia'],
  6:['Juros simples','Mesada e metas'],
  7:['Juros compostos','Crédito e endividamento'],
  8:['Inflação e poder de compra','Investimentos básicos'],
  9:['Planejamento financeiro','Impostos e cidadania']
 },
 tec:{
  1:['Sequência de passos','Organização de objetos'],
  2:['Algoritmos do cotidiano','Instruções e comandos'],
  3:['Repetição em algoritmos','Representação de informação'],
  4:['Programação em blocos','Segurança na internet'],
  5:['Depuração de programas','Dados e tabelas'],
  6:['Algoritmos e lógica','Hardware e software'],
  7:['Redes e internet','Programação com variáveis'],
  8:['Robótica e sensores','Dados pessoais e privacidade'],
  9:['Inteligência artificial','Ética digital']
 },
 bio:{10:['Célula e organelas','Ecologia e cadeias'],11:['Fisiologia humana'],12:['Genética e evolução']},
 qui:{10:['Modelos atômicos e ligações'],11:['Geometria molecular'],12:['Química orgânica']},
 fis:{10:['Movimento oscilatório: o pêndulo'],11:['Termologia'],12:['Eletromagnetismo']},
 fil:{10:['Alegoria da caverna'],11:['Ética e moral'],12:['Filosofia da ciência']}
};

