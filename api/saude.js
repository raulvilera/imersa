/* GET /api/saude → confere se a conexão com o Mercado Pago está configurada (sem expor dados da conta) */
const {mp, responde} = require('./_mp');

module.exports = async (req, res) => {
 try { const u = await mp('/users/me'); responde(res, 200, {mercadoPago: 'conectado', pais: u.site_id || null, producao: !String(process.env.MP_ACCESS_TOKEN || '').startsWith('TEST-')}); }
 catch (e) { responde(res, 200, {mercadoPago: 'erro', motivo: e.status === 503 ? 'chave não configurada' : 'chave recusada ou serviço indisponível'}); }
};
