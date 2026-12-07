/* GET /api/admin  (cabeçalho x-admin-key = ADMIN_KEY do Vercel)
   Lista assinaturas e pagamentos da Imersa direto do Mercado Pago, para a área administrativa. */
const {lerExt, mp, responde, falha, NOME, DISC} = require('./_mp');
const crypto = require('crypto');

const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const plano = x => NOME[x.tipo] + (x.tipo === 'disc' ? ' (' + (DISC[x.alvo] || x.alvo) + ')' : x.tipo === 'tema' ? ' (' + x.alvo + ')' : '');

module.exports = async (req, res) => {
 try {
  const chave = process.env.ADMIN_KEY;
  if (!chave || !igual(req.headers['x-admin-key'] || '', chave)) return responde(res, 401, {erro: 'Chave de administrador inválida.'});
  const [pres, pags] = await Promise.all([
   mp('/preapproval/search?sort=date_created:desc&limit=100').catch(() => ({results: []})),
   mp('/v1/payments/search?sort=date_created&criteria=desc&limit=100').catch(() => ({results: []}))]);
  const assinaturas = (pres.results || []).map(p => ({p, x: lerExt(p.external_reference)})).filter(o => o.x).map(({p, x}) => ({
   id: p.id, plano: plano(x), tipo: x.tipo, alvo: x.alvo, email: p.payer_email || '', status: p.status, valor: p.auto_recurring && p.auto_recurring.transaction_amount,
   criada: p.date_created, proxima: p.next_payment_date || null}));
  const pagamentos = (pags.results || []).map(p => ({p, x: lerExt(p.external_reference)})).filter(o => o.x).map(({p, x}) => ({
   id: String(p.id), plano: plano(x), tipo: x.tipo, alvo: x.alvo, email: (p.payer && p.payer.email) || '', status: p.status, detalhe: p.status_detail, metodo: p.payment_type_id,
   valor: p.transaction_amount, liquido: p.transaction_details && p.transaction_details.net_received_amount, data: p.date_approved || p.date_created}));
  responde(res, 200, {assinaturas, pagamentos, consultado: new Date().toISOString()});
 } catch (e) { falha(res, e); }
};
