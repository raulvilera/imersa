export const BNCC = [
  ["EF01MA19", "1º ano · Matemática", "Reconhecer e relacionar valores de moedas e cédulas do sistema monetário brasileiro para resolver situações simples do cotidiano do estudante.", "moedas"],
  ["EF02MA20", "2º ano · Matemática", "Estabelecer a equivalência de valores entre moedas e cédulas do sistema monetário brasileiro para resolver situações cotidianas.", "moedas"],
  ["EF03MA24", "3º ano · Matemática", "Resolver e elaborar problemas que envolvam a comparação e a equivalência de valores monetários do sistema brasileiro em situações de compra, venda e troca.", "moedas"],
  ["EF04MA25", "4º ano · Matemática", "Resolver e elaborar problemas que envolvam situações de compra e venda e formas de pagamento, utilizando termos como troco e desconto, enfatizando o consumo ético, consciente e responsável.", "moedas"],
  ["EF05MA06", "5º ano · Matemática", "Associar as representações 10%, 25%, 50%, 75% e 100% respectivamente à décima parte, quarta parte, metade, três quartos e um inteiro, para calcular porcentagens, utilizando estratégias pessoais, cálculo mental e calculadora, em contextos de educação financeira, entre outros.", "orcamento"],
  ["EF06MA13", "6º ano · Matemática", "Resolver e elaborar problemas que envolvam porcentagens, com base na ideia de proporcionalidade, sem fazer uso da “regra de três”, utilizando estratégias pessoais, cálculo mental e calculadora, em contextos de educação financeira, entre outros.", "orcamento"],
  ["EF07MA02", "7º ano · Matemática", "Resolver e elaborar problemas que envolvam porcentagens, como os que lidam com acréscimos e decréscimos simples, utilizando estratégias pessoais, cálculo mental e calculadora, no contexto de educação financeira, entre outros.", "juros"],
  ["EF09MA05", "9º ano · Matemática", "Resolver e elaborar problemas que envolvam porcentagens, com a ideia de aplicação de percentuais sucessivos e a determinação das taxas percentuais, preferencialmente com o uso de tecnologias digitais, no contexto da educação financeira.", "juros"],
  ["EM13MAT104", "Ensino Médio", "Interpretar taxas e índices de natureza socioeconômica (índice de desenvolvimento humano, taxas de inflação, entre outros), investigando os processos de cálculo desses números, para analisar criticamente a realidade e produzir argumentos.", "inflacao"],
  ["EM13MAT203", "Ensino Médio", "Aplicar conceitos matemáticos no planejamento, na execução e na análise de ações envolvendo a utilização de aplicativos e a criação de planilhas (para o controle de orçamento familiar, simuladores de cálculos de juros simples e compostos, entre outros), para tomar decisões.", "orcamento"],
  ["EM13MAT303", "Ensino Médio", "Interpretar e comparar situações que envolvam juros simples com as que envolvem juros compostos, por meio de representações gráficas ou análise de planilhas, destacando o crescimento linear ou exponencial de cada caso.", "juros"],
  ["EM13MAT304", "Ensino Médio", "Resolver e elaborar problemas com funções exponenciais nos quais seja necessário compreender e interpretar a variação das grandezas envolvidas, em contextos como o da Matemática Financeira, entre outros.", "metas"],
  ["EM13MAT305", "Ensino Médio", "Resolver e elaborar problemas com funções logarítmicas nos quais seja necessário compreender e interpretar a variação das grandezas envolvidas, em contextos como os de abalos sísmicos, pH, radioatividade, Matemática Financeira, entre outros.", "inflacao"],
];

/* Dinheiro brasileiro em circulação — Banco Central do Brasil (Segunda Família do Real).
   Valores em centavos. Moedas: diâmetro, massa e espessura (mm, g) e material.
   Cédulas: dimensões (mm), cor predominante e tema do verso. As peças do simulador são
   MODELOS DIDÁTICOS genéricos (só valor, cor e tamanho), não reproduções das cédulas e moedas. */
