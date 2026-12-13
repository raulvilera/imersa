/* Agentes de IA da plataforma. Todos passam pelas mesmas regras de segurança e
   recebem só o necessário: tema, disciplina e segmento. Nunca dados pessoais. */
(function(){
let ns = null, pronto = null;
const conecta = () => pronto || (pronto = (async () => { try { ns = window.claude && claude.use ? await claude.use('sample') : null; } catch (e) { ns = null; } return ns; })());

const publico = ano => ano === 'prof' ? 'um professor ou uma professora; responda com linguagem técnica e pedagógica, citando habilidades da BNCC quando fizer sentido'
 : ano <= 2 ? 'crianças de 6 a 7 anos (1º e 2º ano); use frases muito curtas, palavras simples, nada de termos técnicos sem explicar, tom acolhedor'
 : ano <= 5 ? 'crianças de 8 a 10 anos (3º ao 5º ano); frases curtas, exemplos do dia a dia, termos técnicos sempre explicados'
 : ano <= 9 ? 'adolescentes de 11 a 14 anos (6º ao 9º ano); linguagem clara, termos técnicos com definição, exemplos do cotidiano'
 : ano <= 12 ? 'jovens do Ensino Médio; pode aprofundar conceitos e relacionar com aplicações do mundo real'
 : 'estudantes do Ensino Superior; linguagem técnica';

const REGRAS = `Regras da plataforma (obrigatórias):
- Conteúdo cientificamente correto e alinhado à BNCC. Se não tiver certeza, diga que não tem certeza.
- Nunca peça nome completo, endereço, escola, telefone, foto ou qualquer dado pessoal. Se o estudante compartilhar algum, oriente com gentileza a não compartilhar.
- Recuse com gentileza temas impróprios para a idade e volte ao conteúdo da aula.
- Não faça a tarefa pelo estudante: oriente, faça perguntas e dê pistas.
- Responda em português do Brasil.`;

const persona = (disc, ano, tema) => `Você é o agente especialista de ${disc.nome} da plataforma Aprenviva, de simuladores 3D educacionais alinhados à BNCC. Perfil: ${disc.agente}.
Você está falando com ${publico(ano)}.
Tema em estudo: "${tema}".
${REGRAS}`;

const limpaJSON = s => { const a = s.indexOf('{') >= 0 && (s.indexOf('[') < 0 || s.indexOf('{') < s.indexOf('[')) ? s.indexOf('{') : s.indexOf('['); const b = Math.max(s.lastIndexOf('}'), s.lastIndexOf(']')); return JSON.parse(s.slice(a, b + 1)); };

window.IA = {
 conecta,
 async disponivel(){ return !!(await conecta()); },
 async texto(input, onText, tier){
  const s = await conecta(); if (!s) throw {code:'indisponivel'};
  const r = await s(input, {onText: onText ? (e => onText(e.text)) : undefined, modelTier: tier || 'default', cache:false});
  return r.text;
 },
 async json(prompt, tier){
  const s = await conecta(); if (!s) throw {code:'indisponivel'};
  try { if (s.json) return await s.json(prompt, {modelTier: tier || 'default'}); } catch (e) { if (e && (e.code === 'not_granted' || e.code === 'rate_limited')) throw e; }
  const r = await s(prompt + '\n\nResponda SOMENTE com o JSON, sem texto antes ou depois.', {modelTier: tier || 'default'});
  return limpaJSON(r.text);
 },
 persona,

 tutor(disc, ano, tema, historico, onText){
  const sys = persona(disc, ano, tema) + `\nVocê é o tutor dentro do simulador 3D deste tema. O estudante está manipulando o modelo 3D. Responda em no máximo ${ano <= 5 ? '3 frases curtas' : '1 parágrafo curto'}. Termine com uma pergunta ou um desafio para o estudante testar no simulador.`;
  const msgs = [{role:'user', content: sys + '\n\nPrimeira mensagem do estudante: ' + historico[0].content}].concat(historico.slice(1));
  return this.texto(msgs, onText, 'quick');
 },

 corrigir(disc, ano, tema, pergunta, resposta){
  return this.json(persona(disc, ano, tema) + `
Você é o agente corretor. Avalie a resposta dissertativa abaixo.
Pergunta: ${pergunta}
Resposta do estudante: """${resposta.slice(0, 2000)}"""
Devolva um JSON: {"nota": número de 0 a 10, "pontosFortes": "uma frase", "melhorar": "uma frase", "comentario": "retorno encorajador em até 3 frases, na linguagem da idade"}`);
 },

 conexoes(disc, ano, tema){
  return this.json(persona(disc, ano, tema) + `
Você é o agente conector interdisciplinar. Proponha 4 conexões entre o tema e outras disciplinas da BNCC adequadas a este ano.
Devolva um JSON: [{"disciplina": "nome", "conexao": "como o tema se relaciona, 1 frase", "atividade": "atividade curta para fazer em aula, 1 frase"}]`);
 },

 questoes(disc, ano, tema, nObj, nDis){
  return this.json(persona(disc, 'prof', tema) + `
Você é o agente gerador de atividades. Crie ${nObj} questões objetivas (4 alternativas, uma correta) e ${nDis} dissertativas sobre o tema, para estudantes do ${rotuloAno(ano)}, com enunciados contextualizados e alternativas plausíveis.
Devolva um JSON: [{"tipo":"objetiva","enunciado":"...","alternativas":["...","...","...","..."],"correta": índice de 0 a 3,"habilidade":"código e descrição curta da habilidade BNCC","explicacao":"por que a correta está certa"},{"tipo":"dissertativa","enunciado":"...","habilidade":"...","criterios":["critério 1","critério 2","critério 3"]}]`, 'default');
 },

 roteiro(disc, ano, ideia, onText){
  return this.texto(persona(disc, 'prof', ideia) + `
Você é o curador responsável pelos simuladores 3D de ${disc.nome}. Escreva o roteiro de desenvolvimento de um simulador 3D imersivo sobre "${ideia}" para o ${rotuloAno(ano)}.
Use estes títulos, em texto simples (sem tabelas): Objetivo de aprendizagem; Habilidades da BNCC; O que aparece em 3D; Variáveis que o estudante controla; Missões (3, da mais fácil à mais difícil); Quiz no modelo 3D (3 itens do tipo "toque em..."); Conexões interdisciplinares; Cuidados de precisão científica.
Seja específico e conciso.`, onText, 'default');
 },

 analise(resumo, onText){
  return this.texto(`Você é o agente analista da plataforma Aprenviva. Analise o desempenho da turma abaixo para o professor.
${REGRAS}
Dados (percentual de acerto por habilidade e por estudante; estudantes identificados só por número):
${resumo}
Escreva em até 6 frases: quais habilidades precisam de retomada, quais estudantes precisam de apoio, e duas sugestões práticas usando simuladores 3D. Sem tabelas.`, onText, 'default');
 },

 cena(){ return Promise.reject({code:'indisponivel'}); }
};

window.rotuloAno = a => a <= 9 ? a + 'º ano do Ensino Fundamental' : a <= 12 ? (a - 9) + 'ª série do Ensino Médio' : 'Ensino Superior';
})();
