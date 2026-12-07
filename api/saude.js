/* GET /api/saude → confere Mercado Pago e banco, e informa a chave pública do Turnstile (sem expor dados) */
const {mp, responde} = require('./_mp');
const {db} = require('./_db');

module.exports = async (req, res) => {
 const r = {turnstile: process.env.TURNSTILE_SITE_KEY || null};
 try { const u = await mp('/users/me'); Object.assign(r, {mercadoPago: 'conectado', pais: u.site_id || null}); }
 catch (e) { Object.assign(r, {mercadoPago: 'erro', motivo: e.status === 503 ? 'chave não configurada' : 'chave recusada ou serviço indisponível'}); }
 try { const sql = await db(); const [x] = await sql`select count(*)::int as n from usuarios`; Object.assign(r, {banco: 'conectado', contas: x.n}); }
 catch (e) { Object.assign(r, {banco: 'erro', motivoBanco: e.causa || e.message}); }
 responde(res, 200, r);
};
