/* Divulgação: fluxo em 4 etapas, como no fluxograma.
   1. Agente orquestrador: escolhe a meta, o público e as redes do dia.
   2. Agente de conteúdo: monta a mensagem e o gancho a partir das tendências.
   3. Subagentes por rede: adaptam o formato, o link de rastreamento e o texto.
   4. Métricas e feedback: o resultado ajusta a próxima rodada.
   Nada é publicado sozinho: o administrador aprova e copia. */

const KD = 'imersa.divulgacao';
/* Dependências do app (o app.js as guarda no seu escopo): recebidas em admDivulg(el, ctx). */
let DV = {};
const REDES = [
 {id: 'instagram', nome: 'Instagram', max: 2200, formato: 'Reels vertical de 30 a 90 s, com legenda; carrossel de 5 a 7 slides para salvar.', tendencia: 'Reels de 90 s tiveram 23% mais alcance que os de 15 a 30 s, segundo o Hootsuite (2026).'},
 {id: 'tiktok', nome: 'TikTok', max: 2200, formato: 'Vídeo vertical de 30 a 60 s, tom direto, cortes rápidos.', tendencia: 'A duração média dos vídeos subiu de 34 s em 2024 para 52 s no 1º trimestre de 2026.'},
 {id: 'linkedin', nome: 'LinkedIn', max: 3000, formato: 'Post de texto com palavras-chave que os professores buscam; carrossel em PDF.', tendencia: 'O algoritmo do LinkedIn favorece posts com palavras-chave buscáveis.'},
 {id: 'facebook', nome: 'Facebook', max: 2000, formato: 'Post com vídeo curto e link, para grupos de professores e responsáveis.', tendencia: 'Grupos são uma forma de alcançar públicos menores e mais engajados.'}
];
const METAS = [
 {id: 'testes', nome: 'Gerar testes gratuitos', tom: 'convite direto e curiosidade', publico: 'professores que ainda não conhecem a Aprenviva'},
 {id: 'professores', nome: 'Alcançar professores', tom: 'prático, mostrando como usar em aula', publico: 'professores de ciências, matemática e educação física'},
 {id: 'assinaturas', nome: 'Aumentar assinaturas', tom: 'benefício claro e preço transparente', publico: 'professores e estudantes que já testaram'}
];
const GANCHOS = {
 testes: ['Você já viu os quadrados dos catetos encherem o quadrado da hipotenusa, em 3D?', 'Uma aula de corpo humano que o aluno pode girar na mão.', 'Teste um simulador 3D grátis antes da próxima aula.'],
 professores: ['Como explicar Pitágoras sem quadro: mostre em 3D.', 'Seu aluno entende melhor quando pode mexer no modelo.', 'Três simuladores para usar na aula desta semana.'],
 assinaturas: ['Simuladores 3D alinhados à BNCC por um preço que cabe no seu orçamento.', 'Quanto custa uma aula sem recursos visuais? Veja o plano.', 'Comece pelo tema que você ensina agora.']
};
const TENDENCIAS0 = 'Vídeo curto com roteiro continua sendo o formato mais forte nas redes em 2026.\nCarrosséis têm mais salvamentos no Instagram e no LinkedIn.\nConteúdo educativo rápido (ensinar algo em 30 s) engaja bem.';
const FONTES = [['Hootsuite, Social Trends 2026', 'citado por braverytechnology.com'], ['Sprout Social, 7 tendências 2026', 'sproutsocial.com'], ['Krumzi, 12 tendências 2026', 'krumzi.com']];

const dvPadrao = () => ({meta: METAS[0].id, rascunhos: [], metricas: {}, tendencias: TENDENCIAS0, ciclo: 0});
const dvLer = () => { try { return Object.assign(dvPadrao(), JSON.parse(localStorage.getItem(KD)) || {}); } catch (e) { return dvPadrao(); } };
const dvGravar = d => { try { localStorage.setItem(KD, JSON.stringify(d)); } catch (e) {} };
const linkRastreado = (rede, meta) => DV.SITE + '/?utm_source=' + rede + '&utm_medium=social&utm_campaign=' + meta;

/* Agente de conteúdo: escolhe o gancho do ciclo e monta a mensagem-base. */
function agenteConteudo(d, meta){
 const pub = DV.SIMS.filter(DV.visivel).map(m => m.nome);
 const lista = pub.length ? pub.slice(0, 3).join(', ') : 'simuladores 3D';
 const gancho = GANCHOS[meta.id][d.ciclo % GANCHOS[meta.id].length];
 const base = {
  testes: 'Teste gratuitamente simuladores 3D alinhados à BNCC: ' + lista + '.',
  professores: 'Os simuladores da Aprenviva levam o 3D para a sala de aula: ' + lista + '.',
  assinaturas: 'Plano completo por ' + DV.reais(DV.CFG.precos.completo) + ' ao mês, com simuladores 3D alinhados à BNCC.'
 };
 return {gancho, texto: gancho + '\n\n' + base[meta.id]};
}

