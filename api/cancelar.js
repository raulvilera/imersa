/* POST /api/cancelar  {id} (com sessão)  → cancela a assinatura mensal (só a do próprio usuário) */
const {mp, corpo, responde, falha} = require('./_mp');
const {sessao} = require('./_auth');
const {db} = require('./_db');

module.exports = async (req, res) => {
 if (req.method !== 'POST') return responde(res, 405, {erro: 'Use POST.'});
 try {
  const u = await sessao(req), b = await corpo(req), sql = await db();
  if (typeof b.id !== 'string' || !/^[A-Za-z0-9-]{6,64}$/.test(b.id)) return responde(res, 400, {erro: 'Dados inválidos.'});
  const [c] = await sql`select 1 from compras where usuario_id = ${u.id} and pre = ${b.id}`;
  if (!c) return responde(res, 403, {erro: 'Esta assinatura não pertence a esta conta.'});
  const p = await mp('/preapproval/' + encodeURIComponent(b.id));
  if (!String(p.external_reference || '').startsWith('imersa:' + u.pay_ref + ':')) return responde(res, 403, {erro: 'Esta assinatura não pertence a este acesso.'});
  if (p.status === 'cancelled') return responde(res, 200, {status: 'cancelled'});
  const r = await mp('/preapproval/' + encodeURIComponent(b.id), {method: 'PUT', body: {status: 'cancelled'}});
  responde(res, 200, {status: r.status});
 } catch (e) { falha(res, e); }
};
