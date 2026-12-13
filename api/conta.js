/* POST /api/conta  {acao, ...}
   Contas com entrada pela digital, Face ID ou PIN do aparelho (passkeys / WebAuthn).
   Ações: opcoes-cadastro, cadastrar, opcoes-login, entrar, opcoes-confirmar, confirmar,
          opcoes-adicionar, adicionar, eu, atualizar, remover-digital, sair, excluir, virar-admin */
const crypto = require('crypto');
const {generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions, verifyAuthenticationResponse} = require('@simplewebauthn/server');
const {db} = require('./_db');
const {origemRP, sessao, criaSessao, publico, humano, hash} = require('./_auth');
const {corpo, responde, falha} = require('./_mp');

const DISCS = ['cie','mat','geo','his','art','lpo','ing','edf','fin','tec','bio','qui','fis','fil'];
const emailOk = e => typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 120;
const erro = (msg, status = 400) => { const e = new Error(msg); e.status = status; return e; };
function aparelho(req){
 const u = String(req.headers['user-agent'] || '');
 const so = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac OS/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : /CrOS/.test(u) ? 'Chromebook' : /Linux/.test(u) ? 'Linux' : 'Aparelho';
 const nav = /Edg\//.test(u) ? 'Edge' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /CriOS|Chrome\//.test(u) ? 'Chrome' : /FxiOS|Firefox/.test(u) ? 'Firefox' : /Safari/.test(u) ? 'Safari' : '';
 return so + (nav ? ' · ' + nav : '');
}
/* dados do cadastro, conferidos no servidor */
function perfilValido(p){
 p = p || {}; const ano = new Date().getFullYear();
 const nome = String(p.nome || '').trim().replace(/\s+/g, ' ').slice(0, 60);
 if (!nome) throw erro('Informe o nome ou apelido.');
 if (p.perfil === 'prof') {
  const email = String(p.email || '').trim().toLowerCase();
  if (!emailOk(email)) throw erro('Informe um e-mail válido.');
  const discs = (Array.isArray(p.discs) ? p.discs : []).filter(d => DISCS.includes(d));
  return {perfil: 'prof', nome, email, discs, ano: null, nasc: null, consent: {versao: 'termos-v1', data: new Date().toISOString().slice(0, 10), por: 'proprio'}};
 }
 if (p.perfil !== 'aluno') throw erro('Escolha o perfil.');
 const a = +p.ano, n = +p.nasc;
 if (!(a >= 1 && a <= 12)) throw erro('Escolha o ano escolar.');
 if (!(n >= ano - 25 && n <= ano - 4)) throw erro('Informe o ano de nascimento.');
 const c = p.consent || {}, menor = ano - n < 18;
 if (menor) {
  const r = String(c.responsavel || '').trim().toLowerCase();
  if (!emailOk(r) || !c.autorizado) throw erro('Para menores de 18 anos, informe o e-mail do responsável e a autorização.');
  return {perfil: 'aluno', nome, ano: a, nasc: n, email: null, discs: [], consent: {versao: 'termos-v1', data: new Date().toISOString().slice(0, 10), por: 'responsavel', responsavel: r, compartilha: !!c.compartilha}};
 }
 return {perfil: 'aluno', nome, ano: a, nasc: n, email: emailOk(String(p.email || '')) ? String(p.email).trim().toLowerCase() : null, discs: [], consent: {versao: 'termos-v1', data: new Date().toISOString().slice(0, 10), por: 'proprio'}};
}
const opReg = (rp, uid, nome, excluir) => generateRegistrationOptions({rpName: 'Aprenviva', rpID: rp.rpID, userName: nome, userDisplayName: nome, userID: Buffer.from(uid.replace(/-/g, ''), 'hex'),
 attestationType: 'none', excludeCredentials: (excluir || []).map(k => ({id: k.id, transports: k.transportes})),
 authenticatorSelection: {residentKey: 'required', userVerification: 'required'}, supportedAlgorithmIDs: [-7, -257]});