/* Agente orquestrador: escolhe as redes e pede o texto aos subagentes. */
function agenteOrquestrador(d, meta){
 const conteudo = agenteConteudo(d, meta);
 return REDES.map(rede => ({
  id: 'r' + Date.now().toString(36) + rede.id,
  rede: rede.id,
  meta: meta.id,
  texto: subagente(rede, conteudo.texto, meta),
  estado: 'rascunho',
  criado: new Date().toISOString()
 }));
}

/* Subagente de rede: adapta o texto ao formato, ao limite e ao link rastreado. */
function subagente(rede, base, meta){
 const link = linkRastreado(rede.id, meta.id);
 let t = base;
 if (rede.id === 'instagram') t = base + '\n\n' + link + '\n#aprenviva #simuladores3d #bncc #educacao';
 if (rede.id === 'tiktok') t = '[Gancho, 3 s] ' + base.split('\n')[0] + '\n[Demonstração, 20 s] Mostre o simulador em movimento.\n[Chamada, 5 s] ' + link;
 if (rede.id === 'linkedin') t = 'Para professores que querem aulas mais visuais:\n\n' + base + '\n\n' + link + '\n#educação #tecnologiaeducacional #BNCC';
 if (rede.id === 'facebook') t = base + '\n\nTeste grátis, sem cadastro: ' + link;
 return t.slice(0, rede.max);
}

/* Feedback: o resultado de cada rede ajusta a sugestão da próxima rodada. */
function feedback(d){
 const linhas = REDES.map(r => { const m = d.metricas[r.id] || {}; const c = +m.cliques || 0, v = +m.conversoes || 0; return {r, c, v, taxa: c ? v / c : -1}; });
 const com = linhas.filter(x => x.taxa >= 0);
 if (!com.length) return 'Ainda sem dados. Anote alcance, cliques e conversões por 2 semanas para ver qual rede traz assinantes.';
 const melhor = com.reduce((a, b) => (b.taxa > a.taxa ? b : a));
 const pior = com.reduce((a, b) => (b.taxa < a.taxa ? b : a));
 return 'Priorize ' + melhor.r.nome + ' (' + Math.round(melhor.taxa * 100) + '% dos cliques viram conversão). Revise o formato de ' + pior.r.nome + ' (' + Math.round(pior.taxa * 100) + '%).';
}

