/* POST /api/checkout  {tipo, alvo, metodo:'cartao'|'avulso', email}  (com sessão e digital confirmada há menos de 10 min)
   cartao → assinatura mensal com cobrança automática no cartão (preapproval)
   avulso → 1 mês pago com Pix, boleto ou cartão (Checkout Pro)
   Responde {url}: a página segura do Mercado Pago onde a pessoa paga. */
const {item, ext, mp, origem, corpo, responde, falha} = require('./_mp');
const {sessao} = require('./_auth');
const {db} = require('./_db');

module.exports = async (req, res) => {
 if (req.method !== 'POST') return responde(res, 405, {erro: 'Use POST.'});
 try {
  const s = await sessao(req), b = await corpo(req);
  if (!s.confirmado_em || Date.now() - new Date(s.confirmado_em) > 3 * 60e3) return responde(res, 428, {erro: 'Confirme com a sua digital para continuar.', confirmar: true});
  const it = item(b.tipo, b.alvo);
  if (!it) return responde(res, 400, {erro: 'Plano inválido.'});
  if (it.tipo === 'prof' && s.perfil !== 'prof') return responde(res, 400, {erro: 'Plano exclusivo para professores.'});
  const email = String(b.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return responde(res, 400, {erro: 'Informe um e-mail válido.'});
  const volta = origem(req) + '/';
  const er = ext(s.pay_ref, it), sql = await db();

  if (b.metodo === 'cartao') {
   const p = await mp('/preapproval', {method: 'POST', idem: er + ':' + Date.now(), body: {
    reason: it.titulo, external_reference: er, payer_email: email,
    auto_recurring: {frequency: 1, frequency_type: 'months', transaction_amount: it.valor, currency_id: 'BRL'},
    back_url: volta + '?pagamento=cartao', status: 'pending'}});
   await sql`insert into compras (ext, usuario_id, pre, modo) values (${er}, ${s.id}, ${p.id}, 'mensal') on conflict do nothing`;
   return responde(res, 200, {url: p.init_point, modo: 'mensal'});
  }
  const pref = await mp('/checkout/preferences', {method: 'POST', body: {
   items: [{id: it.tipo + (it.alvo ? '-' + it.alvo : ''), title: it.titulo + ' · 1 mês', quantity: 1, unit_price: it.valor, currency_id: 'BRL'}],
   payer: {email}, external_reference: er, statement_descriptor: 'IMERSA',
   back_urls: {success: volta + '?pagamento=ok', pending: volta + '?pagamento=pendente', failure: volta + '?pagamento=falhou'}, auto_return: 'approved',
   payment_methods: {installments: 1}, metadata: {tipo: it.tipo, alvo: it.alvo}}});
  await sql`insert into compras (ext, usuario_id, pre, modo) values (${er}, ${s.id}, null, 'avulso') on conflict do nothing`;
  return responde(res, 200, {url: pref.init_point, modo: 'avulso'});
 } catch (e) { falha(res, e); }
};
