/* Sessões, origem permitida (para a digital/passkey) e Cloudflare Turnstile */
const crypto = require('crypto');
const {db} = require('./_db');

const hash = t => crypto.createHash('sha256').update(String(t)).digest('hex');
const novoToken = () => crypto.randomBytes(32).toString('base64url');

/* A digital (WebAuthn) fica presa ao domínio. Só aceitamos os domínios do próprio site. */
function origemRP(req){
 const o = String(req.headers.origin || '');
 const extra = String(process.env.ORIGENS_EXTRAS || '').split(',').map(s => s.trim()).filter(Boolean);
 let m;
 if ((m = o.match(/^https:\/\/(imersa[a-z0-9-]*\.vercel\.app)$/)) || extra.includes(o)) return {origem: o, rpID: m ? m[1] : new URL(o).hostname};
 if (process.env.VERCEL_ENV !== 'production' && (m = o.match(/^http:\/\/(localhost)(:\d+)?$/))) return {origem: o, rpID: 'localhost'};
 const e = new Error('Origem não permitida.'); e.status = 403; throw e;
}

async function sessao(req, {obrigatoria = true} = {}){
 const a = String(req.headers.authorization || ''), t = a.startsWith('Bearer ') ? a.slice(7) : '';
 if (!t || t.length > 100) { if (obrigatoria) { const e = new Error('Entre na sua conta.'); e.status = 401; throw e; } return null; }
 const sql = await db();
 const [s] = await sql`select s.token_hash, s.confirmado_em, u.* from sessoes s join usuarios u on u.id = s.usuario_id where s.token_hash = ${hash(t)} and s.expira > now()`;
 if (!s) { if (obrigatoria) { const e = new Error('Sua sessão expirou. Entre de novo.'); e.status = 401; throw e; } return null; }
 return s;
}
async function criaSessao(usuarioId, aparelho, confirmado){
 const t = novoToken(), sql = await db();
 await sql`insert into sessoes (token_hash, usuario_id, aparelho, confirmado_em) values (${hash(t)}, ${usuarioId}, ${String(aparelho || '').slice(0, 120)}, ${confirmado ? sql`now()` : null})`;
 await sql`update usuarios set ultimo_acesso = now() where id = ${usuarioId}`;
 await sql`delete from sessoes where expira < now()`;
 await sql`delete from desafios where expira < now()`;
 return t;
}
const publico = u => ({id: u.id, perfil: u.perfil, nome: u.nome, ano: u.ano, nasc: u.nasc, email: u.email, discs: u.discs || [], consent: u.consent || {}, admin: !!u.admin, criado: u.criado});

/* Cloudflare Turnstile: só é exigido quando TURNSTILE_SECRET está configurado no Vercel */
async function humano(token, req){
 const segredo = process.env.TURNSTILE_SECRET;
 if (!segredo) return true;
 if (!token || String(token).length > 2048) { const e = new Error('Confirme que você não é um robô.'); e.status = 400; throw e; }
 const f = new URLSearchParams({secret: segredo, response: String(token)});
 const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(); if (ip) f.set('remoteip', ip);
 const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {method: 'POST', body: f}).then(x => x.json()).catch(() => ({success: false}));
 if (!r.success) { const e = new Error('Não foi possível confirmar que você não é um robô. Tente de novo.'); e.status = 400; throw e; }
 return true;
}
module.exports = {hash, novoToken, origemRP, sessao, criaSessao, publico, humano};
