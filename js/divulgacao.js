/* Divulgação: agente orquestrador + agente de conteúdo + subagentes por rede.
   Roda no navegador do administrador. Nada é publicado sozinho: os textos ficam
   como rascunho, o administrador revisa, aprova e copia para cada rede. */

const KD = 'imersa.divulgacao';
const REDES = [
 {id: 'instagram', nome: 'Instagram', max: 2200, formato: 'Legenda curta com quebras de linha e hashtags no fim.'},
 {id: 'linkedin', nome: 'LinkedIn', max: 3000, formato: 'Texto profissional, com foco em professores e escolas.'},
 {id: 'facebook', nome: 'Facebook', max: 2000, formato: 'Post direto, com chamada para o teste gratuito.'},
 {id: 'tiktok', nome: 'TikTok', max: 2200, formato: 'Roteiro curto de vídeo: gancho, demonstração e chamada.'}
];
const METAS = [
 {id: 'testes', nome: 'Gerar testes gratuitos', tom: 'convite direto, curiosidade'},
 {id: 'professores', nome: 'Alcançar professores', tom: 'prático, mostrando como usar em aula'},
 {id: 'assinaturas', nome: 'Aumentar assinaturas', tom: 'benefício claro e preço transparente'}
];

const dvLer = () => { try { return JSON.parse(localStorage.getItem(KD)) || {rascunhos: [], metricas: {}, meta: METAS[0].id}; } catch (e) { return {rascunhos: [], metricas: {}, meta: METAS[0].id}; } };
const dvGravar = d => { try { localStorage.setItem(KD, JSON.stringify(d)); } catch (e) {} };

/* Agente de conteúdo: monta as mensagens-base a partir do catálogo real. */
function agenteConteudo(meta){
 const pub = SIMS.filter(visivel);
 const destaque = pub.slice(0, 3).map(m => m.nome);
 const lista = destaque.length ? destaque.join(', ') : 'simuladores 3D';
 const preco = reais(CFG.precos.completo);
 const base = {
  testes: 'Quer ver a ciência acontecer na sua frente? A Imersa tem simuladores 3D alinhados à BNCC: ' + lista + '. Teste gratuitamente em ' + SITE + '.',
  professores: 'Professor, imagine explicar Pitágoras com blocos em 3D que se encaixam na frente da turma. Os simuladores da Imersa levam isso para a sala de aula. Conheça em ' + SITE + '.',
  assinaturas: 'Simuladores 3D alinhados à BNCC por ' + preco + ' ao mês no plano completo. Experimente antes em ' + SITE + '.'
 };
 const tema = METAS.find(m => m.id === meta) || METAS[0];
 return {tema, texto: base[tema.id] || base.testes};
}

/* Agente orquestrador: decide tom e redes e pede o trabalho aos subagentes. */
function agenteOrquestrador(meta){
 const conteudo = agenteConteudo(meta);
 const tema = conteudo.tema;
 return REDES.map(rede => ({
  id: 'r' + Date.now().toString(36) + rede.id,
  rede: rede.id,
  texto: subagente(rede, conteudo.texto, tema),
  estado: 'rascunho',
  criado: new Date().toISOString()
 }));
}

/* Subagente de rede: adapta o texto ao formato e ao limite da rede. */
function subagente(rede, base, tema){
 let t = base;
 if (rede.id === 'instagram') t = base + '\n\n#imersa #simuladores3d #bncc #educacao';
 if (rede.id === 'linkedin') t = 'Para professores que querem aulas mais visuais:\n\n' + base + '\n\n#educação #tecnologiaeducacional';
 if (rede.id === 'facebook') t = base + '\n\nTeste grátis: ' + SITE;
 if (rede.id === 'tiktok') t = '[Gancho, 3 s] Você já viu os quadrados dos catetos encherem o quadrado da hipotenusa, em 3D?\n[Demonstração, 15 s] Mostre o simulador de Pitágoras girando.\n[Chamada, 5 s] ' + base;
 return t.slice(0, rede.max);
}

