/* POST /api/checkout  {tipo, alvo, metodo:'cartao'|'pix'|'avulso', email}  (com sessão e digital confirmada há pouco)
   cartao → assinatura mensal com cobrança automática no cartão (preapproval) → {url}
   pix    → cobrança Pix criada aqui mesmo → {pix:{qr, copiaecola, expira, id}} (o QR aparece dentro da Aprenviva)
   avulso → 1 mês por boleto ou cartão à vista (Checkout Pro) → {url} */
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
  if (b.metodo === 'pix') {
   const expira = new Date(Date.now() + 30 * 60e3);
   const p = await mp('/v1/payments', {method: 'POST', idem: er + ':pix:' + Math.floor(Date.now() / 60e3), body: {
    transaction_amount: it.valor, description: it.titulo + ' · 1 mês', payment_method_id: 'pix',
    payer: {email}, external_reference: er, date_of_expiration: expira.toISOString().replace('Z', '-00:00'),
    statement_descriptor: 'IMERSA', metadata: {tipo: it.tipo, alvo: it.alvo}}}).catch(e => { throw traduz(e); });
   const t = (p.point_of_interaction || {}).transaction_data || {};
   if (!t.qr_code) { const e = new Error('O Mercado Pago não gerou o código Pix. Confira se a conta que recebe tem uma chave Pix cadastrada.'); e.status = 502; throw e; }
   await sql`insert into compras (ext, usuario_id, pre, modo) values (${er}, ${s.id}, null, 'avulso') on conflict do nothing`;
   return responde(res, 200, {modo: 'pix', pix: {id: String(p.id), qr: t.qr_code_base64, copiaecola: t.qr_code, link: t.ticket_url, expira: expira.toISOString(), valor: it.valor}});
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
/* mensagens do Mercado Pago em português claro */
function traduz(e){
 const m = String(e.message || '') + ' ' + JSON.stringify(e.mp || {});
 if (/key enabled|without key|QR render|pix/i.test(m) && /key|chave/i.test(m)) e.message = 'A conta do Mercado Pago que recebe os pagamentos ainda não tem chave Pix cadastrada. Cadastre uma chave no app do Mercado Pago (Pix → Minhas chaves) e tente de novo.';
 else if (/payer.*(collector|forbidden|same)|invalid users involved|cannot pay yourself|collector.*payer/i.test(m)) e.message = 'Não é possível pagar com o mesmo e-mail da conta que recebe. Use o e-mail de quem vai pagar.';
 else if (/email/i.test(m)) e.message = 'O Mercado Pago recusou este e-mail. Confira o e-mail de quem vai pagar.';
 return e;
}
