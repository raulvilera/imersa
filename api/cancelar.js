/* POST /api/cancelar  {ref, id}  → cancela a assinatura mensal (só a do próprio usuário) */
const {refOk, mp, corpo, responde, falha} = require('./_mp');

module.exports = async (req, res) => {
 if (req.method !== 'POST') return responde(res, 405, {erro: 'Use POST.'});
 try {
  const b = await corpo(req);
  if (!refOk(b.ref) || typeof b.id !== 'string' || !/^[A-Za-z0-9-]{6,64}$/.test(b.id)) return responde(res, 400, {erro: 'Dados inválidos.'});
  const p = await mp('/preapproval/' + encodeURIComponent(b.id));
  if (!String(p.external_reference || '').startsWith('imersa:' + b.ref + ':')) return responde(res, 403, {erro: 'Esta assinatura não pertence a este acesso.'});
  if (p.status === 'cancelled') return responde(res, 200, {status: 'cancelled'});
  const r = await mp('/preapproval/' + encodeURIComponent(b.id), {method: 'PUT', body: {status: 'cancelled'}});
  responde(res, 200, {status: r.status});
 } catch (e) { falha(res, e); }
};