function admDivulg(el){
 const d = dvLer();
 const meta = METAS.find(m => m.id === d.meta) || METAS[0];
 const porRede = id => d.rascunhos.filter(r => r.rede === id);
 el.innerHTML = '<div class="card"><h3>Divulgação</h3>' +
  '<p class="muted small">O agente orquestrador escolhe o tema e pede ao agente de conteúdo os textos base. Cada subagente adapta o texto à sua rede. Nada é publicado sozinho: revise, aprove e copie para a rede.</p>' +
  '<div class="row" style="margin-top:12px"><select id="dvm" aria-label="Meta da campanha" style="min-height:44px;border:1px solid var(--ln);background:var(--sf);border-radius:12px;padding:8px 12px;font-size:15px">' + METAS.map(m => '<option value="' + m.id + '"' + (m.id === meta.id ? ' selected' : '') + '>' + esc(m.nome) + '</option>').join('') + '</select>' +
  '<button class="btn pri" id="dvg">Gerar rascunhos</button><button class="btn" id="dvl">Limpar rascunhos</button></div><p class="note" id="dvn"></p></div>' +
  '<div style="margin-top:16px;display:grid;gap:14px">' + REDES.map(rede => {
   const itens = porRede(rede.id);
   return '<div class="card"><h3>' + esc(rede.nome) + '</h3><p class="small muted">' + esc(rede.formato) + ' Limite: ' + rede.max + ' caracteres.</p>' +
    (itens.length ? itens.map(r => '<div style="margin-top:10px"><textarea data-t="' + r.id + '" rows="6" aria-label="Rascunho para ' + esc(rede.nome) + '" style="width:100%;border:1px solid var(--ln);background:var(--sf);border-radius:12px;padding:10px;font-size:15px;font-family:inherit">' + esc(r.texto) + '</textarea>' +
      '<div class="row" style="margin-top:8px"><span class="tag">' + (r.estado === 'aprovado' ? 'Aprovado' : 'Rascunho') + '</span><button class="btn" data-cp="' + r.id + '">Copiar</button><button class="btn" data-ap="' + r.id + '">' + (r.estado === 'aprovado' ? 'Desaprovar' : 'Aprovar') + '</button></div></div>').join('')
     : '<p class="muted small" style="margin-top:8px">Nenhum rascunho ainda. Gere os rascunhos acima.</p>') +
    '</div>';
  }).join('') + '</div>' +
  '<div class="card" style="margin-top:16px"><h3>Resultados</h3><p class="muted small">Quando você ver os números em cada rede, anote aqui para o agente de métricas acompanhar.</p><div class="scroll"><table><thead><tr><th>Rede</th><th>Alcance</th><th>Cliques</th><th>Conversões</th></tr></thead><tbody>' +
  REDES.map(rede => { const m = d.metricas[rede.id] || {}; return '<tr><td><b>' + esc(rede.nome) + '</b></td>' + ['alcance', 'cliques', 'conversoes'].map(k => '<td><input type="number" min="0" inputmode="numeric" data-m="' + rede.id + '" data-k="' + k + '" value="' + (m[k] || '') + '" aria-label="' + k + ' ' + esc(rede.nome) + '" style="width:100px;min-height:40px;border:1px solid var(--ln);background:var(--sf);border-radius:10px;padding:6px 8px"></td>').join('') + '</tr>'; }).join('') +
  '</tbody></table></div></div>';

 $('#dvm').onchange = e => { d.meta = e.target.value; dvGravar(d); };
 $('#dvg').onclick = () => {
  d.meta = $('#dvm').value;
  d.rascunhos = agenteOrquestrador(d.meta).concat(d.rascunhos.filter(r => r.estado === 'aprovado'));
  dvGravar(d); $('#dvn').textContent = 'Rascunhos gerados. Revise antes de copiar.'; admDivulg(el);
 };
 $('#dvl').onclick = () => { if (!confirm('Apagar os rascunhos não aprovados?')) return; d.rascunhos = d.rascunhos.filter(r => r.estado === 'aprovado'); dvGravar(d); admDivulg(el); };
 $$('[data-t]', el).forEach(t => t.oninput = () => { const r = d.rascunhos.find(x => x.id === t.dataset.t); if (r) { r.texto = t.value; dvGravar(d); } });
 $$('[data-cp]', el).forEach(b => b.onclick = async () => { const r = d.rascunhos.find(x => x.id === b.dataset.cp); try { await navigator.clipboard.writeText(r.texto); $('#dvn').textContent = 'Texto copiado. Cole na rede.'; } catch (e) { $('#dvn').textContent = 'Não foi possível copiar neste navegador. Selecione o texto e copie.'; } });
 $$('[data-ap]', el).forEach(b => b.onclick = () => { const r = d.rascunhos.find(x => x.id === b.dataset.ap); r.estado = r.estado === 'aprovado' ? 'rascunho' : 'aprovado'; dvGravar(d); admDivulg(el); });
 $$('[data-m]', el).forEach(i => i.onchange = () => { const m = d.metricas[i.dataset.m] || (d.metricas[i.dataset.m] = {}); m[i.dataset.k] = i.value === '' ? '' : Math.max(0, +i.value); dvGravar(d); });
}