async function guardaDesafio(sql, tipo, desafio, usuario, dados){
 const [d] = await sql`insert into desafios (desafio, tipo, usuario_id, dados) values (${desafio}, ${tipo}, ${usuario || null}, ${sql.json(dados || {})}) returning id`;
 return d.id;
}
async function pegaDesafio(sql, id, tipo){
 if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/.test(id)) throw erro('Pedido inválido. Tente de novo.');
 const [d] = await sql`delete from desafios where id = ${id} and tipo = ${tipo} and expira > now() returning *`;
 if (!d) throw erro('O tempo para confirmar acabou. Tente de novo.');
 return d;
}
/* confere a digital de alguém que já tem conta */
async function confereDigital(sql, rp, d, resposta, usuarioEsperado){
 const id = resposta && resposta.id;
 if (typeof id !== 'string' || id.length > 512) throw erro('Resposta inválida.');
 const [k] = await sql`select * from passkeys where id = ${id}`;
 if (!k) throw erro('Esta digital não está cadastrada na Aprenviva. Crie sua conta primeiro.', 404);
 if (usuarioEsperado && k.usuario_id !== usuarioEsperado) throw erro('Use a digital cadastrada nesta conta.', 403);
 const v = await verifyAuthenticationResponse({response: resposta, expectedChallenge: d.desafio, expectedOrigin: rp.origem, expectedRPID: rp.rpID, requireUserVerification: true,
  credential: {id: k.id, publicKey: new Uint8Array(k.chave_publica), counter: Number(k.contador), transports: k.transportes}});
 if (!v.verified) throw erro('Não foi possível confirmar a digital.', 401);
 await sql`update passkeys set contador = ${v.authenticationInfo.newCounter}, ultimo_uso = now() where id = ${k.id}`;
 return k;
}

