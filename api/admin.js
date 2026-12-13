/* GET /api/admin  (conta de administrador com sessão, ou cabeçalho x-admin-key = ADMIN_KEY)
   Lista assinaturas e pagamentos da Aprenviva direto do Mercado Pago, para a área administrativa. */
const {lerExt, mp, responde, falha, NOME, DISC} = require('./_mp');
const crypto = require('crypto');
const {sessao} = require('./_auth');
const {db} = require('./_db');

const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const plano = x => NOME[x.tipo] + (x.tipo === 'disc' ? ' (' + (DISC[x.alvo] || x.alvo) + ')' : x.tipo === 'tema' ? ' (' + x.alvo + ')' : '');

module.exports = async (req, res) => {
 try {
  const chave = process.env.ADMIN_KEY;
  let ok = !!chave && igual(req.headers['x-admin-key'] || '', chave);
  if (!ok) { const s = await sessao(req, {obrigatoria: false}).catch(() => null); ok = !!(s && s.admin); }
  if (!ok) return responde(res, 401, {erro: 'Acesso restrito ao administrador.'});
  const sql = await db();
  const [usuarios, pagantes] = await Promise.all([
   sql`select u.id, u.perfil, u.nome, u.ano, u.admin, u.criado, u.ultimo_acesso, u.consent->>'por' as consentimento, (select count(*) from passkeys k where k.usuario_id = u.id)::int as digitais, (select count(*) from compras c where c.usuario_id = u.id)::int as compras from usuarios u order by u.criado desc limit 500`,
   sql`select u.pay_ref, u.nome, u.perfil from usuarios u where exists (select 1 from compras c where c.usuario_id = u.id)`]);
  const quem = Object.fromEntries(pagantes.map(p => [p.pay_ref, p.nome + ' (' + (p.perfil === 'prof' ? 'professor' : 'estudante') + ')']));
  const [pres, pags] = await Promise.all([
   mp('/preapproval/search?sort=date_created:desc&limit=100').catch(() => ({results: []})),
   mp('/v1/payments/search?sort=date_created&criteria=desc&limit=100').catch(() => ({results: []}))]);
  const assinaturas = (pres.results || []).map(p => ({p, x: lerExt(p.external_reference)})).filter(o => o.x).map(({p, x}) => ({
   id: p.id, plano: plano(x), tipo: x.tipo, alvo: x.alvo, conta: quem[x.ref] || '', email: p.payer_email || '', status: p.status, valor: p.auto_recurring && p.auto_recurring.transaction_amount,
   criada: p.date_created, proxima: p.next_payment_date || null}));
  const pagamentos = (pags.results || []).map(p => ({p, x: lerExt(p.external_reference)})).filter(o => o.x).map(({p, x}) => ({
   id: String(p.id), plano: plano(x), tipo: x.tipo, alvo: x.alvo, conta: quem[x.ref] || '', email: (p.payer && p.payer.email) || '', status: p.status, detalhe: p.status_detail, metodo: p.payment_type_id,
   valor: p.transaction_amount, liquido: p.transaction_details && p.transaction_details.net_received_amount, data: p.date_approved || p.date_created}));
  responde(res, 200, {usuarios, assinaturas, pagamentos, consultado: new Date().toISOString()});
 } catch (e) { falha(res, e); }
};