export const MOEDAS = [
  { v: 1, d: 17, m: 2.43, e: 1.65, borda: 'lisa', mat: 'aço revestido de cobre', cor: '#b8703c', obs: 'Emitida pela última vez em 2004; continua válida para pagamentos.' },
  { v: 5, d: 22, m: 4.10, e: 1.65, borda: 'lisa', mat: 'aço revestido de cobre', cor: '#b8703c' },
  { v: 10, d: 20, m: 4.80, e: 2.23, borda: 'serrilhada', mat: 'aço revestido de bronze', cor: '#c9a046' },
  { v: 25, d: 25, m: 7.55, e: 2.25, borda: 'serrilhada', mat: 'aço revestido de bronze', cor: '#c9a046' },
  { v: 50, d: 23, m: 7.81, e: 2.85, borda: 'com inscrição', mat: 'aço inoxidável', cor: '#c3c8cf' },
  { v: 100, d: 27, m: 7.00, e: 1.95, borda: 'serrilhado intermitente', mat: 'núcleo de aço inoxidável e anel de aço revestido de bronze', cor: '#c3c8cf', anel: '#c9a046' },
];
export const CEDULAS = [
  { v: 200, w: 121, h: 65, cor: '#2b3f7a', nome: 'azul-marinho', tema: 'tartaruga-marinha' },
  { v: 500, w: 128, h: 65, cor: '#9a7fbf', nome: 'lilás', tema: 'garça' },
  { v: 1000, w: 135, h: 65, cor: '#c4473f', nome: 'vermelho', tema: 'arara-vermelha' },
  { v: 2000, w: 142, h: 65, cor: '#e3b93a', nome: 'amarelo', tema: 'mico-leão-dourado' },
  { v: 5000, w: 149, h: 70, cor: '#cfae7c', nome: 'bege', tema: 'onça-pintada' },
  { v: 10000, w: 156, h: 70, cor: '#3fa6b0', nome: 'azul-turquesa', tema: 'garoupa' },
  { v: 20000, w: 142, h: 65, cor: '#9c8f80', nome: 'cinza e sépia', tema: 'lobo-guará', obs: 'Lançada em 2 de setembro de 2020; tem as mesmas medidas da nota de R$ 20.' },
];

/* Orçamentos de exemplo (valores fictícios, em reais) */
export const ORCAMENTOS = {
  familia: { nome: 'Família', renda: 4000, itens: [
    ['Moradia', 'nec', 1200], ['Alimentação', 'nec', 1000], ['Transporte', 'nec', 400], ['Contas (água, luz, internet)', 'nec', 350],
    ['Saúde', 'nec', 250], ['Educação', 'nec', 200], ['Lazer', 'des', 250], ['Roupas e presentes', 'des', 150], ['Poupança', 'pou', 200]] },
  jovem: { nome: 'Primeiro salário', renda: 1800, itens: [
    ['Ajuda em casa', 'nec', 450], ['Transporte', 'nec', 220], ['Alimentação fora', 'nec', 250], ['Celular e internet', 'nec', 90],
    ['Curso', 'nec', 180], ['Lazer e passeios', 'des', 260], ['Roupas', 'des', 150], ['Assinaturas e jogos', 'des', 60], ['Poupança', 'pou', 140]] },
  mesada: { nome: 'Mesada', renda: 100, itens: [
    ['Material escolar', 'nec', 20], ['Lanches', 'des', 30], ['Jogos e figurinhas', 'des', 20], ['Presente para alguém', 'des', 10], ['Cofrinho', 'pou', 20]] },
};

/* Meta para a inflação — CMN / Banco Central: sistema de meta contínua desde 2025 (Decreto nº 12.079/2024) */
export const META_INFLACAO = { centro: 3, min: 1.5, max: 4.5 };

