/* Aprenviva · utilidades do servidor para o Mercado Pago.
   A chave fica só na variável de ambiente MP_ACCESS_TOKEN (Vercel); nunca no código nem no navegador. */
const cfg = require('../dados/config.json');

const PADRAO = {tema: 14.90, disc: 24.90, completo: 39.90, prof: 49.90};
const NOME = {tema: 'Só este simulador', disc: 'Toda a disciplina', completo: 'Todas as disciplinas', prof: 'Plano Professor'};
const DISC = {cie:'Ciências', mat:'Matemática', geo:'Geografia', his:'História', art:'Arte', lpo:'Língua Portuguesa', ing:'Língua Inglesa', edf:'Educação Física', fin:'Educação Financeira', tec:'Tecnologia', bio:'Biologia', qui:'Química', fis:'Física', fil:'Filosofia'};
const preco = tipo => Math.round(100 * (+((cfg.precos || {})[tipo]) || PADRAO[tipo])) / 100;

/* item comprado: tipo + alvo (simulador ou disciplina), validados aqui */
function item(tipo, alvo){
 if (!NOME[tipo]) return null;
 alvo = String(alvo || '');
 if (tipo === 'tema' && !/^[a-z0-9-]{2,40}$/.test(alvo)) return null;
 if (tipo === 'disc' && !DISC[alvo]) return null;
 if (tipo === 'completo' || tipo === 'prof') alvo = '';
 return {tipo, alvo, valor: preco(tipo), titulo: 'Aprenviva · ' + NOME[tipo] + (tipo === 'disc' ? ' (' + DISC[alvo] + ')' : '')};
}
const refOk = r => typeof r === 'string' && /^[A-Za-z0-9]{20,64}$/.test(r);
const ext = (ref, it) => ['imersa', ref, it.tipo, it.alvo].join(':');
function lerExt(s){ const p = String(s || '').split(':'); if (p[0] !== 'imersa' || p.length !== 4) return null; return {ref: p[1], tipo: p[2], alvo: p[3]}; }

async function mp(caminho, opts = {}){
 const tk = process.env.MP_ACCESS_TOKEN;
 if (!tk) { const e = new Error('Pagamento não configurado no servidor.'); e.status = 503; throw e; }
 const r = await fetch('https://api.mercadopago.com' + caminho, {method: opts.method || 'GET',
  headers: Object.assign({Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json'}, opts.idem ? {'X-Idempotency-Key': opts.idem} : {}),
  body: opts.body ? JSON.stringify(opts.body) : undefined});
 const txt = await r.text(); let j = {}; try { j = JSON.parse(txt); } catch (e) {}
 if (!r.ok) { const e = new Error((j && (j.message || j.error)) || ('Mercado Pago respondeu ' + r.status)); e.status = r.status >= 500 ? 502 : 400; e.mp = j; throw e; }
 return j;
}

/* endereço de volta: só domínios do próprio site */
function origem(req){
 const h = String(req.headers['x-forwarded-host'] || req.headers.host || '');
 if (/^imersa[a-z0-9-]*\.vercel\.app$/.test(h)) return 'https://' + h;
 return 'https://imersa.vercel.app';
}
async function corpo(req){
 if (req.body && typeof req.body === 'object') return req.body;
 if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
 return {};
}
function responde(res, status, dados){ res.setHeader('Cache-Control', 'no-store'); res.status(status).json(dados); }
function falha(res, e){ responde(res, e.status || 500, {erro: e.message || 'Erro inesperado.'}); }

module.exports = {item, refOk, ext, lerExt, mp, origem, corpo, responde, falha, NOME, DISC, preco};
