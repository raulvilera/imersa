/* Conexão com o banco (Supabase, São Paulo) pelo papel restrito imersa_api.
   Credenciais só nas variáveis de ambiente: DB_USER, DB_PASS, DB_HOSTS (ou DATABASE_URL). */
const postgres = require('postgres');
let sql = null, tentativa = null;

async function conecta(){
 if (process.env.DATABASE_URL) return postgres(process.env.DATABASE_URL, {prepare: false, max: 3, idle_timeout: 20, connect_timeout: 8});
 const hosts = String(process.env.DB_HOSTS || '').split(',').map(s => s.trim()).filter(Boolean);
 if (!hosts.length || !process.env.DB_USER || !process.env.DB_PASS) { const e = new Error('Banco de dados não configurado.'); e.status = 503; throw e; }
 let ultimo;
 for (const host of hosts) {
  const s = postgres({host, port: 6543, database: 'postgres', username: process.env.DB_USER, password: process.env.DB_PASS, ssl: 'require', prepare: false, max: 3, idle_timeout: 20, connect_timeout: 8});
  try { await s`select 1`; return s; } catch (e) { ultimo = e; try { await s.end({timeout: 1}); } catch (x) {} }
 }
 const e = new Error('Não foi possível conectar ao banco de dados.'); e.status = 503; e.causa = ultimo && ultimo.message; throw e;
}
async function db(){
 if (sql) return sql;
 if (!tentativa) tentativa = conecta().then(s => (sql = s)).finally(() => { tentativa = null; });
 return tentativa;
}
module.exports = {db};