export const GLOSSARIO = [
  ['Sistema monetário', 'Conjunto de moedas e cédulas usadas num país. No Brasil, a unidade é o real (R$), dividido em 100 centavos.'],
  ['Troco', 'Diferença entre o valor pago e o preço, devolvida ao comprador.'],
  ['Orçamento', 'Plano que compara o que se ganha (receitas) com o que se gasta (despesas) num período.'],
  ['Necessidade e desejo', 'Necessidade é o que é essencial para viver (moradia, alimentação); desejo é o que traz prazer, mas pode esperar. A classificação depende de cada situação.'],
  ['Porcentagem', 'Razão de base 100: 25% = 25/100 = a quarta parte.'],
  ['Capital', 'Valor inicial aplicado ou emprestado.'],
  ['Juros', 'Valor pago pelo uso do dinheiro ao longo do tempo: quem empresta recebe; quem toma emprestado paga.'],
  ['Taxa de juros', 'Porcentagem cobrada ou recebida por período (ao mês, ao ano).'],
  ['Montante', 'Capital somado aos juros.'],
  ['Juros simples', 'Os juros de cada período são calculados sempre sobre o capital inicial: crescimento linear.'],
  ['Juros compostos', 'Os juros de cada período são calculados sobre o montante anterior ("juros sobre juros"): crescimento exponencial.'],
  ['CET', 'Custo Efetivo Total: soma, num empréstimo, de juros, tarifas, tributos e seguros. É o número a comparar entre ofertas de crédito.'],
  ['Inflação', 'Aumento generalizado e contínuo dos preços. Com ela, o mesmo dinheiro compra menos.'],
  ['Poder de compra', 'Quantidade de bens e serviços que uma quantia de dinheiro consegue comprar.'],
  ['IPCA', 'Índice Nacional de Preços ao Consumidor Amplo, calculado pelo IBGE; é o índice oficial usado na meta para a inflação.'],
  ['Meta para a inflação', 'Valor definido pelo Conselho Monetário Nacional (CMN) que o Banco Central busca alcançar. Desde 2025 é contínua: 3%, com tolerância de 1,5 ponto para mais ou para menos.'],
];
export const FONTES = {
  bncc: ['Ministério da Educação — BNCC (texto das habilidades via bncc-dados, CC BY 4.0)', 'https://github.com/bncc-dev/bncc-dados'],
  moedas: ['Banco Central do Brasil — Segunda Família das Moedas Brasileiras (características técnicas)', 'https://www.bcb.gov.br/dinheirobrasileiro/segunda-familia-moedas.html'],
  cedulas: ['Banco Central do Brasil — Cartilha da Segunda Família do Real (dimensões, cores e temas)', 'https://www.bcb.gov.br/content/cedulasemoedas/cedulas_moedas_docs/material_apoio/cartilha_segunda_familia_real.pdf'],
  c200: ['Banco Central do Brasil — Cartilha da nota de R$ 200', 'https://www.bcb.gov.br/content/cedulasemoedas/cedulas_moedas_docs/material_apoio/cartilha_treinamento_cedula_200_reais.pdf'],
  meta: ['Banco Central do Brasil — Relatório de Política Monetária (meta contínua de 3%, Decreto nº 12.079/2024)', 'https://www.bcb.gov.br/publicacoes/rpm'],
  taxas: ['Banco Central do Brasil — Taxas de juros praticadas pelas instituições financeiras', 'https://www.bcb.gov.br/estatisticas/txjuros'],
  ibge: ['IBGE — IPCA: Índice Nacional de Preços ao Consumidor Amplo', 'https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html'],
  bcpef: ['Banco Central do Brasil — Cidadania Financeira', 'https://www.bcb.gov.br/cidadaniafinanceira'],
};
export const CREDITOS = [['Motor 3D', 'three.js (MIT)', 'https://threejs.org/'], ['Moedas e cédulas', 'modelos didáticos genéricos com medidas e cores oficiais; sem reprodução de estampas', ''], ['Orçamentos e taxas', 'valores fictícios, escolhidos pelo usuário', '']];

