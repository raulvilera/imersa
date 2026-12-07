/* POST /api/status  (com sessão): situação das compras da conta
   Lê as compras da conta no banco e confere cada uma no Mercado Pago (a fonte da verdade). */
const {lerExt, mp, responde, falha} = require('./_mp');
const {sessao} = require('./_auth');
const {db} = require('./_db');
const DIA = 864e5;

module.exports = async (req, res) => {
 if (req.method !== 'POST') return responde(res, 405, {erro: 'Use POST.'});
 try {
  const u = await sessao(req), ref = u.pay_ref, sql = await db();
  const pre = 'imersa:' + ref + ':', itens = {};
  const meu = s => typeof s === 'string' && s.startsWith(pre) && lerExt(s);
  const poe = (e, dados) => { const x = lerExt(e); const atual = itens[e];
   if (!atual || (dados.ativo && !atual.ativo) || (dados.ativo === atual.ativo && (dados.ate || '') > (atual.ate || ''))) itens[e] = Object.assign({ext: e, tipo: x.tipo, alvo: x.alvo}, dados); };
  const linhas = await sql`select ext, pre from compras where usuario_id = ${u.id} order by criado desc limit 60`;
  const compras = [...new Set(linhas.map(l => l.ext))].filter(meu).map(ext => ({ext}));
  const pres = new Set(linhas.map(l => l.pre).filter(Boolean));
  for (const id of [...pres].slice(0, 30)) {
   try { const p = await mp('/preapproval/' + encodeURIComponent(id));
    if (!meu(p.external_reference)) continue;
    const prox = p.next_payment_date ? new Date(p.next_payment_date) : null;
    const ativo = p.status === 'authorized';
    poe(p.external_reference, {modo: 'mensal', id: p.id, status: p.status, ativo, ate: prox ? new Date(+prox + 3 * DIA).toISOString() : null, valor: p.auto_recurring && p.auto_recurring.transaction_amount});
   } catch (e) {}
  }
  /* pagamentos avulsos (Pix, boleto, cartão à vista): valem 31 dias a partir da aprovação */
  for (const c of compras) {
   try { const r = await mp('/v1/payments/search?sort=date_created&criteria=desc&limit=20&external_reference=' + encodeURIComponent(c.ext));
    for (const p of (r.results || [])) {
     if (p.external_reference !== c.ext) continue;
     if (p.status === 'approved' && p.date_approved) {
      const ate = new Date(+new Date(p.date_approved) + 31 * DIA);
      if (!itens[c.ext] || itens[c.ext].modo !== 'mensal') poe(c.ext, {modo: 'avulso', id: String(p.id), status: 'approved', ativo: ate > new Date(), ate: ate.toISOString(), valor: p.transaction_amount});
     } else if (!itens[c.ext]) poe(c.ext, {modo: 'avulso', id: String(p.id), status: p.status, ativo: false, ate: null, valor: p.transaction_amount});
    }
   } catch (e) {}
  }
  responde(res, 200, {itens: Object.values(itens), consultado: new Date().toISOString()});
 } catch (e) { falha(res, e); }
};