function admDivulg(el, ctx){
 DV = ctx || DV;
 const d = dvLer();
 const meta = METAS.find(m => m.id === d.meta) || METAS[0];
 const porRede = id => d.rascunhos.filter(r => r.rede === id && r.meta === meta.id);
 const etapa = (n, nome, corpo) => '<div class="card" style="position:relative"><span class="tag ia">Etapa ' + n + '</span><h3 style="margin-top:8px">' + nome + '</h3>' + corpo + '</div>';
 el.innerHTML = '<div style="display:grid;gap:14px">' +
  etapa(1, 'Agente orquestrador',
   '<p class="muted small">Escolhe a meta, o público e as redes. Cada plano gera um rascunho por rede.</p>' +
   '<div class="row" style="margin-top:10px"><select id="dvm" aria-label="Meta da campanha" style="min-height:44px;border:1px solid var(--ln);background:var(--sf);border-radius:12px;padding:8px 12px;font-size:15px">' + METAS.map(m => '<option value="' + m.id + '"' + (m.id === meta.id ? ' selected' : '') + '>' + DV.esc(m.nome) + '</option>').join('') + '</select>' +
   '<button class="btn pri" id="dvg">Gerar plano de hoje</button></div>' +
   '<p class="small" style="margin-top:8px"><b>Público:</b> ' + DV.esc(meta.publico) + '. <b>Tom:</b> ' + DV.esc(meta.tom) + '.</p><p class="note" id="dvn"></p>') +
  etapa(2, 'Agente de conteúdo',
   '<p class="muted small">Gancho deste ciclo, escolhido entre as opções da meta. Troque o ciclo para ver outro gancho.</p>' +
   '<p style="margin-top:8px">' + DV.esc(GANCHOS[meta.id][d.ciclo % GANCHOS[meta.id].length]) + '</p>' +
   '<div class="row" style="margin-top:8px"><button class="btn" id="dvc">Próximo gancho</button></div>') +
  etapa(3, 'Subagentes por rede',
   '<p class="muted small">Cada rede recebe o formato indicado pelas tendências e um link rastreado (utm_source), para medir de onde vêm os cadastros.</p>' +
   '<div style="display:grid;gap:12px;margin-top:10px">' + REDES.map(rede => {
    const itens = porRede(rede.id);
    return '<div class="card" style="background:var(--sf2)"><h3>' + DV.esc(rede.nome) + '</h3><p class="small"><b>Formato:</b> ' + DV.esc(rede.formato) + '</p><p class="small muted"><b>Tendência:</b> ' + DV.esc(rede.tendencia) + '</p>' +
     (itens.length ? itens.map(r => '<div style="margin-top:10px"><textarea data-t="' + r.id + '" rows="6" aria-label="Rascunho para ' + DV.esc(rede.nome) + '" style="width:100%;border:1px solid var(--ln);background:var(--sf);border-radius:12px;padding:10px;font-size:15px;font-family:inherit">' + DV.esc(r.texto) + '</textarea>' +
       '<div class="row" style="margin-top:8px"><span class="tag">' + (r.estado === 'aprovado' ? 'Aprovado' : 'Rascunho') + '</span><button class="btn" data-cp="' + r.id + '">Copiar</button><button class="btn" data-ap="' + r.id + '">' + (r.estado === 'aprovado' ? 'Desaprovar' : 'Aprovar') + '</button></div></div>').join('')
      : '<p class="muted small" style="margin-top:8px">Sem rascunho para esta meta. Gere o plano de hoje.</p>') + '</div>';
   }).join('') + '</div>') +
  etapa(4, 'Métricas e feedback',
   '<p class="muted small">Anote os números de cada rede. O feedback indica onde concentrar o esforço.</p>' +
   '<div class="scroll" style="margin-top:10px"><table><thead><tr><th>Rede</th><th>Alcance</th><th>Cliques</th><th>Conversões</th></tr></thead><tbody>' +
   REDES.map(rede => { const m = d.metricas[rede.id] || {}; return '<tr><td><b>' + DV.esc(rede.nome) + '</b></td>' + ['alcance', 'cliques', 'conversoes'].map(k => '<td><input type="number" min="0" inputmode="numeric" data-m="' + rede.id + '" data-k="' + k + '" value="' + DV.esc(m[k] || '') + '" aria-label="' + k + ' ' + DV.esc(rede.nome) + '" style="width:100px;min-height:40px;border:1px solid var(--ln);background:var(--sf);border-radius:10px;padding:6px 8px"></td>').join('') + '</tr>'; }).join('') +
   '</tbody></table></div><p class="small" id="dvf" style="margin-top:10px"><b>Feedback:</b> ' + DV.esc(feedback(d)) + '</p>') +
  '<div class="card"><h3>Tendências em uso</h3><p class="muted small">Os agentes usam esta lista ao escolher formato e gancho. Atualize quando observar algo novo nas suas redes.</p>' +
   '<textarea id="dvt" rows="5" aria-label="Tendências" style="width:100%;border:1px solid var(--ln);background:var(--sf);border-radius:12px;padding:10px;font-size:15px;font-family:inherit">' + DV.esc(d.tendencias) + '</textarea>' +
   '<p class="small muted" style="margin-top:8px">Fontes: ' + FONTES.map(f => DV.esc(f[0]) + ' (' + DV.esc(f[1]) + ')').join('; ') + '.</p></div>' +
  '<div class="row"><button class="btn" id="dvl">Limpar rascunhos não aprovados</button></div>' +
  '</div>';

 DV.$('#dvm').onchange = e => { d.meta = e.target.value; dvGravar(d); admDivulg(el); };
 DV.$('#dvg').onclick = () => {
  d.meta = DV.$('#dvm').value;
  const novos = agenteOrquestrador(d, METAS.find(m => m.id === d.meta) || METAS[0]);
  d.rascunhos = d.rascunhos.filter(r => r.estado === 'aprovado' || r.meta !== d.meta).concat(novos);
  dvGravar(d); admDivulg(el);
  DV.$('#dvn').textContent = 'Plano gerado. Revise cada rascunho antes de copiar.';
 };
 DV.$('#dvc').onclick = () => { d.ciclo = (d.ciclo || 0) + 1; dvGravar(d); admDivulg(el); };
 DV.$('#dvt').oninput = e => { d.tendencias = e.target.value; dvGravar(d); };
 DV.$('#dvl').onclick = () => { if (!confirm('Apagar os rascunhos não aprovados?')) return; d.rascunhos = d.rascunhos.filter(r => r.estado === 'aprovado'); dvGravar(d); admDivulg(el); };
 DV.$$('[data-t]', el).forEach(t => t.oninput = () => { const r = d.rascunhos.find(x => x.id === t.dataset.t); if (r) { r.texto = t.value; dvGravar(d); } });
 DV.$$('[data-cp]', el).forEach(b => b.onclick = async () => { const r = d.rascunhos.find(x => x.id === b.dataset.cp); try { await navigator.clipboard.writeText(r.texto); DV.$('#dvn').textContent = 'Texto copiado. Cole na rede.'; } catch (e) { DV.$('#dvn').textContent = 'Não foi possível copiar neste navegador. Selecione o texto e copie.'; } });
 DV.$$('[data-ap]', el).forEach(b => b.onclick = () => { const r = d.rascunhos.find(x => x.id === b.dataset.ap); r.estado = r.estado === 'aprovado' ? 'rascunho' : 'aprovado'; dvGravar(d); admDivulg(el); });
 DV.$$('[data-m]', el).forEach(i => i.onchange = () => { const m = d.metricas[i.dataset.m] || (d.metricas[i.dataset.m] = {}); m[i.dataset.k] = i.value === '' ? '' : Math.max(0, +i.value); dvGravar(d); admDivulg(el); });
}