export const QUIZ = [
  { n: 1, p: 'Quantos centavos formam 1 real?', o: ['100', '10', '50', '1000'], c: 0, e: 'R$ 1,00 = 100 centavos.' },
  { n: 1, p: 'Duas moedas de 50 centavos valem o mesmo que…', o: ['uma moeda de 1 real', 'uma nota de 2 reais', 'cinco moedas de 10 centavos', 'uma moeda de 25 centavos'], c: 0, e: '50 + 50 = 100 centavos = R$ 1,00.' },
  { n: 1, p: 'Quantas moedas de 25 centavos são necessárias para formar R$ 1,00?', o: ['4', '2', '5', '10'], c: 0, e: '4 × 25 = 100 centavos.' },
  { n: 1, p: 'Comprei algo de R$ 7,00 e paguei com uma nota de R$ 10,00. Qual é o troco?', o: ['R$ 3,00', 'R$ 17,00', 'R$ 2,00', 'R$ 7,00'], c: 0, e: '10 − 7 = 3.' },
  { n: 1, p: 'Qual destes é um exemplo de NECESSIDADE?', o: ['Alimentação', 'Um jogo novo', 'Um segundo tênis da moda', 'Uma viagem de férias'], c: 0, e: 'Alimentação é essencial; os outros são desejos que podem esperar.' },
  { n: 1, p: 'Qual é a nota de maior valor do real hoje?', o: ['R$ 200', 'R$ 100', 'R$ 500', 'R$ 50'], c: 0, e: 'A nota de R$ 200 foi lançada em setembro de 2020.' },
  { n: 2, p: 'Quanto é 25% de R$ 80,00?', o: ['R$ 20,00', 'R$ 25,00', 'R$ 8,00', 'R$ 40,00'], c: 0, e: '25% é a quarta parte: 80 ÷ 4 = 20.' },
  { n: 2, p: 'Um produto de R$ 50,00 está com 10% de desconto. Quanto vou pagar?', o: ['R$ 45,00', 'R$ 40,00', 'R$ 49,00', 'R$ 55,00'], c: 0, e: '10% de 50 = 5; 50 − 5 = 45.' },
  { n: 2, p: 'R$ 1.000,00 a juros SIMPLES de 2% ao mês, por 3 meses, rendem quanto de juros?', o: ['R$ 60,00', 'R$ 61,21', 'R$ 20,00', 'R$ 600,00'], c: 0, e: '2% de 1.000 = 20 por mês; 3 × 20 = 60.' },
  { n: 2, p: 'No orçamento, se as despesas são maiores que a renda, há…', o: ['déficit', 'superávit', 'poupança', 'equilíbrio'], c: 0, e: 'Déficit: falta dinheiro para cobrir os gastos.' },
  { n: 2, p: 'O que a inflação faz com o poder de compra do dinheiro guardado?', o: ['Diminui', 'Aumenta', 'Não muda', 'Dobra a cada ano'], c: 0, e: 'Com preços maiores, a mesma quantia compra menos.' },
  { n: 2, p: 'Qual órgão calcula o IPCA, o índice oficial de inflação no Brasil?', o: ['IBGE', 'Banco Central', 'Receita Federal', 'Casa da Moeda'], c: 0, e: 'O IBGE calcula; o Banco Central persegue a meta definida pelo CMN.' },
  { n: 2, p: 'Para comparar ofertas de empréstimo, o melhor número a olhar é…', o: ['o CET (Custo Efetivo Total)', 'só o valor da parcela', 'só o número de parcelas', 'a cor do cartão'], c: 0, e: 'O CET inclui juros, tarifas, tributos e seguros.' },
  { n: 3, p: 'Um preço sobe 10% e depois cai 10%. Em relação ao preço inicial, ele fica…', o: ['1% menor', 'igual', '1% maior', '20% menor'], c: 0, e: '1,10 × 0,90 = 0,99: queda de 1%.' },
  { n: 3, p: 'R$ 1.000,00 a juros COMPOSTOS de 10% ao mês, por 2 meses, resultam em…', o: ['R$ 1.210,00', 'R$ 1.200,00', 'R$ 1.100,00', 'R$ 1.020,00'], c: 0, e: '1.000 × 1,1 × 1,1 = 1.210 (juros sobre juros).' },
  { n: 3, p: 'O gráfico do montante a juros simples ao longo do tempo é…', o: ['uma reta (crescimento linear)', 'uma curva exponencial', 'uma parábola', 'constante'], c: 0, e: 'M = C(1 + i·n) é uma função afim de n.' },
  { n: 3, p: 'Qual é a meta para a inflação no Brasil desde 2025 (sistema de meta contínua)?', o: ['3%, com tolerância de 1,5 ponto', '4,5%, sem tolerância', '6%, com tolerância de 2 pontos', '0%'], c: 0, e: 'O intervalo vai de 1,5% a 4,5%.' },
  { n: 3, p: 'Com inflação de 1% ao mês, a inflação acumulada em 12 meses é…', o: ['cerca de 12,7%', 'exatamente 12%', '1%', '24%'], c: 0, e: '1,01¹² ≈ 1,1268: os aumentos se acumulam de forma composta.' },
  { n: 3, p: 'Para saber em quantos meses um capital dobra a juros compostos, usamos…', o: ['logaritmo', 'só a soma', 'regra de sinais', 'teorema de Pitágoras'], c: 0, e: '(1 + i)ⁿ = 2 ⇒ n = log 2 / log(1 + i).' },
  { n: 3, p: 'A juros compostos, quanto maior o prazo…', o: ['maior a diferença em relação aos juros simples', 'menor a diferença em relação aos simples', 'os dois regimes se igualam', 'os juros ficam negativos'], c: 0, e: 'O crescimento exponencial se afasta cada vez mais do linear.' },
];