module.exports = async (req, res) => {
 if (req.method === 'GET') return responde(res, 200, {turnstile: process.env.TURNSTILE_SITE_KEY || null});
 if (req.method !== 'POST') return responde(res, 405, {erro: 'Use POST.'});
 try {
  const b = await corpo(req), acao = b.acao, sql = await db();

  if (acao === 'opcoes-cadastro') {
   const rp = origemRP(req); await humano(b.turnstile, req);
   const perfil = perfilValido(b.perfil), uid = crypto.randomUUID();
   const opcoes = await opReg(rp, uid, perfil.nome);
   return responde(res, 200, {desafio: await guardaDesafio(sql, 'cadastro', opcoes.challenge, null, {uid, perfil}), opcoes});
  }
  if (acao === 'cadastrar') {
   const rp = origemRP(req), d = await pegaDesafio(sql, b.desafio, 'cadastro');
   const v = await verifyRegistrationResponse({response: b.resposta, expectedChallenge: d.desafio, expectedOrigin: rp.origem, expectedRPID: rp.rpID, requireUserVerification: true});
   if (!v.verified) throw erro('Não foi possível registrar a digital.');
   const {uid, perfil: p} = d.dados, c = v.registrationInfo.credential;
   const [u] = await sql.begin(async t => {
    const r = await t`insert into usuarios (id, perfil, nome, ano, nasc, email, discs, consent) values (${uid}, ${p.perfil}, ${p.nome}, ${p.ano}, ${p.nasc}, ${p.email}, ${p.discs}, ${t.json(p.consent)}) returning *`;
    await t`insert into passkeys (id, usuario_id, chave_publica, contador, transportes, aparelho) values (${c.id}, ${uid}, ${Buffer.from(c.publicKey)}, ${c.counter}, ${c.transports || []}, ${aparelho(req)})`;
    return r;
   });
   return responde(res, 200, {token: await criaSessao(u.id, aparelho(req), true), usuario: publico(u)});
  }
  if (acao === 'opcoes-login') {
   const rp = origemRP(req); await humano(b.turnstile, req);
   const opcoes = await generateAuthenticationOptions({rpID: rp.rpID, userVerification: 'required', allowCredentials: []});
   return responde(res, 200, {desafio: await guardaDesafio(sql, 'login', opcoes.challenge), opcoes});
  }
  if (acao === 'entrar') {
   const rp = origemRP(req), d = await pegaDesafio(sql, b.desafio, 'login');
   const k = await confereDigital(sql, rp, d, b.resposta);
   const [u] = await sql`select * from usuarios where id = ${k.usuario_id}`;
   return responde(res, 200, {token: await criaSessao(u.id, aparelho(req), true), usuario: publico(u)});
  }

  /* daqui para baixo, só com sessão */
  const s = await sessao(req);
  if (acao === 'eu') {
   const ks = await sql`select id, aparelho, criado, ultimo_uso from passkeys where usuario_id = ${s.id} order by criado`;
   return responde(res, 200, {usuario: publico(s), digitais: ks.map(k => ({id: k.id.slice(0, 12), aparelho: k.aparelho, criado: k.criado, ultimo_uso: k.ultimo_uso}))});
  }
  if (acao === 'opcoes-confirmar') {
   const rp = origemRP(req), ks = await sql`select id, transportes from passkeys where usuario_id = ${s.id}`;
   const opcoes = await generateAuthenticationOptions({rpID: rp.rpID, userVerification: 'required', allowCredentials: ks.map(k => ({id: k.id, transports: k.transportes}))});
   return responde(res, 200, {desafio: await guardaDesafio(sql, 'confirmar', opcoes.challenge, s.id), opcoes});
  }
  if (acao === 'confirmar') {
   const rp = origemRP(req), d = await pegaDesafio(sql, b.desafio, 'confirmar');
   if (d.usuario_id !== s.id) throw erro('Pedido inválido.', 403);
   await confereDigital(sql, rp, d, b.resposta, s.id);
   await sql`update sessoes set confirmado_em = now() where token_hash = ${s.token_hash}`;
   return responde(res, 200, {confirmado: true});
  }
  if (acao === 'opcoes-adicionar') {
   const rp = origemRP(req), ks = await sql`select id, transportes from passkeys where usuario_id = ${s.id}`;
   if (ks.length >= 10) throw erro('Limite de 10 digitais por conta.');
   const opcoes = await opReg(rp, s.id, s.nome, ks.map(k => ({id: k.id, transportes: k.transportes})));
   return responde(res, 200, {desafio: await guardaDesafio(sql, 'adicionar', opcoes.challenge, s.id), opcoes});
  }
  if (acao === 'adicionar') {
   const rp = origemRP(req), d = await pegaDesafio(sql, b.desafio, 'adicionar');
   if (d.usuario_id !== s.id) throw erro('Pedido inválido.', 403);
   const v = await verifyRegistrationResponse({response: b.resposta, expectedChallenge: d.desafio, expectedOrigin: rp.origem, expectedRPID: rp.rpID, requireUserVerification: true});
   if (!v.verified) throw erro('Não foi possível registrar a digital.');
   const c = v.registrationInfo.credential;
   await sql`insert into passkeys (id, usuario_id, chave_publica, contador, transportes, aparelho) values (${c.id}, ${s.id}, ${Buffer.from(c.publicKey)}, ${c.counter}, ${c.transports || []}, ${aparelho(req)}) on conflict (id) do nothing`;
   return responde(res, 200, {ok: true});
  }
  if (acao === 'remover-digital') {
   const ks = await sql`select id from passkeys where usuario_id = ${s.id}`;
   const alvo = ks.find(k => k.id.slice(0, 12) === String(b.id || ''));
   if (!alvo) throw erro('Digital não encontrada.', 404);
   if (ks.length < 2) throw erro('Esta é a única digital da conta. Cadastre outra antes de remover.');
   await sql`delete from passkeys where id = ${alvo.id} and usuario_id = ${s.id}`;
   return responde(res, 200, {ok: true});
  }
  if (acao === 'atualizar') {
   const nome = String(b.nome || s.nome).trim().replace(/\s+/g, ' ').slice(0, 60) || s.nome;
   const ano = s.perfil === 'aluno' && +b.ano >= 1 && +b.ano <= 12 ? +b.ano : s.ano;
   const discs = s.perfil === 'prof' && Array.isArray(b.discs) ? b.discs.filter(d => DISCS.includes(d)) : s.discs;
   const email = b.email === undefined ? s.email : (emailOk(String(b.email).trim().toLowerCase()) ? String(b.email).trim().toLowerCase() : s.email);
   const [u] = await sql`update usuarios set nome = ${nome}, ano = ${ano}, discs = ${discs}, email = ${email} where id = ${s.id} returning *`;
   return responde(res, 200, {usuario: publico(u)});
  }
  if (acao === 'sair') { await sql`delete from sessoes where token_hash = ${s.token_hash}`; return responde(res, 200, {ok: true}); }
  if (acao === 'excluir') {
   if (!s.confirmado_em || Date.now() - new Date(s.confirmado_em) > 10 * 60e3) throw erro('Confirme com a sua digital antes de apagar a conta.', 428);
   await sql`delete from usuarios where id = ${s.id}`;
   return responde(res, 200, {ok: true});
  }
  if (acao === 'virar-admin') {
   const chave = process.env.ADMIN_KEY, dada = String(b.chave || '');
   if (!chave || dada.length !== chave.length || !crypto.timingSafeEqual(Buffer.from(dada), Buffer.from(chave))) throw erro('Chave de administrador inválida.', 401);
   const [u] = await sql`update usuarios set admin = true where id = ${s.id} returning *`;
   return responde(res, 200, {usuario: publico(u)});
  }
  throw erro('Ação desconhecida.');
 } catch (e) { if (e.name === 'Error' && /challenge|origin|RP ID|signature|counter/i.test(e.message)) { e.status = 400; e.message = 'Não foi possível confirmar a digital. Tente de novo.'; } falha(res, e); }
};
